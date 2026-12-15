import os
from datetime import datetime, timedelta, timezone
from fastapi import Request, HTTPException, status, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.rate_limit import APIRequestLog

# How many proxies sit between the visitor and this service, each appending to
# X-Forwarded-For. In production that's Vercel (the /api rewrite) and Google's front end
# in front of Cloud Run, so the visitor's address is the second entry from the right.
TRUSTED_PROXY_HOPS = int(os.getenv("TRUSTED_PROXY_HOPS", "2"))

# Every request is also limited per connecting peer (the rightmost entry, added by Google's
# front end, which can't be forged). Real traffic arrives from Vercel's servers and stays far
# below this; a caller who skips Vercel and forges the header is capped here instead of
# getting a fresh limit for every made-up address.
PEER_LIMIT_MULTIPLIER = int(os.getenv("PEER_LIMIT_MULTIPLIER", "12"))


def client_addresses(request: Request) -> tuple[str, str]:
    """
    Returns (visitor, peer). Only entries added by our own proxies are trusted: the leftmost
    X-Forwarded-For entries are whatever the client sent, so reading index 0 lets anyone pick
    their own address and dodge the limit.
    """
    forwarded = [ip.strip() for ip in request.headers.get("x-forwarded-for", "").split(",") if ip.strip()]
    direct = request.client.host if request.client else "unknown"
    if not forwarded:
        return direct, direct
    peer = forwarded[-1]
    visitor = forwarded[-TRUSTED_PROXY_HOPS] if len(forwarded) >= TRUSTED_PROXY_HOPS else forwarded[0]
    return visitor, peer


class DatabaseRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int, scope: str):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.scope = scope

    def _count(self, db: Session, ip: str, endpoint: str, since: datetime) -> int:
        return db.query(APIRequestLog).filter(
            APIRequestLog.ip_address == ip,
            APIRequestLog.endpoint == endpoint,
            APIRequestLog.requested_at >= since,
        ).count()

    def __call__(self, request: Request, db: Session = Depends(get_db)):
        visitor, peer = client_addresses(request)
        peer_scope = f"{self.scope}:peer"

        now = datetime.now(timezone.utc)
        window_start = now - timedelta(seconds=self.window_seconds)

        # Count requests from this visitor, and from the connecting peer, within the window
        over_visitor = self._count(db, visitor, self.scope, window_start) >= self.max_requests
        over_peer = self._count(db, peer, peer_scope, window_start) >= self.max_requests * PEER_LIMIT_MULTIPLIER
        if over_visitor or over_peer:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Please slow down and try again later."
            )

        # Log the current request under both keys
        db.add(APIRequestLog(ip_address=visitor, endpoint=self.scope))
        db.add(APIRequestLog(ip_address=peer, endpoint=peer_scope))

        # Housekeeping: Prune logs older than 24 hours to keep table clean
        day_ago = now - timedelta(hours=24)
        try:
            db.query(APIRequestLog).filter(APIRequestLog.requested_at < day_ago).delete(synchronize_session=False)
        except Exception as prune_err:
            print(f"[Limiter] Warning: Housekeeping prune failed: {prune_err}")

        db.commit()

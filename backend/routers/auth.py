import secrets
from fastapi import Header, HTTPException, status
from config import settings

async def verify_admin_secret(x_admin_secret: str = Header(None, alias="X-Admin-Secret")):
    # Fail-closed: If the admin secret is misconfigured or empty on the server, reject all admin actions.
    if not settings.ADMIN_SECRET or settings.ADMIN_SECRET.strip() == "":
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Admin security configuration error. Admin actions are disabled."
        )
        
    # Prevent timing attacks using constant-time digest comparison
    if not secrets.compare_digest(x_admin_secret or "", settings.ADMIN_SECRET):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing X-Admin-Secret header"
        )

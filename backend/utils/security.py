import base64
import hashlib
import hmac
import json
import time
from typing import Any
from config import settings

_secret = (settings.CHAT_SECRET_KEY or "").strip()
if not _secret:
    # Fail closed: never sign chat tokens with a key that is known from the source code.
    raise RuntimeError("CHAT_SECRET_KEY (or ADMIN_SECRET) must be set to sign chat state tokens.")
SECRET_KEY = _secret.encode("utf-8")
TOKEN_TTL_SECONDS = 7200  # 2 hours validity

def create_chat_state_token(history: list[dict[str, Any]]) -> str:
    """
    Serializes conversation history along with a timestamp and generates an HMAC-SHA256 signature.
    Format: base64(payload_json).signature_hex
    """
    # Keep only the last 10 turns (5 user + 5 assistant) to prevent context explosion
    truncated_history = history[-10:] if len(history) > 10 else history

    payload = {
        "iat": int(time.time()),
        "exp": int(time.time()) + TOKEN_TTL_SECONDS,
        "history": truncated_history,
    }

    payload_json = json.dumps(payload, separators=(",", ":"), ensure_ascii=False)
    payload_b64 = base64.urlsafe_b64encode(payload_json.encode("utf-8")).decode("utf-8").rstrip("=")
    
    signature = hmac.new(SECRET_KEY, payload_b64.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload_b64}.{signature}"

def verify_chat_state_token(token: str | None) -> list[dict[str, str]]:
    """
    Verifies the HMAC-SHA256 signature and expiration of a state token.
    Returns the verified list of message objects or an empty list if invalid / expired / missing.
    """
    if not token or not isinstance(token, str) or "." not in token:
        return []

    try:
        payload_b64, signature = token.split(".", 1)

        # Constant-time signature comparison to prevent timing attacks
        expected_sig = hmac.new(SECRET_KEY, payload_b64.encode("utf-8"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected_sig):
            print("[WARN] Tampered or invalid chat state token signature detected.")
            return []

        # Restore padding for URL-safe base64 decoding
        padding = "=" * ((4 - len(payload_b64) % 4) % 4)
        payload_json = base64.urlsafe_b64decode(payload_b64 + padding).decode("utf-8")
        payload = json.loads(payload_json)

        # Verify expiration
        if "exp" in payload and time.time() > payload["exp"]:
            print("[INFO] Expired chat state token detected.")
            return []

        history = payload.get("history", [])
        # Validate format of each item
        sanitized_history = []
        for msg in history:
            if isinstance(msg, dict) and "role" in msg and "content" in msg:
                role = "user" if msg["role"] == "user" else "assistant"
                content = str(msg["content"])
                sanitized_history.append({"role": role, "content": content})

        return sanitized_history

    except Exception as e:
        print(f"[WARN] Failed to parse chat state token: {e}")
        return []

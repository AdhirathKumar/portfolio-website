import hashlib
import json
import re
import time
import unicodedata
from database import SessionLocal
from models.chat_cache import CachedChatReply

CACHE_TTL_SECONDS = 7 * 24 * 3600

# Common questions are short. Longer messages are nearly always one-offs, and more likely to
# contain something personal, so their answers aren't stored.
MAX_CACHEABLE_LENGTH = 200

_APOSTROPHES = str.maketrans({"\u2018": "'", "\u2019": "'"})


def normalize_question(message: str) -> str:
    """Ignore case, spacing, apostrophe style and closing punctuation. Wording must still match."""
    text = unicodedata.normalize("NFKC", message).translate(_APOSTROPHES).casefold()
    return re.sub(r"\s+", " ", text).strip().rstrip("?!. ")


# The questions the site offers as buttons or examples (AskPanel.jsx and ChatWindow.jsx).
# Each makes sense on its own, so a cached answer is fine even in the middle of a conversation.
SUGGESTED_QUESTIONS = {
    normalize_question(q)
    for q in (
        "What has Adhirath shipped?",
        "How does this chat remember context without a database?",
        "Is he open to new roles?",
        "Who is Adhirath?",
        "What's his tech stack?",
        "How do I reach him?",
    )
}


class ChatReplyCache:
    """
    Answers shared by every backend instance through the database. `version` holds whatever
    shapes an answer (prompt, models), so changing any of it leaves the old answers unused.
    Cache failures are logged and never stop the chat from answering.
    """

    def __init__(self, *version: str):
        self.version = version

    def _key(self, message: str) -> str:
        parts = json.dumps([*self.version, normalize_question(message)])
        return hashlib.sha256(parts.encode("utf-8")).hexdigest()

    def get(self, message: str, has_history: bool) -> tuple[str, str] | None:
        """Returns (reply, model), or None if the model has to answer."""
        question = normalize_question(message)
        if not question or len(message) > MAX_CACHEABLE_LENGTH:
            return None
        # "Tell me more" depends on what came before it
        if has_history and question not in SUGGESTED_QUESTIONS:
            return None
        try:
            with SessionLocal() as db:
                row = db.get(CachedChatReply, self._key(message))
                if row and row.expires_at > time.time():
                    return row.reply, row.model
        except Exception as e:
            print(f"[ChatCache] [WARN] Lookup failed: {e}")
        return None

    def put(self, message: str, has_history: bool, reply: str, model: str) -> None:
        # Mid-conversation answers may refer to that visitor's conversation, so never share them
        if has_history or not reply.strip():
            return
        if not normalize_question(message) or len(message) > MAX_CACHEABLE_LENGTH:
            return
        now = int(time.time())
        try:
            with SessionLocal() as db:
                db.query(CachedChatReply).filter(CachedChatReply.expires_at <= now).delete(synchronize_session=False)
                db.merge(CachedChatReply(
                    key=self._key(message), reply=reply, model=model, expires_at=now + CACHE_TTL_SECONDS,
                ))
                db.commit()
        except Exception as e:
            print(f"[ChatCache] [WARN] Save failed: {e}")

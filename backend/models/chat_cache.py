from sqlalchemy import DDL, BigInteger, Column, String, Text, event
from models.base import Base

class CachedChatReply(Base):
    __tablename__ = "chat_reply_cache"

    # SHA-256 of the question plus the prompt and models. The question itself is never stored.
    key = Column(String(64), primary_key=True)
    reply = Column(Text, nullable=False)
    model = Column(String(100), nullable=False)
    expires_at = Column(BigInteger, nullable=False, index=True)  # Unix seconds

# Supabase can expose public tables through its API. With row-level security on and no policies,
# only the backend (the table's owner) can read or change the cached answers.
event.listen(
    CachedChatReply.__table__,
    "after_create",
    DDL("ALTER TABLE chat_reply_cache ENABLE ROW LEVEL SECURITY").execute_if(dialect="postgresql"),
)

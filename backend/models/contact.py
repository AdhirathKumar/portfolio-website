from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime, timezone
from models.base import Base

class ContactSubmission(Base):
    __tablename__ = "contact_submissions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    company = Column(String, nullable=True)
    subject = Column(String, nullable=False)
    message = Column(String, nullable=False)
    submitted_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime, timezone
from models.base import Base

class APIRequestLog(Base):
    __tablename__ = "api_request_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    ip_address = Column(String(45), nullable=False, index=True)
    endpoint = Column(String(100), nullable=False, index=True)
    requested_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc), index=True)

from pydantic import BaseModel, EmailStr, Field
from typing import Literal

class ContactRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    company: str | None = Field(default=None, max_length=100)
    subject: Literal[
        "Full-time Opportunity",
        "Speaking Engagement",
        "General Inquiry",
    ]
    message: str = Field(..., min_length=10, max_length=5000)

class ContactResponse(BaseModel):
    success: bool
    message: str

from pydantic import BaseModel, Field
from typing import Literal

class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=5000)

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    state_token: str | None = Field(default=None, max_length=30000, description="Cryptographically signed HMAC conversation state token")

class ChatResponse(BaseModel):
    reply: str

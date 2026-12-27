"""The chat endpoint, its answer cache and its rate limit, with a stand-in for Gemini."""
import pytest
from fastapi.testclient import TestClient
from google.genai import types
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

import database
import main
import utils.chat_cache as chat_cache
from models.base import Base
from models.chat_cache import CachedChatReply
from routers import chat
from utils.security import verify_chat_state_token

SUGGESTED = "What's his tech stack?"


class FakeGemini:
    def __init__(self):
        self.calls = 0
        self.finish_reason = "STOP"
        self.down = False

    def stream(self, client, model, history, message, system_prompt):
        if self.down:
            raise RuntimeError("503")
        self.calls += 1
        chunks = iter([self._chunk(f"answer {self.calls} é "), self._chunk("end", self.finish_reason)])
        return next(chunks), chunks

    @staticmethod
    def _chunk(text, finish_reason=None):
        content = types.Content(role="model", parts=[types.Part(text=text)])
        return types.GenerateContentResponse(
            candidates=[types.Candidate(content=content, finish_reason=finish_reason)]
        )


@pytest.fixture
def gemini(monkeypatch):
    fake = FakeGemini()
    monkeypatch.setattr(chat, "client", object())
    monkeypatch.setattr(chat, "get_chat_stream", fake.stream)
    monkeypatch.setattr("time.sleep", lambda seconds: None)
    return fake


@pytest.fixture
def sessions(tmp_path, monkeypatch):
    """A new, empty database for every test."""
    engine = create_engine(f"sqlite:///{tmp_path / 'test.db'}", connect_args={"check_same_thread": False})
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine)
    monkeypatch.setattr(database, "SessionLocal", factory)
    monkeypatch.setattr(chat_cache, "SessionLocal", factory)
    yield factory
    engine.dispose()


@pytest.fixture
def ask(gemini, sessions, monkeypatch):
    monkeypatch.setattr(chat.chat_limiter, "max_requests", 1000)
    client = TestClient(main.app)

    def ask(message, token=None):
        response = client.post("/api/chat", json={"message": message, "state_token": token})
        assert response.status_code == 200, response.text
        text, new_token = response.text.split("\n__STATE_TOKEN__:")
        return text, new_token, response.headers["x-chat-model"]

    return ask


def test_repeated_question_is_answered_from_the_cache(ask, gemini):
    first, _, model = ask(SUGGESTED)
    again, token, cached_model = ask("  what\u2019s his  TECH stack ")

    assert gemini.calls == 1
    assert again == first
    assert (model, cached_model) == ("gemini-3.5-flash-lite", "cached: gemini-3.5-flash-lite")
    assert verify_chat_state_token(token)[1]["content"] == first


def test_follow_up_is_never_shared_between_visitors(ask, gemini):
    standalone, _, _ = ask("Tell me more")
    _, token, _ = ask(SUGGESTED)
    in_conversation, _, _ = ask("Tell me more", token)

    assert in_conversation != standalone
    assert ask("Tell me more")[0] == standalone


def test_suggested_question_uses_the_cache_mid_conversation(ask, gemini):
    ask(SUGGESTED)
    _, token, _ = ask("Hello")
    _, token, model = ask(SUGGESTED, token)

    assert model.startswith("cached")
    assert len(verify_chat_state_token(token)) == 4


def test_long_question_is_not_cached(ask, gemini):
    ask("q" * 201)
    ask("q" * 201)
    assert gemini.calls == 2


def test_cut_off_answer_is_not_cached(ask, gemini):
    gemini.finish_reason = "MAX_TOKENS"
    ask("Hello")
    ask("Hello")
    assert gemini.calls == 2


def test_outage_uses_the_local_reply_without_caching_it(ask, gemini):
    ask(SUGGESTED)
    gemini.down = True
    text, _, model = ask("Where is he based?")
    assert model == "local-fallback" and "[SYSTEM_FALLBACK]" in text
    assert ask(SUGGESTED)[2].startswith("cached")

    gemini.down = False
    assert ask("Where is he based?")[2] == "gemini-3.5-flash-lite"


def test_expired_answer_is_replaced(ask, gemini, sessions):
    ask(SUGGESTED)
    with sessions() as db:
        db.query(CachedChatReply).update({"expires_at": 1})
        db.commit()
    ask(SUGGESTED)

    assert gemini.calls == 2
    with sessions() as db:
        assert db.query(CachedChatReply).count() == 1


def test_changing_the_prompt_retires_old_answers(ask, gemini, monkeypatch):
    ask(SUGGESTED)
    monkeypatch.setattr(chat.reply_cache, "version", ("a new prompt",))
    ask(SUGGESTED)
    assert gemini.calls == 2


def test_chat_still_answers_when_the_cache_is_broken(ask, gemini, sessions):
    CachedChatReply.__table__.drop(sessions.kw["bind"])
    assert ask(SUGGESTED)[2] == "gemini-3.5-flash-lite"


def test_edited_history_is_rejected(ask):
    _, token, _ = ask("Hello")
    assert verify_chat_state_token(token)
    assert verify_chat_state_token("x" + token) == []


def test_rate_limit(ask, monkeypatch):
    ask(SUGGESTED)
    monkeypatch.setattr(chat.chat_limiter, "max_requests", 1)
    response = TestClient(main.app).post("/api/chat", json={"message": SUGGESTED})
    assert response.status_code == 429

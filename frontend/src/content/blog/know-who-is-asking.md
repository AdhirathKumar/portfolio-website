---
title: Know who is asking
seoTitle: FastAPI authentication: passwords, tokens and logins
date: 2026-12-27
summary: Add sign-up and login to your API: how to store passwords safely, what a token is, and how to keep each user's notes private.
tags: Backend, Python, Security
category: general
series: backend
part: 6
---

The API from [part 5](/blog/handle-bad-input-and-errors) treats everyone the same. To give each person their own notes, it has to answer two separate questions:

- **Authentication:** who are you?
- **Authorisation:** are you allowed to do this?

Mixing them up causes real security holes. Being logged in doesn't mean you may read someone else's notes.

## Never store the password

If your database leaks, plain passwords leak with it, and people reuse passwords. Store a **hash** instead: the result of a one-way calculation. You can check a password by hashing it again and comparing, but you can't turn the hash back into the password.

Two details make this work:

- **A slow hash.** `scrypt` is slow on purpose. With the settings below, a login can take most of a second. That's bearable once, and it ruins the plans of someone trying billions of guesses. Fast hashes such as SHA-256 are wrong for passwords.
- **A salt.** This is a random value stored with each hash, so two people with the same password get different hashes.

## Log in once, then carry a token

Sending your password with every request would be risky. After login, the server hands out a **token**, a long random string. The client sends it with each request, like a wristband at an event.

## The new version

The notes table needs an owner now, so delete `notes.db` first. Then replace `main.py`:

```python
import hashlib
import hmac
import secrets
import sqlite3
import time
from contextlib import closing
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field

app = FastAPI()
bearer = HTTPBearer(auto_error=False)
SESSION_SECONDS = 7 * 24 * 3600


def connect():
    db = sqlite3.connect("notes.db")
    db.row_factory = sqlite3.Row
    return db


with closing(connect()) as db:
    db.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE,
            salt BLOB NOT NULL, password_hash BLOB NOT NULL);
        CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at REAL NOT NULL);
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, text TEXT NOT NULL);
    """)


class Login(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    password: str = Field(min_length=12, max_length=200)


class NewNote(BaseModel):
    text: str = Field(min_length=1, max_length=500)


def hash_password(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=5)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)] = None,
) -> int:
    if credentials:
        with closing(connect()) as db:
            row = db.execute(
                "SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?",
                (hash_token(credentials.credentials), time.time()),
            ).fetchone()
        if row:
            return row["user_id"]
    raise HTTPException(status_code=401, detail="Please log in")


@app.post("/signup", status_code=201)
def sign_up(new: Login):
    salt = secrets.token_bytes(16)
    try:
        with closing(connect()) as db, db:
            db.execute(
                "INSERT INTO users (name, salt, password_hash) VALUES (?, ?, ?)",
                (new.name, salt, hash_password(new.password, salt)),
            )
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="That name is taken")
    return {"name": new.name}


@app.post("/login")
def log_in(login: Login):
    with closing(connect()) as db, db:
        user = db.execute("SELECT * FROM users WHERE name = ?", (login.name,)).fetchone()
        salt = user["salt"] if user else b"no such user"
        attempt = hash_password(login.password, salt)
        if not user or not hmac.compare_digest(attempt, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Wrong name or password")
        token = secrets.token_urlsafe(32)
        db.execute(
            "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
            (hash_token(token), user["id"], time.time() + SESSION_SECONDS),
        )
    return {"token": token}


@app.get("/notes")
def list_notes(user_id: int = Depends(current_user)):
    with closing(connect()) as db:
        rows = db.execute(
            "SELECT id, text FROM notes WHERE user_id = ? ORDER BY id", (user_id,)
        ).fetchall()
    return [dict(row) for row in rows]


@app.post("/notes", status_code=201)
def create_note(new: NewNote, user_id: int = Depends(current_user)):
    with closing(connect()) as db, db:
        cursor = db.execute(
            "INSERT INTO notes (user_id, text) VALUES (?, ?)", (user_id, new.text)
        )
    return {"id": cursor.lastrowid, "text": new.text}


@app.delete("/notes/{note_id}", status_code=204)
def delete_note(note_id: int, user_id: int = Depends(current_user)):
    with closing(connect()) as db, db:
        cursor = db.execute(
            "DELETE FROM notes WHERE id = ? AND user_id = ?", (note_id, user_id)
        )
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Note not found")
```

To try it on `/docs`, sign up, log in and copy the token. Then press **Authorize** at the top of the page and paste it in.

The tests from part 5 will now fail, because the notes routes need a login. That's the tests doing their job: they noticed that the behaviour changed.

## The lines that matter most

- **`Depends(current_user)`** runs before the route. If the token is missing or wrong, the client gets a 401 and the route never runs.
- **`WHERE id = ? AND user_id = ?`** is the authorisation. Leave out `user_id` and any logged-in person can delete any note by guessing its number. This mistake is common, and easy to miss because everything still works for honest users.
- **"Wrong name or password"** is deliberately vague. Saying which one was wrong would tell a stranger which names exist.
- **The token is stored as a hash** too, so a leaked database doesn't hand out working logins. A fast hash is fine here, because a long random token can't be guessed the way a password can.

## Before you use this for real

This version teaches the ideas, and it leaves things out: limits on login attempts, password resets, and logging out. For a real product, use a well-tested library or a login provider. It also needs HTTPS, or tokens can be read on the way.

## Try this

Sign up as two users on `/docs`, and try to delete the first one's note as the second. You should get a 404. Then add a `/logout` route that deletes the session.

You just checked that by hand. Next, you'll make the computer check it every time.

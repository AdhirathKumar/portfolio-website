---
title: Write tests you can trust
seoTitle: How to test a FastAPI app with pytest
date: 2026-12-27
summary: Go from a few checks to a proper test suite with pytest: separate test data, edge cases, security tests and coverage.
tags: Backend, Python, Testing, pytest
category: general
series: backend
part: 7
---

In [part 5](/blog/handle-bad-input-and-errors) you wrote three small tests. Then logins arrived in [part 6](/blog/know-who-is-asking) and those tests broke. This part replaces them with a suite you can rely on when you change things.

A good test suite answers one question: "If I break something important, will I find out before my users do?"

## Three sizes of test

- **Unit tests** check one function alone. They're tiny and fast.
- **Integration tests** check that parts work together, such as a route and the database.
- **End-to-end tests** drive the whole running system the way a user would. They're the most realistic, and the slowest and easiest to break.

A common mix is many small tests and only a few end-to-end ones. For a small API, integration tests give you the most for your effort, so that's what you'll write here.

## Make the app testable

The old tests wrote to your real `notes.db`. Tests need their own database, empty every time, or one test's leftovers will confuse the next.

Make two small changes to `main.py`. First, add `import os` at the top and let a setting choose the file:

```python
def connect():
    db = sqlite3.connect(os.environ.get("NOTES_DB", "notes.db"))
    db.row_factory = sqlite3.Row
    return db
```

Second, put the table creation in a function, so that tests can call it:

```python
def create_tables():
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


create_tables()
```

Code that's hard to test is often hard to change too, so this kind of tidying pays off twice.

## The test suite

Install the tools with `pip install pytest pytest-cov httpx`, then replace `test_main.py`:

```python
import pytest
from fastapi.testclient import TestClient

import main

PASSWORD = "correct horse battery"


@pytest.fixture
def client(tmp_path, monkeypatch):
    """An app with its own empty database, new for every test."""
    monkeypatch.setenv("NOTES_DB", str(tmp_path / "test.db"))
    main.create_tables()
    return TestClient(main.app)


def log_in(client, name):
    account = {"name": name, "password": PASSWORD}
    assert client.post("/signup", json=account).status_code == 201
    token = client.post("/login", json=account).json()["token"]
    return {"Authorization": f"Bearer {token}"}


def test_a_saved_note_can_be_read_back(client):
    asha = log_in(client, "asha")

    created = client.post("/notes", json={"text": "Buy milk"}, headers=asha)

    assert created.status_code == 201
    assert client.get("/notes", headers=asha).json() == [created.json()]


@pytest.mark.parametrize(
    ("length", "status"), [(0, 422), (1, 201), (500, 201), (501, 422)]
)
def test_note_length_limits(client, length, status):
    asha = log_in(client, "asha")
    response = client.post("/notes", json={"text": "x" * length}, headers=asha)
    assert response.status_code == status


@pytest.mark.parametrize(
    ("method", "path"), [("GET", "/notes"), ("POST", "/notes"), ("DELETE", "/notes/1")]
)
def test_notes_need_a_login(client, method, path):
    response = client.request(method, path, json={"text": "hi"})
    assert response.status_code == 401


def test_users_cannot_touch_each_others_notes(client):
    asha, ben = log_in(client, "asha"), log_in(client, "ben")
    note = client.post("/notes", json={"text": "Private"}, headers=asha).json()

    assert client.get("/notes", headers=ben).json() == []
    assert client.delete(f"/notes/{note['id']}", headers=ben).status_code == 404
    assert len(client.get("/notes", headers=asha).json()) == 1


def test_an_expired_login_stops_working(client, monkeypatch):
    monkeypatch.setattr(main, "SESSION_SECONDS", -1)
    asha = log_in(client, "asha")
    assert client.get("/notes", headers=asha).status_code == 401
```

Run it with `python -m pytest`. You should see ten passes, because the `parametrize` tests run once for each set of values.

## What makes these good tests

- **Each one has its own world.** The `client` fixture runs before every test and gives it a fresh database, so tests can run in any order.
- **They test the edges.** Bugs gather at limits, so the length test checks 500 and 501, not only a normal note.
- **They test what must not happen.** The most valuable one here checks that Ben can't touch Asha's note.
- **They check behaviour, not internals.** They only use requests and responses, so you can rewrite the inside of the app and keep the tests.
- **Their names say what broke.** `test_users_cannot_touch_each_others_notes` needs no explanation when it fails.

## Check that a test can fail

A test that can't fail is worse than none, because it makes you feel safe. So break the code on purpose. In `delete_note`, remove `AND user_id = ?` and its value, and run the tests again. The one about each other's notes should fail. Put the line back.

Doing this automatically is called **mutation testing**, and tools exist for it.

## Measure what you missed

**Coverage** shows which lines ran during the tests:

```bash
python -m pytest --cov=main --cov-branch --cov-report=term-missing
```

Use it to find gaps. In this app, it should point at the lines for a name that's already taken and a wrong password, which no test tries yet.

Don't treat the number as a grade. A line can run without anyone checking its result, so 100% coverage doesn't mean there are no bugs.

## Habits that keep a suite useful

- **Every bug gets a test first.** Write one that fails because of the bug, then fix the bug. It can't quietly come back.
- **Fix flaky tests, or delete them.** A test that sometimes fails for no reason teaches everyone to ignore failures. The usual causes are real clocks, real networks, and data shared between tests.
- **Replace the outside world.** If your code sends email or calls a paid service, swap in a fake for tests, and check the real one separately.
- **Keep it fast.** People stop running slow tests. These are slowed down by the password hash, which is slow on purpose.

## Try this

Add tests for the two gaps coverage found: signing up with a taken name should give 409, and a wrong password should give 401. Then add the `/logout` route from the last part, and start with a test that fails.

Next, what to do when your API gets slow.

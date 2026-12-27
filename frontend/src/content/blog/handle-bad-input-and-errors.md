---
title: Handle bad input and errors
seoTitle: FastAPI validation and error handling
date: 2026-12-27
summary: Reject bad requests clearly, return the right status codes, and write a few automatic tests so you know it all still works.
tags: Backend, Python, FastAPI, Testing
category: general
series: backend
part: 5
---

So far, the notes API from [part 3](/blog/save-data-in-a-database) works when everyone behaves. Real requests are messier. People leave fields blank, ask for things that don't exist, and send far more than you planned for. Good backends expect that and say clearly what went wrong.

## Check input at the door

A note shouldn't be empty, and it shouldn't be ten million characters long. You can put both rules in the model, so bad data never reaches the rest of your code. You'll also add routes to read and delete a single note.

Replace `main.py` with this:

```python
import sqlite3
from contextlib import closing

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()


def connect():
    db = sqlite3.connect("notes.db")
    db.row_factory = sqlite3.Row
    return db


with closing(connect()) as db:
    db.execute(
        "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL)"
    )


class NewNote(BaseModel):
    text: str = Field(min_length=1, max_length=500)


@app.get("/notes")
def list_notes():
    with closing(connect()) as db:
        rows = db.execute("SELECT id, text FROM notes ORDER BY id").fetchall()
    return [dict(row) for row in rows]


@app.get("/notes/{note_id}")
def get_note(note_id: int):
    with closing(connect()) as db:
        row = db.execute("SELECT id, text FROM notes WHERE id = ?", (note_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Note not found")
    return dict(row)


@app.post("/notes", status_code=201)
def create_note(new: NewNote):
    with closing(connect()) as db, db:
        cursor = db.execute("INSERT INTO notes (text) VALUES (?)", (new.text,))
    return {"id": cursor.lastrowid, "text": new.text}


@app.delete("/notes/{note_id}", status_code=204)
def delete_note(note_id: int):
    with closing(connect()) as db, db:
        cursor = db.execute("DELETE FROM notes WHERE id = ?", (note_id,))
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Note not found")
```

`{note_id}` in the path is a **path parameter**. Because the function says `note_id: int`, a request for `/notes/banana` is turned away before your code runs.

## Say what went wrong

| Situation | Code | Whose problem? |
| --- | --- | --- |
| The text is empty or too long | 422 | The client's |
| There's no note with that id | 404 | The client's |
| Your code crashed | 500 | Yours |

A 4xx response should help the client fix the request, so "Note not found" is better than "Error". A 500 should be the opposite: say little to the outside world, and write the details to your logs. Error details can reveal how your system works to someone looking for a way in.

One habit to avoid is catching every error and returning 200 anyway. It hides the problem from the client, and from you.

## Let the computer check

You could test all this by clicking through `/docs` after every change, but you'd soon stop. Write it down once instead. Install the test tools:

```bash
pip install pytest httpx
```

Save this as `test_main.py`:

```python
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_create_read_and_delete():
    created = client.post("/notes", json={"text": "Buy milk"})
    assert created.status_code == 201
    path = f"/notes/{created.json()['id']}"

    assert client.get(path).json()["text"] == "Buy milk"
    assert client.delete(path).status_code == 204
    assert client.get(path).status_code == 404


def test_empty_note_is_rejected():
    assert client.post("/notes", json={"text": ""}).status_code == 422


def test_id_must_be_a_number():
    assert client.get("/notes/banana").status_code == 422
```

Then run `python -m pytest`. Every test should pass.

Notice that two of the three tests check that something is refused. Those are the cases people forget to try by hand.

## Try this

A note made only of spaces still gets through, because it isn't empty. Write a test that expects a 422 for `"   "`, and watch it fail. Then look up `StringConstraints` in the Pydantic docs, find the option that strips spaces, and make the test pass.

Next, a bigger gap: at the moment, anyone can read and delete everyone's notes.

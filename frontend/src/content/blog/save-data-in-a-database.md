---
title: Save data in a database
seoTitle: FastAPI with SQLite: save data in a database
date: 2026-12-27
summary: Move your notes out of memory and into SQLite, with just enough SQL to create, read and add rows safely.
tags: Beginner, Backend, Python, SQL
category: general
series: backend
part: 3
---

The API from [part 2](/blog/build-your-first-api) forgets everything when it restarts. A database fixes that. It's a program or library whose job is to keep data safe on disk and find it again quickly.

You'll use **SQLite**, which comes with Python and keeps the whole database in one file. There's nothing to install.

## Tables, rows and columns

A database stores data in tables, much like a spreadsheet:

| id | text |
| --- | --- |
| 1 | Buy milk |
| 2 | Call the bank |

Each note is a **row**, and each kind of information is a **column**. The `id` is the **primary key**: a unique value for each row, so you can always say exactly which one you mean.

You talk to the database in **SQL**. You only need three sentences of it today:

```sql
CREATE TABLE notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL);
INSERT INTO notes (text) VALUES ('Buy milk');
SELECT id, text FROM notes;
```

## The new version

Replace `main.py` with this:

```python
import sqlite3
from contextlib import closing

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


def connect():
    db = sqlite3.connect("notes.db")
    db.row_factory = sqlite3.Row  # lets us read columns by name
    return db


with closing(connect()) as db:
    db.execute(
        "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL)"
    )


class NewNote(BaseModel):
    text: str


@app.get("/notes")
def list_notes():
    with closing(connect()) as db:
        rows = db.execute("SELECT id, text FROM notes ORDER BY id").fetchall()
    return [dict(row) for row in rows]


@app.post("/notes", status_code=201)
def create_note(new: NewNote):
    with closing(connect()) as db, db:
        cursor = db.execute("INSERT INTO notes (text) VALUES (?)", (new.text,))
    return {"id": cursor.lastrowid, "text": new.text}
```

Run it with `fastapi dev main.py`, add a note on the `/docs` page, then stop and start the server. The note is still there, in a new file called `notes.db`.

Notice that the routes look the same from outside. A client can't tell that you changed where the data lives, and it doesn't need to.

## Two details worth understanding

**`with closing(connect()) as db, db:`** does two jobs. `closing` closes the connection when you're finished. The second `db` starts a **transaction**: if everything inside works, the changes are saved, and if anything fails, none of them are. That's how a database avoids saving half of something.

**The question mark** in the `INSERT` keeps you safe. It would be tempting to build the sentence yourself:

```python
# Never do this
db.execute(f"INSERT INTO notes (text) VALUES ('{new.text}')")
```

Then whatever the user types becomes part of your SQL, and a carefully written note could change what the command does. This attack is called **SQL injection**. With `?`, the database receives the command and the value separately, so the value is only ever treated as data.

Use placeholders every time, even for values you think are safe.

## When you outgrow SQLite

SQLite suits small apps and learning. When several servers need the same data, people usually move to a database that runs as its own program, such as PostgreSQL. The SQL is mostly the same.

## Try this

Add a `created_at` column that records when each note was written. You'll find that `CREATE TABLE IF NOT EXISTS` does nothing when the table already exists, so for now, delete `notes.db` and start again. On a real project you'd write a **migration**, a small script that changes the table without losing the data.

SQLite is one kind of database among many. Next, how to choose the right one.

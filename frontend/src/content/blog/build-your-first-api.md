---
title: Build your first API
seoTitle: Build your first API with Python and FastAPI
date: 2026-12-27
summary: Write a small web server in Python with FastAPI, run it on your own computer, and send it requests from the browser.
tags: Beginner, Backend, Python, FastAPI
category: general
series: backend
part: 2
---

In [part 1](/blog/what-a-backend-is), a client sent a request and a server answered. Now you'll write the server. It will do two things: add a note, and list the notes.

You need Python installed and enough of the language to read a function.

## Set up

Make a folder, open a terminal in it, and create a virtual environment. That's a private place for this project's libraries, so they don't mix with other projects.

On macOS or Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install "fastapi[standard]"
```

On Windows, in PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install "fastapi[standard]"
```

FastAPI is a library that handles the HTTP details, so you can write ordinary functions.

## Write the server

Save this as `main.py`:

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()
notes = []


class NewNote(BaseModel):
    text: str


@app.get("/notes")
def list_notes():
    return notes


@app.post("/notes", status_code=201)
def create_note(new: NewNote):
    note = {"id": len(notes) + 1, "text": new.text}
    notes.append(note)
    return note
```

Run it:

```bash
fastapi dev main.py
```

Your computer is now a server. Leave that terminal open, because the server stops when you close it.

## Send it requests

Open `http://127.0.0.1:8000/notes` in your browser. You should see `[]`, an empty list. `127.0.0.1` means "this computer", and `8000` is the port, a numbered door that lets one computer run several servers.

Your browser's address bar only sends GET requests, so to add a note, open `http://127.0.0.1:8000/docs`. FastAPI builds this page from your code. Choose **POST /notes**, then **Try it out**, type some text and press **Execute**. Then reload `/notes`, and your note is there.

## What each part does

- **`@app.get("/notes")`** connects a method and a path to the function below it. These connections are called routes.
- **`return notes`** is all it takes to answer. FastAPI turns Python lists and dictionaries into JSON.
- **`NewNote`** describes the body you expect. If a request arrives without `text`, FastAPI answers with a 422 error and your function never runs.
- **`status_code=201`** says that something was created.

## The problem with this version

Add a few notes, stop the server with Ctrl+C, and start it again. The notes are gone.

They were in a Python list, which lives in the program's memory. When the program ends, so does the list. Real servers restart all the time: for updates, after crashes, or when they move to another machine. Anything worth keeping has to live outside the program.

## Try this

Add a route that returns how many notes there are: `GET /notes/count`, answering with something like `{"count": 3}`. Check it on the `/docs` page.

Next, the notes move into a database.

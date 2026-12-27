---
title: Make a slow API fast
seoTitle: Why is my API slow? Indexes, N+1 and caching
date: 2026-12-27
summary: Measure first, then fix the usual causes: missing indexes, too much data, repeated work and jobs that could happen later.
tags: Backend, Databases, Performance
category: general
series: backend
part: 8
---

An API that's quick with fifty notes can crawl with five million. The usual causes are few, and most have simple fixes. The hard part is knowing which one you have.

## Measure before you change anything

Guessing wastes time, because the slow part is often not the one you suspect. Start by finding which requests are slow. You can add this to `main.py` from [part 6](/blog/know-who-is-asking):

```python
import time
from fastapi import Request


@app.middleware("http")
async def log_time(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    print(f"{request.method} {request.url.path} took {(time.perf_counter() - start) * 1000:.0f} ms")
    return response
```

**Middleware** is code that wraps every request. Look at the slowest requests as well as the average: if one in twenty takes five seconds, an average can hide it.

## Cause 1: the database reads everything

Imagine finding a name in a phone book that isn't in order. You'd have to read every line. That's what a database does without an **index**, which is a sorted copy of a column that points to the full rows.

This script shows the difference. Save it as `index_demo.py`:

```python
import sqlite3
import time

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE notes (id INTEGER PRIMARY KEY, user_id INTEGER, text TEXT)")
db.executemany(
    "INSERT INTO notes (user_id, text) VALUES (?, ?)",
    ((i % 50_000, "a note") for i in range(1_000_000)),
)

QUERY = "SELECT id, text FROM notes WHERE user_id = 123"


def show(label):
    start = time.perf_counter()
    rows = db.execute(QUERY).fetchall()
    ms = (time.perf_counter() - start) * 1000
    plan = db.execute("EXPLAIN QUERY PLAN " + QUERY).fetchone()[3]
    print(f"{label}: {len(rows)} rows in {ms:.2f} ms | {plan}")


show("Without index")
db.execute("CREATE INDEX notes_by_user ON notes (user_id)")
show("With index")
```

Both runs find the same 20 rows. The first plan says `SCAN`, meaning it read the whole table. The second says `SEARCH ... USING INDEX`, and it should be far faster.

So why not index every column? Each index takes space and has to be updated on every write. Index the columns you search or sort by often.

## Cause 2: sending too much

`GET /notes` returns every note a user has. Nobody reads ten thousand notes at once, so send a page at a time:

```sql
SELECT id, text FROM notes
WHERE user_id = ? AND id > ?
ORDER BY id LIMIT 50
```

The client sends the last `id` it saw to get the next page. This is called **pagination**, and it's much easier to add before clients depend on getting everything.

## Cause 3: asking again and again

This is easy to write without noticing:

```python
for note in notes:
    note["tags"] = load_tags(note["id"])  # one query per note
```

A hundred notes means a hundred and one trips to the database. It's known as the **N+1 problem**. The fix is to ask once, with a `JOIN` or a single query for all the ids.

## Cause 4: repeating work

If many requests need the same answer and it rarely changes, keep a copy and reuse it. That's a **cache**. It can make things dramatically faster, but it adds a hard question: when is the copy out of date?

Decide that before you add one. The simplest rule is a time limit, such as "keep this for five minutes". Take care with private data too: a cached answer for one user must never reach another. I wrote about these choices in [the caching post](/blog/prompt-caching-vs-semantic-caching).

## Cause 5: making people wait for no reason

Someone signing up doesn't need to wait while you send a welcome email. Answer first and do the slow job afterwards. FastAPI has `BackgroundTasks` for small jobs. For important ones, use a **job queue**, which remembers the work even if the server restarts.

## In what order?

1. Measure, and find the slowest request that people use often.
2. Fix the query: add an index, fetch less, ask fewer times.
3. Move slow work to the background.
4. Add a cache if it's still too slow.
5. Only then think about bigger or more servers.

Caching comes late because it's the one most likely to cause confusing bugs.

## Try this

Run `index_demo.py`, then add the same index to your notes app. Change the query to search on `text` instead, and look at the plan. Does the index still help?

Next, you'll put the app online.

---
title: Put your backend online
date: 2026-12-27
summary: Package your API in a container, keep secrets and data in the right places, and know what to check before real people use it.
tags: Backend, Docker, Deployment
category: general
series: backend
part: 7
---

Your API works on your laptop, where nobody else can reach it. Going online means running it on a computer that's always on, and dealing with a few things your laptop has let you ignore.

## Package it in a container

"It works on my machine" is an old joke because machines differ. A **container** solves that by packing your code together with the Python version and libraries it needs. It then runs the same way anywhere.

First, list your libraries in `requirements.txt`:

```
fastapi[standard]
```

Then describe the container in a file called `Dockerfile`:

```dockerfile
FROM python:3.13-slim
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
```

Read it as a recipe: start from a small system with Python, install the libraries, add the code, and say how to start it. `0.0.0.0` means "accept requests from outside this container". With `127.0.0.1`, it would only listen to itself.

With [Docker](https://docs.docker.com/get-started/) installed, build it and run it:

```bash
docker build -t notes-api .
docker run -p 8080:8080 notes-api
```

Then open `http://127.0.0.1:8080/docs`.

For a real project, pin exact versions in `requirements.txt`, so that a rebuild next year gives you the same libraries.

## Move the data out

Stop that container, start a new one, and your notes are gone again. A container's files belong to that container, and hosting services replace containers whenever they like.

It's the same lesson as in [part 3](/blog/save-data-in-a-database): anything worth keeping lives outside the program. Online, that usually means a hosted PostgreSQL database that your container connects to. Once the data is elsewhere, containers become disposable, and you can run several at once.

## Keep settings and secrets out of the code

The database address is different on your laptop and online, and its password must never be in your code. Read both from **environment variables**:

```python
import os

DATABASE_URL = os.environ["DATABASE_URL"]
```

Using `os.environ[...]` rather than `os.getenv(...)` is deliberate. If the setting is missing, the app stops at startup with a clear error, instead of failing later in a confusing way.

Your hosting service will have a place for secrets. If one ever reaches GitHub, deleting it isn't enough, because it stays in the history. Replace it with a new one.

## Choose somewhere to run it

Most services that run containers follow the same steps: give them your code or container, set your environment variables, and get a web address with HTTPS. The backend of this site runs on Google Cloud Run, which starts containers when requests arrive and can stop them all when nobody's visiting.

That saves money, with a trade-off: the first request after a quiet spell waits for a container to start. This is called a **cold start**.

Check the prices and set a spending alert before you share the address.

## Before real people use it

- **HTTPS is on**, so nobody can read passwords or tokens on the way.
- **The database is backed up**, and you've tried restoring it once. A backup you've never restored is only a hope.
- **You can see the logs**, and they don't contain passwords or tokens.
- **There are rate limits**, especially on login, so one person can't flood the server or guess passwords all day.
- **You can go back** to the previous version quickly if a release breaks something.

## Where you are now

You started with a list in memory. You now know how to build an API, store data safely, refuse bad input, tell users apart, find what's slow and put it online. Larger backends have more parts, but they're made of these.

Two next steps:

- See the same ideas in a real project: [Stateless chat history with HMAC-signed tokens](/blog/stateless-chat-history-with-hmac-tokens) shows a different way to use tokens.
- Add AI to your backend by following the generative AI path, starting with [how a language model works](/blog/how-a-language-model-works).

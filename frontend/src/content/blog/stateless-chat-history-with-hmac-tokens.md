---
title: Stateless chat history with HMAC-signed tokens
date: 2026-09-30
summary: The chatbot on this site remembers your conversation without a database. The history travels with each request, signed so it can't be edited.
tags: FastAPI, Security, LLMs, Serverless
category: project
---

The chat assistant on this site (the button in the corner) remembers what you've said earlier in the conversation. The backend doesn't store that conversation anywhere. This post explains how, and why I chose to do it that way.

## The problem with trusting the client

A chat model is stateless: every request has to include the conversation so far. The simplest design is to let the browser keep the history and send it along each time.

The catch is that the history includes the assistant's own replies, and the server passes them back to the model as things the model said. If the client can edit that history, a visitor can put words in the assistant's mouth: invent an earlier reply where it agreed to ignore its guardrails, or claimed something false about me. That's a quiet but effective form of prompt injection.

The usual fix is to keep the history on the server, keyed by a session ID. That brings a database table, a cleanup job for abandoned conversations, and storage of every visitor's chat, for a feature that's mostly used for a couple of questions.

## Sign it instead of storing it

The middle ground: let the client carry the history, but make it tamper-evident. After each reply, the server packs the conversation into a token and signs it with HMAC-SHA256 using a secret only the server knows:

```python
payload = {
    "iat": now,
    "exp": now + 7200,          # valid for two hours
    "history": history[-10:],   # the last five exchanges
}
payload_b64 = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip("=")
signature = hmac.new(SECRET_KEY, payload_b64.encode(), hashlib.sha256).hexdigest()
token = f"{payload_b64}.{signature}"
```

The browser keeps the token in `sessionStorage` and sends it back with the next message. The server recomputes the signature and compares in constant time. If anything in the payload changed, even one character, the signature doesn't match and the server starts from an empty history. Then it checks the expiry and validates each message's shape before any of it reaches the model.

It's the same idea as a JWT, minus the parts I didn't need.

## Getting the token back while streaming

Replies stream to the browser as plain text, so there's no response header or JSON envelope to put the new token in. It rides at the end of the stream instead, after a marker:

```
…and you can reach him through the contact page.
__STATE_TOKEN__:eyJpYXQiOjE3…
```

The server can only sign the conversation once the full reply exists, so the end of the stream is exactly when the token is ready. The frontend splits on the marker, shows everything before it, and stores everything after it.

## What it costs

**Every request carries the history.** The token grows with the conversation, which is one reason it keeps only the last ten messages. The request schema caps the token at 30,000 characters and each new message at 1,000.

**Signed isn't secret.** The payload is base64, not encrypted, so anyone can decode their own token and read it. That's fine here: it's their own conversation. If the history held anything the user shouldn't see, it would need encryption, not just a signature.

**Old tokens still work.** Nothing stops a visitor from sending an earlier token and rewinding the conversation. That's harmless for a portfolio chatbot, and the two-hour expiry bounds it.

**The secret is the whole security model.** Anyone with it can mint any history, so it lives in the environment, not the code. Rotating it logs everyone out of their conversations, which in this case is a non-event.

## Why it fits

The backend runs on Cloud Run, which scales to zero and can serve consecutive requests from different instances. With the history in the token, any instance can answer any message, and there's no session table to keep in sync or clean up. The server keeps nothing between requests, and the model only ever sees a history the server wrote.

Try it: open the chat and ask about one of the projects, then ask a follow-up.

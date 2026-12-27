---
title: Bridging Gemini Live over WebSockets
date: 2026-09-30
updated: 2026-10-03
summary: How AI Interviewer relays a 15-minute spoken interview between the browser and Gemini Live, and keeps it alive when the model's connection drops.
tags: Gemini Live, WebSockets, FastAPI, Voice AI
category: project
---

[AI Interviewer](https://ai-interviewer.akdasgupta.in) runs a spoken mock interview: you talk, an AI interviewer talks back, and afterwards you get a scorecard. The voice part runs on Gemini Live, Google's bidirectional streaming API. This post is about the piece in the middle: a FastAPI service that relays audio between the browser and Gemini, and why it's there at all.

## Why not connect the browser straight to Gemini?

You can. It's the lowest-latency option, and for a demo it's the obvious one. But then the browser holds everything that matters:

- the API key, or a token that grants the same access,
- the system prompt, which here includes the candidate's job description,
- the only copy of the conversation.

AI Interviewer grades the conversation afterwards, so the server has to own the prompt and see every word. The browser opens one WebSocket to FastAPI, FastAPI opens the Gemini Live session, and audio flows through the middle:

```
browser  ──16 kHz PCM──▶  FastAPI  ──16 kHz PCM──▶  Gemini Live
browser  ◀──24 kHz PCM + text──  FastAPI  ◀──24 kHz PCM + transcripts──  Gemini Live
```

The cost is one extra hop, and because audio travels as base64 inside JSON messages, it's about a third bigger than raw bytes. For a single speaker at 16 kHz that's a fair trade for the simplicity.

The relay stays even when a candidate runs the interview on their own Gemini API key. The key never leaves their browser: the browser uses it to mint a single-use, short-lived Live token and sends the server that instead, and the server opens the Live session with the token.

## The shape of the bridge

Gemini Live sends and receives at the same time, so the bridge is three concurrent tasks sharing queues:

- **send_audio** takes microphone chunks off a queue and forwards them with `send_realtime_input`,
- **send_text** does the same for text, which is how the server nudges the model ("greet the candidate", "two minutes left, start wrapping up"),
- **receive_loop** reads everything Gemini sends back and turns it into events.

The receive side is where most of the work is. One response can carry several things at once: audio for the speaker, a fragment of the candidate's transcript, a fragment of the interviewer's transcript, a "turn complete" flag, or an "interrupted" flag when the candidate talks over the model. Audio goes straight back to the browser through a callback. Everything else goes onto an event queue that the WebSocket handler consumes:

```python
if server_content.input_transcription and server_content.input_transcription.text:
    await event_queue.put({"type": "user", "text": server_content.input_transcription.text})
if server_content.output_transcription and server_content.output_transcription.text:
    await event_queue.put({"type": "gemini", "text": server_content.output_transcription.text})
if server_content.turn_complete:
    await event_queue.put({"type": "turn_complete"})
if server_content.interrupted:
    await audio_interrupt_callback()  # tell the browser to stop playback now
    await event_queue.put({"type": "interrupted"})
```

The interruption callback matters more than it looks. When the candidate starts talking, the browser has to drop any queued interviewer audio immediately, or the model keeps talking over them from its buffer.

## Surviving the end of a connection

A Live API connection doesn't last forever: about 10 minutes, in practice. Before the server closes it, it sends a `GoAway` message saying how long is left; sometimes the socket just closes, with code 1008 or similar. A 15-minute interview outlives a single connection, so the bridge has to reconnect without the interview starting over.

Session resumption handles this. While the session runs, Gemini periodically sends a resumption handle. The bridge keeps the newest one, and when the connection ends it opens a new one with that handle:

```python
while True:
    if previous_session_handle:
        config_kwargs["session_resumption"] = types.SessionResumptionConfig(handle=previous_session_handle)
    async with client.aio.live.connect(model=model, config=config) as session:
        ...  # run the three tasks until GoAway or a 1008 close, then loop
```

Rather than wait for the connection to drop, the bridge switches as soon as `GoAway` arrives and the conversation reaches a pause, or just before the deadline if nobody pauses. If the interviewer was cut off mid-sentence, the new connection asks it to repeat the point, and if resumption ever fails, the new session gets a recap of the conversation instead of starting over. On an own key, the server asks the browser for a fresh token for each new connection.

From the candidate's side, the interviewer picks up where it left off; the browser shows "Reconnecting…" and pauses the clock meanwhile. The config also turns on context window compression with a sliding window, so a long interview doesn't run out of context.

## Saving the transcript as it happens

Transcripts arrive as fragments, often a few words at a time. The WebSocket handler accumulates them per speaker and writes them to Postgres as a pair of messages every time Gemini reports that a turn is complete or was interrupted. When the socket closes, cleanly or not, a `finally` block flushes whatever is still in the buffer.

This is the main payoff of routing through the server. If a phone locks or a train goes into a tunnel, the candidate loses a few seconds of transcript, not the interview, and the grader still has everything up to that point.

## Authenticating a WebSocket across domains

The API runs on a different domain from the site, and browsers increasingly refuse to send cookies across sites. The WebSocket accepts the session cookie when it's there, but it can't depend on it.

So creating a session also returns a small signed token: user ID, session ID and an expiry an hour out, signed with HMAC-SHA256. The browser puts it in the WebSocket URL. The server checks the signature with `hmac.compare_digest`, checks the expiry, and rejects the token if its session ID doesn't match the one in the URL. It's short-lived, bound to one session, and needs no database lookup to verify.

## Letting the model speak first

A small detail: in a real interview the interviewer opens. The bridge does that by putting a text message on the input queue as soon as the session starts, asking the model to greet the candidate and ask the first question. The same channel carries a system note two minutes before the end, telling the model to stop asking new questions and wrap up.

## What I'd change

The weakest link used to be the very start of the pipeline. The browser captured audio with `ScriptProcessorNode`, which is deprecated, and downsampled from the device rate (usually 48 kHz) to 16 kHz by picking every third sample, with no low-pass filter. That adds aliasing, and anything that hurts transcription quality hurts the grade. Capture has since moved to an `AudioWorklet` that resamples through a windowed-sinc low-pass filter.

What's still on the list is moving the API onto a subdomain of the site. Then the session cookie works everywhere, and the token fallback, along with the cookie warning it needs, can go.

If you want to hear it in practice, [AI Interviewer](https://ai-interviewer.akdasgupta.in) is free to try, and unlimited on your own Gemini key.

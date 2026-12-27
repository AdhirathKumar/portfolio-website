---
title: Prompt caching, semantic caching, and the simpler one I shipped
seoTitle: Prompt caching vs semantic caching for LLM apps
date: 2026-12-27
summary: Two kinds of LLM caching that are easy to mix up, and why the chatbot on this site uses a third. Repeated questions now come back in about 0.23 seconds.
tags: LLMs, Caching, FastAPI, PostgreSQL
category: general
---

The chatbot on this site suggests a few questions to get people started: who I am, what I've built, whether I'm open to new roles. Every click on one used to be a fresh model call, even though the answer barely changes. I wanted repeated questions answered from a cache, and I started out calling that "prompt caching".

That's the wrong name. Prompt caching is a different thing, and what I had in mind was semantic caching. I ended up shipping neither. Here's how the three compare.

| | What's saved | Does the model run? | What counts as a match |
| --- | --- | --- | --- |
| Prompt caching | The provider's processing of a prompt prefix | Yes, every time | An identical prefix |
| Semantic caching | Finished answers | Only on a miss | A question with a similar meaning |
| Exact-match caching | Finished answers | Only on a miss | The same wording |

## Prompt caching: cheaper input, new answer

Most LLM apps send the same long text at the start of every request: a system prompt, tool definitions, maybe a document. With prompt caching, the provider keeps its processing of that prefix and reuses it when the next request starts the same way. You pay less for those tokens, and the reply can start sooner.

The model still runs and still writes a new answer. Ask the same question twice and you pay for two answers.

On Gemini, [implicit caching](https://ai.google.dev/gemini-api/docs/caching) is on by default for 2.5 and newer models. Other providers let you mark what to cache. Either way, two rules decide whether it helps:

- **Put the stable part first.** The match runs from the start of the prompt, so a timestamp or username at the top changes everything after it.
- **The prefix has to be long enough.** The Gemini models listed in Google's docs today need at least 4,096 input tokens.

The second rule settles it for my chatbot. Its system prompt is roughly 1,700 tokens, so on its own it's too short to qualify.

## Semantic caching: match on meaning

Semantic caching saves the finished answer and skips the model when a similar question arrives. "Similar" is measured with embeddings, vectors that place text with related meanings close together:

```python
vector = embed(question)
match = nearest_saved_question(vector)

if match and match.similarity >= THRESHOLD:
    return match.answer

answer = ask_model(question)
save(vector, answer)
return answer
```

It can recognise that "Who is Adhirath?" and "Tell me about Adhirath" want the same answer. That's a real advantage when people phrase things freely, as they do in a support chat.

It has two costs. Every lookup needs an embedding call and a vector search, even when nothing matches. And similar isn't the same as equivalent. Take these two:

- Is he open to full-time work?
- Is he open to freelance work?

They share a topic and nearly every word, so they can land very close together. The answers are yes and no. Set the threshold too loose and the cache confidently returns the wrong one; too strict and it rarely matches at all. The right value depends on your questions, so it has to be tested on real ones.

## What I shipped: exact matching

The site suggests six questions as buttons and examples. Their wording never changes, so matching them doesn't take embeddings. It takes a hash.

The backend tidies the question first, ignoring case, extra spaces, curly apostrophes and closing punctuation. Then it hashes the result together with the system prompt and the model names:

```python
parts = json.dumps([SYSTEM_PROMPT, *MODELS, normalize_question(message)])
key = hashlib.sha256(parts.encode("utf-8")).hexdigest()
```

That key looks up a row in PostgreSQL. A table fits better than memory here because the backend runs on Cloud Run, where instances come and go and don't share memory.

Putting the prompt in the key takes care of invalidation. When I edit the prompt, every key changes, so the old answers are never matched again.

On the live site, the first ask of each suggested question took between 1.9 and 2.7 seconds. The two I repeated came back in about 0.23 seconds. That's a quick check rather than a benchmark, but the gap is easy to feel.

## Deciding what not to cache

The lookup was the easy part. Most of the thought went into what to leave out:

- **Follow-ups.** "Tell me more" means something different in every conversation. Mid-conversation, only the suggested questions can use the cache, because each makes sense on its own.
- **Answers written mid-conversation.** They can refer to what that visitor said earlier, so they're never saved for anyone else.
- **Incomplete answers.** If the model stopped for any reason other than finishing, the answer isn't saved. Neither are the backup replies used when every model is down.
- **Long questions.** Anything over 200 characters is probably a one-off, and more likely to contain something personal.

Saved answers expire after seven days. The question itself isn't stored, only the hash. And if the cache's own reads or writes fail, the chatbot asks the model as before.

## Which one to use

- **Long, repeated prompts:** prompt caching. It doesn't change what the model is asked, so there's little to lose, but check how your provider charges for cache writes.
- **The same questions in the same words:** exact matching. It's cheap, and a wrong match is very unlikely.
- **The same questions in many different words:** semantic caching, once you've tested the threshold on questions that look alike but need different answers.

They also stack: exact match first, then semantic, then a model call that benefits from prompt caching.

I may add the semantic step if it turns out people often rephrase the same questions. For now, the simple version covers the ones the site itself suggests.

To see it work, pick a suggested question on the [home page](/) and look at the trace below the answer. When the answer is a saved one, the model name starts with `cached:`. The chatbot's memory works differently, and I've written about that in [Stateless chat history with HMAC-signed tokens](/blog/stateless-chat-history-with-hmac-tokens).

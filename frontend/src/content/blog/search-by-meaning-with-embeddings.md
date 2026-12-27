---
title: Search by meaning with embeddings
seoTitle: Embeddings explained: build semantic search in Python
date: 2026-12-27
summary: Turn text into numbers that capture its meaning, then build a small search that finds the right answer even when no words match.
tags: LLMs, Embeddings, Python, Gemini API
category: general
series: genai
part: 4
---

Search your notes for "holiday" and you'll miss the one that says "two weeks off in July". Ordinary search matches letters. To match meaning, you need **embeddings**.

## Meaning as a position

An embedding is a list of numbers that represents a piece of text. A special model produces it, and it's trained so that texts with similar meanings get similar numbers.

Think of a map. Paris and Lyon are close together, and Tokyo is far away. Embeddings do the same for meaning: "holiday" and "time off" land near each other, and "invoice" lands somewhere else. A normal map has two directions. An embedding has hundreds or thousands, so there's room for many kinds of similarity.

## Measuring closeness

To compare two embeddings, people usually use **cosine similarity**. It checks how closely two lists of numbers point in the same direction. Close to 1 means very similar, and lower means less so.

You don't need to remember the formula. It's a few lines of code.

## Build a small search

This uses the same setup as [part 2](/blog/your-first-llm-api-call). Save it as `search.py`:

```python
import math

from google import genai

client = genai.Client()

DOCUMENTS = [
    "Staff get 25 days of paid leave each year.",
    "Expenses must be claimed within 30 days.",
    "The office is closed on public holidays.",
    "Laptops are replaced every four years.",
]


def embed(text: str) -> list[float]:
    result = client.models.embed_content(model="gemini-embedding-2", contents=text)
    return result.embeddings[0].values


def similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))


# Embed the documents once, before any search
INDEX = [(text, embed(f"title: none | text: {text}")) for text in DOCUMENTS]


def search(question: str, top: int = 2) -> list[tuple[float, str]]:
    vector = embed(f"task: search result | query: {question}")
    scored = [(similarity(vector, doc_vector), text) for text, doc_vector in INDEX]
    return sorted(scored, reverse=True)[:top]


if __name__ == "__main__":
    for score, text in search("How much holiday do I get?"):
        print(f"{score:.2f}  {text}")
```

The question says "holiday" and the best answer says "paid leave". A search for matching words would favour the line about public holidays. A search by meaning has a good chance of putting the right one first.

The odd prefixes, such as `task: search result | query:`, come from [Google's guide for this model](https://ai.google.dev/gemini-api/docs/embeddings). They tell it which text is a question and which is a document. Other embedding models have their own rules, so check the guide for yours.

## How it works

1. **Ahead of time**, turn every document into numbers and keep them.
2. **For each question**, turn the question into numbers too.
3. **Compare** it with every document, and return the closest.

Notice that no language model writes anything here. You get back your own text, unchanged.

## Three things to know

- **Use one model throughout.** Numbers from different embedding models can't be compared. If you switch, embed everything again.
- **Similar isn't the same as correct.** "You can cancel" and "You can't cancel" are about the same thing, so they can score close together.
- **There's always a closest match**, even for a question your documents don't cover. Look at the score, and at the text, before trusting it.

## With more documents

Comparing against everything is fine for thousands of short texts. Beyond that, people use a **vector database**, or an add-on such as `pgvector` for PostgreSQL, which finds close matches without checking every one.

## Try this

Replace `DOCUMENTS` with ten sentences from your own notes and search in different words from the ones you wrote. Then ask about something that isn't there, and compare the scores.

Next, you'll give these search results to a language model, so it can answer from your documents.

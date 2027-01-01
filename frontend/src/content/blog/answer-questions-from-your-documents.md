---
title: Answer questions from your own documents
seoTitle: What is RAG? Build it from scratch in Python
date: 2026-12-27
summary: Combine search with a language model so it answers from your text, shows where the answer came from, and admits when it doesn't know.
tags: LLMs, RAG, Python, Gemini API
category: general
series: genai
part: 5
---

A model knows nothing about your company handbook, and if you ask, it may invent something believable. The fix is simple: find the relevant text and put it in the prompt. Then the model reads the answer instead of guessing it.

This is called **retrieval-augmented generation**, or **RAG**. It's like letting someone bring notes to an exam.

## The three steps

1. **Retrieve:** search your documents for the parts that relate to the question.
2. **Augment:** add those parts to the prompt.
3. **Generate:** ask the model to answer using only them.

You built the first step in [part 4](/blog/search-by-meaning-with-embeddings).

## Put it together

Save this as `ask_docs.py`, next to `search.py`:

```python
from search import client, search

RULES = """Answer the question using only the numbered sources.
After each fact, give its source number in brackets, like [1].
If the sources don't contain the answer, say "I couldn't find that in the documents."
"""


def answer(question: str) -> str:
    results = search(question, top=2)
    sources = "\n".join(f"[{i}] {text}" for i, (_, text) in enumerate(results, start=1))

    interaction = client.interactions.create(
        model="gemini-helium",
        system_instruction=RULES,
        input=f"Sources:\n{sources}\n\nQuestion: {question}",
    )
    return f"{interaction.output_text}\n\n{sources}"


if __name__ == "__main__":
    print(answer("How much holiday do I get?"))
    print("---")
    print(answer("Can I bring my dog to work?"))
```

The first answer should mention 25 days and point to its source. The second should say it couldn't find the answer, because none of the documents mention dogs.

## Why those rules

- **"Using only the numbered sources"** asks the model to read, not to fall back on what it learned in training.
- **Source numbers** let a person check. An answer you can check is worth more than one you have to believe.
- **A way to say no** matters most. Without it, the model is pushed towards answering anyway.

These rules make invented answers less likely. They don't make them impossible, which is another reason to show the sources.

## Real documents are longer

Ours are one sentence each. A real handbook has hundreds of pages, so you split it into **chunks** first and embed each one.

- **Too small,** and a chunk loses its meaning: "This doesn't apply to contractors" is useless without the line before it.
- **Too big,** and the useful sentence is buried among others.

A few paragraphs per chunk, split at headings where possible, is a sensible place to start.

## When the answer is wrong

Work out which half failed before you change anything:

- **The right text wasn't found.** That's a search problem. Look at your chunks, or fetch more results.
- **The right text was found, but the answer is still wrong.** That's a prompt or model problem.

Printing the sources, as the code above does, tells you which it is. Many problems that look like the model's fault turn out to be the search.

## When you don't need this

If everything fits comfortably in the prompt, just put it there. The chatbot on this site does that: my background and projects are short enough to send with every question, so there's nothing to search.

RAG earns its place when you have too much text to send, or when it changes often.

## Keep private things private

Whatever you retrieve, the model can repeat. If some documents are only for some people, filter them **before** the search, using the logged-in user's permissions. Asking the model to keep a secret is not a security measure.

## Try this

Add a document that contradicts another, such as "Staff get 30 days of paid leave from 2027." Ask the question again. What does the model do, and what would you want it to do?

The search here is the simplest one that works. Next, you'll see how real systems make it better: vector databases, keyword search, and ways to combine them.

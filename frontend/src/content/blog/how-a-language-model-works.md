---
title: How a language model works
seoTitle: How do LLMs work? A beginner's guide
date: 2026-12-27
summary: Tokens, predicting the next word, and why a model can sound certain and be wrong. No maths needed.
tags: Beginner, LLMs
category: general
series: genai
part: 1
---

A language model does one thing: given some text, it predicts what comes next. Chatting, summarising and writing code all come from doing that very well, over and over.

This series starts there and ends with you building and testing a small AI agent. This part has no setup, just the ideas that explain most of what you'll see later.

## Predicting the next piece

Read this and notice what your mind does:

> The cat sat on the ...

You probably thought "mat". You weren't looking it up. You've seen enough sentences to know what's likely.

A language model does something similar. It gives every possible next piece a probability, picks one, adds it to the text, and repeats. A long answer is built one small piece at a time.

## Build a tiny one

You can make a very bad language model in a few lines of Python:

```python
import random
from collections import defaultdict

text = "the cat sat on the mat and the dog sat on the rug and the cat saw the dog"
words = text.split()

# For each word, remember every word that followed it
followers = defaultdict(list)
for current, following in zip(words, words[1:]):
    followers[current].append(following)

word = "the"
sentence = [word]
for _ in range(8):
    if not followers[word]:
        break
    word = random.choice(followers[word])
    sentence.append(word)

print(" ".join(sentence))
```

Run it a few times. You'll get things like "the cat sat on the dog sat on the". It sounds a little like English, and it has no idea what a cat is.

Real models differ in two big ways. They look at all the text so far instead of only the last word, and they learned from an enormous amount of writing. The task is still to predict what comes next.

## Tokens

Models don't read whole words. They read **tokens**, which are pieces of text: sometimes a word, sometimes part of one. Google's rule of thumb for Gemini is that 100 tokens is about 60 to 80 English words.

Tokens matter for two practical reasons:

- **Cost.** You usually pay per token, both for what you send and for what you get back.
- **Limits.** A model can only consider so many tokens at once. That limit is called the **context window**.

## Where the knowledge comes from

During **training**, the model reads huge amounts of text and is adjusted, again and again, to predict it better. Facts, grammar and style all end up mixed into its numbers.

Then training stops. By itself, the model knows nothing about what happened afterwards, and nothing about your private files. It also doesn't remember you between separate requests. When a chatbot seems to remember, it's because the earlier messages are sent again each time.

## Why it can be confidently wrong

The model aims for text that's likely, and likely isn't the same as true. If you ask about something it barely saw in training, it can still produce a smooth, believable answer. This is called a **hallucination**.

It has no reliable alarm that goes off when this happens, so a sure tone tells you very little. For anything that matters, check the answer or give the model the facts to work from. You'll do that in part 5.

## Why the answer changes

Ask the same question twice and the wording often differs, because the model picks from likely options rather than always taking the top one. That's useful for writing and awkward for testing, which is why part 10 is about testing.

## Try this

Give the tiny model more text, such as a few paragraphs from something you've written. Does it get better? Then change it to look at the last **two** words instead of one. The sentences should improve, but it will also start copying your text. Why do you think that is?

Next, you'll call a real model from your own code.

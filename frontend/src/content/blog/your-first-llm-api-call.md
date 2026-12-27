---
title: Make your first LLM API call
seoTitle: Your first LLM API call in Python (free Gemini key)
date: 2026-12-27
summary: Get a free Gemini API key, write a few lines of Python, and get an answer from a language model in your own program.
tags: Beginner, Python, Gemini API
category: general
series: genai
part: 2
---

[Part 1](/blog/how-a-language-model-works) covered what a language model does. This part does the same thing a chatbot does, from your own code: send some text to a model and print what comes back. Everything else in this series builds on that one step.

You need Python installed and a Google account. You don't need any machine learning.

## What an API call is

An API is a way for one program to ask another for something. Here, your program sends a message over the internet to a computer running the model, and the model's answer comes back as text. That round trip is the API call.

The model isn't on your laptop, so your laptop doesn't need to be powerful.

## Get a key

An API key is a password for your program. It tells Google who is making the request.

1. Open [Google AI Studio](https://aistudio.google.com/api-keys) and sign in.
2. Copy the key it created for you, or choose **Create API key**.

Treat it like a password. Don't paste it into your code, and don't upload it to GitHub, because anyone who finds it can use it as you. Put it in an environment variable instead, which is a value your terminal hands to the programs you run.

On macOS or Linux:

```bash
export GEMINI_API_KEY="your-key-here"
```

On Windows, in PowerShell:

```powershell
$env:GEMINI_API_KEY = "your-key-here"
```

This lasts until you close the terminal window, so run your program from the same one.

## Install the library

```bash
pip install -U google-genai
```

This is Google's Python library for Gemini. It handles the networking for you.

## Make the call

Save this as `first_call.py`:

```python
from google import genai

client = genai.Client()

interaction = client.interactions.create(
    model="gemini-helium",
    input="Explain what an API is in one sentence.",
)

print(interaction.output_text)
```

Then run it:

```bash
python first_call.py
```

After a moment, you should see a sentence written by the model. Run it again and the wording will probably change, because the model writes a new answer each time.

## What each part does

- **`genai.Client()`** sets up the connection. It finds your key in `GEMINI_API_KEY` by itself, which is why the key isn't in the code.
- **`model`** says which model should answer. `gemini-helium` has a free tier at the time of writing. If that name stops working, pick a current one from [Google's pricing page](https://ai.google.dev/gemini-api/docs/pricing).
- **`input`** is your message, usually called the prompt.
- **`output_text`** is the answer, as an ordinary Python string. You can print it, save it or pass it to another function.

## If it doesn't work

- **A missing or invalid key error:** the terminal running the program doesn't have the variable. Set it again in that same window.
- **`No module named 'google'`:** the library was installed for a different copy of Python. Try `python -m pip install -U google-genai`.
- **A 429 error:** you've sent too many requests for your limit. Wait a little and try again.

By default, Google stores these requests so that a conversation can be continued later. Don't send anything private while you're experimenting.

## Try this

Change the `input` to a question about today: "What is today's date?" The model may refuse, or it may guess. Either way it can't check, because all it has is the text you sent and what it learned in training.

That limit is the reason agents exist, and you'll build one later in this series. First, the next part covers how to get better answers by asking better.

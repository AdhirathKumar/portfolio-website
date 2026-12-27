---
title: What a tool is
seoTitle: What is function calling? AI agent tools explained
date: 2026-12-27
summary: A tool is an ordinary function plus a description the model can read. The surprise is that the model never runs it. Your code does.
tags: Beginner, AI agents, Function calling
category: general
series: genai
part: 7
---

[Part 6](/blog/what-is-an-ai-agent) described an agent as a model, some tools and a loop. This part is about the tools, and one fact that makes the rest much easier to follow:

**The model never runs a tool. It asks, and your code decides whether to do it.**

## A function and a description

A tool has two halves. The first is a normal function, with nothing about AI in it:

```python
from datetime import date

def days_until(target_date: str) -> dict:
    today = date.today()
    target = date.fromisoformat(target_date)
    return {"today": today.isoformat(), "days": (target - today).days}
```

The second is a description of that function, written for the model:

```python
DAYS_UNTIL = {
    "type": "function",
    "name": "days_until",
    "description": "Counts the days from today until a date. Use it for any question about how far away a date is.",
    "parameters": {
        "type": "object",
        "properties": {
            "target_date": {
                "type": "string",
                "description": "The date to count to, as YYYY-MM-DD, e.g. 2030-12-31",
            },
        },
        "required": ["target_date"],
    },
}
```

The model only sees the second half. It never sees your Python. Think of a restaurant: the menu tells you what you can order, and the cooking happens in a kitchen you can't see.

## What the model sends back

When you include that description with a question, the model has a choice. It can answer in text, or it can send back a request like this:

```json
{
  "type": "function_call",
  "id": "abc123",
  "name": "days_until",
  "arguments": { "target_date": "2030-12-31" }
}
```

Nothing has happened yet. This is only a message saying "please run `days_until` with this date". The model turned "New Year's Eve 2030" into `2030-12-31` because the description asked for that format.

Your code then does three things:

1. Reads the name and arguments.
2. Runs the matching function.
3. Sends the result back, with the same `id` so the model knows which request it answers.

The model reads the result and writes the final answer. You'll also see this called **function calling**, which is the same idea.

## The description does the work

The model picks a tool by reading its name and description, so vague wording leads to bad choices. Compare:

- **Vague:** "Date function."
- **Clear:** "Counts the days from today until a date. Use it for any question about how far away a date is."

The clear one says what it does and when to use it. The same goes for parameters: give the format and an example, as in `YYYY-MM-DD, e.g. 2030-12-31`.

## Because your code runs it, you're in control

The model can only ask, so every request passes through code you wrote. That's where safety belongs:

- **Check the arguments.** The model can get them wrong, just as a person can mistype a form.
- **Start with tools that only read.** Looking up a date can't break anything. Deleting a file can.
- **Ask a person first** before anything that spends money, sends a message or can't be undone.

## Try this

Pick something a model can't know by itself, such as the files in a folder or the weather outside. Write only the description half: a name, one or two sentences on when to use it, and its parameters. Then ask yourself whether a new colleague could use it correctly from that alone. If they couldn't, the model may struggle too.

In the next part, you'll connect both halves and run it.

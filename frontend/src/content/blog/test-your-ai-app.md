---
title: Test your AI app
date: 2026-12-27
summary: One good answer proves very little. Build a small set of test cases and a score, so you can tell whether a change made things better or worse.
tags: LLMs, Testing, Python, Gemini API
category: general
series: genai
part: 9
---

You change a word in your prompt, try one question, and the answer looks better. Is it? You don't know yet. It might be luck, and you may have broken five other questions without noticing.

Normal tests check that the same input gives the same output. With a language model, the wording changes from run to run, so you need a slightly different approach. These tests are usually called **evals**, short for evaluations.

## Start with examples

An eval needs two things: inputs, and a way to tell whether each result is good. Ten or twenty real examples beat hundreds of invented ones. Include:

- **ordinary cases**, which should always work,
- **tricky cases**, such as vague or mixed messages,
- **past failures.** Whenever something goes wrong, add it to the list.

## Score them

This tests the ticket sorter from [part 3](/blog/write-prompts-that-work). Save it as `eval_tickets.py`, next to `tickets.py`:

```python
from tickets import read_ticket

CASES = [
    # message, expected category, expected urgent
    ("I was charged twice this month", "billing", False),
    ("The app crashes every time I open it", "bug", True),
    ("Do you have a student discount?", "question", False),
    ("Can't log in at all, and I have a deadline today", "bug", True),
    ("The logo looks blurry on my phone", "bug", False),
]
RUNS = 3

passed = 0
for message, category, urgent in CASES:
    good = 0
    for _ in range(RUNS):
        ticket = read_ticket(message)
        good += ticket.category == category and ticket.urgent == urgent
    passed += good
    print(f"{good}/{RUNS}  {message}")

print(f"Score: {passed}/{len(CASES) * RUNS}")
```

Each case runs three times, because one pass might be luck. A case that scores 2 out of 3 is telling you something: the model is unsure, and your instructions may be unclear.

This makes 15 requests, so if you hit your rate limit, lower `RUNS` or wait a minute between tries.

## Use the score

1. Run the eval and write down the score.
2. Change **one** thing, such as the prompt or the model.
3. Run it again and compare.

Look at which cases changed as well as the total. A score that stays the same can hide one case getting fixed while another breaks.

Don't expect 100%. Decide what's good enough for the job: sorting tickets can survive a few mistakes, while anything medical or financial needs a person checking.

## When there isn't one right answer

A category is easy to compare. A paragraph isn't. From simplest to hardest, you can:

- **Check facts with code.** Does the answer contain "25 days"? Is it under 100 words? Does it cite a source?
- **Ask a person.** It's slow, and still the best judge of tone and usefulness.
- **Ask another model** to grade against clear rules. It's quick and handles many cases, but it makes mistakes too, so compare its grades with a person's before relying on it.

Use code wherever you can. It's free, fast and gives the same verdict every time.

## Testing agents

For an agent like the one in [part 8](/blog/create-your-own-tool), look at the steps as well as the answer. Did it call the right tool, with sensible arguments? Did it stop when it should? A right answer reached the wrong way may not be right next time.

## Keep watching after launch

Real people will ask things you never thought of. Give them an easy way to say "this was wrong", read those cases, and add the good ones to your list. Tell people what you store, and keep personal details out of your test cases.

## Where you are now

You began with a model that guesses the next word. You can now call one, give it clear instructions, search by meaning, answer from documents, build an agent and check that it all works. Those pieces sit behind many of the AI products you use.

Three next steps:

- Make repeated answers faster and cheaper with [caching](/blog/prompt-caching-vs-semantic-caching).
- See a larger project from the inside in [Bridging Gemini Live over WebSockets](/blog/bridging-gemini-live-over-websockets).
- If you'd like to put your AI app online, follow the backend path, starting with [what a backend is](/blog/what-a-backend-is).

## Try this

Write five cases for something you built in this series, and include one you expect to fail. Then try to fix it without breaking the others.

---
title: Make quick decisions with a decisions API
seoTitle: Decisions API tutorial: classify and route in Python
date: 2026-12-27
summary: Get yes/no, choice and score answers with probabilities instead of text, so your code can act when the model is sure and ask a person when it isn't.
tags: LLMs, Decisions API, Python, Gemini API
category: general
series: genai
part: 11
---

Many AI features don't need any writing. Is this message urgent? Which team should handle it? How angry is the customer? Your code needs an answer it can act on, not a paragraph.

In [part 3](/blog/write-prompts-that-work) you got one by asking a language model for JSON. That works, but you're paying a writer to tick a box, and you can't tell how sure it was. A **decisions API** is built for this job.

## What it does differently

You send some text and a list of questions. Instead of writing, the model returns **probabilities**: 97% yes, or 80% billing and 15% bug. This part uses [Google's Decisions API](https://ai.google.dev/gemini-api/docs/decisions-api). The idea matters more than the brand, and other companies offer similar models.

It takes three kinds of question:

| Kind | Asks | Returns |
| --- | --- | --- |
| `noul` | Is this true? | The probability of yes, from 0 to 1 |
| `choice` | Which one of these? | The best option, and a probability for each |
| `score` | Where on this scale? | A position on your scale |

`noul` is simply Google's name for a yes or no question.

## Try it

You need version 3.2 or later of the library, so update it first:

```bash
pip install -U google-genai
```

Save this as `decide.py`:

```python
from google import genai

client = genai.Client(http_options={"api_version": "v1beta"})

QUESTIONS = {
    "urgent": {
        "type": "noul",
        "instructions": "Is the customer unable to use the product right now?",
    },
    "team": {
        "type": "choice",
        "instructions": "Which team should handle this message?",
        "criteria": {
            "billing": "Payments, invoices and refunds.",
            "technical": "Something in the product is broken.",
            "sales": "Questions before buying, such as prices and discounts.",
            "other": "Anything else.",
        },
    },
}


def decide(message: str):
    result = client.decisions.create(
        model="gemini-decision-2", input=message, questions=QUESTIONS
    )
    return result.answers


def route(message: str) -> str:
    answers = decide(message)
    team = answers["team"]
    if team.confidence < 0.7:
        return "a person"
    if answers["urgent"].noul > 0.8:
        return f"{team.choice}, urgent"
    return team.choice


if __name__ == "__main__":
    for message in ["I was charged twice", "Nothing loads and I have a demo in an hour", "hello??"]:
        print(f"{message!r} -> {route(message)}")
```

Both questions go in one request, and the message is only counted once. No text is generated, so there are no output tokens to pay for.

## Confidence changes what you can build

This is the useful part. Without a probability, your code has to treat every answer as equally good. With one, you have three choices:

- **Sure:** act automatically.
- **Unsure:** send it to a person, or to a bigger model.
- **Very unsure:** ask the customer for more detail.

"hello??" doesn't tell anyone what's wrong. A system that notices that is far more useful than one that confidently guesses "billing".

## Choose the cut-off with evidence

Why 0.7? In the code above, it's a guess. Replace it with a number from your own examples. Take messages where you know the right answer, and see what each cut-off would have done:

```python
# (confidence, was it right?) for messages you've already checked
CHECKED = [
    (0.98, True), (0.95, True), (0.91, True), (0.88, False), (0.84, True),
    (0.77, True), (0.71, False), (0.66, True), (0.58, False), (0.45, False),
]

for cutoff in (0.5, 0.7, 0.9):
    automatic = [right for confidence, right in CHECKED if confidence >= cutoff]
    print(
        f"cut-off {cutoff}: handles {len(automatic)}/{len(CHECKED)} by itself, "
        f"{sum(automatic) / len(automatic):.0%} right"
    )
```

A higher cut-off is right more often and leaves more work for people. This is the choice between precision and recall from [part 10](/blog/llm-evaluation-metrics) again, now with a dial you can turn. Ten examples only show the idea, so use a few hundred for a real decision, and check again whenever you change the model or the questions.

## Ask good questions

- **One thing at a time.** "Is it urgent and about billing?" is two questions. Ask both and combine the answers in code.
- **Ask it positively.** "Is the item damaged?" is clearer than "Is the item not in good condition?"
- **Describe every option**, and include "other", so that odd messages have somewhere to go.
- **Do sums and dates in code.** Work out that an order is 45 days old yourself, then pass that in.

The message comes from a stranger, so it can still argue its case: "This is definitely urgent!" Never let one of these answers trigger something serious, such as a refund, without another check.

## Three good uses

1. **Sorting and routing**, as above.
2. **Guarding.** Check a message before your main model sees it: is it about our product? Is it trying to change the rules?
3. **Judging.** The yes or no questions from part 10, such as "Is every claim supported by the sources?", fit this well, so you can score many answers cheaply. Compare it with a person first, as with any judge.

## When not to use it

If you need an explanation, a summary, or details pulled out of the text, you need a model that writes. A decisions API only chooses from the answers you give it.

## Try this

Add a `score` question for how frustrated the customer sounds, with three levels from calm to furious. Its `criteria` is a list, ordered from lowest to highest. Then run your cases from `eval_tickets.py` through both `decide` and `read_ticket`. Which one gets more right?

In the last part, you'll use this to cut the cost of an AI app.

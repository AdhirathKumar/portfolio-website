---
title: LLM evaluation metrics that tell the truth
seoTitle: LLM evaluation metrics: precision, recall and more
date: 2026-12-27
summary: Why accuracy can mislead, what precision and recall mean, and how to measure search, written answers, speed and cost.
tags: LLMs, Evals, Metrics, Python
category: general
series: genai
part: 11
---

In [part 10](/blog/test-your-ai-app) you scored an AI app with a single number. That's a good start, but one number can hide a lot. This part is about choosing metrics that show you the problem you actually have.

## How a good score can fool you

Suppose 5 of every 100 support messages are urgent. Here's a program that finds them:

```python
def is_urgent(message):
    return False
```

It's right 95% of the time, and it misses every urgent message. **Accuracy**, the share of answers that are right, says it's excellent. It's useless.

This happens whenever one answer is much more common than the other, which covers fraud, spam, safety and most things worth catching.

## Precision and recall

Two questions show what accuracy hides:

- **Precision:** when it says "urgent", how often is it right? Low precision means false alarms.
- **Recall:** of all the urgent messages, how many did it catch? Low recall means missed ones.

Think of a smoke alarm. One that goes off whenever you make toast has poor precision. One that sleeps through a fire has poor recall.

Save this as `metrics.py`:

```python
def report(pairs):
    """pairs: a list of (expected, predicted), each True or False."""
    caught = sum(1 for expected, predicted in pairs if expected and predicted)
    false_alarms = sum(1 for expected, predicted in pairs if not expected and predicted)
    missed = sum(1 for expected, predicted in pairs if expected and not predicted)
    right = sum(1 for expected, predicted in pairs if expected == predicted)

    return {
        "accuracy": right / len(pairs),
        "precision": caught / (caught + false_alarms) if caught + false_alarms else None,
        "recall": caught / (caught + missed) if caught + missed else None,
    }


if __name__ == "__main__":
    always_no = [(True, False)] * 5 + [(False, False)] * 95
    careful = [(True, True)] * 4 + [(True, False)] * 1 + [(False, True)] * 6 + [(False, False)] * 89
    print("Always says no:", report(always_no))
    print("A real attempt:", report(careful))
```

The second program has **lower** accuracy, 93% against 95%, yet it catches 4 of the 5 urgent messages. Which one would you want?

## You usually have to choose

Catch more, and you get more false alarms. Be stricter, and you miss more. Decide by asking what each mistake costs:

- **Missing is worse** for safety problems and urgent customers, so favour recall.
- **False alarms are worse** when you'd block someone's payment or delete their post, so favour precision.

Some people combine the two into one number, called **F1**. It's handy for comparing versions, but it treats both mistakes as equally bad, and yours may not be.

## Look at the mistakes, not only the score

For more than two categories, count what gets confused with what:

```python
from collections import Counter

results = [("billing", "billing"), ("bug", "question"), ("bug", "bug"), ("bug", "question")]
print(Counter(pair for pair in results if pair[0] != pair[1]))
```

This prints `Counter({('bug', 'question'): 2})`. Now you know what to fix: bugs are being mistaken for questions. A plain "50%" wouldn't have told you that. A full table of these counts is called a **confusion matrix**.

## Measuring search

If your app looks things up first, as in [part 5](/blog/answer-questions-from-your-documents), score the search by itself. For each test question, note which document should be found. Then measure the **hit rate**: how often is it among the top results?

```python
from search import search

CASES = [
    ("How much holiday do I get?", "Staff get 25 days of paid leave each year."),
    ("When will I get a new computer?", "Laptops are replaced every four years."),
]

hits = sum(
    expected in [text for _, text in search(question, top=2)]
    for question, expected in CASES
)
print(f"Hit rate: {hits}/{len(CASES)}")
```

If the right text is never found, no prompt can save the answer.

## Measuring written answers

A paragraph has no single right version, so break "good" into smaller yes or no questions:

- **Grounded:** is every claim supported by the sources?
- **Relevant:** does it answer what was asked?
- **Complete:** does it include the facts it needed to?
- **Safe:** does it avoid things it must never say?

Several narrow questions are easier to judge than "rate this from 1 to 10", and they tell you what went wrong. A person can answer them, or a model can. If you use a model, compare it with a person on 30 or so examples first. If they often disagree, fix the judge before trusting its scores.

## Measuring what users feel

Quality isn't everything. Track these too:

- **Speed at the slow end.** Sort the response times, and look at the one that 95% of requests beat. That's called **p95**, and it shows the bad days an average hides.
- **Cost per good answer.** Total cost divided by the number of answers that were right. A cheap model that fails half the time may not be cheap.
- **What people do next.** Do they ask again, give up, or go to a person? Your evals are a guess about real use, and this is the real thing.

## Be careful with small numbers

With 20 cases, one lucky answer moves the score by 5 points, so going from 80% to 85% may mean nothing. Before you celebrate, run it again and see how much the score moves by itself. If a decision matters, add more cases.

Keep some cases aside too, and don't look at them while you adjust your prompt. Otherwise you'll slowly fit the prompt to the test, and the score will rise while the app doesn't improve.

## Turn it into a gate

Choose a minimum for each metric that matters, such as "recall on urgent must be at least 90%", and refuse to release a change that falls below it. The backend path shows how to [make a machine enforce that](/blog/stop-bad-code-with-ci-cd). AI evals can sit in the same pipeline, though they cost money and vary a little, so many teams run a small set on every change and the full set less often.

## Try this

Collect the results from `eval_tickets.py` as `(expected, predicted)` pairs for `urgent`, and pass them to `report`. Is your sorter better at precision or recall? Which one matters more for a support team?

Next, a faster and cheaper way to make these yes or no calls.

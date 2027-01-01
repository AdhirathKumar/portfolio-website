---
title: Cut the cost of an AI app
seoTitle: LLM cost optimization: 7 ways to spend less
date: 2026-12-27
summary: Work out what each request costs, then bring it down without losing quality: shorter prompts, routing, caching and batch jobs.
tags: LLMs, Cost optimization, Python, Gemini API
category: general
series: genai
part: 13
---

An AI feature that costs a fraction of a cent feels free. Then ten thousand people use it every day. This part shows where the money goes and how to spend less, without making the answers worse.

## Know what you're paying for

You pay per **token**, and there are usually four kinds:

- **Input:** everything you send, including the rules, the documents and the earlier conversation.
- **Cached input:** repeated input the provider has already processed, at a large discount.
- **Output:** what the model writes. This often costs several times more per token than input.
- **Thinking:** some models reason before answering. You may not see that text, but it's usually billed as output.

## Measure one request

Every response says what it used. Save this as `cost.py`:

```python
from google import genai

client = genai.Client()

# US dollars per million tokens. Check your model's current prices before relying on these.
PRICES = {"input": 1.50, "cached": 0.075, "output": 7.50}


def cost(usage) -> float:
    cached = usage.total_cached_tokens or 0
    fresh = (usage.total_input_tokens or 0) - cached
    written = (usage.total_output_tokens or 0) + (usage.total_thought_tokens or 0)
    dollars = (
        fresh * PRICES["input"] + cached * PRICES["cached"] + written * PRICES["output"]
    )
    return dollars / 1_000_000


if __name__ == "__main__":
    interaction = client.interactions.create(
        model="gemini-helium", input="Explain what a database is in one sentence."
    )
    print(interaction.output_text)
    print(interaction.usage)
    print(f"${cost(interaction.usage):.6f}")
```

Prices change, so look up yours on the [pricing page](https://ai.google.dev/gemini-api/docs/pricing). In a real app, save this number with every request, along with which feature it was for. The most expensive feature is often not the one you'd guess.

## Do the sum before you optimise

Imagine a support assistant that handles 10,000 messages a day. Each one sends 2,000 tokens and gets 300 back. At the prices above:

| | Tokens a day | Cost a day |
| --- | --- | --- |
| Input | 20 million | $30.00 |
| Output | 3 million | $22.50 |
| **Total** | | **$52.50** |

That's about $1,600 a month. Now you can see that input is the bigger half here, so shortening the prompt matters more than shortening the answers. Your own numbers may say the opposite.

## Seven ways to spend less

Start at the top. The early ones are easier and carry less risk.

**1. Send less.** Remove rules that don't change anything, fetch three documents instead of ten, and summarise long conversations rather than resending all of them.

**2. Ask for less.** "Answer in two sentences" saves money and often improves the answer.

**3. Turn down the thinking.** Simple tasks rarely need deep reasoning. On Gemini you can set it for each request:

```python
interaction = client.interactions.create(
    model="gemini-helium",
    input="Translate 'good morning' into Hindi.",
    generation_config={"thinking_level": "low"},
)
```

**4. Reuse your prompt.** Put the parts that never change first and the user's message last, so the provider can recognise the repeated start and charge less for it. This is **prompt caching**. It often only applies above a minimum length, and some providers charge for saving the prompt, so check the rules for your model.

**5. Reuse whole answers.** If many people ask the same thing, save the answer and skip the model. That's what this site's chatbot does, and I explain the choices in [the caching post](/blog/prompt-caching-vs-semantic-caching).

**6. Wait for a discount.** If nobody is waiting, such as for a nightly report, use a batch service. Google's costs half the normal price, in return for results that can take up to 24 hours.

**7. Use a smaller model.** Many tasks don't need the biggest one. Try the small one first, and let your evals tell you whether it's good enough.

## Send each request to the cheapest thing that can handle it

This is often the biggest saving. Not every message needs a language model, and a cheap decision can pick out the ones that do. Using `decide.py` from [part 12](/blog/decisions-api-for-ai-apps):

```python
from google import genai

from decide import client as decisions

client = genai.Client()

READY_ANSWERS = {
    "opening_hours": "We're open 9am to 5pm, Monday to Friday.",
    "reset_password": "Choose 'Forgot password' on the login page and follow the email.",
}

QUESTION = {
    "topic": {
        "type": "choice",
        "instructions": "What is the customer asking about?",
        "criteria": {
            "opening_hours": "When we are open.",
            "reset_password": "They can't log in because of a forgotten password.",
            "other": "Anything else, or more than one thing.",
        },
    }
}


def reply(message: str) -> str:
    result = decisions.decisions.create(
        model="gemini-decision-2", input=message, questions=QUESTION
    )
    topic = result.answers["topic"]
    if topic.confidence >= 0.9 and topic.choice in READY_ANSWERS:
        return READY_ANSWERS[topic.choice]

    interaction = client.interactions.create(
        model="gemini-helium",
        system_instruction="You are a support assistant. Answer in at most three sentences.",
        input=message,
    )
    return interaction.output_text


if __name__ == "__main__":
    print(reply("what time do you close?"))
    print(reply("My export has the wrong dates and I need it for a meeting"))
```

Go back to the 10,000 messages. A decision model at $0.10 per million input tokens would read all of them, even at 2,000 tokens each, for $2 a day. If it can handle 40% with a ready answer, the rest cost $31.50:

| | Cost a day |
| --- | --- |
| Everything to the big model | $52.50 |
| Decide first, 40% answered directly | $33.50 |

That's 36% less, and those customers get an instant answer that a person has checked. The 40% is made up for this example, so measure your own.

The same pattern works with two models: send easy requests to a small one, and hard or uncertain ones to a big one.

## Don't save money on wrong answers

A saving that lowers quality moves the cost somewhere else, usually to your customers or your support team. So check every change against the evals from [part 10](/blog/test-your-ai-app), and compare **cost per good answer**:

- Big model: $52.50 for 9,500 good answers is **$0.0055 each**.
- Small model: $20 for 6,000 good answers is **$0.0033 each**, but 4,000 customers got a bad one.

The small model wins on paper. Whether it wins for real depends on what a bad answer costs you.

## Protect yourself from surprises

- **Set a budget and an alert** with your provider before launch.
- **Limit each user**, so one person or one bug can't use up the month's money.
- **Limit your agents.** Every step sends the conversation again, so an agent stuck in a loop gets expensive fast. The `max_steps` from [part 9](/blog/create-your-own-tool) is a cost control too.
- **Limit retries.** Trying again forever when something fails costs money as well as time.

## Where you are now

You began with a model that guesses the next word. You can now call one, give it clear instructions, search by meaning, answer from documents, build an agent, measure whether it works, and keep the bill under control. Those pieces sit behind many of the AI products you use.

Two next steps:

- See a larger project from the inside in [Bridging Gemini Live over WebSockets](/blog/bridging-gemini-live-over-websockets).
- If you'd like to put your AI app online, follow the backend path, starting with [what a backend is](/blog/what-a-backend-is).

## Try this

Take something you built in this series and work out what 10,000 uses would cost. Choose one idea from the list, apply it, and run your evals before and after. Did the cost go down, and did the score stay the same?

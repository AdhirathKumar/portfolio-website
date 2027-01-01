---
title: What an AI agent is
seoTitle: What is an AI agent? Explained simply
date: 2026-12-27
summary: An agent is a language model in a loop, able to take actions and look at the results. Here's what that means, without the hype.
tags: Beginner, AI agents
category: general
series: genai
part: 7
---

In [part 2](/blog/your-first-llm-api-call) you sent a model some text and got text back. That's all a language model does on its own. It can't check today's date, open a file or send an email. It writes.

An agent is what you get when you give the model a way to act, and let it keep going until the job is done.

## One question, two ways

Suppose you ask: "How many days until 31 December 2030?"

**A single model call** answers straight away. But the answer depends on today's date, which the model doesn't know. It may say so, or it may give you a confident wrong number.

**An agent** can do this instead:

1. The model reads the question and works out that it needs today's date.
2. It asks for a small piece of code that can look at the calendar.
3. Your program runs that code and gives the model the result.
4. The model uses the result to write the answer.

The model is the same in both cases. What changed is what's around it.

## The three parts

- **A model**, which decides what to do next.
- **Tools**, which are actions the model is allowed to ask for. Looking up a date is one. Searching the web or reading a file are others.
- **A loop**, which runs the tool, shows the model what happened, and asks what's next.

The loop is the part people tend to miss, and it's short. In rough Python:

```python
while True:
    reply = ask_model(conversation, tools)

    if not reply.wants_a_tool:
        return reply.text          # finished

    result = run(reply.tool_request)
    conversation.append(result)    # let the model see what happened
```

This is a sketch, so it won't run as it is. You'll write a real version in part 9.

## Who's in charge of the steps?

In ordinary code, you decide the steps in advance: do A, then B, then C. In an agent, the model picks the next step based on what it has seen so far. It might need one tool, or four, or none.

That's useful when you can't predict the steps. It's also why agents are harder to trust. They can choose the wrong tool, misread a result, or go round in circles. Real agents have limits for this: a maximum number of steps, a short list of allowed tools, and a person's approval before anything that can't be undone.

## When you don't need one

If you already know the steps, write them as normal code. It's cheaper, faster and easier to fix.

| Task | What fits |
| --- | --- |
| Summarise this email | One model call |
| Summarise every new email at 9am | Normal code that makes one model call per email |
| Find out why this order is late and draft a reply | An agent, because the steps depend on what it finds |

The chatbot on this site isn't an agent, for example. It answers from information it's given up front, and it has no tools to call.

## Try this

Think of a small job you did on a computer this week. Write down each step, then mark the ones where you had to look at something before deciding what to do next. Those are the steps where an agent might help. If there aren't any, a plain script will do.

Next, a closer look at the part that lets a model act: tools.

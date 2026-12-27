---
title: Create your own tool
date: 2026-12-27
summary: Connect a Python function to a language model and write the loop around it. By the end you'll have a small working agent.
tags: Beginner, AI agents, Python, Gemini API
category: general
series: agents
part: 4
---

This is where the pieces meet. You have an API call from [part 1](/blog/your-first-llm-api-call), the loop from [part 2](/blog/what-is-an-ai-agent) and a tool from [part 3](/blog/what-is-a-tool). Put together, they make a small agent that can answer something a model can't answer alone: how many days until a date.

You need the setup from part 1: the `google-genai` library, and your key in `GEMINI_API_KEY`.

## The whole program

Save this as `agent.py`:

```python
import json
from datetime import date

from google import genai

MODEL = "gemini-helium"
client = genai.Client()


# 1. The function: ordinary Python
def days_until(target_date: str) -> dict:
    today = date.today()
    target = date.fromisoformat(target_date)
    return {"today": today.isoformat(), "days": (target - today).days}


# 2. The description: what the model sees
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

# The only functions the model is allowed to ask for
FUNCTIONS = {"days_until": days_until}


# 3. Run one request from the model
def run_tool(call) -> dict:
    print(f"  [tool] {call.name}({call.arguments})")
    function = FUNCTIONS.get(call.name)
    if function is None:
        return {"error": f"There is no tool called {call.name}"}
    try:
        return function(**call.arguments)
    except Exception as error:
        return {"error": str(error)}


# 4. The loop
def ask(question: str, max_steps: int = 5) -> str:
    interaction = client.interactions.create(
        model=MODEL, input=question, tools=[DAYS_UNTIL]
    )

    for _ in range(max_steps):
        calls = [step for step in interaction.steps if step.type == "function_call"]
        if not calls:
            return interaction.output_text

        results = [
            {
                "type": "function_result",
                "name": call.name,
                "call_id": call.id,
                "result": [{"type": "text", "text": json.dumps(run_tool(call))}],
            }
            for call in calls
        ]
        interaction = client.interactions.create(
            model=MODEL,
            input=results,
            tools=[DAYS_UNTIL],
            previous_interaction_id=interaction.id,
        )

    return "I stopped because this was taking too many steps."


print(ask("How many days until New Year's Eve 2030?"))
```

Run it:

```bash
python agent.py
```

You should see a line starting with `[tool]`, then an answer. That line is the moment the model asked and your code did the work.

## How the loop works

- **The first call** sends the question along with the tool's description.
- **`interaction.steps`** lists what the model did. If none of the steps is a `function_call`, the model has finished, and `output_text` is the answer.
- **`run_tool`** looks the name up in `FUNCTIONS`. A name that isn't there can't run, so that dictionary is your list of what's allowed.
- **`call_id`** links each result to the request it answers. The model can ask for several at once.
- **`previous_interaction_id`** continues the same conversation, so you don't have to send the question again.
- **`max_steps`** stops a confused model from looping forever. Every step is a paid or rate-limited call, so always set a limit.

## Let the model see errors

Notice that `run_tool` returns errors instead of crashing. If the model sends a date like `2030-02-31`, Python complains, and the message goes back as the result. The model can read it, fix the date and try again, or explain the problem to the user.

## Add a second tool

Adding another tool takes three steps:

1. Write the function.
2. Write its description.
3. Add it to `FUNCTIONS`, and to the `tools` list in both calls.

Try one that needs no internet, such as `list_files(folder)` to list what's in a folder. Then ask a question that needs both: "Which files are in my notes folder, and how many days until 31 December 2030?" The loop doesn't change. It already handles any number of tools.

Keep to tools that only read things while you're learning. Before you add one that changes something, make it ask you first.

## Where to go next

You've built an agent: a model, a tool and a loop. Bigger ones add more tools, better error handling and ways to check the results, but the shape is the same.

If you'd like to see how this looks in a real project, [Bridging Gemini Live over WebSockets](/blog/bridging-gemini-live-over-websockets) covers a voice interviewer, and [Prompt caching, semantic caching, and the simpler one I shipped](/blog/prompt-caching-vs-semantic-caching) covers making repeated answers fast.

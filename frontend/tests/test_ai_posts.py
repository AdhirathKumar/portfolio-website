"""Runs the programs from the generative AI path against a stand-in for Gemini.

This proves the code runs and its requests are well formed. It can't show what a real model says.
"""
import json
import os
import re
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

from posts import code

PROMPTS = code("write-prompts-that-work")
METRICS = code("llm-evaluation-metrics")
DECISIONS = code("decisions-api-for-ai-apps")
COST = code("cut-the-cost-of-an-ai-app")
RETRIEVAL = code("how-search-works-inside-rag")
SETUP = "from google import genai\nclient = genai.Client()\n"

# ask_docs.py with the changes the retrieval lesson asks for
ASK_DOCS = code("answer-questions-from-your-documents")[0]
BETTER_ASK_DOCS = RETRIEVAL[3] + re.sub(r"    results = .*?\n    sources = .*?\n", lambda _: RETRIEVAL[4], ASK_DOCS)

# Some programs import others, so they all go in one folder: name -> (code, expected output)
PROGRAMS = {
    "tiny_model.py": (code("how-a-language-model-works")[0], "the "),
    "first_call.py": (code("your-first-llm-api-call")[0], "a plain answer"),
    "system.py": (PROMPTS[0], "a plain answer"),
    "tickets.py": (PROMPTS[1], "category='billing'"),
    "search.py": (code("search-by-meaning-with-embeddings")[0], "25 days of paid leave"),
    "ask_docs.py": (ASK_DOCS, "I couldn't find that"),
    "bm25.py": (RETRIEVAL[0], "['Use form HR-204 to request leave.']\n[]"),
    "hybrid.py": (RETRIEVAL[1], "Use form HR-204 to request leave.\nEmployees receive 25 days"),
    "rerank.py": (RETRIEVAL[2], "Use form HR-204"),
    "better_ask_docs.py": (BETTER_ASK_DOCS, "[1] Employees receive 25 days"),
    "agent.py": (code("create-your-own-tool")[0], "the tool said 1"),
    "eval_tickets.py": (code("test-your-ai-app")[0], "Score: 15/15"),
    "metrics.py": (METRICS[1], "'accuracy': 0.93"),
    "confusion.py": (METRICS[2], "Counter({('bug', 'question'): 2})"),
    "hit_rate.py": (METRICS[3], "Hit rate: "),
    "decide.py": (DECISIONS[0], "technical, urgent"),
    "cutoff.py": (DECISIONS[1], "cut-off 0.9: handles 3/10"),
    "cost.py": (COST[0], "$0.002340"),
    "thinking.py": (SETUP + COST[1] + "\nprint(interaction.output_text)", "a plain answer"),
    "reply.py": (COST[2], "We're open 9am to 5pm"),
}

TOPICS = [["how much holiday", "paid leave"], ["expenses"], ["closed"], ["laptops"]]


def embed(body):
    text = json.dumps(body).lower()
    return {"embeddings": [{"values": [0.01 + any(w in text for w in words) for words in TOPICS]}]}


def decide(body):
    text = json.dumps(body["input"]).lower()
    words = {"charged": "billing", "nothing": "technical", "close": "opening_hours"}
    choice = next((c for word, c in words.items() if word in text), "other")
    answers = {}
    for name, question in body["questions"].items():
        if question["type"] == "noul":
            yes = 0.95 if "nothing" in text else 0.1
            answers[name] = {"type": "noul", "noul": yes, "confidence": max(yes, 1 - yes)}
        else:
            sure = 0.4 if choice == "other" else 0.95
            rest = (1 - sure) / (len(question["criteria"]) - 1)
            chances = {option: sure if option == choice else rest for option in question["criteria"]}
            answers[name] = {"type": "choice", "choice": choice, "confidence": sure, "probabilities": chances}
    return {"id": "d1", "object": "decision", "model": body["model"], "answers": answers}


def interact(body):
    given = body["input"]
    step = None
    if isinstance(given, list):  # the result of a tool call
        assert body["previous_interaction_id"] == "i1" and given[0]["call_id"] == "c1"
        text = "the tool said " + str(json.loads(given[0]["result"][0]["text"])["days"])
    elif body.get("tools"):
        step = {"type": "function_call", "id": "c1", "name": "days_until", "arguments": {"target_date": "2030-12-31"}}
    elif "best_first" in json.dumps(body.get("response_format")):  # a re-ranker, with two mistakes to ignore
        question, lines = given.split("\n\nTexts:\n")
        wanted = "HR-204" if "form" in question else "paid leave"
        best = next(i for i, line in enumerate(lines.splitlines()) if wanted in line)
        text = json.dumps({"best_first": [99, best, best, 0, 1]})
    elif body.get("response_format"):
        message = given.lower()
        category = "billing" if "charged" in message else "question" if "discount" in message else "bug"
        urgent = "crash" in message or "log in" in message
        text = json.dumps({"category": category, "urgent": urgent, "summary": "short"})
    elif "Sources:" in given:
        text = "25 days [1]" if "holiday do I" in given else "I couldn't find that in the documents."
    else:
        text = "a plain answer"
    return {
        "id": "i1", "object": "interaction", "model": body["model"], "status": "completed",
        "created": "2026-01-01T00:00:00Z", "updated": "2026-01-01T00:00:00Z",
        "steps": [step or {"type": "model_output", "content": [{"type": "text", "text": text}]}],
        "usage": {
            "total_input_tokens": 1000, "total_cached_tokens": 200, "total_output_tokens": 100,
            "total_thought_tokens": 50, "total_tokens": 1150,
        },
    }  # fmt: skip


class FakeGemini(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        answer = embed if "mbedContent" in self.path else decide if "decisions" in self.path else interact
        data = json.dumps(answer(body)).encode()
        self.send_response(200)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


@pytest.fixture(scope="module")
def run(tmp_path_factory):
    folder = tmp_path_factory.mktemp("ai")
    for name, (program, _) in PROGRAMS.items():
        (folder / name).write_text(program, encoding="utf-8")

    server = ThreadingHTTPServer(("127.0.0.1", 0), FakeGemini)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    env = {**os.environ, "GEMINI_API_KEY": "fake", "PYTHONIOENCODING": "utf-8"}
    env["GOOGLE_GEMINI_BASE_URL"] = f"http://127.0.0.1:{server.server_port}"
    env.pop("GOOGLE_API_KEY", None)
    yield lambda name: subprocess.run(
        [sys.executable, name], cwd=folder, env=env, capture_output=True, text=True, encoding="utf-8", timeout=60
    )
    server.shutdown()


@pytest.mark.parametrize("name", PROGRAMS)
def test_program(run, name):
    result = run(name)
    assert result.returncode == 0, result.stderr
    assert PROGRAMS[name][1] in result.stdout

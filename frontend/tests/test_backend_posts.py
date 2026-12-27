"""Runs the notes app from the backend path, one version per post."""
import re
import subprocess
import sys

import pytest
import yaml

from posts import code

CLIENT = "from fastapi.testclient import TestClient\nimport main\nc = TestClient(main.app)\n"


@pytest.fixture
def run(tmp_path):
    """Writes files to an empty folder and runs Python there."""

    def run(files, *args):
        for name, text in files.items():
            (tmp_path / name).write_text(text, encoding="utf-8")
        return subprocess.run(
            [sys.executable, "-W", "ignore", *args], cwd=tmp_path, capture_output=True, text=True, timeout=120
        )

    return run


def passes(result):
    assert result.returncode == 0, result.stdout + result.stderr
    return result.stdout


def test_first_api(run):
    check = CLIENT + """
assert c.get("/notes").json() == []
created = c.post("/notes", json={"text": "a"})
assert created.status_code == 201 and created.json() == {"id": 1, "text": "a"}
assert c.post("/notes", json={}).status_code == 422
"""
    passes(run({"main.py": code("build-your-first-api")[0], "check.py": check}, "check.py"))


def test_database_survives_a_restart_and_sql_injection(run):
    check = CLIENT + """
import importlib
attack = "x'); DROP TABLE notes; --"
for text in ("a", attack):
    c.post("/notes", json={"text": text})
importlib.reload(main)
notes = TestClient(main.app).get("/notes").json()
assert [n["text"] for n in notes] == ["a", attack]
"""
    passes(run({"main.py": code("save-data-in-a-database")[0], "check.py": check}, "check.py"))


def test_json_column(run):
    program = code("sql-vs-nosql-choose-the-right-database")[0]
    assert passes(run({"demo.py": program}, "demo.py")).strip() == "[('T-shirt',)]"


def test_error_handling_posts_own_tests(run):
    main, tests = code("handle-bad-input-and-errors")
    passes(run({"main.py": main, "test_main.py": tests}, "-m", "pytest", "-q"))


def test_index_demo(run):
    output = passes(run({"demo.py": code("make-a-slow-api-fast")[1]}, "demo.py"))
    assert "SCAN" in output and "USING INDEX" in output


@pytest.fixture
def finished_app():
    """The login post's app, with the changes the testing and CI/CD posts ask for."""
    main = code("know-who-is-asking")[0]
    connect, create_tables, suite = code("write-tests-you-can-trust")[:3]
    changes = [
        (r"def connect\(\):.*?return db\n", connect),
        (r"with closing\(connect\(\)\) as db:\n    db\.executescript.*?\"\"\"\)\n", create_tables),
        (r"import hmac\n", "import hmac\nimport os\n"),
    ]
    for pattern, replacement in changes:
        main, count = re.subn(pattern, lambda _: replacement, main, count=1, flags=re.S)
        assert count == 1, pattern
    return {"main.py": main + "\n\n" + code("stop-bad-code-with-ci-cd")[0], "test_main.py": suite}


def test_suite_passes_the_pipelines_checks(run, finished_app):
    passes(run(finished_app, "-m", "ruff", "check", "."))
    output = passes(
        run({}, "-m", "pytest", "-q", "--cov=main", "--cov-branch", "--cov-fail-under=80")
    )
    assert "10 passed" in output


def test_suite_catches_the_bug_the_post_describes(run, finished_app):
    safe = '"DELETE FROM notes WHERE id = ? AND user_id = ?", (note_id, user_id)'
    assert safe in finished_app["main.py"]
    finished_app["main.py"] = finished_app["main.py"].replace(safe, '"DELETE FROM notes WHERE id = ?", (note_id,)')

    result = run(finished_app, "-m", "pytest", "-q")
    assert "1 failed, 9 passed" in result.stdout and "each_others_notes" in result.stdout


def test_workflow_is_valid_yaml():
    checks, deploy = code("stop-bad-code-with-ci-cd", "yaml")
    jobs = yaml.safe_load(checks + deploy)["jobs"]
    assert list(jobs) == ["test", "container", "deploy"]
    assert jobs["deploy"]["needs"] == ["test", "container"]

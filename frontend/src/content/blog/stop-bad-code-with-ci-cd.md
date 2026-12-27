---
title: Stop bad code reaching production with CI/CD
seoTitle: CI/CD with GitHub Actions for a Python API
date: 2026-12-27
summary: Set up GitHub Actions to test every change, block the ones that fail, and release safely with a health check and a way back.
tags: Backend, CI/CD, GitHub Actions, Testing, Deployment
category: general
series: backend
part: 10
---

You have tests from [part 7](/blog/write-tests-you-can-trust) and an app online from [part 9](/blog/put-your-backend-online). There's still a weak point: you. Sooner or later, someone in a hurry forgets to run the tests.

So give the job to a machine that never forgets.

- **CI**, continuous integration, checks every change automatically.
- **CD**, continuous delivery or deployment, releases the changes that pass.

Together they form a **pipeline**. No pipeline can promise zero bugs, but a good one makes it hard for a known kind of mistake to get through.

## How a change travels

1. You make the change on a **branch**, a separate copy of the code.
2. You open a **pull request**, asking to add it to the main version.
3. CI runs the checks. If any fail, the change can't be merged.
4. After merging, the same checks run again, and the new version is released.

## The checks

GitHub Actions runs a pipeline from a file in your repository. First, list the tools in `requirements-dev.txt`:

```
-r requirements.txt
httpx
pytest
pytest-cov
ruff
```

Then save this as `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.13"
          cache: pip
          cache-dependency-path: requirements*.txt
      - run: pip install -r requirements-dev.txt
      - name: Find common mistakes
        run: ruff check .
      - name: Run the tests
        run: python -m pytest --cov=main --cov-branch --cov-fail-under=80

  container:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - name: Build the container
        run: docker build -t notes-api .
      - name: Check that it starts
        run: |
          docker run -d --name notes -p 8080:8080 notes-api
          curl --fail --retry 10 --retry-delay 1 --retry-all-errors http://127.0.0.1:8080/health
      - name: Show the logs if that failed
        if: failure()
        run: docker logs notes
```

The second job catches a different kind of failure: the tests pass, but the app doesn't start, perhaps because a library is missing from `requirements.txt`. It needs a small route in `main.py`:

```python
@app.get("/health")
def health():
    with closing(connect()) as db:
        db.execute("SELECT 1")
    return {"status": "ok"}
```

It touches the database on purpose. An app that answers but can't reach its data isn't healthy.

## Make the checks count

A red cross that everyone can ignore protects nothing. In your repository on GitHub, open **Settings**, then **Rules**, and create a ruleset for the `main` branch:

- **Require a pull request before merging**, so nobody changes `main` directly.
- **Require status checks to pass**, and choose `test` and `container`.
- **Block force pushes**, so history can't be rewritten.

Check who's on the ruleset's bypass list as well. Which rules you get can depend on your plan and on whether the repository is public.

This is the step that turns advice into a gate. Try it: open a pull request that breaks a test, and see whether you can merge it.

## Release without crossing your fingers

Passing tests isn't proof that a new version works in the real environment. A safer release starts the new version **without sending it any visitors**, checks it, and only then switches over.

This job goes at the end of `ci.yml`. It uses Google Cloud Run, and other hosts have similar features:

```yaml
  deploy:
    needs: [test, container]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    timeout-minutes: 15
    environment: production
    concurrency: production
    permissions:
      contents: read
      id-token: write
    env:
      REGION: europe-west1
    steps:
      - uses: actions/checkout@v7
      - uses: google-github-actions/auth@v3
        with:
          workload_identity_provider: ${{ vars.GCP_IDENTITY_PROVIDER }}
          service_account: ${{ vars.GCP_SERVICE_ACCOUNT }}
      - uses: google-github-actions/setup-gcloud@v3
      - name: Start the new version with no visitors
        run: gcloud run deploy notes-api --source . --region "$REGION" --no-traffic --tag candidate
      - name: Check the new version
        run: |
          URL=$(gcloud run services describe notes-api --region "$REGION" --format json \
            | jq -r '.status.traffic[] | select(.tag == "candidate") | .url')
          curl --fail --retry 5 --retry-all-errors "$URL/health"
      - name: Send visitors to it
        run: gcloud run services update-traffic notes-api --region "$REGION" --to-latest
```

The lines that keep you safe:

- **`needs: [test, container]`** means a failed check stops the release.
- **`if:`** releases only from `main`, never from someone's pull request.
- **`concurrency`** stops two releases running at once.
- **`id-token: write`** lets GitHub prove who it is to Google with a short-lived token, so there's no permanent key to steal. Google's guide to [Workload Identity Federation](https://github.com/google-github-actions/auth) covers the setup.
- **If the health check fails**, the job stops there, and visitors stay on the old version.

The service has to exist already, so do the very first release by hand.

## When something still gets through

Something will. What matters then is how quickly you notice, and how quickly you can go back.

- **Watch the error rate** after each release, and set an alert.
- **Know your way back before you need it.** On Cloud Run, you can send visitors to an earlier version with one command, because old versions are kept.
- **Release small changes often.** When a release holds one change, you know what broke it.
- **Change the database in steps.** Going back restores your code, not your data. Add the new column first, release the code that uses it, and remove the old column much later.
- **Turn risky features on separately.** A **feature flag** is a setting that switches a feature on for a few people first, and off again without a release.

Then write a test for whatever got through, so that it can't happen the same way twice.

## Where you are now

You started with a list in memory. You can now build an API, choose a database, refuse bad input, tell users apart, test it all, make it fast, put it online, and keep mistakes from getting there. Larger backends have more parts, but they're made of these.

Two next steps:

- See the same ideas in a real project: [Stateless chat history with HMAC-signed tokens](/blog/stateless-chat-history-with-hmac-tokens) shows a different way to use tokens.
- Add AI to your backend by following the generative AI path, starting with [how a language model works](/blog/how-a-language-model-works).

## Try this

Put your notes app on GitHub with the first version of `ci.yml`, without the deploy job. Break a test on a branch, open a pull request and watch it fail. Then fix it on the same branch and watch it turn green.

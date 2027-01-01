---
title: How search works inside RAG
seoTitle: Vector search, BM25, RRF and re-rankers explained
date: 2027-01-01
summary: Embedding models, vector indexes, vector databases, BM25, rank fusion and re-rankers: what each one does, and how they fit together.
tags: LLMs, RAG, Vector databases, BM25, Python
category: general
series: genai
part: 6
---

In [part 5](/blog/answer-questions-from-your-documents) you built a small RAG app, and its search compared the question with every document. Read about larger systems and you'll meet a wall of new names: vector index, BM25, RRF, re-ranker. Each one solves a single problem with search. This part takes them one at a time, then joins them up in code.

## What is RAG?

**Retrieval-augmented generation** means finding relevant text first, then giving it to a language model to answer from. The model reads the facts instead of relying on memory.

The answer can only be as good as the text you find. Everything below is about the first word, retrieval:

```
question
├─ vector search:  same meaning
└─ keyword search: same words
      ↓
rank fusion:    join the lists
      ↓
re-ranker:      best few first
      ↓
language model: write answer
```

## What is an embedding model?

An **embedding model** turns text into a list of numbers, called a **vector**, so that texts with similar meanings get similar numbers. You used one in [part 4](/blog/search-by-meaning-with-embeddings).

It isn't the model that writes the answer. A language model takes text and gives you text. An embedding model takes text and gives you numbers. It's usually much cheaper to run, and you use it twice: once for each document ahead of time, and once for every question.

## What is vector search?

**Vector search** finds the stored vectors closest to the question's vector. That's what `search.py` does, and it's why "holiday" can find "paid leave".

Checking every vector, as `search.py` does, is called **exact** search. It always finds the true closest matches, but the work grows with every document you add. With millions of them, each question gets slow and expensive.

## What is a vector index?

A **vector index** is a data structure that finds close vectors without checking them all. Two kinds are common:

- **HNSW** links each vector to some of its neighbours. A search starts somewhere and keeps stepping to a closer neighbour, like asking for directions from one street to the next.
- **IVF** sorts the vectors into groups. A search picks the few groups nearest the question and looks only inside those.

Both are **approximate**. They can miss a close match now and then, in return for being much faster. Settings let you trade speed against how many matches you miss.

An index doesn't understand your text. It only arranges numbers that the embedding model already made.

## What is a vector database?

A **vector database** is a full system for storing vectors and searching them. It keeps each vector with its original text and details such as the author or date, and it handles the everyday work: adding and deleting, filtering, backups, access control, and many users at once.

Some are built for this, such as Qdrant, Pinecone, Weaviate and Milvus. Others are ordinary databases that learned a new skill, such as PostgreSQL with `pgvector`.

## Index or database?

The index is one part inside the database. Think of a library: the index is the catalogue that tells you where to look, and the database is the whole building, with the books, the staff and the lock on the door.

| | Vector index | Vector database |
| --- | --- | --- |
| What it is | A data structure | A complete system |
| Its job | Find close vectors quickly | Store, search, filter and protect your data |
| Keeps your text and details | Usually not | Yes |
| Handles backups and access | No, that's up to you | Usually |
| Examples | HNSW, IVF | Qdrant, Pinecone, PostgreSQL with `pgvector` |

You can have either one without the other. A library such as FAISS gives you an index inside your own program, with no database. And `pgvector` does exact search until you add an index, which is fine for a small collection.

**Which do you need?** For a few thousand texts, a plain list may do. If you already use PostgreSQL, try `pgvector` before adding another database. Consider a dedicated one when you can name what PostgreSQL isn't doing well enough.

## What is keyword search (BM25)?

Vector search has a weak spot: exact names and codes. To an embedding model, "form HR-204" and "form HR-310" look almost the same. To the person asking, they're completely different.

**Keyword search** looks for the actual words. **BM25** is the usual way to score the results, and it rests on three ideas:

- **Rare words count more.** "HR-204" says far more about what you want than "the".
- **Repeats help, but less each time.** Ten mentions aren't ten times better than one.
- **Long documents get no free advantage.** They contain more words, so a match in a short one counts for more.

It needs no AI model. Save this as `bm25.py`:

```python
import math
import re
from collections import Counter

DOCUMENTS = [
    "Employees receive 25 days of paid leave each year.",
    "Use form HR-204 to request leave.",
    "Use form HR-310 to claim expenses.",
    "The office is closed on public holidays.",
    "Laptops are replaced every four years.",
]


def words(text: str) -> list[str]:
    return re.findall(r"[a-z0-9-]+", text.lower())


COUNTS = [Counter(words(text)) for text in DOCUMENTS]
AVERAGE_LENGTH = sum(c.total() for c in COUNTS) / len(COUNTS)


def score(query: str, counts: Counter, k1: float = 1.5, b: float = 0.75) -> float:
    total = 0.0
    for word in set(words(query)):
        containing = sum(word in c for c in COUNTS)
        rarity = math.log(1 + (len(COUNTS) - containing + 0.5) / (containing + 0.5))
        length = 1 - b + b * counts.total() / AVERAGE_LENGTH
        total += rarity * counts[word] * (k1 + 1) / (counts[word] + k1 * length)
    return total


def keyword_search(query: str) -> list[str]:
    scored = [(score(query, counts), text) for text, counts in zip(DOCUMENTS, COUNTS)]
    return [text for points, text in sorted(scored, reverse=True) if points > 0]


if __name__ == "__main__":
    print(keyword_search("HR-204"))
    print(keyword_search("How much holiday do I get?"))
```

The first search finds exactly the right form. The second prints `[]`, because no document contains any of those words. Even "holidays" doesn't count as "holiday" here, though real search engines usually handle word endings.

So each search is strong where the other is weak. Using both is called **hybrid search**.

## What is Reciprocal Rank Fusion (RRF)?

Now you have two lists, and you need one. You can't just add the scores: a BM25 score might be 7.2 and a similarity 0.81, and they don't measure the same thing.

**Reciprocal Rank Fusion** ignores the scores and looks only at positions. In each list, a document earns `1 / (60 + its position)`, and you add up what it earned:

| Document | Keyword position | Vector position | Total |
| --- | --- | --- | --- |
| A | 1 | 3 | 1/61 + 1/63 = **0.0323** |
| B | 4 | 2 | 1/64 + 1/62 = **0.0318** |
| C | not found | 1 | 1/61 = **0.0164** |

C came first in one list, but A and B win because both searches found them. The 60 is a common default. It stops a single first place from deciding everything.

Save this as `hybrid.py`, next to `bm25.py` and `search.py`:

```python
from collections import defaultdict

from bm25 import DOCUMENTS, keyword_search
from search import embed, similarity

INDEX = [(text, embed(f"title: none | text: {text}")) for text in DOCUMENTS]


def vector_search(query: str) -> list[str]:
    vector = embed(f"task: search result | query: {query}")
    ranked = sorted(INDEX, key=lambda item: similarity(vector, item[1]), reverse=True)
    return [text for text, _ in ranked]


def fuse(rankings: list[list[str]], k: int = 60) -> list[str]:
    totals = defaultdict(float)
    for ranking in rankings:
        for position, text in enumerate(ranking, start=1):
            totals[text] += 1 / (k + position)
    return sorted(totals, key=totals.get, reverse=True)


def hybrid_search(query: str, top: int = 4) -> list[str]:
    return fuse([keyword_search(query), vector_search(query)])[:top]


if __name__ == "__main__":
    for text in hybrid_search("How much holiday do I get, and do I need HR-204?"):
        print(text)
```

The form should come first, because both searches can find it. The line about paid leave shares no words with the question, so it relies on vector search to bring it in.

With a large collection, you'd fuse only the top 50 or so from each search, not every document.

## What is a re-ranker?

The searches so far are fast because the documents were prepared before anyone asked anything. The catch is that nothing has read the question and a document **together**.

A **re-ranker** does. It takes the question and one candidate, and scores how well that text answers that question. This is usually more accurate, and far too slow to run on everything. So you work in two steps, like hiring: a quick look through all the applications, then proper interviews with a few.

Most re-rankers are small models trained for this one job, often called **cross-encoders**. Cohere and Voyage AI offer them as a service, and there are open ones you can run yourself. A language model can do it too, which needs nothing new to install. Save this as `rerank.py`:

```python
from pydantic import BaseModel

from hybrid import hybrid_search
from search import client


class Ranking(BaseModel):
    best_first: list[int]


def rerank(question: str, candidates: list[str], top: int = 2) -> list[str]:
    numbered = "\n".join(f"{i}. {text}" for i, text in enumerate(candidates))
    interaction = client.interactions.create(
        model="gemini-helium",
        system_instruction="Order the texts by how well they answer the question. Return their numbers, best first.",
        input=f"Question: {question}\n\nTexts:\n{numbered}",
        response_format={
            "type": "text",
            "mime_type": "application/json",
            "schema": Ranking.model_json_schema(),
        },
    )
    order = Ranking.model_validate_json(interaction.output_text).best_first
    # Ignore repeats, and numbers that aren't in the list
    valid = [i for i in dict.fromkeys(order) if 0 <= i < len(candidates)]
    return [candidates[i] for i in valid[:top]]


if __name__ == "__main__":
    question = "Which form do I need for time off?"
    for text in rerank(question, hybrid_search(question)):
        print(text)
```

A re-ranker can only reorder what it's given. If the right text isn't among the candidates, it can't bring it back, so let the first step be generous.

## Use it in your RAG app

In `ask_docs.py` from part 5, add these imports:

```python
from hybrid import hybrid_search
from rerank import rerank
```

Then replace the two statements that set `results` and `sources`:

```python
    results = rerank(question, hybrid_search(question), top=2)
    sources = "\n".join(f"[{i}] {text}" for i, text in enumerate(results, start=1))
```

The rest stays the same. Better search, same prompt.

## The short version

| Name | What it does |
| --- | --- |
| RAG | Finds text, then has a model answer from it |
| Embedding model | Turns text into numbers that capture meaning |
| Vector search | Finds text with a similar meaning |
| Vector index | Makes vector search fast |
| Vector database | Stores the vectors and your data, and runs the searches |
| BM25 | Scores text by the words it shares with the question |
| RRF | Joins several ranked lists into one |
| Re-ranker | Reads the top few closely and puts the best first |

## You may not need all of it

Every piece adds something to run, pay for and wait for. Start with one search and write down the questions it gets wrong:

- **It misses names, codes or exact phrases:** add keyword search and RRF.
- **The right text is found, but too far down:** add a re-ranker.
- **It's right but slow:** add a vector index.

Then check that each addition really helped. You'll see how to measure that in part 11.

## Try this

Add "Use form HR-205 to request parental leave." to `DOCUMENTS`. Ask for "HR-205" with `keyword_search`, then with `vector_search`. Then ask "How do I take time off for a new baby?" with both. Which search wins each time, and does `hybrid_search` get both right?

So far, your code has decided every step. Next, you'll meet programs where the model decides: agents.

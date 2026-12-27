---
title: SQL vs NoSQL: choose the right database
seoTitle: SQL vs NoSQL: how to choose a database
date: 2026-12-27
summary: What SQL and NoSQL really mean, when each one fits, and a short tour of the databases built for search, caching, graphs and more.
tags: Beginner, Backend, Databases, SQL, NoSQL
category: general
series: backend
part: 4
---

In [part 3](/blog/save-data-in-a-database) you used SQLite, which is a **SQL** database. You'll also hear about **NoSQL** databases, often with strong opinions attached. They're tools with different strengths, and the choice gets easier once you know what each one is good at.

## SQL: tables that relate to each other

SQL databases, also called **relational** databases, keep data in tables with fixed columns. Tables point at each other using ids:

| users.id | users.name |
| --- | --- |
| 1 | Asha |

| notes.id | notes.user_id | notes.text |
| --- | --- | --- |
| 1 | 1 | Buy milk |
| 2 | 1 | Call the bank |

Asha's name is stored once. If it changes, you change one row, and a `JOIN` puts the pieces together when you read them.

You get two big benefits:

- **The database protects your data.** It can refuse a note with no text, or a note whose user doesn't exist.
- **You can ask new questions later.** "Which users wrote more than ten notes in March?" needs a new query, not a new design.

PostgreSQL, MySQL and SQLite are the common ones.

## NoSQL: several different things

NoSQL isn't one technology. It's a label for databases that don't use related tables as their main idea. The one people usually mean is a **document database**, such as MongoDB or Firestore, which stores whole objects:

```json
{
  "name": "Asha",
  "notes": [
    { "text": "Buy milk" },
    { "text": "Call the bank", "tags": ["urgent"] }
  ]
}
```

Everything about Asha arrives in one read, and the second note can have `tags` without changing anything else. The cost shows up elsewhere. Questions that cut across documents, such as "all urgent notes from everyone", can take more work. If you copy the same fact into many documents, keeping the copies in step is your job.

## Side by side

| | SQL | Document database |
| --- | --- | --- |
| Shape of data | Set in advance, the same for every row | Flexible, can differ per document |
| Best at | Data with many connections, questions you haven't thought of yet | Reading or writing one whole object at a time |
| Rules | Enforced by the database | Often enforced by your code |
| Spreading over many machines | Possible, usually more work | Often built in |

Some things people repeat are out of date. SQL databases can handle very large systems. Many NoSQL databases support **transactions**, which save a group of changes together or not at all. And SQL databases can store flexible data too.

## You can mix them

Here's a SQL table with a JSON column for the parts that vary:

```python
import json
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, details TEXT)")
db.executemany(
    "INSERT INTO products (name, details) VALUES (?, ?)",
    [
        ("T-shirt", json.dumps({"size": "M", "colour": "blue"})),
        ("Laptop", json.dumps({"ram_gb": 16, "colour": "grey"})),
    ],
)

rows = db.execute(
    "SELECT name FROM products WHERE json_extract(details, '$.colour') = ?", ("blue",)
).fetchall()
print(rows)
```

It prints `[('T-shirt',)]`. Every product has a name, and each kind keeps its own details. PostgreSQL has a stronger version of this, called `JSONB`.

## Other databases, other problems

Some jobs need a different shape altogether. You don't have to learn these now. Just recognise the problem when you meet it:

| Kind | Solves | Examples |
| --- | --- | --- |
| Key-value | Fetch one thing by its key, extremely fast: sessions, caches | Redis, DynamoDB |
| Search engine | Find text by relevance, with typos and filters | Elasticsearch, OpenSearch |
| Vector | Find things by meaning, for AI search | pgvector, Pinecone, Qdrant |
| Graph | Follow long chains of connections: friends of friends, fraud rings | Neo4j |
| Time series | Huge streams of measurements over time: sensors, server metrics | TimescaleDB, InfluxDB |
| Analytics (columnar) | Add up billions of rows for reports | BigQuery, ClickHouse |
| Wide column | Enormous write volumes spread over many machines | Cassandra, Bigtable |
| Object storage | Large files such as images and videos | Amazon S3, Google Cloud Storage |

Object storage isn't quite a database, but it belongs on the list. Large files usually live there, with only their address in your database. The vector row is what powers [search by meaning](/blog/search-by-meaning-with-embeddings) in the AI path.

## How to choose

Start from what you'll ask, not from what's popular:

1. **What are the questions?** Many different ones favour SQL. Always "fetch this object by its id" suits a document or key-value store.
2. **What must never be wrong?** Money, bookings and stock want strict rules and transactions, which SQL makes easy.
3. **How big will it really get?** Most apps never outgrow one good SQL server.
4. **What does your team already know?** A familiar database you run well beats a perfect one you don't.

If you're unsure, start with PostgreSQL. It covers relational data, JSON, simple text search and, with an extension, vectors. Add a second database when you can name the problem the first one can't solve, because each extra one is another thing to back up, secure and keep in step.

## Try this

Choose an app you use and list five questions its database must answer. Sketch the data as tables, then as documents. Which version makes your five questions easier?

Next: what happens when people send you things you didn't expect.

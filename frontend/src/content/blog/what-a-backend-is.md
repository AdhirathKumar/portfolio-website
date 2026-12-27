---
title: What a backend is
seoTitle: What is a backend? A beginner's guide
date: 2026-12-27
summary: What happens between tapping a button and seeing the result: clients, servers, requests and responses, with no code yet.
tags: Beginner, Backend, HTTP
category: general
series: backend
part: 1
---

When you open a weather app, your phone doesn't know the weather. It asks another computer, which looks it up and answers. The part you see is the frontend. The part that answers is the backend.

This series builds a small backend from nothing: an app that stores notes. By the end it will have a database, logins and a way to put it online. This first part has no code, only the ideas the rest depends on.

## Clients and servers

- A **client** asks for something. Your browser is one, and so is a phone app.
- A **server** is a program that waits for requests and answers them.

"Server" sounds like special hardware, but it's an ordinary program on an ordinary computer. In the next part, your own laptop will be one.

## A request and a response

Clients and servers mostly talk using **HTTP**, a set of rules for how to ask and how to answer. Every exchange has the same shape: one request, one response.

A request says what you want:

```
POST /notes
Content-Type: application/json

{"text": "Buy milk"}
```

- **`POST`** is the method, meaning the kind of action.
- **`/notes`** is the path, meaning the thing you're acting on.
- The last line is the **body**, the data you're sending. This format is called JSON, and it's how most backends exchange data.

The response says what happened:

```
201 Created
Content-Type: application/json

{"id": 1, "text": "Buy milk"}
```

## Methods: what you want to do

| Method | Meaning | Example |
| --- | --- | --- |
| GET | Read something | Show my notes |
| POST | Create something | Add a note |
| PUT or PATCH | Change something | Edit a note |
| DELETE | Remove something | Delete a note |

A GET should never change anything. Browsers and other tools rely on that, and may repeat a GET without asking.

## Status codes: how it went

The first number of the code tells you most of it:

- **2xx: it worked.** 200 means OK, 201 means something was created.
- **4xx: the request had a problem.** 404 means not found, 401 means you need to log in.
- **5xx: the server had a problem.** 500 means something broke in its code.

The split between 4xx and 5xx is useful when something fails, because it tells you which side to look at first.

## Why not do it all in the frontend?

Three reasons come up again and again:

- **Sharing.** Data on your phone stays on your phone. A server lets many people and devices see the same thing.
- **Trust.** Anyone can change code running in their own browser. Rules such as "you can only read your own notes" have to be checked somewhere they can't reach.
- **Secrets.** Passwords and API keys sent to a browser aren't secret any more.

## Try this

Open any website, press F12 to open the developer tools, choose the **Network** tab and reload the page. Each row is a request. Click one and find its method, its status code and its response.

Next, you'll write a server that answers requests like these.

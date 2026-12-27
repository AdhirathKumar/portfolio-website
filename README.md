# akdasgupta.in — AI Systems Engineering Portfolio

The personal portfolio of Adhirath Kumar Dasgupta, live at **[akdasgupta.in](https://akdasgupta.in)**.

This is the source for my own site, shared so you can see how it's built. It isn't a template or a general-purpose tool, so there are no setup instructions. If you have a question about how something works, feel free to [get in touch](mailto:adhirathkdg@gmail.com).

It's a decoupled app: a **Vite + React** frontend on Vercel and a **FastAPI** backend on Google Cloud Run. The backend runs a grounded **Gemini** chatbot and a rate-limited contact form backed by **PostgreSQL** and **Resend**.

---

## ✨ Features

### 1. Design
* **Light and dark themes:** cool grey-white paper with near-black ink, or the reverse, with one cobalt accent. The site follows the system setting until a visitor uses the switch in the navbar. Text colours meet WCAG AA contrast in both themes.
* **Design tokens:** colours for both themes live in `palette.js`; type sizes and shadows live in `tailwind.config.js`. Shared component classes (`.btn-*`, `.card`, `.field`, `.eyebrow`, `.page-container`) are in `src/index.css`.
* **Responsive and accessible:** layouts work down to 375px wide with no horizontal scroll. Form fields have linked labels, keyboard focus is visible, and animations respect `prefers-reduced-motion`.

### 2. Pages
* **Home** — hero with a live preview of the chatbot, headline stats, focus areas, selected work, and a call to action.
* **Projects** — cards with a custom illustration for each project, plus a case study of the AI Interviewer.
* **Writing** — blog posts written in Markdown.
* **About** — bio, an "at a glance" card, and a grouped list of skills.
* **Contact** — contact form, availability, contact links, and who should reach out.

### 3. AK Bot — grounded AI chatbot
* **Model fallback:** streams from `gemini-3.5-flash-lite` and falls back to `gemini-3.5-flash` if that fails.
* **Cached answers:** complete answers to short, common questions are kept in PostgreSQL for up to 7 days and reused without calling a model. Mid-conversation, only the suggested questions use the cache. Changing the prompt or models retires the old answers.
* **Local failover:** if every model is rate-limited or offline, a keyword-based responder answers instead and the UI shows a notice saying so.
* **Tamper-proof history:** conversation history goes back and forth as an HMAC-signed state token, so the server stays stateless and clients can't forge context.
* **Persistence:** messages and open/closed state survive page changes and reloads via `sessionStorage`.
* **Rendering:** replies are rendered as Markdown with a typewriter effect.

### 4. Contact form
* Each submission is saved to the database and sent to my inbox via the **Resend** API.

### 5. Rate limiting that works on serverless
* Limits are tracked per IP and endpoint in a PostgreSQL table (`api_request_logs`), so they hold across horizontally scaled or serverless instances.
* Sliding windows: **10 requests/min** for chat and **3 submissions/hour** for the contact form. Log entries older than 24 hours are pruned automatically.

---

## 🛠️ Tech Stack

| Component | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router, react-helmet-async (SEO + JSON-LD), prerendered to HTML at build time |
| **Styling** | Tailwind CSS 3, Google Fonts (Newsreader, Geist, JetBrains Mono), Material Symbols |
| **Markdown** | react-markdown, remark-gfm |
| **Backend** | FastAPI (Python 3.13, managed by `uv`) |
| **Database** | SQLAlchemy (PostgreSQL in production) |
| **AI** | Google GenAI SDK (Gemini 3.5 Flash-Lite / Flash) |
| **Email** | Resend REST API |
| **Hosting** | Vercel (frontend), Google Cloud Run with Secret Manager (backend) |

---

## 📂 Project Structure

```text
portfolio-website/
├── backend/                  # FastAPI application
│   ├── models/               # SQLAlchemy models (contact messages, rate-limit logs)
│   ├── routers/              # API endpoints (chat, contact)
│   ├── schemas/              # Pydantic request/response schemas
│   ├── utils/                # Rate limiter, HMAC state tokens
│   ├── tests/                # Chat, cache and rate-limit tests
│   ├── Dockerfile            # Cloud Run image
│   └── main.py
├── frontend/                 # Vite + React client
│   ├── public/               # Favicon, résumé, robots.txt
│   ├── src/
│   │   ├── api/              # Backend connectors (chat stream, contact)
│   │   ├── components/       # UI components (Navbar, Chatbot, ProjectCard…)
│   │   ├── content/blog/     # Blog posts in Markdown
│   │   ├── data/site.js      # Profile, projects, highlights and skills content
│   │   └── pages/            # Home, Projects, Writing, About, Contact, 404
│   ├── tailwind.config.js    # Design tokens
│   └── vercel.json           # SPA rewrites + /api proxy to Cloud Run
└── README.md
```

---

## ✅ Checks

GitHub Actions runs these for every pushed branch (`.github/workflows/ci.yml`):

* **backend:** the chat endpoint, its cache and rate limit, with a stand-in for Gemini.
* **site:** lint, a production build, and a check of every built page's title, description, address and links.
* **posts:** runs the code in the blog posts, so readers don't copy something broken.

A rule on `main` refuses any commit that hasn't passed all three, so a change goes to a branch first and is merged once its checks are green.

---

## 🚢 How it's deployed

* **Frontend:** Vercel builds `frontend/` on every push to `main`. The app calls relative `/api/*` paths, which `vercel.json` proxies to the backend, so the browser never needs the backend's address.
* **Backend:** a container built from `backend/Dockerfile`, running on **Google Cloud Run**. API keys, the database URL and the chat-signing key come from **Secret Manager**, never from the repository.

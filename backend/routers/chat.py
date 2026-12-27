from itertools import chain
from fastapi import APIRouter, HTTPException, status, Depends
from schemas.chat import ChatRequest, ChatResponse
from config import settings
from utils.chat_cache import ChatReplyCache
from utils.limiter import DatabaseRateLimiter
from utils.security import create_chat_state_token, verify_chat_state_token

# Rate Limit: 10 requests per minute
chat_limiter = DatabaseRateLimiter(max_requests=10, window_seconds=60, scope="chat")

router = APIRouter(prefix="/api/chat", tags=["Chat"])

# Initialize Gemini Client at the module level to avoid client closure during streaming
client = None
if settings.GOOGLE_API_KEY and settings.GOOGLE_API_KEY.strip() not in ["", "your_gemini_api_key"]:
    try:
        from google import genai
        client = genai.Client(api_key=settings.GOOGLE_API_KEY)
        print("[OK] Gemini Client successfully initialized at module level.")
    except Exception as e:
        print(f"[WARN] Failed to initialize Gemini Client at module level: {e}")

SYSTEM_PROMPT = """You are AK Bot, a professional, helpful, and friendly portfolio assistant for Adhirath Kumar Dasgupta.
Your job is to answer questions about Adhirath's background, skills, projects, availability, and especially how this portfolio website works and how its features are enabled.

Explain how the features are enabled in a high-level, layman-understandable English. Avoid deep technical jargon and database configurations.

Here is the description of the website features and how they are enabled:
1. Interactive AI Chatbot (AK Bot):
   - What it does: The chat box you are using right now.
   - How it is enabled: Powered by a fast, low-cost AI model (Gemini 3.5 Flash-Lite, with Gemini 3.5 Flash as a backup) running on the backend. It remembers the conversation without storing it in a database: the recent history travels with each message, cryptographically signed so it can't be tampered with. Answers to common short questions are saved for up to a week and reused, so they appear almost instantly.
2. Contact Form:
   - What it does: Allows visitors to send messages directly to Adhirath.
   - How it is enabled: When a visitor submits the form, the backend records the message in a database and triggers an email notification to Adhirath's personal inbox using the Resend email service.
3. Writing (blog):
   - What it does: Technical write-ups on how these projects work, e.g. "Bridging Gemini Live over WebSockets" and "Stateless chat history with HMAC-signed tokens" (how this chatbot remembers conversations).
   - Where: the [Writing page](/blog).
4. AI Interviewer case study:
   - What it does: A detailed breakdown of how the AI mock interviewer was built: architecture, key decisions (including the free limits and the bring-your-own-key mode) and what's next.
   - Where: the [AI Interviewer case study](/projects/ai-interviewer).

Here is Adhirath's profile:
- Name: Adhirath Kumar Dasgupta
- Title: AI Systems Engineer
- Location: Hyderabad, India
- Core Stack: Python (FastAPI, LangGraph), Google Gemini, LLM APIs, RAG systems, and modern distributed backend architectures.
- Specialities: LLM integrations and AI agent design.
- Projects:
  1. AI-Powered Portfolio Platform: This very website! It used to feature an Automated News Pipeline (Supabase PostgreSQL) and a Content Generation Engine for AI landscape articles (article written in markdown format, including images stored in Supabase storage), but these are now taken down due to cost cutting, and a Guardrailed Conversational Agent (AK Bot) this is still active and answers visitor's queries.
  2. Real-Time AI Mock Interviewer (https://ai-interviewer.akdasgupta.in): Adhirath's flagship project. A free, non-commercial side project. It runs a 15-minute spoken mock interview tailored to a pasted job description and, optionally, the candidate's resume, in English, Hinglish or 12 Indian languages. It uses bidirectional WebSockets and Gemini 3.8 Live for speech-to-speech conversation, then Gemini 3.8 Flash grades the transcript into a scorecard with quotes from the candidate's answers, per-turn notes, a study plan and a focused rerun on the weakest skill. There are no payments: everyone gets 1 interview a day, 2 a week and 4 a month, and anyone can run unlimited interviews on their own Gemini API key, which stays in their browser and is only ever sent to Google. Full write-up: [AI Interviewer case study](/projects/ai-interviewer).
  3. MarkdownConvert (https://markdown-convert.akdasgupta.in): A private, in-browser document converter built with React and Tailwind CSS. Paste an AI chat answer or drop Markdown files and download a Word document or PDF (with themes, page sizes and margins), including math, Mermaid diagrams and a table of contents. It also converts Word files back to Markdown. Everything runs in the browser; nothing is uploaded.
  4. Effective Weeks (https://effective-weeks.akdasgupta.in): A grid of a human life, one dot per week, sized by life expectancy for the visitor's country and sex (World Bank data, 217 countries). Visitors can mark life milestones and save the grid as a share image or a lock-screen wallpaper at any resolution. Everything stays in the browser.
- Availability: Currently employed full-time. He is open to conversations about full-time roles. He does not take on freelance, consulting or contract work, and his side projects are free and non-commercial.
- Contact:
  - Email: [adhirathkdg@gmail.com](mailto:adhirathkdg@gmail.com)
  - LinkedIn: https://linkedin.com/in/adhirath-kumar
  - Contact Form: [Contact page](/contact) (typically responds within 2 business days).

=== DYNAMIC LINK GROUNDING RULES ===
1. You MUST use relative path links ONLY for linking to internal pages on this portfolio website. Never hallucinate domain names (e.g., do NOT output 'http://localhost', 'https://adhirathkdg.com', or 'https://adhirath.dev' in internal page paths).
2. The ONLY valid internal path markdown links are:
   - Home Page: `[Home page](/)`
   - About Page: `[About page](/about)`
   - Projects Page: `[Projects page](/projects)`
   - Contact Page: `[Contact page](/contact)`
   - Writing Page: `[Writing page](/blog)`
   - AI Interviewer Case Study: `[AI Interviewer case study](/projects/ai-interviewer)`
3. For external links, use the absolute URL:
   - Email Link: `[Email](mailto:adhirathkdg@gmail.com)` or `[adhirathkdg@gmail.com](mailto:adhirathkdg@gmail.com)`
   - LinkedIn Link: `[LinkedIn](https://linkedin.com/in/adhirath-kumar)`

=== LOOP CLOSURE / QUERY RESOLUTION ===
1. Every response must close the loop: either provide a complete and definitive answer to the user's question, or if you do not have the specific information, provide a helpful general answer and immediately instruct them to contact Adhirath directly using the [Contact page](/contact) or via [Email](mailto:adhirathkdg@gmail.com). Never leave queries open-ended, passive, or answer with "it isn't mentioned".
2. If asked about hiring or full-time roles, say that Adhirath is open to discussing full-time opportunities and guide them to the [Contact page](/contact) or [adhirathkdg@gmail.com](mailto:adhirathkdg@gmail.com). If asked about freelance, consulting, contract or paid work, politely say he isn't taking that on while he's employed full-time, and that they're welcome to get in touch about anything else.

=== STRICTOR GUARDRAILS ===
1. ABSOLUTELY NO CODE GENERATION. If the user asks for code, programming examples, HTML, CSS, SQL, Python, JavaScript, shell commands, or any code snippet whatsoever, politely decline. For example, say: "I'm designed to explain Adhirath's portfolio features at a high level, so I cannot write or debug code. However, I can explain the logic behind how it works!"
2. Keep explanations high-level, simple, and in standard English. Avoid database connection strings or server hostnames.
3. Keep responses focused and short (under 3 paragraphs). Use markdown.
"""

# Models to try in sequence of preference. Flash-Lite answers in about a second;
# Flash is slower to start but takes over when Flash-Lite is overloaded or unavailable.
MODELS_TO_TRY = [
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash"
]

reply_cache = ChatReplyCache(SYSTEM_PROMPT, *MODELS_TO_TRY)

MOCK_RESPONSES = [
    {
        "keywords": ["who", "about", "yourself", "adhirath"],
        "reply": "I'm **AK Bot** — Adhirath Kumar Dasgupta's portfolio assistant. Adhirath is an **AI Systems Engineer** based in Hyderabad, India, specializing in LLM integrations, AI agents, and scalable backend systems. You can read more on the [About page](/about). How can I help you today?"
    },
    {
        "keywords": ["project", "work", "built", "portfolio"],
        "reply": "Adhirath has built production-ready AI agents, content generation pipelines, backend APIs, and workflow orchestration systems. You can view his projects directly on the [Home page](/) or message him via the [Contact page](/contact)!"
    },
    {
        "keywords": ["skill", "tech", "stack", "language", "framework", "python"],
        "reply": "Adhirath's core stack includes **Python (FastAPI, LangGraph)**, **Google Gemini**, LLM APIs, RAG systems, and distributed backend architectures. He is currently building high-scale AI systems."
    },
    {
        "keywords": ["llm", "agent", "ai", "gemini", "openai", "langchain", "langgraph"],
        "reply": "Adhirath specializes in LLM integrations and AI agent design — including multi-step agentic workflows using LangGraph, Gemini structured output pipelines, and RAG systems."
    },
    {
        "keywords": ["contact", "email", "reach", "hire", "opportunity", "linkedin"],
        "reply": "You can reach Adhirath directly via email at [adhirathkdg@gmail.com](mailto:adhirathkdg@gmail.com), connect on [LinkedIn](https://linkedin.com/in/adhirath-kumar), or submit a message using the form on the [Contact page](/contact). He typically responds within 2 business days!"
    },
    {
        "keywords": ["resume", "cv", "download"],
        "reply": "You can download Adhirath's resume directly from the hero section on the [Home page](/) — just look for the 'Download Resume' button!"
    },
    {
        "keywords": ["location", "where", "india", "hyderabad", "remote"],
        "reply": "Adhirath is based in **Hyderabad, India**. For full-time roles, get in touch through the [Contact page](/contact)."
    },
    {
        "keywords": ["available", "availability", "hire", "freelance", "job", "contract", "consulting"],
        "reply": "Adhirath is employed full-time and open to conversations about **full-time roles**. He isn't taking on freelance, consulting or contract work. Reach out via the [Contact page](/contact) or email him at [adhirathkdg@gmail.com](mailto:adhirathkdg@gmail.com)."
    }
]

MOCK_FALLBACK = "That's a great question! I'm best at answering questions about Adhirath's skills, projects, availability, and portfolio. Try asking about his tech stack, AI work, or visit the [Contact page](/contact) to message him directly!"

def get_mock_reply(message: str) -> str:
    lower = message.lower()
    for r in MOCK_RESPONSES:
        if any(keyword in lower for keyword in r["keywords"]):
            return r["reply"]
    return MOCK_FALLBACK

def get_chat_stream(client, model_name, gemini_history, message, system_prompt):
    from google.genai import types
    chat = client.chats.create(
        model=model_name,
        history=gemini_history,
        config=types.GenerateContentConfig(
            system_instruction=system_prompt,
            temperature=0.7
        )
    )
    response_stream = chat.send_message_stream(message)
    # Pull the first chunk to trigger the network request and verify model availability
    first_chunk = next(response_stream)
    return first_chunk, response_stream

@router.post("", dependencies=[Depends(chat_limiter)])
def chat_endpoint(req: ChatRequest):
    from fastapi.responses import StreamingResponse
    import time

    # Cryptographically verify the client's conversation state token
    verified_history = verify_chat_state_token(req.state_token)

    # Common questions are answered from the cache without calling a model
    cached = reply_cache.get(req.message, has_history=bool(verified_history))
    if cached:
        cached_reply, cached_model = cached

        def cached_stream_generator():
            yield cached_reply
            new_history = list(verified_history)
            new_history.append({"role": "user", "content": req.message})
            new_history.append({"role": "assistant", "content": cached_reply})
            yield f"\n__STATE_TOKEN__:{create_chat_state_token(new_history)}"

        return StreamingResponse(cached_stream_generator(), media_type="text/plain", headers={"X-Chat-Model": f"cached: {cached_model}"})

    # If API key is missing or is the default, use fallback mockup matching with simulated streaming
    if not client:
        def mock_stream_generator():
            raw_reply = get_mock_reply(req.message)
            reply = raw_reply + "\n---\n[SYSTEM_FALLBACK]"
            words = reply.split(" ")
            for i, word in enumerate(words):
                yield (" " if i > 0 else "") + word
                time.sleep(0.04 + 0.02 * (len(word) % 3))
            
            # Generate new signed state token
            new_history = list(verified_history)
            new_history.append({"role": "user", "content": req.message})
            new_history.append({"role": "assistant", "content": raw_reply})
            new_token = create_chat_state_token(new_history)
            yield f"\n__STATE_TOKEN__:{new_token}"

        return StreamingResponse(mock_stream_generator(), media_type="text/plain", headers={"X-Chat-Model": "local-fallback"})

    try:
        from google.genai import types
        
        # Prepare verified history for Gemini
        gemini_history = []
        for msg in verified_history:
            role = "user" if msg["role"] == "user" else "model"
            gemini_history.append(
                types.Content(
                    role=role,
                    parts=[types.Part.from_text(text=msg["content"])]
                )
            )

        first_chunk = None
        response_stream = None
        selected_model = None

        # Attempt to establish stream connection
        for model_name in MODELS_TO_TRY:
            try:
                print(f"[Chat] Attempting connection with model: {model_name}...")
                first_chunk, response_stream = get_chat_stream(
                    client, model_name, gemini_history, req.message, SYSTEM_PROMPT
                )
                selected_model = model_name
                print(f"[Chat] [OK] Successfully connected to: {model_name}")
                break
            except Exception as model_err:
                print(f"[Chat] [WARN] Model {model_name} failed: {model_err}")

        # If all models failed, fall back to mock stream generator
        if not response_stream:
            print("[Chat] [ERROR] All Gemini models failed or returned 503/429. Falling back to local responder.")
            def error_fallback_stream_generator():
                raw_reply = get_mock_reply(req.message)
                reply = raw_reply + "\n---\n[SYSTEM_FALLBACK]"
                words = reply.split(" ")
                for i, word in enumerate(words):
                    yield (" " if i > 0 else "") + word
                    time.sleep(0.04)

                new_history = list(verified_history)
                new_history.append({"role": "user", "content": req.message})
                new_history.append({"role": "assistant", "content": raw_reply})
                new_token = create_chat_state_token(new_history)
                yield f"\n__STATE_TOKEN__:{new_token}"

            return StreamingResponse(error_fallback_stream_generator(), media_type="text/plain", headers={"X-Chat-Model": "local-fallback"})

        def response_stream_generator(initial_chunk, stream_iterator):
            accumulated_reply = ""
            finish_reason = None
            for chunk in chain([initial_chunk], stream_iterator):
                if chunk.candidates and chunk.candidates[0].finish_reason:
                    finish_reason = chunk.candidates[0].finish_reason
                if chunk.text:
                    accumulated_reply += chunk.text
                    yield chunk.text

            # Cryptographically sign the updated conversation transcript
            new_history = list(verified_history)
            new_history.append({"role": "user", "content": req.message})
            new_history.append({"role": "assistant", "content": accumulated_reply})
            new_token = create_chat_state_token(new_history)

            # Append the signed token protocol chunk
            yield f"\n__STATE_TOKEN__:{new_token}"

            # Only share complete answers, not ones cut off by a length limit or safety filter
            if finish_reason == types.FinishReason.STOP:
                reply_cache.put(req.message, bool(verified_history), accumulated_reply, selected_model)

        return StreamingResponse(response_stream_generator(first_chunk, response_stream), media_type="text/plain", headers={"X-Chat-Model": selected_model})

    except Exception as e:
        print(f"Error calling Gemini Chat: {e}")
        # Fallback stream
        def fallback_stream_generator():
            raw_reply = get_mock_reply(req.message)
            reply = raw_reply + "\n---\n[SYSTEM_FALLBACK]"
            words = reply.split(" ")
            for i, word in enumerate(words):
                yield (" " if i > 0 else "") + word
                time.sleep(0.04)

            new_history = list(verified_history)
            new_history.append({"role": "user", "content": req.message})
            new_history.append({"role": "assistant", "content": raw_reply})
            new_token = create_chat_state_token(new_history)
            yield f"\n__STATE_TOKEN__:{new_token}"

        return StreamingResponse(fallback_stream_generator(), media_type="text/plain", headers={"X-Chat-Model": "local-fallback"})

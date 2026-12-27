import os

# Must be set before the app is imported. No key means no test can reach the real Gemini.
os.environ["CHAT_SECRET_KEY"] = "test-only"
os.environ["GOOGLE_API_KEY"] = ""
os.environ["RESEND_API_KEY"] = ""
os.environ["DATABASE_URL"] = "sqlite://"

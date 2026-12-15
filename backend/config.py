import os

# Try to load .env file for local development if python-dotenv is installed
if os.path.exists(".env"):
    try:
        from dotenv import load_dotenv
        load_dotenv()
    except ImportError:
        pass

class Settings:
    GOOGLE_API_KEY: str | None = os.getenv("GOOGLE_API_KEY")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./portfolio.db")
    RESEND_API_KEY: str | None = os.getenv("RESEND_API_KEY")
    CONTACT_EMAIL: str = os.getenv("CONTACT_EMAIL", "adhirathkdg@gmail.com")
    ADMIN_SECRET: str | None = os.getenv("ADMIN_SECRET")
    CHAT_SECRET_KEY: str | None = os.getenv("CHAT_SECRET_KEY") or os.getenv("ADMIN_SECRET")
    ALLOWED_ORIGINS: str = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,https://portfolio-chi-red-6krkwllpsw.vercel.app,https://akdasgupta.in,https://www.akdasgupta.in")
    SUPABASE_KEY: str | None = os.getenv("SUPABASE_KEY")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

settings = Settings()

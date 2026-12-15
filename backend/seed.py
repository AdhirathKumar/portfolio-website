from sqlalchemy.orm import Session
from database import engine, SessionLocal
from models.base import Base


def seed_db(db: Session):
    # No current models to seed
    pass

if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_db(db)
    finally:
        db.close()

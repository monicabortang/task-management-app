from sqlalchemy import select

from app.database import Base, SessionLocal, engine
from app.models import User
from app.security import hash_password

USERS = [
    ("Budi Santoso", "budi"),
    ("Siti Rahma", "siti"),
    ("Andi Wijaya", "andi"),
]


def main():
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if db.scalar(select(User).limit(1)):
            print("Data sudah ada, seed dilewati.")
            return
        for name, username in USERS:
            db.add(
                User(
                    name=name,
                    username=username,
                    password_hash=hash_password("password123"),
                )
            )
        db.commit()
        print("Seed berhasil.")


if __name__ == "__main__":
    main()
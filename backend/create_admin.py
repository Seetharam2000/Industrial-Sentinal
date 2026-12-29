from getpass import getpass

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User


def create_admin():
    db = SessionLocal()

    try:
        email = input("Enter your email: ").strip().lower()
        full_name = input("Enter your full name: ").strip()
        password = getpass("Enter your password: ")
        confirm_password = getpass("Confirm your password: ")

        if not email or not full_name:
            print("Email and name cannot be empty.")
            return

        if len(password) < 8:
            print("Password must contain at least 8 characters.")
            return

        if password != confirm_password:
            print("Passwords do not match.")
            return

        existing_user = db.query(User).filter(
            User.email == email
        ).first()

        if existing_user:
            print("An account with this email already exists.")
            return

        user = User(
            email=email,
            full_name=full_name,
            hashed_password=hash_password(password),
            is_active=True,
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        print("\nFORGEIQ account created successfully.")
        print(f"User ID: {user.id}")
        print(f"Email: {user.email}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
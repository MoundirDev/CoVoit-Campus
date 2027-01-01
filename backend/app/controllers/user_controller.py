from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import SignupRequest
from app.utils.security import hash_password


def signup_user(data: SignupRequest, db: Session):

    # 1. Check whether the email already exists
    existing_email = db.scalar(
        select(User).where(User.email == str(data.email))
    )

    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    # 2. Check whether the phone number already exists
    existing_phone = db.scalar(
        select(User).where(User.phone == data.phone)
    )

    if existing_phone:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Phone number is already registered"
        )

    # 3. Hash the password
    hashed_password = hash_password(data.password)

    # 4. Create the user
    new_user = User(
        full_name=data.full_name.strip(),
        email=str(data.email).lower(),
        phone=data.phone.strip(),
        password_hash=hashed_password
    )

    # 5. Save the user
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email or phone number is already registered"
        )

    # 6. Return the created user
    return new_user
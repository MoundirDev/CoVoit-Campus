from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import LoginRequest
from app.utils.security import (
    verify_password,
    create_access_token
)


def login_user(data: LoginRequest, db: Session):
    # 1. Find user by email
    user = db.query(User).filter(
        User.email == data.email
    ).first()

    # 2. Check whether the user exists
    # Use the same error for unknown email and wrong password.
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # 3. Verify password
    if not verify_password(
        data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # 4. Generate JWT
    token = create_access_token(user.id)

    # 5. Return token and user
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }
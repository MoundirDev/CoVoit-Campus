from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.auth import LoginRequest, TokenResponse, SignupRequest
from app.schemas.user import UserResponse
from app.controllers.auth_controller import login_user
from app.controllers.user_controller import signup_user

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post("/login", response_model=TokenResponse)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    return login_user(data, db)

@router.post(
    "/signup",
    response_model=UserResponse,
    status_code=201
)
def signup(
    data: SignupRequest,
    db: Session = Depends(get_db)
):
    return signup_user(data, db)
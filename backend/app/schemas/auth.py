from pydantic import BaseModel, EmailStr, Field, model_validator
from app.schemas.user import UserResponse


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class SignupRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(min_length=8, max_length=20)
    password: str = Field(min_length=8)
    confirm_password: str

    @model_validator(mode="after")
    def check_passwords(self):
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match")

        return self

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
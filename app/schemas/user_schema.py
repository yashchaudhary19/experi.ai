from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    username: str
    email: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


class UserUpdateTelegram(BaseModel):
    telegram_chat_id: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    telegram_chat_id: str | None = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

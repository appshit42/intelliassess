
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from app.database import get_db
from app.models.models import User, Role
from app.core.security import (
    hash_password, verify_password,
    create_access_token, decode_token
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
oauth2 = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

class RegisterInput(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginInput(BaseModel):
    email: EmailStr
    password: str

@router.post("/register")
def register(data: RegisterInput, db: Session = Depends(get_db)):
    if len(data.password) < 10:
        raise HTTPException(400, "Password must have at least 10 characters")

    if db.query(User).filter_by(email=data.email).first():
        raise HTTPException(409, "Email already registered")

    user = User(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        role=Role.STUDENT
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return {"id": user.id, "name": user.name, "role": user.role.value}

@router.post("/login")
def login(data: LoginInput, db: Session = Depends(get_db)):
    user = db.query(User).filter_by(email=data.email).first()

    if not user or not verify_password(
        data.password, user.password_hash
    ):
        raise HTTPException(401, "Invalid email or password")

    token = create_access_token(user.id, user.role.value)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "role": user.role.value
        }
    }

def get_current_user(
    token: str = Depends(oauth2),
    db: Session = Depends(get_db)
):
    payload = decode_token(token)

    if not payload or not payload.get("sub"):
        raise HTTPException(401, "Invalid or expired token")

    user = db.get(User, int(payload["sub"]))

    if not user:
        raise HTTPException(401, "User not found")

    return user

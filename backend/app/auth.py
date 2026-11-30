import os
import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path

try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).resolve().parents[1] / ".env")
except ImportError:
    pass

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from . import models
from .database import get_db


SECRET_KEY = os.getenv("JWT_SECRET_KEY")
GOOGLE_CLIENT_ID = (
    os.getenv("STOCKSETU_GOOGLE_CLIENT_ID")
    or os.getenv("GOOGLE_CLIENT_ID", "")
).strip()
APPLE_CLIENT_ID = os.getenv("STOCKSETU_APPLE_CLIENT_ID", "").strip()
if not SECRET_KEY:
    if os.getenv("VERCEL"):
        raise RuntimeError("Set JWT_SECRET_KEY in the Vercel project environment variables.")
    SECRET_KEY = "stocksetu-local-development-only-change-before-deploying"

ALGORITHM = "HS256"
ACCESS_TOKEN_TTL_HOURS = int(os.getenv("ACCESS_TOKEN_TTL_HOURS", "168"))

# Password hashing: prefer argon2 (pwdlib) when available, fall back to PBKDF2.
try:
    from pwdlib import PasswordHash
    _password_hasher = PasswordHash.recommended()
    _HAS_ARGON2 = True
except Exception:
    _password_hasher = None
    _HAS_ARGON2 = False

_PBKDF2_ITERATIONS = 260000


def _pbkdf2_hash(password: str) -> str:
    salt = secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, _PBKDF2_ITERATIONS)
    return "pbkdf2$" + salt.hex() + "$" + dk.hex()


def _pbkdf2_verify(password: str, hashed: str) -> bool:
    try:
        _, salt_hex, dk_hex = hashed.split("$", 2)
        salt = bytes.fromhex(salt_hex)
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, _PBKDF2_ITERATIONS)
        return secrets.compare_digest(dk.hex(), dk_hex)
    except (ValueError, TypeError):
        return False


def hash_password(password: str) -> str:
    if _HAS_ARGON2 and _password_hasher is not None:
        try:
            return _password_hasher.hash(password)
        except Exception:
            pass
    return _pbkdf2_hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    if not hashed_password:
        return False
    if hashed_password.startswith("pbkdf2$"):
        return _pbkdf2_verify(password, hashed_password)
    # Try argon2 (pwdlib) first
    if _HAS_ARGON2 and _password_hasher is not None:
        try:
            return _password_hasher.verify(password, hashed_password)
        except Exception:
            pass
    return False


def create_access_token(user_id: int) -> str:
    expires_at = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_TTL_HOURS)
    payload = {"sub": str(user_id), "exp": expires_at}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
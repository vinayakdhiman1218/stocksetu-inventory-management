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


def create_refresh_token() -> str:
    return secrets.token_urlsafe(48)


def hash_refresh_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_TTL_HOURS)
    payload = {"sub": str(user_id), "exp": expires_at}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
# JWT Token Verification
security = HTTPBearer(auto_error=False)

def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db)
):
    try:
        if credentials is None:
            raise HTTPException(status_code=401, detail="Please log in to continue")

        token = credentials.credentials

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = int(payload["sub"])

    except (jwt.PyJWTError, ValueError, KeyError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    if not user.email_verified:
        raise HTTPException(status_code=403, detail="Please verify your email before using StockSetu.")

    return user


def verify_google_credential(credential: str) -> dict:
    """Verify the Google ID token signature, expiry, issuer and configured audience."""
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=503,
            detail="Google sign-in is not configured on this server.",
        )
    try:
        from google.oauth2 import id_token
        from google.auth.transport import requests as google_requests
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="Google auth library is not installed.") from exc
    try:
        claims = id_token.verify_oauth2_token(
            credential,
            google_requests.Request(),
            GOOGLE_CLIENT_ID,
        )
    except ValueError as exc:
        raise HTTPException(status_code=401, detail="Invalid Google credential.") from exc
    if claims.get("iss") not in {"accounts.google.com", "https://accounts.google.com"}:
        raise HTTPException(status_code=401, detail="Invalid Google issuer.")
    if not claims.get("email") or not claims.get("email_verified"):
        raise HTTPException(status_code=401, detail="Google account email is not verified.")
    return claims

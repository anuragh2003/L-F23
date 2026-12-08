import base64
import hashlib
import hmac
import json
import secrets
import time
from typing import Any

from fastapi import HTTPException, status


def new_password_hash(password: str) -> tuple[str, str]:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 310_000)
    return salt, digest.hex()


def verify_password(password: str, salt: str, expected_hash: str) -> bool:
    actual = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 310_000).hex()
    return hmac.compare_digest(actual, expected_hash)


class TokenManager:
    def __init__(self, secret: bytes, ttl_seconds: int) -> None:
        self._secret = secret
        self._ttl_seconds = ttl_seconds

    def issue(self, claims: dict[str, Any]) -> tuple[str, int]:
        payload = {**claims, "exp": int(time.time()) + self._ttl_seconds}
        encoded = base64.urlsafe_b64encode(json.dumps(payload, separators=(",", ":")).encode()).rstrip(b"=")
        signature = hmac.new(self._secret, encoded, hashlib.sha256).digest()
        token = encoded.decode() + "." + base64.urlsafe_b64encode(signature).rstrip(b"=").decode()
        return token, self._ttl_seconds

    def verify(self, token: str) -> dict[str, Any]:
        try:
            encoded_text, signature_text = token.split(".", maxsplit=1)
            encoded = encoded_text.encode()
            signature = base64.urlsafe_b64decode(signature_text + "=" * (-len(signature_text) % 4))
            expected = hmac.new(self._secret, encoded, hashlib.sha256).digest()
            if not hmac.compare_digest(signature, expected):
                raise ValueError("Invalid signature")
            payload_text = base64.urlsafe_b64decode(encoded_text + "=" * (-len(encoded_text) % 4))
            payload = json.loads(payload_text)
            if int(payload["exp"]) <= int(time.time()):
                raise ValueError("Expired token")
            if not isinstance(payload.get("sub"), str) or not isinstance(payload.get("role"), str):
                raise ValueError("Invalid claims")
            return payload
        except (ValueError, KeyError, TypeError, json.JSONDecodeError) as error:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token") from error

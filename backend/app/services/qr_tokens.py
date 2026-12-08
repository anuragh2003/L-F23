import hashlib
import hmac
import secrets
from datetime import UTC, datetime, timedelta


class QRTokenManager:
    def __init__(self, secret: bytes) -> None:
        self._secret = secret

    def issue(self, case_id: str, expires_at: datetime | None = None) -> str:
        expiry = expires_at or datetime.now(UTC) + timedelta(hours=24)
        message = f"{case_id}:{int(expiry.timestamp())}:{secrets.token_urlsafe(24)}"
        signature = hmac.new(self._secret, message.encode(), hashlib.sha256).hexdigest()
        return f"{message}:{signature}"

    def is_valid(self, token: str, now: datetime | None = None) -> bool:
        try:
            case_id, expires_text, nonce, signature = token.split(":", maxsplit=3)
            if not case_id or not nonce:
                return False
            message = f"{case_id}:{expires_text}:{nonce}"
            expected = hmac.new(self._secret, message.encode(), hashlib.sha256).hexdigest()
            expires_at = datetime.fromtimestamp(int(expires_text), UTC)
        except (ValueError, OverflowError):
            return False
        current = now or datetime.now(UTC)
        return expires_at > current and hmac.compare_digest(signature, expected)

    @staticmethod
    def token_hash(token: str) -> str:
        return hashlib.sha256(token.encode()).hexdigest()

import secrets
import uuid
from datetime import UTC, datetime
from typing import Any

from fastapi import HTTPException

from app.core.config import Settings
from app.core.security import TokenManager, new_password_hash, verify_password
from app.models.schemas import LoginRequest, PublicUser, Role, SignupRequest, TokenResponse, UserRecord
from app.repositories.base import Repository


class AuthService:
    def __init__(self, settings: Settings, repository: Repository, tokens: TokenManager) -> None:
        self.settings = settings
        self.repository = repository
        self.tokens = tokens

    def sign_up(self, payload: SignupRequest) -> TokenResponse:
        email = str(payload.email).lower()
        self._validate_domain(email)
        if self.settings.app_mode == "mock" and email == (self.settings.mock_admin_email or "").lower():
            raise HTTPException(status_code=409, detail="This email is reserved for the configured administrator.")
        if self.repository.get_user_by_email(email):
            raise HTTPException(status_code=409, detail="An account already exists for this email.")
        salt, password_hash = new_password_hash(payload.password)
        user = UserRecord(
            uid=str(uuid.uuid4()),
            email=email,
            name=payload.name.strip(),
            role=Role.OWNER,
            password_salt=salt,
            password_hash=password_hash,
            created_at=datetime.now(UTC),
        )
        self.repository.save_user(user)
        return self._response(user)

    def sign_in(self, payload: LoginRequest) -> TokenResponse:
        email = str(payload.email).lower()
        admin_email = (self.settings.mock_admin_email or "").lower()
        admin_password = self.settings.mock_admin_password
        is_configured_admin = self.settings.app_mode == "mock" and bool(admin_email) and email == admin_email
        if not is_configured_admin:
            self._validate_domain(email)
        if is_configured_admin and admin_password is None:
            raise HTTPException(status_code=503, detail="Administrator credentials are not configured.")
        if is_configured_admin and admin_password:
            if not secrets.compare_digest(payload.password, admin_password.get_secret_value()):
                raise HTTPException(status_code=401, detail="Email or password is incorrect.")
            user = self.repository.get_user_by_email(email)
            if user is None:
                salt, password_hash = new_password_hash(secrets.token_urlsafe(32))
                user = UserRecord(
                    uid=str(uuid.uuid4()),
                    email=email,
                    name=email.split("@", maxsplit=1)[0],
                    role=Role.ADMIN,
                    password_salt=salt,
                    password_hash=password_hash,
                    created_at=datetime.now(UTC),
                )
                self.repository.save_user(user)
            elif user.role != Role.ADMIN:
                user.role = Role.ADMIN
                self.repository.save_user(user)
        else:
            user = self.repository.get_user_by_email(email)
            if user is None or not verify_password(payload.password, user.password_salt, user.password_hash):
                raise HTTPException(status_code=401, detail="Email or password is incorrect.")
        return self._response(user)

    def authenticate(self, token: str) -> dict[str, Any]:
        if self.settings.app_mode == "live":
            import firebase_admin
            try:
                firebase_app = firebase_admin.get_app()
            except ValueError:
                firebase_app = firebase_admin.initialize_app(
                    options={"projectId": self.settings.google_cloud_project}
                )
            try:
                claims = firebase_admin.auth.verify_id_token(token, check_revoked=True, app=firebase_app)
            except (firebase_admin.exceptions.FirebaseError, ValueError, KeyError) as error:
                raise HTTPException(status_code=401, detail="Invalid Firebase ID token.") from error
            return {
                "sub": str(claims["uid"]),
                "email": str(claims.get("email", "")),
                "role": claims.get("role", "owner"),
                "name": claims.get("name", ""),
            }
        return self.tokens.verify(token)

    def _validate_domain(self, email: str) -> None:
        domain = email.partition("@")[2]
        allowed_domains = {
            entry.strip().lower()
            for entry in self.settings.allowed_email_domains.split(",")
            if entry.strip()
        }
        if not domain or domain not in allowed_domains:
            raise HTTPException(status_code=403, detail="Use an approved campus email address.")

    def _response(self, user: UserRecord) -> TokenResponse:
        token, ttl = self.tokens.issue({
            "sub": user.uid,
            "email": str(user.email),
            "name": user.name,
            "role": user.role.value,
        })
        return TokenResponse(
            access_token=token,
            expires_in=ttl,
            user=PublicUser(uid=user.uid, email=user.email, name=user.name, role=user.role),
        )

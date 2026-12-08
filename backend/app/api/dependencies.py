from dataclasses import dataclass

from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.models.schemas import Role


bearer = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class Principal:
    uid: str
    email: str
    name: str
    role: Role


def current_principal(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> Principal:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(status_code=401, detail="A valid access token is required.")
    claims = request.app.state.auth_service.authenticate(credentials.credentials)
    try:
        role = Role(claims["role"])
        return Principal(
            uid=claims["sub"],
            email=claims.get("email", ""),
            name=claims.get("name", ""),
            role=role,
        )
    except (KeyError, ValueError, TypeError) as error:
        raise HTTPException(status_code=401, detail="Access token has invalid user claims.") from error


def admin_principal(user: Principal = Depends(current_principal)) -> Principal:
    if user.role != Role.ADMIN:
        raise HTTPException(status_code=403, detail="Administrator access is required.")
    return user


def repository(request: Request):
    return request.app.state.repository

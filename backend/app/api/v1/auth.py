from fastapi import APIRouter, HTTPException, Request

from app.models.schemas import LoginRequest, SignupRequest, TokenResponse


router = APIRouter(prefix="/auth", tags=["auth"])


def _service(request: Request):
    if request.app.state.settings.app_mode != "mock":
        raise HTTPException(status_code=404, detail="Mock authentication is disabled in live mode.")
    return request.app.state.auth_service


@router.post("/signup", response_model=TokenResponse, status_code=201)
def sign_up(payload: SignupRequest, request: Request) -> TokenResponse:
    return _service(request).sign_up(payload)


@router.post("/login", response_model=TokenResponse)
def sign_in(payload: LoginRequest, request: Request) -> TokenResponse:
    return _service(request).sign_in(payload)

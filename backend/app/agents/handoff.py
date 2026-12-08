from app.services.qr_tokens import QRTokenManager


def issue_handoff_token(manager: QRTokenManager, case_id: str) -> tuple[str, str]:
    token = manager.issue(case_id)
    return token, manager.token_hash(token)


def verify_handoff_token(manager: QRTokenManager, token: str) -> bool:
    return manager.is_valid(token)

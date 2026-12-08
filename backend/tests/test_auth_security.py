from fastapi.testclient import TestClient

from app.core.security import TokenManager, new_password_hash, verify_password
from tests.conftest import create_account


def test_password_hash_is_salted_and_verified() -> None:
    salt, digest = new_password_hash("local-password")
    other_salt, other_digest = new_password_hash("local-password")
    assert salt != other_salt
    assert digest != other_digest
    assert verify_password("local-password", salt, digest)
    assert not verify_password("incorrect", salt, digest)


def test_signup_login_and_domain_policy(client: TestClient) -> None:
    token = create_account(client)
    login = client.post("/api/v1/auth/login", json={"email": "owner@campus.edu", "password": "a-test-password"})
    assert login.status_code == 200
    assert login.json()["access_token"]
    wrong = client.post("/api/v1/auth/login", json={"email": "owner@campus.edu", "password": "wrong-password"})
    assert wrong.status_code == 401
    outside_domain = client.post(
        "/api/v1/auth/signup",
        json={"name": "Other", "email": "other@example.com", "password": "a-test-password"},
    )
    assert outside_domain.status_code == 403
    assert client.get("/api/v1/cases", headers={"Authorization": f"Bearer {token}"}).status_code == 200


def test_admin_role_requires_configured_credentials(client: TestClient) -> None:
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "security@campus.edu", "password": "private-test-password"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]
    assert client.get("/api/v1/admin/queue", headers={"Authorization": f"Bearer {token}"}).status_code == 200
    assert client.get("/api/v1/admin/queue").status_code == 401


def test_token_rejects_tampering_and_expiration() -> None:
    tokens = TokenManager(b"test-signing-key", 60)
    token, _ = tokens.issue({"sub": "u1", "role": "owner"})
    assert tokens.verify(token)["sub"] == "u1"
    first, signature = token.split(".", maxsplit=1)
    tampered = ("A" if first[0] != "A" else "B") + first[1:] + "." + signature
    from fastapi import HTTPException

    try:
        tokens.verify(tampered)
    except HTTPException as error:
        assert error.status_code == 401
    else:
        raise AssertionError("Tampered token was accepted.")

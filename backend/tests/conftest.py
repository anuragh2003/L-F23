from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr

from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def client(tmp_path) -> Iterator[TestClient]:
    settings = Settings(
        app_mode="mock",
        allowed_email_domains="campus.edu,niat.edu",
        cors_origins="http://localhost:5173",
        jwt_secret=SecretStr("test-key-for-unit-tests"),
        mock_admin_email="security@campus.edu",
        mock_admin_password=SecretStr("private-test-password"),
        storage_dir=tmp_path / "storage",
    )
    with TestClient(create_app(settings)) as test_client:
        yield test_client


def create_account(client: TestClient, email: str = "owner@campus.edu") -> str:
    response = client.post("/api/v1/auth/signup", json={
        "name": "Demo Owner",
        "email": email,
        "password": "a-test-password",
    })
    assert response.status_code == 201
    return response.json()["access_token"]

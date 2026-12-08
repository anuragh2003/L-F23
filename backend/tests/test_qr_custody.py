from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient

from app.models.schemas import CaseStatus
from app.models.schemas import CustodyEvent
from app.repositories.memory import InMemoryRepository
from app.services.custody_log import append_custody_event, verify_custody_chain
from app.services.qr_tokens import QRTokenManager
from tests.conftest import create_account


def test_qr_tokens_expire_and_detect_tampering() -> None:
    manager = QRTokenManager(b"qr-test-key")
    now = datetime.now(UTC)
    token = manager.issue("case-1", now + timedelta(hours=1))
    assert manager.is_valid(token, now)
    assert not manager.is_valid(token + "x", now)
    assert not manager.is_valid(token, now + timedelta(hours=2))
    assert manager.token_hash(token) != manager.token_hash(token + "x")


def test_custody_log_detects_changed_or_reordered_events() -> None:
    repository = InMemoryRepository()
    timestamp = datetime.now(UTC)
    append_custody_event(repository, "case-1", "verified", "owner-1", timestamp)
    append_custody_event(repository, "case-1", "handoff", "admin-1", timestamp + timedelta(seconds=1))
    events = repository.list_custody_events("case-1")
    assert verify_custody_chain(events)
    tampered = events[1].model_copy(update={"actor_uid": "other-admin"})
    assert not verify_custody_chain([events[0], tampered])
    assert not verify_custody_chain(list(reversed(events)))


def test_pickup_pass_is_authenticated_and_cannot_be_replayed(client: TestClient) -> None:
    owner_token = create_account(client, "pickup@campus.edu")
    owner_headers = {"Authorization": f"Bearer {owner_token}"}
    report = client.post(
        "/api/v1/reports/found",
        data={
            "title": "Navy backpack",
            "description": "Navy backpack with a yellow keyring",
            "category": "Bags",
            "zone": "Library",
            "occurred_at": datetime.now(UTC).isoformat(),
            "hidden_details": '{"lining":"orange"}',
        },
        headers=owner_headers,
    )
    assert report.status_code == 201
    case_id = report.json()["id"]
    case = client.app.state.repository.get_case(case_id)
    case.status = CaseStatus.VERIFIED
    client.app.state.repository.save_case(case)

    pickup = client.get(f"/api/v1/cases/{case_id}/pickup", headers=owner_headers)
    assert pickup.status_code == 200
    admin_login = client.post(
        "/api/v1/auth/login",
        json={"email": "security@campus.edu", "password": "private-test-password"},
    )
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}
    scan = client.post("/api/v1/handoff/scan", json={"token": pickup.json()["token"]}, headers=admin_headers)
    assert scan.status_code == 200
    assert scan.json()["status"] == "closed"
    replay = client.post("/api/v1/handoff/scan", json={"token": pickup.json()["token"]}, headers=admin_headers)
    assert replay.status_code == 410

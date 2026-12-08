from fastapi.testclient import TestClient

from tests.conftest import create_account


def _report_data() -> dict[str, str]:
    return {
        "title": "Navy backpack",
        "description": "Navy blue backpack with zip pockets",
        "category": "Bags",
        "zone": "Library",
        "occurred_at": "2026-12-08T10:00:00+00:00",
        "attributes": '{"colour":"navy"}',
        "hidden_details": "{}",
    }


def test_create_report_and_enforce_case_ownership(client: TestClient) -> None:
    owner_token = create_account(client)
    owner_headers = {"Authorization": f"Bearer {owner_token}"}
    report = client.post("/api/v1/reports/lost", data=_report_data(), headers=owner_headers)
    assert report.status_code == 201
    case = report.json()
    assert case["title"] == "Navy backpack"
    assert client.get("/api/v1/cases/" + case["id"], headers=owner_headers).status_code == 200
    other_token = create_account(client, "other@campus.edu")
    private = client.get("/api/v1/cases/" + case["id"], headers={"Authorization": f"Bearer {other_token}"})
    assert private.status_code == 404


def test_report_requires_auth_and_rejects_unknown_image(client: TestClient) -> None:
    assert client.post("/api/v1/reports/found", data=_report_data()).status_code == 401
    token = create_account(client, "finder@campus.edu")
    headers = {"Authorization": f"Bearer {token}"}
    response = client.post(
        "/api/v1/reports/found",
        data={**_report_data(), "hidden_details": '{"inside":"red lining"}'},
        files={"images": ("not-image.jpg", b"not an image", "image/jpeg")},
        headers=headers,
    )
    assert response.status_code == 415


def test_new_report_creates_private_safe_match_for_existing_case(client: TestClient) -> None:
    token = create_account(client, "matching@campus.edu")
    headers = {"Authorization": f"Bearer {token}"}
    lost = client.post("/api/v1/reports/lost", data=_report_data(), headers=headers)
    assert lost.status_code == 201
    found = client.post(
        "/api/v1/reports/found",
        data={
            **_report_data(),
            "title": "Navy backpack found",
            "description": "Navy backpack with yellow keyring and zip pockets",
            "hidden_details": '{"lining":"orange"}',
        },
        headers=headers,
    )
    assert found.status_code == 201

    case = client.get(f"/api/v1/cases/{lost.json()['id']}", headers=headers)
    matches = client.get(f"/api/v1/cases/{lost.json()['id']}/matches", headers=headers)
    events = client.get(f"/api/v1/cases/{lost.json()['id']}/events", headers=headers)
    assert case.json()["status"] == "matched"
    assert len(matches.json()) == 1
    assert matches.json()[0]["title"] == "Navy backpack found"
    assert "hidden_details" not in matches.json()[0]
    assert "orange" not in matches.text
    assert "Candidate search complete; 1 compatible item(s) found" in events.text


def test_request_id_and_security_headers_are_present(client: TestClient) -> None:
    response = client.get("/healthz", headers={"X-Request-ID": "test-request-123"})
    assert response.headers["x-request-id"] == "test-request-123"
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"

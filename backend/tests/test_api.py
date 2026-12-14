from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200


def test_create_and_get_document():
    response = client.post(
        "/api/documents",
        headers={"X-User": "test@example.com"},
        json={"title": "Automated Test Document", "content": "<p>Hello Test</p>"}
    )
    assert response.status_code == 200

    document = response.json()
    doc_id = document["id"]

    get_response = client.get(
        f"/api/documents/{doc_id}",
        headers={"X-User": "test@example.com"}
    )
    assert get_response.status_code == 200
    assert get_response.json()["title"] == "Automated Test Document"


def test_viewer_cannot_edit_document():
    owner = {"X-User": "owner-test@example.com"}
    viewer = {"X-User": "viewer-test@example.com"}

    created = client.post(
        "/api/documents",
        headers=owner,
        json={"title": "Viewer Test", "content": "<p>Original</p>"}
    )
    doc_id = created.json()["id"]

    shared = client.post(
        f"/api/documents/{doc_id}/share",
        headers=owner,
        json={"email": "viewer-test@example.com", "permission": "viewer"}
    )
    assert shared.status_code == 200

    edit = client.put(
        f"/api/documents/{doc_id}",
        headers=viewer,
        json={"title": "Changed", "content": "<p>Modified</p>"}
    )
    assert edit.status_code == 403

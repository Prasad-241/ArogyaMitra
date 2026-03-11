import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app
from app.db.database import get_db, Base

# Use in-memory SQLite for tests
TEST_DB_URL = "sqlite:///./test.db"
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="module")
def client():
    Base.metadata.create_all(bind=engine)
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    Base.metadata.drop_all(bind=engine)


def test_root(client):
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["app"] == "ArogyaMitra"


def test_health_check(client):
    r = client.get("/health")
    assert r.status_code == 200


def test_register(client):
    r = client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "username": "testuser",
        "password": "password123",
        "full_name": "Test User",
    })
    assert r.status_code == 201
    data = r.json()
    assert "access_token" in data
    assert data["user"]["email"] == "test@example.com"
    return data["access_token"]


def test_login(client):
    r = client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "password123",
    })
    assert r.status_code == 200
    assert "access_token" in r.json()


def test_login_invalid(client):
    r = client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "wrongpassword",
    })
    assert r.status_code == 401


def test_get_profile_unauthenticated(client):
    r = client.get("/api/v1/users/profile")
    assert r.status_code == 401


def test_get_profile_authenticated(client):
    # Login first
    r = client.post("/api/v1/auth/login", json={"email": "test@example.com", "password": "password123"})
    token = r.json()["access_token"]
    r = client.get("/api/v1/users/profile", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert r.json()["email"] == "test@example.com"


def test_update_profile(client):
    r = client.post("/api/v1/auth/login", json={"email": "test@example.com", "password": "password123"})
    token = r.json()["access_token"]
    r = client.put("/api/v1/users/profile",
        json={"age": 28, "fitness_goal": "weight_loss", "fitness_level": "beginner"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert r.status_code == 200
    assert r.json()["fitness_goal"] == "weight_loss"


def test_charity_charities(client):
    r = client.get("/api/v1/charity/charities")
    assert r.status_code == 200
    assert len(r.json()["charities"]) > 0

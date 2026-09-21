"""Persistence layer.

Uses MongoDB when MONGODB_URI is configured. For a zero-setup SIH demo it
falls back to a local JSON store, so the application still runs offline.
"""
from __future__ import annotations

import json
import os
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

try:
    from pymongo import MongoClient
except ImportError:  # optional until MongoDB is enabled
    MongoClient = None

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)
STORE_FILE = DATA_DIR / "runtime_store.json"
_LOCK = threading.RLock()

_DEFAULT_STORE = {
    "users": [],
    "field_reports": [],
    "notifications": [],
    "activity": [],
}

_client = None
_db = None


def _now():
    return datetime.now(timezone.utc).isoformat()


def _load_local():
    with _LOCK:
        if not STORE_FILE.exists():
            STORE_FILE.write_text(json.dumps(_DEFAULT_STORE, indent=2), encoding="utf-8")
        try:
            data = json.loads(STORE_FILE.read_text(encoding="utf-8"))
        except Exception:
            data = dict(_DEFAULT_STORE)
        for key, value in _DEFAULT_STORE.items():
            data.setdefault(key, value.copy() if isinstance(value, list) else value)
        return data


def _save_local(data):
    with _LOCK:
        STORE_FILE.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def init_db():
    """Connect to MongoDB if configured; otherwise use JSON fallback."""
    global _client, _db
    uri = os.getenv("MONGODB_URI", "").strip()
    db_name = os.getenv("MONGODB_DB", "bhu_drishti")
    if uri and MongoClient:
        try:
            _client = MongoClient(uri, serverSelectionTimeoutMS=2500)
            _client.admin.command("ping")
            _db = _client[db_name]
            return {"mode": "mongodb", "database": db_name, "connected": True}
        except Exception:
            _client = None
            _db = None
    return {"mode": "local-json", "database": str(STORE_FILE), "connected": True}


def db_status():
    if _db is not None:
        try:
            _client.admin.command("ping")
            return {"mode": "mongodb", "connected": True, "database": _db.name}
        except Exception:
            pass
    return {"mode": "local-json", "connected": True, "database": str(STORE_FILE)}


def _collection(name):
    return _db[name] if _db is not None else None


def find_user(username: str):
    username = username.strip().lower()
    col = _collection("users")
    if col is not None:
        return col.find_one({"username": username}, {"_id": 0})
    data = _load_local()
    return next((u for u in data["users"] if u.get("username") == username), None)


def save_user(user: dict[str, Any]):
    col = _collection("users")
    if col is not None:
        col.update_one({"username": user["username"]}, {"$set": user}, upsert=True)
        return
    data = _load_local()
    data["users"] = [u for u in data["users"] if u.get("username") != user["username"]]
    data["users"].append(user)
    _save_local(data)


def add_record(collection_name: str, record: dict[str, Any]):
    record = dict(record)
    record.setdefault("created_at", _now())
    col = _collection(collection_name)
    if col is not None:
        col.insert_one(record)
        return record
    data = _load_local()
    data.setdefault(collection_name, []).append(record)
    _save_local(data)
    return record


def list_records(collection_name: str, limit: int = 100):
    col = _collection(collection_name)
    if col is not None:
        return list(col.find({}, {"_id": 0}).sort("created_at", -1).limit(limit))
    data = _load_local()
    return list(reversed(data.get(collection_name, [])[-limit:]))

"""Bhu-Drishti AI - integrated Flask REST API for the SIH prototype."""
from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
import re
import threading
from typing import Any

from flask import Flask, jsonify, request, session
from functools import wraps
import os
from werkzeug.security import check_password_hash, generate_password_hash
from dotenv import load_dotenv

from models.parcel_store import (
    get_all_parcels,
    get_parcel,
    get_geojson_collection,
    search_parcels,
)
from models.risk_engine import calculate_xai_risk
from models.graph_engine import build_land_knowledge_graph
from models.ocr_engine import analyze_document, get_available_samples, get_sample_document
from models.legal_notices_gen import generate_show_cause_notice
from models.database import init_db, db_status, find_user, save_user, add_record, list_records

from models.audit_blockchain import (
    get_audit_trail,
    verify_audit_chain,
    record_event,
)

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / "backend" / ".env")

app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY", "bhu-drishti-demo-secret-change-in-production")
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.json.ensure_ascii = False

_lock = threading.RLock()
_runtime = {
    "patwari_reports": [],
    "ocr_processed": 0,
    "legal_notices": 0,
    "alerts": [],
}

DB_INFO = init_db()

ROLES = {
    "collector": {
        "label": "District Magistrate (DM)",
        "permissions": ["view_all", "risk_analysis", "gis", "audit", "legal_action", "reports"],
    },
    "tehsildar": {
        "label": "Tehsildar / Magistrate",
        "permissions": ["view_all", "risk_analysis", "gis", "audit", "legal_action"],
    },
    "patwari": {
        "label": "Lekhpal / Patwari (Field)",
        "permissions": ["view_assigned", "gis", "field_report", "evidence_upload"],
    },
    "citizen": {
        "label": "Citizen / Landowner",
        "permissions": ["view_own", "passbook", "alerts"],
    },
}


DEMO_USERS = [
    {"username": "dm", "name": "Aarav Singh", "role": "collector", "password": "demo123", "own_khasras": ["142", "143", "144", "145", "147"]},
    {"username": "tehsildar", "name": "Neha Sharma", "role": "tehsildar", "password": "demo123", "own_khasras": ["142", "143", "144", "145", "147"]},
    {"username": "patwari", "name": "Rajesh Kumar", "role": "patwari", "password": "demo123", "own_khasras": ["142", "143", "144", "147"]},
    {"username": "citizen", "name": "Ramlal Verma", "role": "citizen", "password": "demo123", "own_khasras": ["142"]},
]

def ensure_demo_users():
    for item in DEMO_USERS:
        if not find_user(item["username"]):
            save_user({
                "username": item["username"],
                "name": item["name"],
                "role": item["role"],
                "password_hash": generate_password_hash(item["password"]),
                "own_khasras": item["own_khasras"],
                "active": True,
            })

ensure_demo_users()


def current_user():
    username = session.get("username")
    if not username:
        return None
    return find_user(username)


def require_auth(roles=None):
    allowed = set(roles or [])
    def decorator(fn):
        @wraps(fn)
        def wrapped(*args, **kwargs):
            user = current_user()
            if not user:
                return jsonify({"error": "Authentication required", "code": "AUTH_REQUIRED"}), 401
            if allowed and user.get("role") not in allowed:
                return jsonify({"error": "Access denied for this role", "code": "FORBIDDEN"}), 403
            return fn(*args, **kwargs)
        return wrapped
    return decorator


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def parcel_with_live_risk(parcel: dict[str, Any]) -> dict[str, Any]:
    """Return parcel data while preserving curated demo XAI factors."""
    data = dict(parcel)
    # The repository contains curated ground-truth scores. Recalculate only
    # when no XAI breakdown is available so the UI always has an explanation.
    if not data.get("xai_breakdown"):
        data.update(calculate_xai_risk(data))
    return data


def first_reason(parcel: dict[str, Any]) -> str:
    factors = parcel.get("xai_breakdown") or []
    if factors:
        return factors[0].get("factor", "AI anomaly detected")
    return "No critical anomaly detected"


def safe_khasra(value: Any) -> str:
    return str(value or "").strip().replace("/", "-")


@app.post("/api/auth/register")
def auth_register():
    """Public citizen registration. Government roles are provisioned, not self-created."""
    body = request.get_json(silent=True) or {}
    name = str(body.get("name", "")).strip()
    username = str(body.get("username", "")).strip().lower()
    email = str(body.get("email", "")).strip().lower()
    mobile = re.sub(r"\D", "", str(body.get("mobile", "")))
    password = str(body.get("password", ""))
    confirm = str(body.get("confirm_password", ""))

    if len(name) < 2:
        return jsonify({"error": "Full name is required"}), 400
    if not re.fullmatch(r"[a-z0-9][a-z0-9._-]{2,29}", username):
        return jsonify({"error": "Username must be 3-30 characters and use letters, numbers, dot, underscore or hyphen"}), 400
    if email and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({"error": "Enter a valid email address"}), 400
    if mobile and not re.fullmatch(r"[6-9]\d{9}", mobile):
        return jsonify({"error": "Enter a valid 10-digit Indian mobile number"}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400
    if password != confirm:
        return jsonify({"error": "Passwords do not match"}), 400
    if find_user(username):
        return jsonify({"error": "Username already exists"}), 409

    user = {
        "username": username,
        "name": name,
        "email": email,
        "mobile": mobile,
        "role": "citizen",
        "password_hash": generate_password_hash(password),
        "own_khasras": [],
        "active": True,
        "account_source": "self_registration",
        "created_at": now_iso(),
    }
    save_user(user)
    add_record("activity", {"type": "ACCOUNT_CREATED", "username": username, "role": "citizen", "at": now_iso()})
    return jsonify({
        "created": True,
        "message": "Citizen account created. Please sign in.",
        "user": {"username": username, "name": name, "role": "citizen"},
    }), 201


@app.post("/api/auth/login")
def auth_login():
    body = request.get_json(silent=True) or {}
    username = str(body.get("username", "")).strip().lower()
    password = str(body.get("password", ""))
    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400
    user = find_user(username)
    if not user or not user.get("active", True) or not check_password_hash(user.get("password_hash", ""), password):
        return jsonify({"error": "Invalid username or password"}), 401
    session.clear()
    session["username"] = username
    add_record("activity", {"type": "LOGIN", "username": username, "role": user.get("role"), "at": now_iso()})
    return jsonify({"authenticated": True, "user": {k: user.get(k) for k in ["username", "name", "role", "own_khasras"]}})


@app.post("/api/auth/logout")
def auth_logout():
    username = session.get("username")
    session.clear()
    if username:
        add_record("activity", {"type": "LOGOUT", "username": username, "at": now_iso()})
    return jsonify({"authenticated": False})


@app.get("/api/auth/me")
def auth_me():
    user = current_user()
    if not user:
        return jsonify({"authenticated": False}), 401
    return jsonify({"authenticated": True, "user": {k: user.get(k) for k in ["username", "name", "role", "own_khasras"]}})


@app.get("/api/db/status")
@require_auth({"collector", "tehsildar"})
def database_status():
    return jsonify(db_status())


@app.get("/api/health")
def health():
    return jsonify({
        "status": "ok",
        "service": "Bhu-Drishti Flask REST API",
        "timestamp": now_iso(),
        "version": "2.0-integrated",
    })


@app.get("/api/roles")
@require_auth()
def roles():
    return jsonify({"roles": ROLES})


@app.get("/api/summary")
@require_auth({"collector", "tehsildar"})
def summary():
    parcels = get_all_parcels()
    high_risk = [p for p in parcels if float(p.get("risk_score", 0)) >= 75]
    review = [p for p in parcels if 40 <= float(p.get("risk_score", 0)) < 75]
    clean = [p for p in parcels if float(p.get("risk_score", 0)) < 40]
    litigation = [p for p in parcels if p.get("litigation", {}).get("is_litigated")]
    lien = [p for p in parcels if p.get("banking_lien", {}).get("has_lien")]
    statutory = [p for p in parcels if p.get("statutory_compliance", {}).get("sc_st_alienation_violation")]
    critical_fraud = [p for p in parcels if p.get("status") in {"SYNDICATE_FLAGGED", "STATUTORY_VIOLATION", "WATERBODY_ENCROACHMENT"}]

    variance_values = [abs(float(p.get("area_discrepancy_pct", 0))) for p in parcels]
    boundary_integrity = round(max(0, 100 - (sum(variance_values) / max(1, len(variance_values)))), 1)
    avg_risk = round(sum(float(p.get("risk_score", 0)) for p in parcels) / max(1, len(parcels)), 1)

    alerts = sorted(
        [
            {
                "khasra_no": p["khasra_no"],
                "risk_score": p.get("risk_score", 0),
                "status": p.get("status"),
                "owner": p.get("recorded_owner"),
                "reason": first_reason(p),
            }
            for p in high_risk
        ],
        key=lambda x: x["risk_score"],
        reverse=True,
    )[:6]

    with _lock:
        activity = {
            "patwari_field_reports": len(_runtime["patwari_reports"]),
            "ocr_documents_processed": _runtime["ocr_processed"],
            "legal_notices_generated": _runtime["legal_notices"],
            "citizen_alerts": len(_runtime["alerts"]),
        }

    return jsonify({
        "timestamp": now_iso(),
        "total_parcels": len(parcels),
        "high_risk": len(high_risk),
        "review_required": len(review),
        "verified_clean": len(clean),
        "active_litigations": len(litigation),
        "bank_encumbered": len(lien),
        "critical_fraud": len(critical_fraud),
        "statutory_flags": len(statutory),
        "average_risk": avg_risk,
        "alerts": alerts,
        "activity": activity,
        "governance": {
            "boundary_integrity": boundary_integrity,
            "mutation_risk": "HIGH" if avg_risk >= 60 else "MODERATE" if avg_risk >= 35 else "LOW",
            "records_reconciled": f"{len(clean) + len(high_risk) + len(review)}/{len(parcels)}",
        },
        "source": "Bhu-Drishti demonstration parcel repository",
    })


@app.get("/api/parcels")
@require_auth({"collector", "tehsildar", "patwari", "citizen"})
def parcels():
    query = request.args.get("q", "").strip()
    data = search_parcels(query) if query else get_all_parcels()
    user = current_user()
    if user and user.get("role") == "citizen":
        allowed = set(user.get("own_khasras", []))
        data = [p for p in data if str(p.get("khasra_no")) in allowed]
    return jsonify({
        "count": len(data),
        "parcels": [parcel_with_live_risk(p) for p in data],
    })


@app.get("/api/parcels/<khasra_no>")
@require_auth({"collector", "tehsildar", "patwari", "citizen"})
def parcel_detail(khasra_no: str):
    parcel = get_parcel(safe_khasra(khasra_no))
    user = current_user()
    if user and user.get("role") == "citizen" and safe_khasra(khasra_no) not in user.get("own_khasras", []):
        return jsonify({"error": "Citizens can only access their own land records", "code": "OWNERSHIP_SCOPE"}), 403
    if not parcel:
        return jsonify({"error": "Parcel not found", "khasra_no": khasra_no}), 404
    return jsonify(parcel_with_live_risk(parcel))


@app.get("/api/parcels.geojson")
@require_auth({"collector", "tehsildar", "patwari"})
def parcel_geojson():
    return jsonify(get_geojson_collection())


@app.get("/api/search")
@require_auth({"collector", "tehsildar", "patwari", "citizen"})
def parcel_search():
    q = request.args.get("q", "").strip()
    if not q:
        return jsonify({"results": []})
    results = search_parcels(q)
    user = current_user()
    if user and user.get("role") == "citizen":
        allowed = set(user.get("own_khasras", []))
        results = [p for p in results if str(p.get("khasra_no")) in allowed]
    return jsonify({"query": q, "results": results})


@app.get("/api/audit")
@require_auth({"collector", "tehsildar"})
def audit():
    khasra = request.args.get("khasra", "ALL")
    return jsonify(get_audit_trail(khasra))


@app.get("/api/audit/verify")
@require_auth({"collector", "tehsildar"})
def audit_verify():
    return jsonify(verify_audit_chain())


@app.post("/api/audit/events")
@require_auth({"collector", "tehsildar", "patwari"})
def audit_event():
    body = request.get_json(silent=True) or {}
    khasra = safe_khasra(body.get("khasra_no"))
    if not khasra:
        return jsonify({"error": "khasra_no is required"}), 400
    event_type = str(body.get("event_type", "MANUAL_REVIEW"))
    actor = str(body.get("actor", "System User"))
    payload = str(body.get("payload_summary", "Manual audit event"))
    result = record_event(khasra, event_type, actor, payload, now_iso())
    return jsonify(result), 201


@app.get("/api/graph")
@require_auth({"collector", "tehsildar"})
def graph():
    return jsonify(build_land_knowledge_graph())


@app.get("/api/ocr/samples")
@require_auth({"collector", "tehsildar"})
def ocr_samples():
    return jsonify({"samples": get_available_samples()})


@app.post("/api/ocr/analyze")
@require_auth({"collector", "tehsildar"})
def ocr_analyze():
    body = request.get_json(silent=True) or {}
    sample_id = body.get("sample_id") or body.get("document_id") or "khatauni_142"
    try:
        document = get_sample_document(sample_id)
        result = analyze_document(sample_id)
    except ValueError:
        return jsonify({"error": "OCR sample not found", "sample_id": sample_id}), 404
    with _lock:
        _runtime["ocr_processed"] += 1
    try:
        record_event(
            str(result.get("structured_data", {}).get("khasra_no", {}).get("value", "UNKNOWN")),
            "OCR_ANALYSIS",
            "Bhu-Drishti OCR Engine",
            f"Processed {document.get('sample_filename', sample_id)}",
            now_iso(),
        )
    except Exception:
        pass
    return jsonify(result)


@app.post("/api/notices/generate")
@require_auth({"collector", "tehsildar"})
def notice_generate():
    body = request.get_json(silent=True) or {}
    khasra = safe_khasra(body.get("khasra_no", "142"))
    parcel = get_parcel(khasra)
    if not parcel:
        return jsonify({"error": "Parcel not found", "khasra_no": khasra}), 404
    parcel = parcel_with_live_risk(parcel)
    notice = generate_show_cause_notice(
        parcel,
        officer_name=body.get("officer_name", "District Revenue Officer, Bhu-Drishti Pilot"),
        officer_title=body.get("officer_title", "Tehsildar / Assistant Collector 1st Class, Tehsil Sadar"),
    )
    with _lock:
        _runtime["legal_notices"] += 1
    try:
        record_event(khasra, "LEGAL_NOTICE_GENERATED", "Tehsildar Portal", notice["notice_no"], now_iso())
    except Exception:
        pass
    return jsonify(notice)


@app.post("/api/alerts/simulate")
@require_auth({"collector", "tehsildar", "citizen"})
def simulate_alert():
    body = request.get_json(silent=True) or {}
    khasra = safe_khasra(body.get("khasra_no", "142"))
    parcel = get_parcel(khasra)
    if not parcel:
        return jsonify({"error": "Parcel not found"}), 404
    trace_id = f"BD-ALERT-{datetime.now().strftime('%Y%m%d%H%M%S')}-{khasra}"
    alert = {
        "trace_id": trace_id,
        "khasra_no": khasra,
        "phone": body.get("phone", "DEMO-MASKED"),
        "message": f"Unauthorized mutation/risk event detected for Khasra #{khasra}. Verify your land record.",
        "timestamp": now_iso(),
    }
    add_record("notifications", alert)
    with _lock:
        _runtime["alerts"].append(alert)
    try:
        record_event(khasra, "CITIZEN_ALERT", "Bhu-Mitra Alert Service", trace_id, now_iso())
    except Exception:
        pass
    return jsonify(alert)


@app.post("/api/field-reports")
@require_auth({"collector", "tehsildar", "patwari"})
def field_report():
    body = request.get_json(silent=True) or {}
    khasra = safe_khasra(body.get("khasra_no"))
    parcel = get_parcel(khasra)
    if not parcel:
        return jsonify({"error": "Parcel not found"}), 404

    report = {
        "report_id": f"FIELD-{datetime.now().strftime('%Y%m%d%H%M%S%f')}",
        "khasra_no": khasra,
        "ground_area_ha": float(body.get("ground_area_ha", parcel.get("gis_calculated_area_ha", 0))),
        "gps": body.get("gps") or {"lat": parcel.get("centroid", [None, None])[0], "lon": parcel.get("centroid", [None, None])[1], "accuracy_m": 1.2},
        "remarks": str(body.get("remarks", "")),
        "evidence_attached": bool(body.get("evidence_attached", False)),
        "officer": str(body.get("officer", "Patwari Field App")),
        "timestamp": now_iso(),
        "status": "SYNCED",
    }
    add_record("field_reports", report)
    with _lock:
        _runtime["patwari_reports"].append(report)
    try:
        record_event(khasra, "FIELD_VERIFICATION", report["officer"], f"Field report {report['report_id']} synced", report["timestamp"])
    except Exception:
        pass
    return jsonify(report), 201


@app.get("/api/field-reports")
@require_auth({"collector", "tehsildar", "patwari"})
def field_reports():
    with _lock:
        return jsonify({"count": len(_runtime["patwari_reports"]), "reports": list(_runtime["patwari_reports"])})


@app.get("/api/satellite/<khasra_no>")
@require_auth({"collector", "tehsildar"})
def satellite_analysis(khasra_no: str):
    parcel = get_parcel(safe_khasra(khasra_no))
    if not parcel:
        return jsonify({"error": "Parcel not found"}), 404
    official = float(parcel.get("official_area_ha", 0))
    gis = float(parcel.get("gis_calculated_area_ha", official))
    delta = round(gis - official, 2)
    pct = round((delta / official * 100) if official else 0, 2)
    status = parcel.get("status", "VERIFIED")
    change_type = "Potential boundary / land-use change" if abs(pct) >= 5 else "Stable / low variance"
    return jsonify({
        "khasra_no": parcel["khasra_no"],
        "baseline_year": 2020,
        "current_year": 2026,
        "official_area_ha": official,
        "current_gis_area_ha": gis,
        "area_delta_ha": delta,
        "area_change_pct": pct,
        "change_type": change_type,
        "risk_score": parcel.get("risk_score", 0),
        "status": status,
        "ai_findings": [f.get("factor") for f in parcel.get("xai_breakdown", [])[:4]],
    })


@app.post("/api/voice/query")
@require_auth()
def voice_query():
    body = request.get_json(silent=True) or {}
    query = str(body.get("query", "")).strip()
    match = re.search(r"(?:khasra|खसरा|parcel|plot)\s*[#:-]?\s*(\d+)", query, re.I)
    khasra = match.group(1) if match else "142"
    parcel = get_parcel(khasra)
    if not parcel:
        answer_en = f"I could not find Khasra {khasra} in the demonstration repository."
        answer_hi = f"डेमो रिपॉजिटरी में खसरा {khasra} नहीं मिला।"
        return jsonify({"query": query, "answer_en": answer_en, "answer_hi": answer_hi, "khasra_no": khasra})

    risk = parcel.get("risk_score", 0)
    owner = parcel.get("recorded_owner", "Unknown")
    status = parcel.get("status", "UNKNOWN").replace("_", " ")
    reason = first_reason(parcel)
    answer_en = f"Khasra {khasra} is recorded to {owner}. Risk score is {risk}/100 and status is {status}. Main finding: {reason}."
    answer_hi = f"खसरा {khasra} के रिकॉर्डेड मालिक {owner} हैं। जोखिम स्कोर {risk}/100 है और स्थिति {status} है। मुख्य निष्कर्ष: {reason}."
    return jsonify({"query": query, "khasra_no": khasra, "answer_en": answer_en, "answer_hi": answer_hi, "risk_score": risk, "status": status})


@app.errorhandler(404)
def not_found(_error):
    return jsonify({"error": "API route not found"}), 404


@app.errorhandler(500)
def server_error(error):
    return jsonify({"error": "Internal server error", "detail": str(error)}), 500


if __name__ == "__main__":
    print("=" * 68)
    print("BHU-DRISHTI AI — Integrated Flask REST API")
    print("Backend: http://127.0.0.1:8000")
    print("Health : http://127.0.0.1:8000/api/health")
    print(f"Database: {DB_INFO['mode']}")
    print("=" * 68)
    app.run(host="127.0.0.1", port=8000, debug=True)

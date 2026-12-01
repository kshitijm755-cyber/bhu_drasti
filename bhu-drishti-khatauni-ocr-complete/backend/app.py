"""
Bhu-Drishti AI: Backend REST API Server
Flask + NetworkX + Shapely/GeoJSON + Indic Natural Language Engine
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from models.parcel_store import get_all_parcels, get_parcel, get_geojson_collection, PARCELS_DB
from models.ulpin_generator import generate_ulpin, validate_boundary_integrity
from models.risk_engine import calculate_xai_risk
from models.graph_engine import build_land_knowledge_graph
from models.ocr_engine import analyze_document, get_available_samples
from models.legal_notice_gen import generate_show_cause_notice
from models.audit_blockchain import get_audit_trail, record_satellite_audit, record_audit_event
from services.earth_engine import get_ee_status
from services.satellite_analysis import (
    query_sentinel2_metadata,
    get_sentinel2_tiles_for_khasra,
    calculate_temporal_change
)
from services.bhuvan_service import get_layer_registry, get_bhuvan_configuration
from services.khatauni_ocr import process_khatauni_document
from services.face_biometrics import (
    decode_image_payload,
    detect_and_extract_face,
    match_face_embedding,
)

app = Flask(__name__)
CORS(app)

from database import (
    init_db,
    verify_user,
    get_demo_users_list,
    register_new_user,
    save_verified_khatauni,
    get_verified_khatauni_list,
    get_citizens_with_face_status,
    get_citizen_by_identifier,
    save_citizen_face_enrollment,
    get_enrolled_citizen_embeddings,
    log_face_auth_attempt,
    get_recent_face_auth_logs,
)

# Initialize SQLite Database on startup
init_db()

# -------------------------------------------------------------
# Government SSO & Role-Based Authentication (SQLite Database)
# -------------------------------------------------------------
@app.route("/api/auth/demo-users", methods=["GET"])
def get_demo_users():
    return jsonify({"users": get_demo_users_list()})

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    identifier = data.get("email", "").strip() or data.get("identifier", "").strip()
    password = data.get("password", "").strip()
    
    if not identifier:
        return jsonify({"status": "ERROR", "message": "Email, User ID, or Mobile number required."}), 400
        
    user = verify_user(identifier, password)
    if user:
        return jsonify({
            "status": "SUCCESS",
            "token": f"TOKEN_GOV_SSO_{user['role'].upper()}",
            "user": user
        })
        
    return jsonify({
        "status": "ERROR",
        "message": "Invalid password or user not found. Please enter the correct password."
    }), 401

@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    email = data.get("email", "").strip()
    password = data.get("password", "").strip()
    name = data.get("name", "").strip()
    role = data.get("role", "citizen").strip()
    designation = data.get("designation", "Registered Stakeholder").strip()
    jurisdiction = data.get("jurisdiction", "District Barabanki").strip()
    mobile = data.get("mobile", "").strip()
    
    if not email or not password or not name:
        return jsonify({"status": "ERROR", "message": "Email, password, and name are required."}), 400
        
    res = register_new_user(email, password, name, role, designation, jurisdiction, mobile)
    return jsonify(res), (200 if res["status"] == "SUCCESS" else 400)


# -------------------------------------------------------------
# Citizen Database & Biometric Face Enrollment / Auth (SQLite + OpenCV YuNet/SFace)
# -------------------------------------------------------------
@app.route("/api/citizens", methods=["GET"])
def list_citizens():
    citizens = get_citizens_with_face_status()
    return jsonify({
        "citizens": citizens,
        "count": len(citizens),
        "enrolled_count": sum(1 for c in citizens if c["face_enrolled"]),
    })


@app.route("/api/citizens/<int:user_id>/face", methods=["GET"])
def get_citizen_face_status(user_id):
    citizen = get_citizen_by_identifier(user_id=user_id)
    if not citizen:
        return jsonify({"status": "ERROR", "message": "Citizen not found in database."}), 404
    return jsonify({"status": "SUCCESS", "citizen": citizen})


@app.route("/api/citizens/face/enroll", methods=["POST"])
def enroll_citizen_face():
    data = request.get_json(silent=True) or {}
    raw_user_id = data.get("user_id")
    identifier = (data.get("identifier") or data.get("email") or data.get("mobile") or "").strip()
    image_payload = data.get("image") or data.get("photo")

    if not image_payload and "file" in request.files:
        import base64
        file_bytes = request.files["file"].read()
        image_payload = base64.b64encode(file_bytes).decode("ascii")
        raw_user_id = raw_user_id or request.form.get("user_id")
        identifier = identifier or (request.form.get("identifier") or "").strip()

    user_id = None
    if raw_user_id is not None and str(raw_user_id).strip() != "":
        try:
            user_id = int(raw_user_id)
        except ValueError:
            return jsonify({"status": "ERROR", "message": "Invalid citizen user_id."}), 400

    citizen = get_citizen_by_identifier(user_id=user_id, identifier=identifier or None)
    if not citizen:
        return jsonify({
            "status": "ERROR",
            "code": "CITIZEN_NOT_FOUND",
            "message": "Citizen account not found in database. Please select or register a citizen account first.",
        }), 404

    try:
        bgr_img, photo_data_url, photo_sha256 = decode_image_payload(image_payload)
    except ValueError as val_err:
        return jsonify({"status": "ERROR", "code": "INVALID_IMAGE", "message": str(val_err)}), 400

    face_result = detect_and_extract_face(bgr_img)
    if not face_result.get("ok"):
        return jsonify({
            "status": "ERROR",
            "code": face_result.get("code", "FACE_DETECTION_FAILED"),
            "face_count": face_result.get("face_count", 0),
            "message": face_result.get("error", "Face detection validation failed."),
        }), 400

    updated_citizen = save_citizen_face_enrollment(
        user_id=citizen["id"],
        embedding_bytes=face_result["embedding_bytes"],
        embedding_dim=face_result["embedding_dim"],
        photo_data_url=photo_data_url,
        photo_sha256=photo_sha256,
        face_confidence=face_result["face_confidence"],
    )

    audit_block = record_audit_event(
        khasra_no="CITIZEN_REGISTRY",
        event_type="CITIZEN_FACE_ENROLLMENT",
        actor=citizen["name"],
        payload_summary=(
            f"Biometric face enrolled for citizen #{citizen['id']} ({citizen['email']}). "
            f"Confidence: {face_result['face_confidence']:.3f}, Photo SHA-256: {photo_sha256[:16]}..."
        ),
    )

    return jsonify({
        "status": "SUCCESS",
        "message": f"Face biometric enrolled for {updated_citizen['name']}.",
        "face_count": 1,
        "face_confidence": face_result["face_confidence"],
        "citizen": updated_citizen,
        "audit_block": audit_block,
    }), 200


@app.route("/api/auth/face-login", methods=["POST"])
def face_login():
    data = request.get_json(silent=True) or {}
    raw_user_id = data.get("user_id")
    identifier = (data.get("identifier") or data.get("email") or data.get("mobile") or "").strip()
    image_payload = data.get("image") or data.get("photo")

    user_id = None
    if raw_user_id is not None and str(raw_user_id).strip() != "":
        try:
            user_id = int(raw_user_id)
        except ValueError:
            return jsonify({"status": "ERROR", "message": "Invalid user_id."}), 400

    if user_id is not None or identifier:
        target_citizen = get_citizen_by_identifier(user_id=user_id, identifier=identifier or None)
        if not target_citizen:
            log_face_auth_attempt(None, identifier or str(user_id), False, 0, None, "Citizen record not found")
            return jsonify({
                "status": "ERROR",
                "code": "CITIZEN_NOT_FOUND",
                "message": "Citizen account not found in database.",
            }), 404
        if not target_citizen["face_enrolled"]:
            log_face_auth_attempt(target_citizen["id"], target_citizen["email"], False, 0, None, "Citizen has not enrolled face biometrics")
            return jsonify({
                "status": "ERROR",
                "code": "FACE_NOT_ENROLLED",
                "message": f"{target_citizen['name']} has not enrolled a face photo yet. Please complete face enrollment first.",
            }), 401

    try:
        bgr_img, _, _ = decode_image_payload(image_payload)
    except ValueError as val_err:
        return jsonify({"status": "ERROR", "code": "INVALID_IMAGE", "message": str(val_err)}), 400

    face_result = detect_and_extract_face(bgr_img)
    if not face_result.get("ok"):
        log_face_auth_attempt(
            user_id,
            identifier or None,
            False,
            face_result.get("face_count", 0),
            None,
            face_result.get("error", "Face detection blocked"),
        )
        return jsonify({
            "status": "ERROR",
            "code": face_result.get("code", "FACE_DETECTION_FAILED"),
            "face_count": face_result.get("face_count", 0),
            "message": face_result.get("error", "Face verification blocked."),
        }), 400

    enrolled_records = get_enrolled_citizen_embeddings(user_id=user_id, identifier=identifier or None)
    if not enrolled_records:
        log_face_auth_attempt(user_id, identifier or None, False, 1, None, "No enrolled citizens in database")
        return jsonify({
            "status": "ERROR",
            "code": "NO_ENROLLED_CITIZENS",
            "message": "No enrolled citizen faces found in database. Please enroll a citizen face first.",
        }), 401

    match_res = match_face_embedding(face_result["embedding"], enrolled_records)
    if not match_res.get("matched"):
        log_face_auth_attempt(
            match_res.get("best_candidate_id") or user_id,
            identifier or None,
            False,
            1,
            match_res.get("similarity_score"),
            match_res.get("reason", "Face mismatch"),
        )
        return jsonify({
            "status": "ERROR",
            "code": match_res.get("code", "FACE_MISMATCH"),
            "face_count": 1,
            "similarity_score": match_res.get("similarity_score"),
            "threshold": match_res.get("threshold"),
            "message": match_res.get("reason", "Face does not match any enrolled citizen."),
        }), 401

    auth_user = match_res["user"]
    log_face_auth_attempt(
        auth_user["id"],
        auth_user["email"],
        True,
        1,
        match_res["similarity_score"],
        match_res["reason"],
    )

    audit_block = record_audit_event(
        khasra_no="CITIZEN_AUTH",
        event_type="CITIZEN_FACE_AUTH",
        actor=auth_user["name"],
        payload_summary=(
            f"Biometric face login verified for {auth_user['name']} ({auth_user['email']}). "
            f"Cosine similarity: {match_res['similarity_score']:.4f}."
        ),
    )

    return jsonify({
        "status": "SUCCESS",
        "token": f"TOKEN_FACE_AUTH_{auth_user['id']}_{auth_user['role'].upper()}",
        "face_count": 1,
        "similarity_score": match_res["similarity_score"],
        "threshold": match_res["threshold"],
        "user": auth_user,
        "audit_block": audit_block,
        "message": match_res["reason"],
    }), 200


@app.route("/api/citizens/face/logs", methods=["GET"])
def list_face_auth_logs():
    return jsonify({"logs": get_recent_face_auth_logs(limit=25)})


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "ONLINE",
        "service": "Bhu-Drishti AI Core Engine",
        "version": "2.4.0-SIH",
        "standards": ["DILRMP", "ULPIN/Bhu-Aadhar", "ISO-19152 (LADM)", "DPDP Act 2023"]
    })

@app.route("/api/stats", methods=["GET"])
def get_stats():
    parcels = get_all_parcels()
    total = len(parcels)
    verified = sum(1 for p in parcels if p["risk_level"] == "VERIFIED_CLEAN")
    review = sum(1 for p in parcels if p["risk_level"] == "REVIEW_REQUIRED")
    high_risk = sum(1 for p in parcels if p["risk_level"] in ["HIGH_RISK", "CRITICAL_FRAUD"])
    litigated = sum(1 for p in parcels if p.get("litigation", {}).get("is_litigated"))
    mortgaged = sum(1 for p in parcels if p.get("banking_lien", {}).get("has_lien"))
    encroached = sum(1 for p in parcels if "ENCROACHMENT" in p["status"] or "HIGH_RISK" in p["status"])
    
    return jsonify({
        "district": "Barabanki",
        "tehsil": "Sadar",
        "village": "Rampur",
        "total_parcels": total,
        "verified_clean": verified,
        "review_required": review,
        "high_risk": high_risk,
        "active_litigation": litigated,
        "bank_encumbered": mortgaged,
        "encroachment_alerts": encroached,
        "verification_rate_pct": round((verified / total) * 100, 1),
        "total_area_audited_ha": round(sum(p["official_area_ha"] for p in parcels), 2)
    })

@app.route("/api/parcels", methods=["GET"])
def list_parcels():
    risk_filter = request.args.get("risk")
    parcels = get_all_parcels()
    if risk_filter:
        parcels = [p for p in parcels if p["risk_level"].lower() == risk_filter.lower()]
    return jsonify({"parcels": parcels, "count": len(parcels)})

@app.route("/api/parcels/geojson", methods=["GET"])
def get_geojson():
    return jsonify(get_geojson_collection())

@app.route("/api/parcels/<khasra_no>", methods=["GET"])
def get_parcel_detail(khasra_no):
    p = get_parcel(khasra_no)
    if not p:
        return jsonify({"error": f"Khasra #{khasra_no} not found"}), 404
        
    # Recompute fresh XAI analysis
    xai = calculate_xai_risk(p)
    response = dict(p)
    response["xai_analysis"] = xai
    return jsonify(response)

# -------------------------------------------------------------
# Real Satellite & Geospatial Intelligence APIs (Google Earth Engine & ISRO)
# -------------------------------------------------------------
@app.route("/api/satellite/status", methods=["GET"])
def satellite_status():
    """
    Returns Google Earth Engine and ISRO Bhuvan configuration status.
    """
    ee_stat = get_ee_status()
    bhuvan_stat = get_bhuvan_configuration()
    return jsonify({
        "earth_engine": ee_stat,
        "bhuvan_isro": bhuvan_stat
    })

@app.route("/api/satellite/<khasra_no>", methods=["GET"])
def get_khasra_satellite_metadata(khasra_no):
    """
    Retrieves real Sentinel-2 collection metadata for an existing Khasra parcel.
    """
    p = get_parcel(khasra_no)
    if not p:
        return jsonify({"error": f"Khasra #{khasra_no} not found in cadastral database"}), 404
        
    start_date = request.args.get("start_date", "2020-01-01")
    end_date = request.args.get("end_date", "2020-12-31")
    cloud_filter = float(request.args.get("cloud_filter", 20.0))
    
    res = query_sentinel2_metadata(p, start_date=start_date, end_date=end_date, cloud_filter=cloud_filter)
    status_code = 200 if res.get("configured") else 503
    return jsonify(res), status_code

@app.route("/api/satellite/<khasra_no>/tiles", methods=["GET"])
def get_khasra_satellite_tiles(khasra_no):
    """
    Generates real Earth Engine Sentinel-2 natural color tile URL for a given year.
    """
    p = get_parcel(khasra_no)
    if not p:
        return jsonify({"error": f"Khasra #{khasra_no} not found in cadastral database"}), 404
        
    year = int(request.args.get("year", 2020))
    res = get_sentinel2_tiles_for_khasra(p, year=year)
    status_code = 200 if res.get("configured") else 503
    return jsonify(res), status_code

@app.route("/api/satellite/<khasra_no>/change", methods=["GET"])
def get_khasra_temporal_change(khasra_no):
    """
    Performs real temporal NDVI and NDWI change detection between baseline and current imagery.
    """
    p = get_parcel(khasra_no)
    if not p:
        return jsonify({"error": f"Khasra #{khasra_no} not found in cadastral database"}), 404
        
    baseline_year = int(request.args.get("baseline_year", 2020))
    current_year = int(request.args.get("current_year", 2026))
    
    res = calculate_temporal_change(p, baseline_year=baseline_year, current_year=current_year)
    
    # If change detected or analysis ran, record in tamper-evident blockchain audit
    if res.get("success"):
        summary = (
            f"Temporal Sentinel-2 Analysis ({baseline_year} vs {current_year}): "
            f"Change Detected: {res.get('change_detected')}, Est. Area: {res.get('change_area_ha')} Ha, "
            f"NDVI diff: {res.get('ndvi_difference')}. Verification required."
        )
        record_satellite_audit(khasra_no, summary)
        
    status_code = 200 if res.get("configured") else 503
    return jsonify(res), status_code

@app.route("/api/satellite/<khasra_no>/integrate-risk", methods=["POST"])
def integrate_satellite_risk(khasra_no):
    """
    Feeds real satellite temporal change evidence directly into the existing risk engine.
    """
    p = get_parcel(khasra_no)
    if not p:
        return jsonify({"error": f"Khasra #{khasra_no} not found in cadastral database"}), 404
        
    data = request.get_json() or {}
    baseline_year = int(data.get("baseline_year", 2020))
    current_year = int(data.get("current_year", 2026))
    
    # Calculate real change or accept provided verified evidence
    change_res = calculate_temporal_change(p, baseline_year=baseline_year, current_year=current_year)
    
    # Construct structured satellite evidence object
    evidence = {
        "source": "satellite_sentinel2_sr",
        "baseline_year": baseline_year,
        "current_year": current_year,
        "change_detected": change_res.get("change_detected", False),
        "change_area_ha": change_res.get("change_area_ha", 0.0),
        "change_type": change_res.get("change_type", "POSSIBLE_CHANGE"),
        "ndvi_difference": change_res.get("ndvi_difference"),
        "ndwi_difference": change_res.get("ndwi_difference"),
        "requires_verification": True
    }
    
    # Clone parcel dict and inject satellite evidence without mutating persistent DB
    parcel_with_evidence = dict(p)
    parcel_with_evidence["satellite_evidence"] = evidence
    
    updated_xai = calculate_xai_risk(parcel_with_evidence)
    
    # Record in blockchain audit
    audit_summary = (
        f"Satellite Evidence integrated into Risk Engine: Area {evidence['change_area_ha']} Ha, "
        f"Updated Risk Score: {updated_xai['risk_score']}/100. Status: {updated_xai['badge']}."
    )
    audit_block = record_satellite_audit(khasra_no, audit_summary, actor="Bhu-Drishti Risk Engine AI")
    
    return jsonify({
        "khasra_no": khasra_no,
        "satellite_evidence": evidence,
        "xai_analysis": updated_xai,
        "audit_block": audit_block
    })

@app.route("/api/layers/config", methods=["GET"])
def get_map_layers_config():
    """
    Returns layer registry for Leaflet Geospatial Viewer (OSM, Satellite, Cadastral, Bhuvan).
    """
    return jsonify(get_layer_registry())


@app.route("/api/graph", methods=["GET"])
def get_knowledge_graph():
    graph_data = build_land_knowledge_graph()
    return jsonify(graph_data)

@app.route("/api/ocr/samples", methods=["GET"])
def list_ocr_samples():
    return jsonify({"samples": get_available_samples()})

@app.route("/api/ocr/analyze", methods=["POST"])
def run_ocr():
    data = request.get_json() or {}
    sample_key = data.get("sample_key", "khatauni_142")
    result = analyze_document(sample_key)
    return jsonify(result)

@app.route("/api/ocr/khatauni", methods=["POST"])
def upload_and_process_khatauni():
    """
    Receives an uploaded Khatauni document (JPG, PNG, or PDF).
    Runs OpenCV preprocessing, RapidOCR, structured field extraction, and cadastral store matching.
    """
    if "file" not in request.files:
        return jsonify({
            "error": "No file part in request. Please upload a file with key 'file'."
        }), 400

    uploaded_file = request.files["file"]
    if not uploaded_file or uploaded_file.filename == "":
        return jsonify({
            "error": "No file selected for upload."
        }), 400

    filename = uploaded_file.filename
    try:
        file_bytes = uploaded_file.read()
        res = process_khatauni_document(file_bytes, filename)
        return jsonify(res), 200
    except ValueError as val_err:
        return jsonify({
            "error": str(val_err)
        }), 400
    except Exception as exc:
        return jsonify({
            "error": f"OCR processing failed: {str(exc)}"
        }), 500

@app.route("/api/ocr/verify", methods=["POST"])
def verify_and_save_khatauni():
    """
    Saves a human-verified Khatauni OCR record and logs an immutable blockchain audit trail block.
    """
    data = request.get_json() or {}
    khasra_no = data.get("khasra_no")
    if not khasra_no:
        return jsonify({"error": "khasra_no is required to verify and save record."}), 400

    owner_name = data.get("owner_name")
    father_name = data.get("father_name")
    area_hectare = data.get("area_hectare")
    if area_hectare is not None:
        try:
            area_hectare = float(area_hectare)
        except ValueError:
            area_hectare = None

    village = data.get("village")
    tehsil = data.get("tehsil")
    raw_ocr_text = data.get("raw_ocr_text")
    document_sha256 = data.get("document_sha256")
    verified_by = data.get("verified_by", "Revenue Officer")
    verification_notes = data.get("verification_notes", "Verified via Bhu-Drishti Document AI Studio")

    # Save to SQLite database
    db_res = save_verified_khatauni(
        khasra_no=str(khasra_no),
        owner_name=owner_name,
        father_name=father_name,
        area_hectare=area_hectare,
        village=village,
        tehsil=tehsil,
        raw_ocr_text=raw_ocr_text,
        document_sha256=document_sha256,
        verified_by=verified_by,
        verification_notes=verification_notes
    )

    # Record tamper-evident blockchain audit entry
    audit_summary = (
        f"Khatauni Document Verified by {verified_by}: Khasra #{khasra_no}, Owner: {owner_name or 'N/A'}, "
        f"Area: {area_hectare if area_hectare is not None else 'N/A'} Ha. SHA-256: {document_sha256[:16] if document_sha256 else 'N/A'}..."
    )
    audit_block = record_satellite_audit(khasra_no, audit_summary, actor=f"Revenue Officer ({verified_by})")

    return jsonify({
        "status": "SUCCESS",
        "record": db_res,
        "audit_block": audit_block,
        "message": f"Khasra #{khasra_no} verified and saved to official land record registry."
    }), 200

@app.route("/api/ocr/verified-records", methods=["GET"])
def list_verified_records():
    """
    Returns verified Khatauni records from the SQLite database.
    """
    khasra_no = request.args.get("khasra_no")
    records = get_verified_khatauni_list(khasra_no)
    return jsonify({
        "records": records,
        "count": len(records)
    })


@app.route("/api/notices/generate", methods=["POST"])
def create_notice():
    data = request.get_json() or {}
    khasra_no = str(data.get("khasra_no", "142"))
    p = get_parcel(khasra_no)
    if not p:
        return jsonify({"error": "Parcel not found"}), 404
    notice = generate_show_cause_notice(p)
    return jsonify(notice)

@app.route("/api/blockchain/<khasra_no>", methods=["GET"])
def get_blockchain_trail(khasra_no):
    trail = get_audit_trail(khasra_no)
    return jsonify(trail)

@app.route("/api/voice/query", methods=["POST"])
def voice_query():
    data = request.get_json() or {}
    query = data.get("query", "").strip().lower()
    
    # Simple semantic rule-matcher for Indian Revenue queries
    if "142" in query:
        p = get_parcel("142")
        answer_en = "Khasra 142 in Rampur Village is recorded under Ramlal Verma. However, Bhu-Drishti detected a 15.5% area discrepancy due to highway widening, an active SDM stay order, and an unreleased Punjab National Bank mortgage of Rs 25 Lakhs. Total Risk Score is 92/100 (High Risk)."
        answer_hi = "ग्राम रामपुर के खसरा संख्या १४२ के दर्ज खातेदार रामलाल वर्मा हैं। भू-दृष्टि एआई ने इसमें १५.५% क्षेत्रफल विसंगति, उपजिलाधिकारी न्यायालय का स्थगन आदेश (Stay Order), तथा पीएनबी बैंक का रु २५ लाख का बंधक भार पाया है। कुल रिस्क स्कोर ९२/१०० (अति-संवेदनशील) है।"
        return jsonify({
            "khasra_no": "142",
            "answer_en": answer_en,
            "answer_hi": answer_hi,
            "risk_score": 92,
            "risk_level": "HIGH_RISK",
            "parcel_id": "142"
        })
    elif "143" in query or "syndicate" in query or "fraud" in query:
        p = get_parcel("143")
        answer_en = "Khasra 143 is flagged for a Circular Trading Syndicate and Benami proxy ownership. BPL card holder Vikas Yadav holds this Rs 8.5 Crore prime asset, and duplicate deeds were registered in both Lucknow and Barabanki Sub-Registrar offices. Risk score is 96/100."
        answer_hi = "खसरा संख्या १४३ में भू-माफिया सिंडिकेट द्वारा सर्कुलर ट्रेडिंग और बेनामी स्वामित्व पकड़ा गया है। बीपीएल कार्ड धारक विकास यादव के नाम रु ८.५ करोड़ की संपत्ति दर्ज है और दो अलग-अलग रजिस्ट्री कार्यालयों में फर्जी बैनामा मिला है। रिस्क स्कोर ९६/१०० है।"
        return jsonify({
            "khasra_no": "143",
            "answer_en": answer_en,
            "answer_hi": answer_hi,
            "risk_score": 96,
            "risk_level": "CRITICAL_FRAUD",
            "parcel_id": "143"
        })
    elif "144" in query or "tribal" in query:
        return jsonify({
            "khasra_no": "144",
            "answer_en": "Khasra 144 violates Section 157-A of the Revenue Code. Scheduled Tribe land belonging to Somaru Gond was illegally transferred to Manoj Aggarwal without mandatory District Collector sanction.",
            "answer_hi": "खसरा १४४ में धारा १५७-क का उल्लंघन हुआ है। अनुसूचित जनजाति के सोमरू गोंड की ज़मीन को बिना ज़िलाधिकारी की अनुमति के गैर-जनजाति को बेचा गया है।",
            "risk_score": 88,
            "risk_level": "HIGH_RISK",
            "parcel_id": "144"
        })
    elif "140" in query or "clean" in query:
        return jsonify({
            "khasra_no": "140",
            "answer_en": "Khasra 140 is fully verified and clean. Recorded under Kailash Nath Mishra, official area 2.10 Ha perfectly matches GIS satellite boundaries, and there are zero encumbrances or litigations.",
            "answer_hi": "खसरा १४० पूर्णतः सत्यापित और सुरक्षित है। खातेदार कैलाश नाथ मिश्र हैं, अभिलेखीय क्षेत्रफल २.१० हेक्टेयर सेटेलाइट नाप से १००% मेल खाता है, और कोई विवाद या बैंक भार नहीं है।",
            "risk_score": 12,
            "risk_level": "VERIFIED_CLEAN",
            "parcel_id": "140"
        })
    else:
        return jsonify({
            "answer_en": "Bhu-Drishti Assistant is online. You can ask about Khasra 142 (Highway Encroachment), Khasra 143 (Syndicate Fraud), Khasra 144 (Tribal Land Protection), or Khasra 140 (Clean Title).",
            "answer_hi": "भू-दृष्टि सहायक तैयार है। आप खसरा १४२ (सड़क अतिक्रमण), खसरा १४३ (सिंडिकेट फ्रॉड), खसरा १४४ (जनजाति संरक्षण) या खसरा १४० (सत्यापित भूमि) के बारे में पूछ सकते हैं।"
        })

@app.route("/api/alerts/simulate", methods=["POST"])
def simulate_alert():
    data = request.get_json() or {}
    khasra_no = str(data.get("khasra_no", "142"))
    phone = data.get("phone", "+91 98765-43210")
    p = get_parcel(khasra_no) or {}
    
    sms_body = (
        f"[BHU-DRISHTI GOVT ALERT] प्रिय कृषक, आपके खसरा #{khasra_no} (ग्राम {p.get('village', 'Rampur')}) पर "
        f"एक नया दाखिल-खारिज/नामांतरण आवेदन दर्ज हुआ है। यदि यह आपके द्वारा नहीं किया गया है, "
        f"तो तत्काल 15 दिवस के भीतर तहसील समाधान पोर्टल पर आपत्ति दर्ज कराएं या 1800-180-0111 पर संपर्क करें।"
    )
    
    return jsonify({
        "status": "DISPATCHED",
        "channel": "SMS_AND_WHATSAPP",
        "recipient_mobile": phone,
        "khasra_no": khasra_no,
        "message": sms_body,
        "dispatched_at": "Just now",
        "trace_id": f"SMS-TRC-{khasra_no}-9901"
    })

if __name__ == "__main__":
    print("Starting Bhu-Drishti AI Server on http://127.0.0.1:8000")
    app.run(host="0.0.0.0", port=8000, debug=False)

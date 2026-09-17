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
from models.audit_blockchain import get_audit_trail

app = Flask(__name__)
CORS(app)

from database import init_db, verify_user, get_demo_users_list, register_new_user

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

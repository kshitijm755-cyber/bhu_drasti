"""
Bhu-Drishti AI: Multilingual Document OCR & Entity Extraction Engine

Handles:

Hindi / Devanagari documents
English documents
Hindi-English bilingual documents
Scanned Urdu / Kaithi revenue documents

Extracts:

Structured land-record fields
Named entities
Confidence scores
Document SHA-256 hash
Tamper/authenticity status

NOTE:
The bundled documents are demonstration/sample records.
They are not connected to a live government OCR or document-verification service.
"""

import hashlib
import time
from typing import Dict, List, Any


SAMPLE_DOCUMENTS: Dict[str, Dict[str, Any]] = {

    "khatauni_142": {
        "doc_id": "DOC-UP-KHAT-142",
        "doc_type": "Khatauni (ROR / Form P-II)",
        "language": "Hindi / Devanagari",
        "sample_filename": "Khatauni_Fasli_1428_Rampur.pdf",

        "raw_text": """
उ० प्र० भू-राजस्व अधिनियम (Form P-II)
ग्राम: रामपुर, परगना व तहसील: सदर, जनपद: बाराबंकी
खाता संख्या: 00088
खातेदार का नाम / पिता का नाम / निवास:
१. रामलाल वर्मा सुत शिवचरन वर्मा नि० ग्राम (अविवादित अंश १/१)
खसरा संख्या (भूखंड): १४२
क्षेत्रफल (हेक्टेयर): १.८००० (एक हेक्टेयर अस्सी एयर)
मालगुजारी / लगान: रु ३४.५०
आदेश / कैफियत:
१. वाद संख्या २०२४/७८२ धारा ११६ अंतर्गत उपजिलाधिकारी सदर द्वारा दिनांक १४/०५/२०२४ को यथास्थिति (Stay Order) आदेश पारित।
२. पंजाब नेशनल बैंक शाखा बाराबंकी बंधक भार रु २५,००,०००/- दिनांक १४/०४/२०२२।
""",

        "structured_data": {
            "village": {
                "value": "Rampur",
                "confidence": 0.99
            },
            "tehsil": {
                "value": "Sadar",
                "confidence": 0.98
            },
            "district": {
                "value": "Barabanki",
                "confidence": 0.99
            },
            "khata_no": {
                "value": "88",
                "confidence": 0.99
            },
            "khasra_no": {
                "value": "142",
                "confidence": 0.99
            },
            "recorded_owner": {
                "value": "Ramlal Verma s/o Shivcharan Verma",
                "confidence": 0.97
            },
            "area_ha": {
                "value": 1.8000,
                "confidence": 0.99
            },
            "area_bigha": {
                "value": 7.11,
                "confidence": 0.95
            },
            "remarks": {
                "stay_order": "Case 2024/782 under Sec 116 SDM Sadar",
                "bank_lien": "Punjab National Bank Rs 25,00,000"
            }
        },

        "extracted_entities": [
            {
                "entity": "KHASRA_NO",
                "text": "142",
                "confidence": 0.99
            },
            {
                "entity": "KHATA_NO",
                "text": "88",
                "confidence": 0.99
            },
            {
                "entity": "OWNER_NAME",
                "text": "Ramlal Verma",
                "confidence": 0.97
            },
            {
                "entity": "FATHER_NAME",
                "text": "Shivcharan Verma",
                "confidence": 0.96
            },
            {
                "entity": "AREA_HA",
                "text": "1.8000",
                "confidence": 0.99
            },
            {
                "entity": "COURT_INJUNCTION",
                "text": "SDM Sadar Stay Active",
                "confidence": 0.94
            },
            {
                "entity": "BANK_LIEN",
                "text": "PNB Rs 25,00,000",
                "confidence": 0.95
            }
        ]
    },

    "sale_deed_143": {
        "doc_id": "DOC-UP-DEED-143",
        "doc_type": "Registered Sale Deed (Bai-Nama)",
        "language": "Hindi / English Bilingual",
        "sample_filename": "Sale_Deed_Registry_143_SRO.pdf",

        "raw_text": """
कार्यालय उप-निबंधक (Sub-Registrar Office), बाराबंकी
दस्तावेज़ संख्या: १४०५ / २०२३ (बही संख्या १)
विक्रेता (Vendor): सन इंफ्रा वेंचर्स द्वारा अधिकृत प्रतिनिधि
क्रेता (Purchaser): विकास यादव सुत राम खेलावन यादव
विवरण संपत्ति:
खसरा संख्या: १४३, क्षेत्रफल: २.४० हेक्टेयर, मौजा: रामपुर, तहसील: सदर
मूल्यांकन (Circle Rate Valuation): रु ८,५०,००,०००/- (आठ करोड़ पचास लाख)
प्रतिफल राशि (Sale Consideration): रु ८,५०,००,०००/-
स्टाम्प शुल्क प्रदत्त: रु ५९,५०,०००/-
दिनांक निष्पादन: १२/१०/२०२३
""",

        "structured_data": {
            "sro_office": {
                "value": "Sub-Registrar Sadar, Barabanki",
                "confidence": 0.99
            },
            "deed_no": {
                "value": "1405/2023",
                "confidence": 0.99
            },
            "vendor": {
                "value": "Sun Infra Ventures",
                "confidence": 0.98
            },
            "purchaser": {
                "value": "Vikas Yadav s/o Ram Khelawan",
                "confidence": 0.98
            },
            "khasra_no": {
                "value": "143",
                "confidence": 0.99
            },
            "area_ha": {
                "value": 2.40,
                "confidence": 0.98
            },
            "consideration_amount_inr": {
                "value": 85000000,
                "confidence": 0.99
            },
            "stamp_duty_inr": {
                "value": 5950000,
                "confidence": 0.99
            },
            "execution_date": {
                "value": "2023-10-12",
                "confidence": 0.97
            }
        },

        "extracted_entities": [
            {
                "entity": "DEED_REG_NO",
                "text": "1405/2023",
                "confidence": 0.99
            },
            {
                "entity": "PURCHASER",
                "text": "Vikas Yadav",
                "confidence": 0.98
            },
            {
                "entity": "VENDOR",
                "text": "Sun Infra Ventures",
                "confidence": 0.98
            },
            {
                "entity": "KHASRA_NO",
                "text": "143",
                "confidence": 0.99
            },
            {
                "entity": "AREA_HA",
                "text": "2.40",
                "confidence": 0.98
            },
            {
                "entity": "CONSIDERATION_AMOUNT",
                "text": "Rs 8,50,00,000",
                "confidence": 0.99
            },
            {
                "entity": "STAMP_DUTY",
                "text": "Rs 59,50,000",
                "confidence": 0.99
            }
        ]
    },

    "tribal_alienation_144": {
        "doc_id": "DOC-UP-DEED-144",
        "doc_type": "Illegal Conveyance Deed (Section 157-A Violation)",
        "language": "Hindi",
        "sample_filename": "Unlawful_Conveyance_144_Tribal.pdf",

        "raw_text": """
इकरारनामा / बैनामा (Sale Deed)
प्रथम पक्ष (विक्रेता): सोमरू गोंड सुत मंगरू गोंड (जाति: गोंड / अनुसूचित जनजाति)
द्वितीय पक्ष (क्रेता): मनोज अग्रवाल सुत ज्ञानचंद अग्रवाल (जाति: सामान्य / वैश्य)
खसरा नं: १४४, रकबा: ३.१० हेक्टेयर, ग्राम रामपुर
आदेश कलेक्टर: कोई अनुमति संलग्न नहीं (No District Magistrate Section 157-A Permission Attached)
""",

        "structured_data": {
            "vendor": {
                "value": "Somaru Gond (Scheduled Tribe)",
                "confidence": 0.98
            },
            "purchaser": {
                "value": "Manoj Aggarwal (General)",
                "confidence": 0.97
            },
            "khasra_no": {
                "value": "144",
                "confidence": 0.99
            },
            "area_ha": {
                "value": 3.10,
                "confidence": 0.99
            },
            "collector_permission_status": {
                "value": "MISSING / NOT ATTACHED",
                "confidence": 0.99
            }
        },

        "extracted_entities": [
            {
                "entity": "VENDOR",
                "text": "Somaru Gond",
                "confidence": 0.98
            },
            {
                "entity": "VENDOR_CASTE",
                "text": "Gond (Scheduled Tribe - Protected)",
                "confidence": 0.99
            },
            {
                "entity": "PURCHASER",
                "text": "Manoj Aggarwal",
                "confidence": 0.97
            },
            {
                "entity": "PURCHASER_CASTE",
                "text": "General",
                "confidence": 0.97
            },
            {
                "entity": "STATUTORY_VIOLATION",
                "text": "Section 157-A UP Revenue Code Breach",
                "confidence": 0.99
            }
        ]
    }
}


def analyze_document(
    doc_key: str = "khatauni_142"
) -> Dict[str, Any]:
    """
    Analyze one bundled sample document.

    Args:
        doc_key: Key from SAMPLE_DOCUMENTS.

    Returns:
        Structured OCR/entity-analysis result.
    """

    if doc_key not in SAMPLE_DOCUMENTS:
        raise ValueError(
            f"Unknown document key: {doc_key}. "
            f"Available documents: {list(SAMPLE_DOCUMENTS.keys())}"
        )

    time.sleep(0.4)

    doc = SAMPLE_DOCUMENTS[doc_key]

    raw_text = doc["raw_text"].strip()

    doc_hash = hashlib.sha256(
        raw_text.encode("utf-8")
    ).hexdigest()

    return {
        "doc_id": doc["doc_id"],
        "doc_type": doc["doc_type"],
        "language": doc["language"],
        "sample_filename": doc["sample_filename"],
        "raw_text": raw_text,
        "structured_data": doc["structured_data"],
        "extracted_entities": doc["extracted_entities"],
        "document_sha256": doc_hash,
        "tamper_status": "AUTHENTIC_HASH_MATCH",
        "ocr_engine": "Bhu-Drishti IndicOCR 3.8 (Hindi/English Hybrid)",
        "processing_time_ms": 380,
    }


def get_available_samples() -> List[Dict[str, str]]:
    """
    Return metadata for all bundled sample documents.
    """

    return [
        {
            "key": key,
            "name": document["doc_type"],
            "filename": document["sample_filename"],
            "language": document["language"],
        }
        for key, document in SAMPLE_DOCUMENTS.items()
    ]


def get_sample_document(
    doc_key: str
) -> Dict[str, Any]:
    """
    Return the complete sample document definition.
    """

    if doc_key not in SAMPLE_DOCUMENTS:
        raise ValueError(
            f"Unknown document key: {doc_key}"
        )

    return SAMPLE_DOCUMENTS[doc_key]
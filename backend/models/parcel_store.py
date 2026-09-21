"""
Bhu-Drishti AI: Cadastral Parcel Store & Ground Truth Repository

Village: Rampur
Tehsil: Sadar
District: Barabanki
State: Uttar Pradesh

Purpose:
- Store cadastral parcel ground-truth data
- Provide parcel lookup utilities
- Provide GeoJSON FeatureCollection output
- Support risk, litigation, lien, statutory and document analysis

Note:
This is a demonstration / ground-truth repository using in-memory data.
"""

from typing import Dict, List, Any, Optional


# ============================================================
# PARCEL DATABASE
# ============================================================

PARCELS_DB: Dict[str, Dict[str, Any]] = {

    # ========================================================
    # KHASRA 142
    # ========================================================

    "142": {
        "khasra_no": "142",
        "khata_no": "88",
        "ulpin": "UP04-26N81E-0142",

        "village": "Rampur",
        "tehsil": "Sadar",
        "district": "Barabanki",
        "state": "Uttar Pradesh",

        "land_type": "Krishi (Agricultural)",

        "recorded_owner": "Ramlal Verma s/o Shivcharan Verma",
        "owner_aadhaar_masked": "XXXX-XXXX-4892",
        "owner_category": "OBC",

        "official_area_ha": 1.80,
        "official_area_bigha": 7.11,
        "gis_calculated_area_ha": 1.52,
        "area_discrepancy_pct": -15.55,

        "risk_score": 92,
        "risk_level": "HIGH_RISK",
        "consistency_score": 38,
        "status": "ACTION_REQUIRED",

        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.18210, 26.91520],
                [81.18420, 26.91515],
                [81.18410, 26.91350],
                [81.18205, 26.91355],
                [81.18210, 26.91520]
            ]]
        },

        "centroid": [26.91435, 81.18310],

        "xai_breakdown": [
            {
                "factor": "Cadastral vs Satellite Area Discrepancy (-15.5%)",
                "score_impact": 25,
                "severity": "critical",
                "detail": (
                    "Official record says 1.80 Ha, but GIS satellite "
                    "boundary measures only 1.52 Ha."
                )
            },
            {
                "factor": "Active SDM Revenue Court Injunction",
                "score_impact": 25,
                "severity": "critical",
                "detail": (
                    "Case No. 2024/782 under Section 116 "
                    "(Partition Suit) has an active stay order."
                )
            },
            {
                "factor": "Unreleased Bank Mortgage / Lien",
                "score_impact": 22,
                "severity": "high",
                "detail": (
                    "Pledged to Punjab National Bank for "
                    "Rs 25,00,000 Agri-Term Loan. "
                    "CERSAI ID: CR-89410."
                )
            },
            {
                "factor": "Highway Buffer Road Encroachment",
                "score_impact": 20,
                "severity": "high",
                "detail": (
                    "NH-27 4-laning corridor overlaps "
                    "0.28 Ha along the northern perimeter."
                )
            }
        ],

        "litigation": {
            "is_litigated": True,
            "case_no": "RCCMS-2024/782",
            "court": (
                "Court of Sub-Divisional Magistrate "
                "(SDM Sadar), Barabanki"
            ),
            "statute": (
                "Section 116 UP Revenue Code 2006 "
                "(Batwara/Partition)"
            ),
            "parties": "Ramlal Verma vs Suresh Verma & Ors",
            "stay_order_active": True,
            "next_hearing_date": "2026-09-24"
        },

        "banking_lien": {
            "has_lien": True,
            "bank_name": (
                "Punjab National Bank, Main Branch Barabanki"
            ),
            "loan_account": "KCC-AGRI-992144",
            "sanctioned_amount_inr": 2500000,
            "charge_registered_date": "2022-04-14",
            "cersai_reference": "CR-89410-UP",
            "status": "Active / Outstanding"
        },

        "statutory_compliance": {
            "sc_st_alienation_violation": False,
            "section_80_land_use_conversion": (
                "Violated "
                "(Illegal Commercial Dhaba construction without approval)"
            )
        },

        "timeline": [
            {
                "year": 1988,
                "event": "Settlement Survey Record",
                "parties": "Shivcharan Verma (Father)",
                "area": "1.80 Ha",
                "status": "verified"
            },
            {
                "year": 2005,
                "event": "Succession (Warasat) Mutation",
                "parties": "Ramlal Verma",
                "area": "1.80 Ha",
                "status": "verified"
            },
            {
                "year": 2021,
                "event": "NH-27 Highway Widening Encroachment",
                "parties": "NHAI Road Expansion",
                "area": "0.28 Ha Encroached",
                "status": "unmutated"
            },
            {
                "year": 2022,
                "event": "Agri-Term Mortgage Pledged",
                "parties": "Punjab National Bank",
                "amount": "Rs 25,00,000",
                "status": "encumbered"
            },
            {
                "year": 2024,
                "event": "Partition Dispute / Stay Order",
                "parties": "SDM Court Injunction",
                "status": "litigation"
            }
        ],

        "documents": [
            {
                "name": "Khatauni_142_2023.pdf",
                "type": "Khatauni (ROR)",
                "hash": (
                    "8f4a3c1e2b6d7a9f0e1c3b5d7e9a2f4c6b8d0e1a3c5e7b9d1f3a5c7e9b1d3f5a"
                ),
                "status": "verified"
            },
            {
                "name": "Registry_Deed_Sale.pdf",
                "type": "Sale Deed (Bai-Nama)",
                "hash": (
                    "3a7b1c9d5e2f4a6b8c0e1d3f5a7b9c1e3f5a7b9d1c3e5f7a9b1c3d5e7f9a1b3c"
                ),
                "status": "mismatch"
            },
            {
                "name": "SDM_Stay_Order_782.pdf",
                "type": "Revenue Court Injunction",
                "hash": (
                    "7e9b1d3f5a7c1e2b6d7a9f0e1c3b5d7e9a2f4c6b8d0e1a3c5e7b9d1f3a5c7e9b"
                ),
                "status": "injunction_active"
            }
        ]
    },


    # ========================================================
    # KHASRA 143
    # ========================================================

    "143": {
        "khasra_no": "143",
        "khata_no": "92",
        "ulpin": "UP04-26N81E-0143",

        "village": "Rampur",
        "tehsil": "Sadar",
        "district": "Barabanki",
        "state": "Uttar Pradesh",

        "land_type": "Commercial / Prime Road-facing",

        "recorded_owner": "Vikas Yadav (Alleged Proxy)",
        "owner_aadhaar_masked": "XXXX-XXXX-1102",
        "owner_category": "OBC",

        "official_area_ha": 2.40,
        "official_area_bigha": 9.48,
        "gis_calculated_area_ha": 2.41,
        "area_discrepancy_pct": 0.41,

        "risk_score": 96,
        "risk_level": "CRITICAL_FRAUD",
        "consistency_score": 20,
        "status": "SYNDICATE_FLAGGED",

        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.18430, 26.91515],
                [81.18680, 26.91510],
                [81.18670, 26.91345],
                [81.18420, 26.91350],
                [81.18430, 26.91515]
            ]]
        },

        "centroid": [26.91430, 81.18550],

        "xai_breakdown": [
            {
                "factor": "Circular Trading Syndicate Loop Detected",
                "score_impact": 35,
                "severity": "critical",
                "detail": (
                    "Transferred across 3 shell entities and returned "
                    "to original controller in 16 months."
                )
            },
            {
                "factor": "Benami / Disproportionate Proxy Owner",
                "score_impact": 28,
                "severity": "critical",
                "detail": (
                    "Current recorded holder Vikas Yadav is declared "
                    "BPL card holder holding Rs 8.5 Cr prime asset."
                )
            },
            {
                "factor": "Duplicate Registration Deeds in Multiple SROs",
                "score_impact": 25,
                "severity": "critical",
                "detail": (
                    "Deed #2023/1102 registered at SRO Lucknow "
                    "& Deed #2023/1405 at SRO Barabanki."
                )
            },
            {
                "factor": "Abnormal Price Valuation Inflation (+420%)",
                "score_impact": 8,
                "severity": "medium",
                "detail": (
                    "Circle rate jumped 4.2x without corresponding "
                    "district gazette notification."
                )
            }
        ],

        "litigation": {
            "is_litigated": False,
            "stay_order_active": False
        },

        "banking_lien": {
            "has_lien": True,
            "bank_name": (
                "Axis Bank Ltd / Multi-Branch Collateral"
            ),
            "loan_account": "LAP-COMM-4410",
            "sanctioned_amount_inr": 62000000,
            "charge_registered_date": "2024-01-20",
            "cersai_reference": "CR-77291-UP",
            "status": "High Risk / Under Fraud Audit"
        },

        "statutory_compliance": {
            "sc_st_alienation_violation": False,
            "section_80_land_use_conversion": (
                "Commercial Conversion applied with forged Tehsildar seal"
            )
        },

        "timeline": [
            {
                "year": 2021,
                "event": (
                    "Transfer: Ramakant Shukla -> Apex Agro Ltd"
                ),
                "amount": "Rs 1.2 Cr",
                "status": "verified"
            },
            {
                "year": 2022,
                "event": (
                    "Transfer: Apex Agro Ltd -> Sun Infra Ventures"
                ),
                "amount": "Rs 3.8 Cr",
                "status": "suspicious"
            },
            {
                "year": 2023,
                "event": (
                    "Transfer: Sun Infra -> Vikas Yadav (Proxy)"
                ),
                "amount": "Rs 8.5 Cr",
                "status": "circular_loop"
            },
            {
                "year": 2024,
                "event": (
                    "Collateral Loan Taken on Pledged Deed"
                ),
                "amount": "Rs 6.2 Cr",
                "status": "bank_fraud_alert"
            }
        ],

        "documents": [
            {
                "name": "Deed_SRO_Lucknow_1102.pdf",
                "type": "Sale Deed",
                "hash": (
                    "1c3e5a7f9b2d4e6a8c0e1f3a5b7d9e1f3a5b7d9e1f3a5b7d9e1f3a5b7d9e1f3a"
                ),
                "status": "duplicate"
            },
            {
                "name": "Deed_SRO_Barabanki_1405.pdf",
                "type": "Sale Deed",
                "hash": (
                    "9e1f3a5b7d9e1f3a5b7d9e1f3a5b7d9e1f3a5b7d9e1f3a5b7d9e1f3a5b7d9e1f"
                ),
                "status": "duplicate"
            }
        ]
    },


    # ========================================================
    # KHASRA 144
    # ========================================================

    "144": {
        "khasra_no": "144",
        "khata_no": "104",
        "ulpin": "UP04-26N81E-0144",

        "village": "Rampur",
        "tehsil": "Sadar",
        "district": "Barabanki",
        "state": "Uttar Pradesh",

        "land_type": "Krishi (Agricultural)",

        "recorded_owner": "Manoj Aggarwal (Transferee)",
        "owner_aadhaar_masked": "XXXX-XXXX-6631",
        "owner_category": "General",

        "official_area_ha": 3.10,
        "official_area_bigha": 12.24,
        "gis_calculated_area_ha": 3.09,
        "area_discrepancy_pct": -0.32,

        "risk_score": 88,
        "risk_level": "HIGH_RISK",
        "consistency_score": 45,
        "status": "STATUTORY_VIOLATION",

        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.18690, 26.91510],
                [81.18950, 26.91500],
                [81.18940, 26.91330],
                [81.18680, 26.91345],
                [81.18690, 26.91510]
            ]]
        },

        "centroid": [26.91420, 81.18815],

        "xai_breakdown": [
            {
                "factor": "Section 157-A Tribal Land Alienation Violation",
                "score_impact": 50,
                "severity": "critical",
                "detail": (
                    "Original recorded tenure-holder Somaru Gond is ST; "
                    "transferred to General caste without District Collector "
                    "mandatory permission."
                )
            },
            {
                "factor": "Sub-Registrar Jurisdiction Bypass",
                "score_impact": 20,
                "severity": "high",
                "detail": (
                    "Registered under power of attorney executed outside "
                    "jurisdictional Tehsil."
                )
            },
            {
                "factor": "Grievance Petition from Tribal Heirs",
                "score_impact": 18,
                "severity": "high",
                "detail": (
                    "CPGRAMS / Samadhan Portal complaint registered by "
                    "legal heirs claiming coercion."
                )
            }
        ],

        "litigation": {
            "is_litigated": True,
            "case_no": "COLLECTOR-TRIBAL-2025/112",
            "court": (
                "Court of District Collector & Magistrate, Barabanki"
            ),
            "statute": (
                "Section 157-A / Section 104 UP Revenue Code "
                "(Illegal Alienation to State)"
            ),
            "parties": (
                "State / Somaru Gond (Legal Heirs) vs Manoj Aggarwal"
            ),
            "stay_order_active": True,
            "next_hearing_date": "2026-09-18"
        },

        "banking_lien": {
            "has_lien": False
        },

        "statutory_compliance": {
            "sc_st_alienation_violation": True,
            "section_80_land_use_conversion": "Non-compliant"
        },

        "timeline": [
            {
                "year": 1994,
                "event": "Allotment to Landless Scheduled Tribe",
                "parties": "Somaru Gond (ST)",
                "area": "3.10 Ha",
                "status": "protected_patta"
            },
            {
                "year": 2023,
                "event": "Unlawful Sale Deed Execution",
                "parties": "Manoj Aggarwal (Gen)",
                "area": "3.10 Ha",
                "status": "statutory_breach"
            },
            {
                "year": 2025,
                "event": "Suo-moto Collector Recall Notice",
                "parties": "DM Court Barabanki",
                "status": "stay_ordered"
            }
        ],

        "documents": [
            {
                "name": "Tribal_Patta_1994.pdf",
                "type": "Government Patta Allotment",
                "hash": (
                    "aa11bb22cc33dd44ee55ff667788990011223344556677889900aabbccddeeff"
                ),
                "status": "verified"
            },
            {
                "name": "Sale_Deed_Aggarwal.pdf",
                "type": "Sale Deed",
                "hash": (
                    "bb22cc33dd44ee55ff667788990011223344556677889900aabbccddeeff0011"
                ),
                "status": "void_ab_initio"
            }
        ]
    },


    # ========================================================
    # KHASRA 145
    # ========================================================

    "145": {
        "khasra_no": "145",
        "khata_no": "119",
        "ulpin": "UP04-26N81E-0145",

        "village": "Rampur",
        "tehsil": "Sadar",
        "district": "Barabanki",
        "state": "Uttar Pradesh",

        "land_type": "Krishi (Agricultural)",

        "recorded_owner": "Rameshwar Prasad vs Rameshwar Singh",
        "owner_aadhaar_masked": "XXXX-XXXX-9023",
        "owner_category": "General",

        "official_area_ha": 1.15,
        "official_area_bigha": 4.54,
        "gis_calculated_area_ha": 1.14,
        "area_discrepancy_pct": -0.87,

        "risk_score": 64,
        "risk_level": "REVIEW_REQUIRED",
        "consistency_score": 58,
        "status": "SCRUTINY_PENDING",

        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.18205, 26.91355],
                [81.18410, 26.91350],
                [81.18400, 26.91180],
                [81.18200, 26.91185],
                [81.18205, 26.91355]
            ]]
        },

        "centroid": [26.91265, 81.18305],

        "xai_breakdown": [
            {
                "factor": "Phonetic & Surname Mismatch Across Records",
                "score_impact": 28,
                "severity": "medium",
                "detail": (
                    "Khatauni records Rameshwar Prasad, but 2018 "
                    "Registered Deed records Rameshwar Singh."
                )
            },
            {
                "factor": "Unmutated Registry (Missing Dakhil-Kharij)",
                "score_impact": 26,
                "severity": "medium",
                "detail": (
                    "Sale deed executed 6 years ago, but Tehsil mutation "
                    "order not updated in Khatauni."
                )
            },
            {
                "factor": "Share Ratio Undefined in Joint Khata",
                "score_impact": 10,
                "severity": "low",
                "detail": (
                    "Khata contains 3 co-sharers with unapportioned "
                    "fractional interests."
                )
            }
        ],

        "litigation": {
            "is_litigated": False,
            "stay_order_active": False
        },

        "banking_lien": {
            "has_lien": False
        },

        "statutory_compliance": {
            "sc_st_alienation_violation": False,
            "section_80_land_use_conversion": "Compliant"
        },

        "timeline": [
            {
                "year": 2008,
                "event": "Ancestral Partition in Joint Khata",
                "parties": "Rameshwar Prasad",
                "status": "verified"
            },
            {
                "year": 2018,
                "event": "Sale Deed Execution (Unmutated)",
                "parties": "Rameshwar Singh",
                "status": "mutation_pending"
            }
        ],

        "documents": [
            {
                "name": "Khatauni_119.pdf",
                "type": "Khatauni",
                "hash": (
                    "77889900aabbccddeeff0011223344556677889900aabbccddeeff0011223344"
                ),
                "status": "verified"
            },
            {
                "name": "Unmutated_Deed_2018.pdf",
                "type": "Sale Deed",
                "hash": (
                    "3344556677889900aabbccddeeff0011223344556677889900aabbccddeeff00"
                ),
                "status": "name_mismatch"
            }
        ]
    },


    # ========================================================
    # KHASRA 140
    # ========================================================

    "140": {
        "khasra_no": "140",
        "khata_no": "61",
        "ulpin": "UP04-26N81E-0140",

        "village": "Rampur",
        "tehsil": "Sadar",
        "district": "Barabanki",
        "state": "Uttar Pradesh",

        "land_type": "Krishi (Agricultural)",

        "recorded_owner": (
            "Kailash Nath Mishra s/o Badri Nath"
        ),
        "owner_aadhaar_masked": "XXXX-XXXX-3312",
        "owner_category": "General",

        "official_area_ha": 2.10,
        "official_area_bigha": 8.30,
        "gis_calculated_area_ha": 2.10,
        "area_discrepancy_pct": 0.00,

        "risk_score": 12,
        "risk_level": "VERIFIED_CLEAN",
        "consistency_score": 98,
        "status": "VERIFIED",

        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.17950, 26.91525],
                [81.18205, 26.91520],
                [81.18200, 26.91355],
                [81.17945, 26.91360],
                [81.17950, 26.91525]
            ]]
        },

        "centroid": [26.91440, 81.18075],

        "xai_breakdown": [],

        "litigation": {
            "is_litigated": False,
            "stay_order_active": False
        },

        "banking_lien": {
            "has_lien": False
        },

        "statutory_compliance": {
            "sc_st_alienation_violation": False,
            "section_80_land_use_conversion": "Compliant"
        },

        "timeline": [
            {
                "year": 1991,
                "event": "Bandobast Settlement",
                "parties": "Badri Nath Mishra",
                "status": "verified"
            },
            {
                "year": 2012,
                "event": "Warasat (Succession)",
                "parties": "Kailash Nath Mishra",
                "status": "verified"
            }
        ],

        "documents": [
            {
                "name": "Khatauni_Clean_140.pdf",
                "type": "Khatauni",
                "hash": (
                    "11223344556677889900aabbccddeeff0011223344556677889900aabbccddee"
                ),
                "status": "verified"
            }
        ]
    },


    # ========================================================
    # KHASRA 141
    # ========================================================

    "141": {
        "khasra_no": "141",
        "khata_no": "73",
        "ulpin": "UP04-26N81E-0141",

        "village": "Rampur",
        "tehsil": "Sadar",
        "district": "Barabanki",
        "state": "Uttar Pradesh",

        "land_type": "Krishi (Agricultural)",

        "recorded_owner": (
            "Smt. Shanti Devi w/o Jagdish Prasad"
        ),
        "owner_aadhaar_masked": "XXXX-XXXX-7721",
        "owner_category": "OBC",

        "official_area_ha": 1.65,
        "official_area_bigha": 6.52,
        "gis_calculated_area_ha": 1.64,
        "area_discrepancy_pct": -0.61,

        "risk_score": 15,
        "risk_level": "VERIFIED_CLEAN",
        "consistency_score": 96,
        "status": "VERIFIED",

        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.17945, 26.91360],
                [81.18200, 26.91355],
                [81.18195, 26.91185],
                [81.17940, 26.91190],
                [81.17945, 26.91360]
            ]]
        },

        "centroid": [26.91275, 81.18070],

        "xai_breakdown": [],

        "litigation": {
            "is_litigated": False,
            "stay_order_active": False
        },

        "banking_lien": {
            "has_lien": False
        },

        "statutory_compliance": {
            "sc_st_alienation_violation": False,
            "section_80_land_use_conversion": "Compliant"
        },

        "timeline": [
            {
                "year": 2004,
                "event": "Purchase via Registered Bai-nama",
                "parties": "Shanti Devi",
                "status": "verified"
            },
            {
                "year": 2004,
                "event": "Tehsildar Dakhil Kharij Order",
                "parties": "Tehsildar Sadar",
                "status": "verified"
            }
        ],

        "documents": [
            {
                "name": "Khatauni_141.pdf",
                "type": "Khatauni",
                "hash": (
                    "556677889900aabbccddeeff0011223344556677889900aabbccddeeff001122"
                ),
                "status": "verified"
            }
        ]
    },


    # ========================================================
    # KHASRA 146
    # ========================================================

    "146": {
        "khasra_no": "146",
        "khata_no": "131",
        "ulpin": "UP04-26N81E-0146",

        "village": "Rampur",
        "tehsil": "Sadar",
        "district": "Barabanki",
        "state": "Uttar Pradesh",

        "land_type": "Krishi (Agricultural)",

        "recorded_owner": (
            "Abdul Hameed s/o Noor Mohammad"
        ),
        "owner_aadhaar_masked": "XXXX-XXXX-8154",
        "owner_category": "General",

        "official_area_ha": 1.95,
        "official_area_bigha": 7.71,
        "gis_calculated_area_ha": 1.94,
        "area_discrepancy_pct": -0.51,

        "risk_score": 18,
        "risk_level": "VERIFIED_CLEAN",
        "consistency_score": 94,
        "status": "VERIFIED",

        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.18410, 26.91350],
                [81.18670, 26.91345],
                [81.18660, 26.91175],
                [81.18400, 26.91180],
                [81.18410, 26.91350]
            ]]
        },

        "centroid": [26.91260, 81.18535],

        "xai_breakdown": [],

        "litigation": {
            "is_litigated": False,
            "stay_order_active": False
        },

        "banking_lien": {
            "has_lien": False
        },

        "statutory_compliance": {
            "sc_st_alienation_violation": False,
            "section_80_land_use_conversion": "Compliant"
        },

        "timeline": [
            {
                "year": 1999,
                "event": "Inherited Family Holding",
                "parties": "Abdul Hameed",
                "status": "verified"
            }
        ],

        "documents": [
            {
                "name": "Jamabandi_146.pdf",
                "type": "Jamabandi",
                "hash": (
                    "7788990011223344556677889900aabbccddeeff0011223344556677889900aa"
                ),
                "status": "verified"
            }
        ]
    },


    # ========================================================
    # KHASRA 147
    # ========================================================

    "147": {
        "khasra_no": "147",
        "khata_no": "145",
        "ulpin": "UP04-26N81E-0147",

        "village": "Rampur",
        "tehsil": "Sadar",
        "district": "Barabanki",
        "state": "Uttar Pradesh",

        "land_type": (
            "Government / Gram Sabha Talab (Waterbody)"
        ),

        "recorded_owner": (
            "Gram Sabha Rampur (Public Waterbody)"
        ),
        "owner_aadhaar_masked": "NA (Public Trust)",
        "owner_category": "Gram Sabha",

        "official_area_ha": 2.20,
        "official_area_bigha": 8.69,
        "gis_calculated_area_ha": 1.85,
        "area_discrepancy_pct": -15.91,

        "risk_score": 85,
        "risk_level": "HIGH_RISK",
        "consistency_score": 40,
        "status": "WATERBODY_ENCROACHMENT",

        "geometry": {
            "type": "Polygon",
            "coordinates": [[
                [81.18680, 26.91345],
                [81.18940, 26.91330],
                [81.18930, 26.91165],
                [81.18660, 26.91175],
                [81.18680, 26.91345]
            ]]
        },

        "centroid": [26.91255, 81.18800],

        "xai_breakdown": [
            {
                "factor": "Public Waterbody (Talab) Boundary Shrinkage",
                "score_impact": 45,
                "severity": "critical",
                "detail": (
                    "Gram Sabha pond area reduced by 0.35 Ha due to "
                    "illegal earthen filling and plinth construction."
                )
            },
            {
                "factor": (
                    "Hinch Lal Tiwari vs Kamala Devi "
                    "Supreme Court Mandate Violation"
                ),
                "score_impact": 25,
                "severity": "critical",
                "detail": (
                    "Supreme Court ruling prohibits conversion "
                    "of public waterbodies for private use."
                )
            },
            {
                "factor": (
                    "Section 67 UP Revenue Code "
                    "Eviction Warrant Pending"
                ),
                "score_impact": 15,
                "severity": "high",
                "detail": (
                    "Notice 67-1 issued by Lekhpal against "
                    "unauthorized encroachers."
                )
            }
        ],

        "litigation": {
            "is_litigated": True,
            "case_no": "SEC67-2025/44",
            "court": "Tehsildar Revenue Court, Sadar",
            "statute": (
                "Section 67 "
                "(Eviction of Encroachers from Gram Sabha Land)"
            ),
            "parties": "Gram Sabha vs Private Encroachers",
            "stay_order_active": False,
            "next_hearing_date": "2026-09-15"
        },

        "banking_lien": {
            "has_lien": False
        },

        "statutory_compliance": {
            "sc_st_alienation_violation": False,
            "section_80_land_use_conversion": (
                "Public land encroachment"
            )
        },

        "timeline": [
            {
                "year": 1952,
                "event": "Vested in Gram Sabha as Talab",
                "parties": "Gram Sabha Rampur",
                "area": "2.20 Ha",
                "status": "verified"
            },
            {
                "year": 2023,
                "event": (
                    "Satellite Anomaly: "
                    "Plinth Construction on Pond Bed"
                ),
                "parties": "Unidentified Encroachers",
                "area": "0.35 Ha Shrinkage",
                "status": "encroachment_detected"
            }
        ],

        "documents": [
            {
                "name": "Gram_Sabha_Register_147.pdf",
                "type": "Khasra 67 Register",
                "hash": (
                    "9900aabbccddeeff0011223344556677889900aabbccddeeff00112233445566"
                ),
                "status": "encroachment"
            }
        ]
    }
}


# ============================================================
# BASIC PARCEL ACCESS
# ============================================================

def get_all_parcels() -> List[Dict[str, Any]]:
    """
    Return all parcels in the repository.
    """
    return list(PARCELS_DB.values())


def get_parcel(khasra_no: str) -> Optional[Dict[str, Any]]:
    """
    Return a parcel by Khasra number.

    Example:
        parcel = get_parcel("142")
    """
    return PARCELS_DB.get(str(khasra_no))


def parcel_exists(khasra_no: str) -> bool:
    """
    Check whether a Khasra number exists.
    """
    return str(khasra_no) in PARCELS_DB


def get_parcel_count() -> int:
    """
    Return the total number of parcels.
    """
    return len(PARCELS_DB)


# ============================================================
# FILTERING
# ============================================================

def get_high_risk_parcels() -> List[Dict[str, Any]]:
    """
    Return parcels with risk score >= 70.
    """
    return [
        parcel
        for parcel in PARCELS_DB.values()
        if parcel.get("risk_score", 0) >= 70
    ]


def get_clean_parcels() -> List[Dict[str, Any]]:
    """
    Return parcels classified as verified clean.
    """
    return [
        parcel
        for parcel in PARCELS_DB.values()
        if parcel.get("risk_level") == "VERIFIED_CLEAN"
    ]


def get_litigated_parcels() -> List[Dict[str, Any]]:
    """
    Return parcels currently marked as litigated.
    """
    return [
        parcel
        for parcel in PARCELS_DB.values()
        if parcel.get("litigation", {}).get("is_litigated", False)
    ]


def get_lien_parcels() -> List[Dict[str, Any]]:
    """
    Return parcels having an active banking lien.
    """
    return [
        parcel
        for parcel in PARCELS_DB.values()
        if parcel.get("banking_lien", {}).get("has_lien", False)
    ]


def get_waterbody_parcels() -> List[Dict[str, Any]]:
    """
    Return government/public waterbody parcels.
    """
    return [
        parcel
        for parcel in PARCELS_DB.values()
        if "Waterbody" in parcel.get("land_type", "")
        or "Talab" in parcel.get("land_type", "")
    ]


# ============================================================
# RISK SUMMARY
# ============================================================

def get_risk_summary() -> Dict[str, Any]:
    """
    Generate a high-level risk summary for the repository.
    """

    parcels = get_all_parcels()

    total = len(parcels)

    critical = sum(
        1
        for p in parcels
        if p.get("risk_level") == "CRITICAL_FRAUD"
    )

    high = sum(
        1
        for p in parcels
        if p.get("risk_level") == "HIGH_RISK"
    )

    review = sum(
        1
        for p in parcels
        if p.get("risk_level") == "REVIEW_REQUIRED"
    )

    clean = sum(
        1
        for p in parcels
        if p.get("risk_level") == "VERIFIED_CLEAN"
    )

    litigated = len(get_litigated_parcels())
    liens = len(get_lien_parcels())

    return {
        "total_parcels": total,
        "critical_fraud": critical,
        "high_risk": high,
        "review_required": review,
        "verified_clean": clean,
        "litigated": litigated,
        "with_banking_lien": liens
    }


# ============================================================
# GEOJSON
# ============================================================

def get_geojson_collection() -> Dict[str, Any]:
    """
    Convert the complete parcel repository into
    a GeoJSON FeatureCollection.

    Geometry coordinates are preserved in GeoJSON
    [longitude, latitude] order.
    """

    features = []

    for parcel in PARCELS_DB.values():

        feature = {
            "type": "Feature",
            "id": parcel["khasra_no"],

            "properties": {
                "khasra_no": parcel["khasra_no"],
                "khata_no": parcel["khata_no"],
                "ulpin": parcel["ulpin"],

                "owner": parcel["recorded_owner"],

                "village": parcel["village"],
                "tehsil": parcel["tehsil"],
                "district": parcel["district"],
                "state": parcel["state"],

                "land_type": parcel["land_type"],

                "area_ha": parcel["official_area_ha"],
                "gis_area_ha": parcel["gis_calculated_area_ha"],
                "discrepancy_pct": parcel["area_discrepancy_pct"],

                "risk_score": parcel["risk_score"],
                "risk_level": parcel["risk_level"],
                "consistency_score": parcel["consistency_score"],
                "status": parcel["status"],

                "litigation": parcel["litigation"]["is_litigated"],
                "stay_order_active": parcel["litigation"].get(
                    "stay_order_active",
                    False
                ),

                "has_lien": parcel["banking_lien"]["has_lien"],

                "sc_st_alienation_violation": (
                    parcel["statutory_compliance"].get(
                        "sc_st_alienation_violation",
                        False
                    )
                ),

                "section_80_status": (
                    parcel["statutory_compliance"].get(
                        "section_80_land_use_conversion"
                    )
                )
            },

            "geometry": parcel["geometry"]
        }

        features.append(feature)

    return {
        "type": "FeatureCollection",
        "features": features
    }


# ============================================================
# GEOJSON FOR A SINGLE PARCEL
# ============================================================

def get_parcel_geojson(khasra_no: str) -> Optional[Dict[str, Any]]:
    """
    Return a single parcel as a GeoJSON Feature.
    """

    parcel = get_parcel(khasra_no)

    if parcel is None:
        return None

    return {
        "type": "Feature",
        "id": parcel["khasra_no"],
        "properties": {
            "khasra_no": parcel["khasra_no"],
            "khata_no": parcel["khata_no"],
            "ulpin": parcel["ulpin"],
            "owner": parcel["recorded_owner"],
            "area_ha": parcel["official_area_ha"],
            "gis_area_ha": parcel["gis_calculated_area_ha"],
            "discrepancy_pct": parcel["area_discrepancy_pct"],
            "risk_score": parcel["risk_score"],
            "risk_level": parcel["risk_level"],
            "status": parcel["status"],
            "land_type": parcel["land_type"],
            "litigation": parcel["litigation"]["is_litigated"],
            "has_lien": parcel["banking_lien"]["has_lien"]
        },
        "geometry": parcel["geometry"]
    }


# ============================================================
# SEARCH
# ============================================================

def search_parcels(query: str) -> List[Dict[str, Any]]:
    """
    Search parcels by:

    - Khasra number
    - Khata number
    - ULPIN
    - owner name
    - status
    - risk level
    - land type
    """

    query = str(query).strip().lower()

    if not query:
        return []

    results = []

    for parcel in PARCELS_DB.values():

        searchable_values = [
            parcel.get("khasra_no", ""),
            parcel.get("khata_no", ""),
            parcel.get("ulpin", ""),
            parcel.get("recorded_owner", ""),
            parcel.get("status", ""),
            parcel.get("risk_level", ""),
            parcel.get("land_type", "")
        ]

        if any(
            query in str(value).lower()
            for value in searchable_values
        ):
            results.append(parcel)

    return results


# ============================================================
# DATA VALIDATION
# ============================================================

def validate_parcel_store() -> Dict[str, Any]:
    """
    Perform basic integrity checks on the parcel repository.
    """

    errors = []
    warnings = []

    for khasra_no, parcel in PARCELS_DB.items():

        # Khasra consistency
        if str(parcel.get("khasra_no")) != str(khasra_no):
            errors.append(
                f"Khasra key mismatch: {khasra_no}"
            )

        # Required fields
        required_fields = [
            "khasra_no",
            "khata_no",
            "ulpin",
            "village",
            "tehsil",
            "district",
            "state",
            "official_area_ha",
            "gis_calculated_area_ha",
            "risk_score",
            "risk_level",
            "geometry"
        ]

        for field in required_fields:
            if field not in parcel:
                errors.append(
                    f"Khasra {khasra_no}: missing field '{field}'"
                )

        # Area validation
        official_area = parcel.get("official_area_ha", 0)

        if official_area <= 0:
            errors.append(
                f"Khasra {khasra_no}: invalid official area"
            )

        # Risk score validation
        risk_score = parcel.get("risk_score")

        if risk_score is not None:
            if not 0 <= risk_score <= 100:
                errors.append(
                    f"Khasra {khasra_no}: invalid risk score "
                    f"{risk_score}"
                )

        # Geometry validation
        geometry = parcel.get("geometry", {})

        if geometry.get("type") != "Polygon":
            warnings.append(
                f"Khasra {khasra_no}: geometry is not Polygon"
            )

        coordinates = geometry.get("coordinates")

        if not coordinates:
            errors.append(
                f"Khasra {khasra_no}: missing geometry coordinates"
            )

    return {
        "valid": len(errors) == 0,
        "parcel_count": len(PARCELS_DB),
        "errors": errors,
        "warnings": warnings
    }


# ============================================================
# MODULE TEST
# ============================================================

if __name__ == "__main__":

    print("=" * 60)
    print("BHU-DRISHTI AI - PARCEL STORE")
    print("=" * 60)

    print(
        f"Total parcels: {get_parcel_count()}"
    )

    print(
        f"High-risk parcels: {len(get_high_risk_parcels())}"
    )

    print(
        f"Litigated parcels: {len(get_litigated_parcels())}"
    )

    print(
        f"Parcels with bank lien: {len(get_lien_parcels())}"
    )

    print(
        f"Clean parcels: {len(get_clean_parcels())}"
    )

    print("\nRisk Summary:")
    print(get_risk_summary())

    print("\nValidation:")
    print(validate_parcel_store())

    print("\nKhasra 142:")
    parcel = get_parcel("142")

    if parcel:
        print(
            f"Owner: {parcel['recorded_owner']}"
        )
        print(
            f"Risk: {parcel['risk_score']}"
        )
        print(
            f"Status: {parcel['status']}"
        )

    print("=" * 60)

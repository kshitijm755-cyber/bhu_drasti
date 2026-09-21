"""
Bhu-Drishti AI: Explainable AI (XAI) Risk & Anomaly Scoring Engine
Produces composite Land Risk Score (0-100) with transparent factor attribution
"""

from typing import Dict, List, Any


def calculate_xai_risk(parcel: Dict[str, Any]) -> Dict[str, Any]:
    score = 0
    factors = []

    # Factor 1: Geospatial Area Discrepancy
    diff_pct = abs(parcel.get("area_discrepancy_pct", 0.0))

    if diff_pct > 15.0:
        score += 25

        factors.append({
            "factor": (
                f"Severe Cadastral vs Satellite Area "
                f"Discrepancy (-{round(diff_pct, 1)}%)"
            ),
            "score_impact": 25,
            "severity": "critical",
            "category": "Geospatial",
            "detail": (
                f"Official recorded area is "
                f"{parcel.get('official_area_ha')} Ha, "
                f"but GIS boundary is "
                f"{parcel.get('gis_calculated_area_ha')} Ha."
            )
        })

    elif diff_pct > 5.0:
        score += 15

        factors.append({
            "factor": (
                f"Moderate Cadastral Area "
                f"Discrepancy (-{round(diff_pct, 1)}%)"
            ),
            "score_impact": 15,
            "severity": "medium",
            "category": "Geospatial",
            "detail": (
                f"Boundary variance of "
                f"{round(diff_pct, 1)}% detected."
            )
        })

    # Factor 2: Active Court Litigation / Stay Order
    litigation = parcel.get("litigation", {})

    if litigation.get("is_litigated"):
        stay = litigation.get("stay_order_active", False)

        impact = 25 if stay else 15

        score += impact

        factors.append({
            "factor": (
                "Active Revenue Court Stay Order / Injunction"
                if stay
                else "Pending Court Litigation"
            ),
            "score_impact": impact,
            "severity": "critical" if stay else "high",
            "category": "Legal",
            "detail": (
                f"Case: {litigation.get('case_no')} "
                f"in {litigation.get('court')} "
                f"({litigation.get('statute')})."
            )
        })

    # Factor 3: Banking Encumbrance / Double Mortgage
    lien = parcel.get("banking_lien", {})

    if lien.get("has_lien"):
        score += 22

        factors.append({
            "factor": (
                "Active Unreleased Commercial "
                "Bank Mortgage (Lien)"
            ),
            "score_impact": 22,
            "severity": "high",
            "category": "Financial",
            "detail": (
                f"Pledged to {lien.get('bank_name')} "
                f"for Rs "
                f"{lien.get('sanctioned_amount_inr', 0):,}. "
                f"CERSAI: "
                f"{lien.get('cersai_reference')}."
            )
        })

    # Factor 4: SC/ST Tribal Land Alienation Breach (Sec 157-A)
    compliance = parcel.get(
        "statutory_compliance",
        {}
    )

    if compliance.get("sc_st_alienation_violation"):
        score += 50

        factors.append({
            "factor": (
                "Statutory SC/ST Tribal Land "
                "Alienation Breach (Section 157-A)"
            ),
            "score_impact": 50,
            "severity": "critical",
            "category": "Statutory Law",
            "detail": (
                "Tribal tenure-holder land alienated "
                "to Non-Tribal buyer without District "
                "Collector mandatory prior sanction."
            )
        })

    # Factor 5: Waterbody / Highway Encroachment
    if parcel.get("status") == "WATERBODY_ENCROACHMENT":
        score += 45

        factors.append({
            "factor": (
                "Public Waterbody "
                "(Gram Sabha Talab) Encroachment"
            ),
            "score_impact": 45,
            "severity": "critical",
            "category": "Encroachment",
            "detail": (
                "Hinch Lal Tiwari vs Kamala Devi "
                "Supreme Court directive violation: "
                "illegal construction on public pond."
            )
        })

    elif parcel.get("status") == "SYNDICATE_FLAGGED":
        score += 40

        factors.append({
            "factor": (
                "Circular Trading Syndicate Loop Detected"
            ),
            "score_impact": 40,
            "severity": "critical",
            "category": "Fraud Syndicate",
            "detail": (
                "Rapid multiple transfers within 18 months "
                "and inflated valuation with duplicate "
                "SRO deed registration."
            )
        })

    elif parcel.get("status") == "SCRUTINY_PENDING":
        score += 25

        factors.append({
            "factor": (
                "Unmutated Registry & "
                "Phonetic Name Mismatch"
            ),
            "score_impact": 25,
            "severity": "medium",
            "category": "Documentation",
            "detail": (
                "Name variation in deed vs Khatauni; "
                "mutation entry pending in Tehsil register."
            )
        })

    # Final score
    final_score = min(
        100,
        max(10, score)
    )

    # Risk classification
    if final_score >= 75:
        level = "HIGH_RISK"
        badge = "Action Required"

    elif final_score >= 40:
        level = "REVIEW_REQUIRED"
        badge = "Scrutiny Pending"

    else:
        level = "VERIFIED_CLEAN"
        badge = "Verified Clean"

    # Consistency score
    consistency_score = max(
        5,
        100 - int(final_score * 0.75)
    )

    return {
        "risk_score": final_score,
        "risk_level": level,
        "badge": badge,
        "consistency_score": consistency_score,
        "xai_breakdown": factors
    }


if __name__ == "__main__":
    # Simple local test
    sample_parcel = {
        "area_discrepancy_pct": 15.5,
        "official_area_ha": 4.25,
        "gis_calculated_area_ha": 3.59,

        "litigation": {
            "is_litigated": True,
            "stay_order_active": True,
            "case_no": "SDM/2025/142",
            "court": "SDM Court Sadar",
            "statute": "Revenue Code"
        },

        "banking_lien": {
            "has_lien": True,
            "bank_name": "Punjab National Bank",
            "sanctioned_amount_inr": 2500000,
            "cersai_reference": "CERSAI-142-2025"
        },

        "statutory_compliance": {
            "sc_st_alienation_violation": False
        },

        "status": "HIGH_RISK"
    }

    result = calculate_xai_risk(sample_parcel)

    import json

    print(
        json.dumps(
            result,
            indent=2,
            ensure_ascii=False
        )
    )

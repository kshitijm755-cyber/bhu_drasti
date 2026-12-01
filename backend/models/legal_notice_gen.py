"""
Bhu-Drishti AI: Automated Revenue Court Legal Notice Generator
Generates statutory Show-Cause Summons under State Land Revenue Code
Used by Tehsildar & Sub-Divisional Magistrate (SDM)
"""

from datetime import datetime, timedelta
from typing import Dict, Any

def generate_show_cause_notice(parcel: Dict[str, Any], officer_name: str = "Shri R.K. Srivastava, PCS", officer_title: str = "Tehsildar / Assistant Collector 1st Class, Tehsil Sadar") -> Dict[str, Any]:
    khasra_no = parcel.get("khasra_no", "142")
    ulpin = parcel.get("ulpin", "UP04-26N81E-0142")
    owner = parcel.get("recorded_owner", "Unknown")
    village = parcel.get("village", "Rampur")
    tehsil = parcel.get("tehsil", "Sadar")
    district = parcel.get("district", "Barabanki")
    
    notice_no = f"REV/NOT/SDR/{datetime.now().year}/{khasra_no.zfill(4)}"
    issue_date = datetime.now().strftime("%d-%m-%Y")
    hearing_date = (datetime.now() + timedelta(days=14)).strftime("%d-%m-%Y")
    
    # Determine appropriate section based on status
    status = parcel.get("status", "ACTION_REQUIRED")
    if status == "WATERBODY_ENCROACHMENT":
        section = "Section 67 UP Revenue Code 2006 (Eviction & Damages for Encroachment on Gram Sabha Land)"
        form_name = "Form R.C. 20 (Rule 67-1)"
    elif status == "STATUTORY_VIOLATION":
        section = "Section 104 / 157-A UP Revenue Code 2006 (Void Transfer of Scheduled Tribe Holding)"
        form_name = "Form R.C. 15 (Suo-moto Recall)"
    elif status == "SYNDICATE_FLAGGED":
        section = "Section 35(2) & Section 210 UP Revenue Code 2006 (Fraudulent Mutation & Injunction)"
        form_name = "Form R.C. 9 (Notice to Disputed Parties)"
    else:
        section = "Section 34 / 35 UP Revenue Code 2006 (Objection to Cadastral Discrepancy & Unreported Transfer)"
        form_name = "Form R.C. 7 (Discrepancy Show-Cause)"

    discrepancies = []
    for item in parcel.get("xai_breakdown", []):
        discrepancies.append(f"• {item.get('factor')}: {item.get('detail')}")
        
    notice_text = f"""
COURT OF THE TEHSILDAR / ASSISTANT COLLECTOR 1ST CLASS
TEHSIL SADAR, DISTRICT {district.upper()}, UTTAR PRADESH

Case Notice Reference: {notice_no}
Statutory Reference: {section}
Standard Procedure: {form_name}
Date of Issue: {issue_date}

IN RE: CADASTRAL INTEGRITY AUDIT - PARCEL #{khasra_no}
ULPIN (Bhu-Aadhar): {ulpin}
Revenue Village: {village}, Pargana: Sadar

TO:
{owner}
Resident of Village {village}, Tehsil {tehsil}, District {district}

WHEREAS, a comprehensive automated geospatial and multi-record reconciliation audit conducted by the Bhu-Drishti GeoAI Cadastral Integrity System has identified prima facie actionable discrepancies and statutory infractions regarding Land Parcel #{khasra_no} (Khata #{parcel.get('khata_no', 'N/A')}):

SPECIFIC DISCREPANCIES DETECTED:
{chr(10).join(discrepancies)}

THEREFORE, you are hereby summoned and required to appear in person or through an authorized Revenue Advocate before this Court on:

DATE: {hearing_date} at 11:00 AM
VENUE: Court Room of Tehsildar, Tehsil Compound, {district}

You must produce the original Title Deed (Bai-Nama), Khasra/Khatauni extracts, and show cause why the current mutation should not be suspended, boundary rectified, and statutory proceedings initiated under the Revenue Code.

TAKE NOTICE that in default of your appearance on the day mentioned above, the matter will be heard and determined ex-parte according to law.

Given under my hand and the seal of this Court, this {issue_date}.

(Signed & Sealed)
{officer_name}
{officer_title}
Tehsil Sadar, District {district}
"""

    return {
        "notice_no": notice_no,
        "issue_date": issue_date,
        "hearing_date": hearing_date,
        "section": section,
        "form_name": form_name,
        "khasra_no": khasra_no,
        "ulpin": ulpin,
        "recipient": owner,
        "village": village,
        "discrepancies": discrepancies,
        "full_text": notice_text.strip(),
        "officer_name": officer_name,
        "officer_title": officer_title
    }

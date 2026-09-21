"""
Bhu-Drishti AI: Cadastral Parcel Store & Ground Truth Repository
Village: Rampur, Tehsil: Sadar, District: Barabanki, State: Uttar Pradesh
Compliant with DILRMP & ULPIN (Bhu-Aadhar) specifications
"""

from typing import Dict, List, Any

PARCELS_DB: Dict[str, Dict[str, Any]] = {
    # Keep your complete parcel data here:
    # 140, 141, 142, 143, 144, 145, 146, 147
    # exactly as provided in your previous message.
}


def get_all_parcels() -> List[Dict[str, Any]]:
    """Return all cadastral parcels."""
    return list(PARCELS_DB.values())


def get_parcel(khasra_no: str):
    """Return a parcel by Khasra number."""
    return PARCELS_DB.get(str(khasra_no))


def get_geojson_collection() -> Dict[str, Any]:
    """Convert all stored parcels into a GeoJSON FeatureCollection."""
    features = []

    for p in PARCELS_DB.values():
        features.append({
            "type": "Feature",
            "id": p["khasra_no"],
            "properties": {
                "khasra_no": p["khasra_no"],
                "khata_no": p["khata_no"],
                "ulpin": p["ulpin"],
                "owner": p["recorded_owner"],
                "area_ha": p["official_area_ha"],
                "gis_area_ha": p["gis_calculated_area_ha"],
                "discrepancy_pct": p["area_discrepancy_pct"],
                "risk_score": p["risk_score"],
                "risk_level": p["risk_level"],
                "status": p["status"],
                "land_type": p["land_type"],
                "litigation": p["litigation"]["is_litigated"],
                "has_lien": p["banking_lien"]["has_lien"],
            },
            "geometry": p["geometry"],
        })

    return {
        "type": "FeatureCollection",
        "features": features,
    }

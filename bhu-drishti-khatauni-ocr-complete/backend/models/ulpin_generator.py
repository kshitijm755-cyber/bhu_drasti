"""
Bhu-Drishti AI: ULPIN (Unique Land Parcel Identification Number) / Bhu-Aadhar Engine
Based on Survey of India / Department of Land Resources (DoLR) Geospatial Standard
14-digit alphanumeric code encoding WGS-84 coordinate bounding box + Centroid
"""

import math
import hashlib
from typing import List, Tuple, Dict, Any

def compute_polygon_area_ha(coordinates: List[List[float]]) -> float:
    """
    Computes approximate geodesic area in Hectares from lon-lat polygon vertices
    Using Spherical polygon formula (Haversine/Shoelace projection)
    """
    if len(coordinates) < 3:
        return 0.0
    
    # Earth radius in meters
    R = 6378137.0
    area = 0.0
    n = len(coordinates)
    
    for i in range(n):
        p1 = coordinates[i]
        p2 = coordinates[(i + 1) % n]
        
        # Convert degrees to radians
        lon1 = math.radians(p1[0])
        lat1 = math.radians(p1[1])
        lon2 = math.radians(p2[0])
        lat2 = math.radians(p2[1])
        
        area += (lon2 - lon1) * (2.0 + math.sin(lat1) + math.sin(lat2))
        
    area = abs(area * (R * R) / 2.0)
    # Convert square meters to Hectares (1 Ha = 10,000 sq m)
    area_ha = area / 10000.0
    return round(area_ha, 2)

def generate_ulpin(lat: float, lon: float, khasra_no: str, state_code: str = "UP", dist_code: str = "04") -> str:
    """
    Generates 14-digit Bhu-Aadhar / ULPIN
    Format: [ST][DIST]-[LAT_DEG]N[LON_DEG]E-[KHASRA_PADDED]
    Example: UP04-26N81E-0142
    """
    lat_int = int(abs(lat))
    lon_int = int(abs(lon))
    khasra_pad = khasra_no.zfill(4)
    return f"{state_code}{dist_code}-{lat_int:02d}N{lon_int:02d}E-{khasra_pad}"

def compute_vertex_hash(coordinates: List[List[float]]) -> str:
    """
    Computes cryptographic SHA-256 hash of geometry vertices
    Used for instant tamper-detection of parcel boundaries
    """
    coord_str = "|".join([f"{round(c[0], 5)},{round(c[1], 5)}" for c in coordinates])
    return hashlib.sha256(coord_str.encode('utf-8')).hexdigest()

def validate_boundary_integrity(official_area: float, gis_area: float, threshold_pct: float = 5.0) -> Dict[str, Any]:
    if official_area <= 0:
        return {"status": "INVALID", "discrepancy_pct": 0, "alert": True}
    
    diff_pct = ((gis_area - official_area) / official_area) * 100.0
    is_anomaly = abs(diff_pct) > threshold_pct
    
    return {
        "official_area_ha": official_area,
        "gis_calculated_ha": gis_area,
        "discrepancy_pct": round(diff_pct, 2),
        "is_anomaly": is_anomaly,
        "severity": "CRITICAL" if abs(diff_pct) > 12.0 else ("WARNING" if is_anomaly else "OK"),
        "message": f"Variance of {abs(round(diff_pct, 1))}% detected between Cadastral ROR and GIS boundary." if is_anomaly else "Boundary area matches legal record."
    }

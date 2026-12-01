"""
Bhu-Drishti AI: Sentinel-2 Satellite Analysis Service
Interacts with Earth Engine Sentinel-2 Harmonized Surface Reflectance collection (COPERNICUS/S2_SR_HARMONIZED).
Computes NDVI, NDWI, changed area, and natural color visual tiles.
Never fabricates data; adheres to strict evidence-based advisory principles.
"""

from typing import Dict, Any, Optional
from services.earth_engine import init_earth_engine, get_ee_status, get_tile_url

def convert_geojson_to_ee_geometry(geometry: Dict[str, Any]):
    """
    Converts GeoJSON geometry (WGS84 EPSG:4326) to an ee.Geometry object.
    GeoJSON coordinates format: [[[lon, lat], [lon, lat], ...]]
    """
    import ee
    coords = geometry.get("coordinates")
    geom_type = geometry.get("type", "Polygon")
    
    if geom_type == "Polygon":
        return ee.Geometry.Polygon(coords)
    elif geom_type == "MultiPolygon":
        return ee.Geometry.MultiPolygon(coords)
    else:
        raise ValueError(f"Unsupported geometry type: {geom_type}")

def query_sentinel2_metadata(parcel: Dict[str, Any], start_date: str = "2020-01-01", end_date: str = "2020-12-31", cloud_filter: float = 20.0) -> Dict[str, Any]:
    """
    Queries actual Sentinel-2 SR Harmonized imagery count and collection details for a given Khasra parcel.
    """
    if not init_earth_engine():
        ee_status = get_ee_status()
        return {
            "success": False,
            "configured": False,
            "khasra_no": parcel.get("khasra_no"),
            "ulpin": parcel.get("ulpin"),
            "message": ee_status.get("error_message"),
            "instructions": ee_status.get("instructions"),
            "image_available": False,
            "centroid": parcel.get("centroid")
        }

    try:
        import ee
        ee_geom = convert_geojson_to_ee_geometry(parcel["geometry"])
        
        collection = (
            ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
            .filterBounds(ee_geom)
            .filterDate(start_date, end_date)
            .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", cloud_filter))
        )
        
        count = collection.size().getInfo()
        
        metadata = {
            "success": True,
            "configured": True,
            "khasra_no": parcel.get("khasra_no"),
            "ulpin": parcel.get("ulpin"),
            "image_available": count > 0,
            "image_count": count,
            "collection": "COPERNICUS/S2_SR_HARMONIZED",
            "date_range": {
                "start": start_date,
                "end": end_date
            },
            "cloud_filter_applied_pct": cloud_filter,
            "geometry_type": parcel.get("geometry", {}).get("type"),
            "centroid": parcel.get("centroid")
        }
        
        if count > 0:
            first_image = collection.sort("CLOUDY_PIXEL_PERCENTAGE").first()
            img_info = first_image.getInfo()
            props = img_info.get("properties", {})
            metadata["best_acquisition"] = {
                "system_id": img_info.get("id"),
                "cloud_pct": round(props.get("CLOUDY_PIXEL_PERCENTAGE", 0.0), 2),
                "date": props.get("DATATAKE_IDENTIFIER", "")
            }
            
        return metadata
    except Exception as exc:
        return {
            "success": False,
            "configured": True,
            "khasra_no": parcel.get("khasra_no"),
            "error": str(exc),
            "image_available": False
        }

def get_sentinel2_tiles_for_khasra(parcel: Dict[str, Any], year: int = 2020) -> Dict[str, Any]:
    """
    Returns a natural-color RGB tile URL template for the requested year around the Khasra geometry.
    Uses non-monsoon/clear date windows (e.g. Nov-March).
    """
    if not init_earth_engine():
        ee_status = get_ee_status()
        return {
            "success": False,
            "configured": False,
            "khasra_no": parcel.get("khasra_no"),
            "year": year,
            "message": ee_status.get("error_message"),
            "tile_url": None
        }

    try:
        import ee
        ee_geom = convert_geojson_to_ee_geometry(parcel["geometry"])
        
        # Buffer around the parcel to provide context in the tile layer
        roi = ee_geom.buffer(1000)
        
        # Window around the target year (prefer winter/spring for low cloud cover in Northern India)
        start_date = f"{year}-01-01"
        end_date = f"{year}-12-31"
        
        collection = (
            ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
            .filterBounds(roi)
            .filterDate(start_date, end_date)
            .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 25))
        )
        
        count = collection.size().getInfo()
        if count == 0:
            return {
                "success": False,
                "configured": True,
                "khasra_no": parcel.get("khasra_no"),
                "year": year,
                "message": f"No cloud-free Sentinel-2 imagery found for year {year} within the threshold.",
                "tile_url": None
            }
            
        # Median composite over the region, clipped to ROI
        composite = collection.median().clip(roi)
        
        # Natural color visualization: Red (B4), Green (B3), Blue (B2)
        vis_params = {
            "bands": ["B4", "B3", "B2"],
            "min": 0,
            "max": 3000,
            "gamma": 1.4
        }
        
        tile_url = get_tile_url(composite, vis_params)
        
        return {
            "success": True,
            "configured": True,
            "khasra_no": parcel.get("khasra_no"),
            "year": year,
            "collection": "COPERNICUS/S2_SR_HARMONIZED",
            "tile_url": tile_url,
            "bands": ["B4 (Red)", "B3 (Green)", "B2 (Blue)"],
            "date_window": f"{start_date} to {end_date}"
        }
    except Exception as exc:
        return {
            "success": False,
            "configured": True,
            "khasra_no": parcel.get("khasra_no"),
            "year": year,
            "error": str(exc),
            "tile_url": None
        }

def calculate_temporal_change(parcel: Dict[str, Any], baseline_year: int = 2020, current_year: int = 2026) -> Dict[str, Any]:
    """
    Performs real raster-level NDVI and NDWI change detection over the parcel geometry.
    NDVI = (B8 - B4) / (B8 + B4)
    NDWI = (B3 - B8) / (B3 + B8)
    Computes changed area (in Hectares) using actual pixel calculations.
    """
    if not init_earth_engine():
        ee_status = get_ee_status()
        return {
            "success": False,
            "configured": False,
            "khasra_no": parcel.get("khasra_no"),
            "baseline_year": baseline_year,
            "current_year": current_year,
            "message": ee_status.get("error_message"),
            "instructions": ee_status.get("instructions"),
            "change_detected": False,
            "requires_verification": True
        }

    try:
        import ee
        ee_geom = convert_geojson_to_ee_geometry(parcel["geometry"])
        
        # Baseline composite
        base_col = (
            ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
            .filterBounds(ee_geom)
            .filterDate(f"{baseline_year}-01-01", f"{baseline_year}-06-30")
            .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 20))
        )
        
        # Current composite
        curr_col = (
            ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
            .filterBounds(ee_geom)
            .filterDate(f"{current_year}-01-01", f"{current_year}-09-30")
            .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 25))
        )
        
        base_count = base_col.size().getInfo()
        curr_count = curr_col.size().getInfo()
        
        if base_count == 0 or curr_count == 0:
            return {
                "success": False,
                "configured": True,
                "khasra_no": parcel.get("khasra_no"),
                "message": f"Insufficient cloud-free imagery for comparison: {baseline_year} images: {base_count}, {current_year} images: {curr_count}",
                "requires_verification": True
            }

        base_img = base_col.median().clip(ee_geom)
        curr_img = curr_col.median().clip(ee_geom)
        
        # NDVI: (B8 - B4) / (B8 + B4)
        base_ndvi = base_img.normalizedDifference(["B8", "B4"]).rename("ndvi_base")
        curr_ndvi = curr_img.normalizedDifference(["B8", "B4"]).rename("ndvi_curr")
        ndvi_diff = curr_ndvi.subtract(base_ndvi).rename("ndvi_diff")
        
        # NDWI: (B3 - B8) / (B3 + B8)
        base_ndwi = base_img.normalizedDifference(["B3", "B8"]).rename("ndwi_base")
        curr_ndwi = curr_img.normalizedDifference(["B3", "B8"]).rename("ndwi_curr")
        ndwi_diff = curr_ndwi.subtract(base_ndwi).rename("ndwi_diff")
        
        # Mean NDVI and NDWI over parcel
        stats = ndvi_diff.addBands(ndwi_diff).reduceRegion(
            reducer=ee.Reducer.mean(),
            geometry=ee_geom,
            scale=10,
            maxPixels=1e6
        ).getInfo()
        
        mean_ndvi_diff = stats.get("ndvi_diff")
        mean_ndwi_diff = stats.get("ndwi_diff")
        
        # Significant vegetation loss / built-up indicator: ndvi_diff < -0.2
        changed_pixels_mask = ndvi_diff.lt(-0.2)
        pixel_area = ee.Image.pixelArea()
        
        # Area in square meters converted to hectares
        changed_area_sqm = changed_pixels_mask.multiply(pixel_area).reduceRegion(
            reducer=ee.Reducer.sum(),
            geometry=ee_geom,
            scale=10,
            maxPixels=1e6
        ).getInfo().get("ndvi_diff", 0.0)
        
        changed_area_ha = round((changed_area_sqm or 0.0) / 10000.0, 3)
        change_detected = changed_area_ha > 0.05
        
        change_type = "POSSIBLE_VEGETATION_OR_BUILT_UP_CHANGE" if change_detected else "NO_SIGNIFICANT_SPECTRAL_CHANGE"
        
        return {
            "success": True,
            "configured": True,
            "khasra_no": parcel.get("khasra_no"),
            "ulpin": parcel.get("ulpin"),
            "baseline_year": baseline_year,
            "current_year": current_year,
            "change_detected": change_detected,
            "change_area_ha": changed_area_ha,
            "change_type": change_type,
            "ndvi_difference": round(mean_ndvi_diff, 4) if mean_ndvi_diff is not None else None,
            "ndwi_difference": round(mean_ndwi_diff, 4) if mean_ndwi_diff is not None else None,
            "confidence": None,
            "confidence_note": "Confidence score not calculated by the current methodology. Requires ground verification.",
            "requires_verification": True,
            "description": (
                "Possible land-cover change detected between baseline and current imagery. "
                "This serves as an advisory evidence signal and requires field/legal verification."
                if change_detected else "No significant spectral change detected across the baseline and current periods."
            )
        }
    except Exception as exc:
        return {
            "success": False,
            "configured": True,
            "khasra_no": parcel.get("khasra_no"),
            "error": str(exc),
            "requires_verification": True
        }

"""
Bhu-Drishti AI: Bhuvan / ISRO Geospatial Integration Service
Provides WMS layer configurations for ISRO Bhuvan mapping portal.
Environment-driven; never hard-codes non-existent WMS layers.
"""

import os
from typing import Dict, Any

def get_bhuvan_configuration() -> Dict[str, Any]:
    """
    Returns Bhuvan/ISRO WMS service configuration from environment.
    """
    wms_url = os.environ.get("BHUVAN_WMS_URL", "").strip()
    wms_layer = os.environ.get("BHUVAN_WMS_LAYER", "").strip()
    attribution = "Imagery &copy; ISRO / Bhuvan, National Remote Sensing Centre (NRSC)"
    
    is_configured = bool(wms_url and wms_layer)
    
    return {
        "configured": is_configured,
        "wms_url": wms_url if is_configured else None,
        "wms_layer": wms_layer if is_configured else None,
        "attribution": attribution,
        "format": "image/png",
        "transparent": True,
        "status_message": (
            "Bhuvan WMS active." if is_configured else 
            "Bhuvan WMS layer not configured. To enable, configure BHUVAN_WMS_URL and BHUVAN_WMS_LAYER in environment."
        ),
        "instructions": (
            "To configure Bhuvan/ISRO layers: Set BHUVAN_WMS_URL=<URL> (e.g. https://bhuvan-vec1.nrsc.gov.in/bhuvan/wms) "
            "and BHUVAN_WMS_LAYER=<layer_name> in your environment variables."
        )
    }

def get_layer_registry() -> Dict[str, Any]:
    """
    Returns the comprehensive geospatial layer registry including Base Maps and Overlays.
    """
    bhuvan = get_bhuvan_configuration()
    
    return {
        "base_maps": [
            {
                "id": "osm",
                "name": "OpenStreetMap",
                "type": "xyz",
                "url": "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
                "attribution": "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors",
                "max_zoom": 19,
                "default": True
            },
            {
                "id": "satellite_esri",
                "name": "Esri World Imagery (Fallback)",
                "type": "xyz",
                "url": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
                "attribution": "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
                "max_zoom": 18,
                "default": False
            }
        ],
        "overlays": {
            "cadastral": {
                "id": "cadastral",
                "name": "Cadastral Parcels (Khasra Boundaries)",
                "type": "geojson",
                "active_by_default": True
            },
            "highway_corridor": {
                "id": "highway_corridor",
                "name": "NH-27 Highway Corridor Buffer",
                "type": "vector",
                "active_by_default": True
            },
            "bhuvan_isro": {
                "id": "bhuvan_isro",
                "name": "ISRO Bhuvan High-Resolution Layer",
                "type": "wms",
                "configured": bhuvan["configured"],
                "wms_url": bhuvan["wms_url"],
                "wms_layer": bhuvan["wms_layer"],
                "attribution": bhuvan["attribution"],
                "active_by_default": False,
                "message": bhuvan["status_message"]
            }
        }
    }

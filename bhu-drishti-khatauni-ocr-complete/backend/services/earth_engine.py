"""
Bhu-Drishti AI: Google Earth Engine Service
Handles Earth Engine initialization, authentication validation, and tile generation.
Never hard-codes credentials; reads EARTH_ENGINE_PROJECT and GOOGLE_APPLICATION_CREDENTIALS.
"""

import os
from typing import Dict, Any, Optional

_ee_initialized = False
_ee_init_error = None

def init_earth_engine() -> bool:
    """
    Safely initialize Google Earth Engine.
    Returns True if successfully initialized, False otherwise.
    """
    global _ee_initialized, _ee_init_error
    
    if _ee_initialized:
        return True
        
    try:
        import ee
    except ImportError:
        _ee_init_error = "earthengine-api Python package is not installed."
        _ee_initialized = False
        return False

    project_id = os.environ.get("EARTH_ENGINE_PROJECT")
    creds_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
    user_ee_creds = os.path.expanduser("~/.config/earthengine/credentials")
    gcloud_adc = os.path.join(os.environ.get("APPDATA", ""), "gcloud", "application_default_credentials.json")
    
    # Check if any valid configuration or credential file is present
    has_config = bool(
        (creds_path and os.path.exists(creds_path)) or
        project_id or
        os.path.exists(user_ee_creds) or
        os.path.exists(gcloud_adc)
    )

    if not has_config:
        _ee_initialized = False
        _ee_init_error = (
            "Google Earth Engine is not yet authenticated. "
            "Please configure EARTH_ENGINE_PROJECT in your environment or provide a service account key "
            "via GOOGLE_APPLICATION_CREDENTIALS."
        )
        return False

    try:
        if creds_path and os.path.exists(creds_path):
            from google.oauth2 import service_account
            credentials = service_account.Credentials.from_service_account_file(
                creds_path,
                scopes=["https://www.googleapis.com/auth/earthengine"]
            )
            if project_id:
                ee.Initialize(credentials, project=project_id)
            else:
                ee.Initialize(credentials)
            _ee_initialized = True
            _ee_init_error = None
            return True
        elif project_id:
            ee.Initialize(project=project_id)
            _ee_initialized = True
            _ee_init_error = None
            return True
        else:
            ee.Initialize()
            _ee_initialized = True
            _ee_init_error = None
            return True
    except Exception as exc:
        _ee_initialized = False
        _ee_init_error = (
            f"Earth Engine initialization failed: {str(exc)}. "
            "Please configure EARTH_ENGINE_PROJECT or GOOGLE_APPLICATION_CREDENTIALS in your environment, "
            "or run `earthengine authenticate`."
        )
        return False

def get_ee_status() -> Dict[str, Any]:
    """
    Returns current Earth Engine connection and configuration status.
    """
    global _ee_initialized, _ee_init_error
    
    if not _ee_initialized:
        init_earth_engine()
        
    project = os.environ.get("EARTH_ENGINE_PROJECT")
    creds = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
    
    return {
        "available": _ee_initialized,
        "project": project if project else None,
        "credentials_configured": bool(creds and os.path.exists(creds)),
        "error_message": _ee_init_error if not _ee_initialized else None,
        "instructions": (
            "To connect to Google Earth Engine: Set EARTH_ENGINE_PROJECT=<gcp-project-id> and "
            "optionally GOOGLE_APPLICATION_CREDENTIALS=<path-to-service-account.json> in your environment."
            if not _ee_initialized else "Earth Engine initialized and ready."
        )
    }

def get_tile_url(ee_image, vis_params: Dict[str, Any]) -> Optional[str]:
    """
    Generates a valid Tile URL template ({z}/{x}/{y}) for a given ee.Image.
    """
    if not _ee_initialized:
        if not init_earth_engine():
            return None
            
    try:
        import ee
        map_id_dict = ee.Image(ee_image).getMapId(vis_params)
        return map_id_dict.get("tile_fetcher").url_format
    except Exception as exc:
        print(f"[Earth Engine] Tile generation error: {exc}")
        return None

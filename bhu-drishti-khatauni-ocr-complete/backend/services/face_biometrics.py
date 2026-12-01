"""
Bhu-Drishti AI: Real Biometric Face Detection & Verification Service
Uses OpenCV YuNet (FaceDetectorYN) for multi-face enforcement and
SFace (FaceRecognizerSF) for 128-D normalized facial embeddings and cosine matching.
"""

import base64
import hashlib
import os
import threading
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np

MODELS_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "models",
    "face_models",
)
YUNET_MODEL_PATH = os.path.join(MODELS_DIR, "face_detection_yunet_2023mar.onnx")
SFACE_MODEL_PATH = os.path.join(MODELS_DIR, "face_recognition_sface_2021dec.onnx")

MAX_IMAGE_BYTES = 8 * 1024 * 1024  # 8 MB
MIN_FACE_CONFIDENCE = 0.65
MIN_FACE_SIZE_PX = 20
COSINE_SIMILARITY_THRESHOLD = 0.40
AMBIGUITY_MARGIN = 0.05

_model_lock = threading.Lock()
_detector = None
_recognizer = None


def _get_models():
    """Lazy-loads OpenCV YuNet detector and SFace recognizer singletons."""
    global _detector, _recognizer
    if _detector is None:
        if not os.path.exists(YUNET_MODEL_PATH):
            raise RuntimeError(f"YuNet model missing at {YUNET_MODEL_PATH}")
        _detector = cv2.FaceDetectorYN.create(
            YUNET_MODEL_PATH,
            "",
            (320, 320),
            score_threshold=MIN_FACE_CONFIDENCE,
            nms_threshold=0.3,
            top_k=5000,
        )
    if _recognizer is None:
        if not os.path.exists(SFACE_MODEL_PATH):
            raise RuntimeError(f"SFace model missing at {SFACE_MODEL_PATH}")
        _recognizer = cv2.FaceRecognizerSF.create(SFACE_MODEL_PATH, "")
    return _detector, _recognizer


def decode_image_payload(image_input: str) -> Tuple[np.ndarray, str, str]:
    """
    Decodes a base64 / data-URL image string into a BGR numpy array.
    Returns (bgr_image, normalized_jpeg_data_url, sha256_hex).
    """
    if not image_input or not isinstance(image_input, str):
        raise ValueError("Image payload is required.")

    raw_b64 = image_input.strip()
    if raw_b64.startswith("data:"):
        if "," not in raw_b64:
            raise ValueError("Malformed image data URL.")
        header, raw_b64 = raw_b64.split(",", 1)
        if "image/" not in header.lower():
            raise ValueError("Uploaded data URL must be an image.")

    try:
        img_bytes = base64.b64decode(raw_b64, validate=True)
    except Exception as exc:
        raise ValueError("Invalid base64 image encoding.") from exc

    if not img_bytes:
        raise ValueError("Decoded image is empty.")
    if len(img_bytes) > MAX_IMAGE_BYTES:
        raise ValueError("Image exceeds 8 MB maximum allowed size.")

    nparr = np.frombuffer(img_bytes, np.uint8)
    bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if bgr is None or bgr.size == 0:
        raise ValueError("Unable to decode image bytes as a valid PNG/JPEG.")

    # Normalize preview to JPEG (capped at max 720px side for clean DB storage)
    h, w = bgr.shape[:2]
    max_dim = max(h, w)
    preview_bgr = bgr
    if max_dim > 720:
        scale = 720.0 / max_dim
        preview_bgr = cv2.resize(bgr, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)

    ok, encoded = cv2.imencode(".jpg", preview_bgr, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
    if not ok:
        raise ValueError("Failed to encode normalized JPEG preview.")

    preview_bytes = encoded.tobytes()
    photo_sha256 = hashlib.sha256(preview_bytes).hexdigest()
    photo_data_url = "data:image/jpeg;base64," + base64.b64encode(preview_bytes).decode("ascii")
    return bgr, photo_data_url, photo_sha256


def detect_and_extract_face(bgr_image: np.ndarray) -> Dict[str, Any]:
    """
    Runs YuNet face detection and enforces strict single-face policy.
    When exactly 1 valid face is found, aligns and extracts a 128-D SFace embedding.
    """
    if bgr_image is None or bgr_image.size == 0:
        return {
            "ok": False,
            "code": "INVALID_IMAGE",
            "face_count": 0,
            "error": "Empty or unreadable image.",
        }

    h, w = bgr_image.shape[:2]
    scale = 1.0
    proc_img = bgr_image
    if max(h, w) > 960:
        scale = 960.0 / max(h, w)
        proc_img = cv2.resize(bgr_image, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)

    ph, pw = proc_img.shape[:2]
    min_dim = max(16, int(MIN_FACE_SIZE_PX * min(1.0, pw / 640.0)))

    with _model_lock:
        detector, recognizer = _get_models()
        detector.setInputSize((pw, ph))
        _, raw_faces = detector.detect(proc_img)

        valid_faces = []
        if raw_faces is not None:
            for face in raw_faces:
                fx, fy, fw, fh = float(face[0]), float(face[1]), float(face[2]), float(face[3])
                score = float(face[14])
                if score >= MIN_FACE_CONFIDENCE and fw >= min_dim and fh >= min_dim:
                    valid_faces.append(face)

        face_count = len(valid_faces)
        if face_count == 0:
            return {
                "ok": False,
                "code": "NO_FACE_DETECTED",
                "face_count": 0,
                "error": "No face detected. Ensure one person's face is clearly visible and well-lit.",
            }

        if face_count > 1:
            return {
                "ok": False,
                "code": "MULTIPLE_FACES_DETECTED",
                "face_count": face_count,
                "error": f"Multiple faces detected ({face_count}). Only one citizen is permitted during enrollment or authentication.",
            }

        single_face = valid_faces[0]
        aligned = recognizer.alignCrop(proc_img, single_face)
        feature = recognizer.feature(aligned)

    embedding = np.asarray(feature, dtype=np.float32).reshape(-1)
    norm = float(np.linalg.norm(embedding))
    if norm > 0:
        embedding = embedding / norm

    bbox = [
        round(float(single_face[0]) / scale, 2),
        round(float(single_face[1]) / scale, 2),
        round(float(single_face[2]) / scale, 2),
        round(float(single_face[3]) / scale, 2),
    ]

    return {
        "ok": True,
        "code": "SINGLE_FACE_VERIFIED",
        "face_count": 1,
        "face_confidence": round(float(single_face[14]), 4),
        "bbox": bbox,
        "embedding": embedding,
        "embedding_bytes": embedding.tobytes(),
        "embedding_dim": int(embedding.shape[0]),
    }


def match_face_embedding(
    live_embedding: np.ndarray,
    enrolled_records: List[Dict[str, Any]],
    threshold: float = COSINE_SIMILARITY_THRESHOLD,
) -> Dict[str, Any]:
    """
    Compares a live 128-D SFace embedding against enrolled citizen embeddings in SQLite.
    Uses OpenCV FaceRecognizerSF cosine similarity and ambiguity margin checks for 1:N mode.
    """
    if not enrolled_records:
        return {
            "matched": False,
            "code": "NO_ENROLLED_CITIZENS",
            "similarity_score": None,
            "threshold": threshold,
            "reason": "No enrolled citizen face biometrics exist in the database.",
        }

    live_vec = np.asarray(live_embedding, dtype=np.float32).reshape(1, -1)

    with _model_lock:
        _, recognizer = _get_models()
        scored: List[Tuple[float, Dict[str, Any]]] = []
        for rec in enrolled_records:
            ref_vec = np.frombuffer(rec["embedding"], dtype=np.float32).reshape(1, -1)
            if ref_vec.shape[1] != live_vec.shape[1]:
                continue
            sim = float(recognizer.match(live_vec, ref_vec, cv2.FaceRecognizerSF_FR_COSINE))
            scored.append((sim, rec))

    if not scored:
        return {
            "matched": False,
            "code": "NO_COMPATIBLE_EMBEDDINGS",
            "similarity_score": None,
            "threshold": threshold,
            "reason": "No compatible face embeddings found.",
        }

    scored.sort(key=lambda item: item[0], reverse=True)
    best_sim, best_rec = scored[0]
    best_sim_rounded = round(best_sim, 4)

    if best_sim < threshold:
        return {
            "matched": False,
            "code": "FACE_MISMATCH",
            "similarity_score": best_sim_rounded,
            "threshold": threshold,
            "best_candidate_id": best_rec["id"],
            "reason": f"Face verification failed (similarity {best_sim_rounded:.3f} < required {threshold:.2f}).",
        }

    # In 1:N identification across multiple citizens, reject ambiguous near-ties above threshold
    if len(scored) > 1:
        second_sim = scored[1][0]
        if second_sim >= threshold and (best_sim - second_sim) < AMBIGUITY_MARGIN:
            return {
                "matched": False,
                "code": "AMBIGUOUS_MATCH",
                "similarity_score": best_sim_rounded,
                "threshold": threshold,
                "reason": "Face match is ambiguous across multiple enrolled citizens. Please select your citizen account and retry.",
            }

    return {
        "matched": True,
        "code": "FACE_AUTHENTICATED",
        "similarity_score": best_sim_rounded,
        "threshold": threshold,
        "user": {
            "id": best_rec["id"],
            "email": best_rec["email"],
            "mobile": best_rec["mobile"],
            "name": best_rec["name"],
            "role": best_rec["role"],
            "designation": best_rec["designation"],
            "jurisdiction": best_rec["jurisdiction"],
            "badge": best_rec["badge"],
            "initials": best_rec["initials"],
            "default_tab": best_rec["default_tab"],
        },
        "reason": f"Authenticated as {best_rec['name']} (similarity {best_sim_rounded:.3f}).",
    }

"""
Bhu-Drishti AI: Automated Biometric Face Enrollment & Authentication Test Suite
Uses an isolated temporary SQLite database so existing production data in bhu_drishti.db is never modified.
Tests:
1. Single-face detection and 128-D embedding extraction
2. Zero-face rejection (enrollment & login)
3. Multiple-face blocking (enrollment & login)
4. Real citizen face enrollment persisted in SQLite + audit trail
5. Face authentication pass for enrolled citizen (with realistic brightness/crop variation)
6. Face authentication rejection for mismatched / unregistered citizens
"""

import base64
import os
import shutil
import sys
import tempfile
import unittest

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import database
import app as flask_app
from services.face_biometrics import detect_and_extract_face


FIXTURES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fixtures")


def _encode_data_url(bgr_img: np.ndarray) -> str:
    ok, buf = cv2.imencode(".jpg", bgr_img, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
    if not ok:
        raise RuntimeError("Failed to encode test JPEG")
    return "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode("ascii")


class TestCitizenFaceAuth(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        face_a_path = os.path.join(FIXTURES_DIR, "face_a.jpg")
        face_b_path = os.path.join(FIXTURES_DIR, "face_b.jpg")
        cls.face_a = cv2.imread(face_a_path)
        cls.face_b = cv2.imread(face_b_path)
        assert cls.face_a is not None, f"Missing fixture {face_a_path}"
        assert cls.face_b is not None, f"Missing fixture {face_b_path}"

        # Resize both to uniform height and stitch horizontally for a deterministic 2-face image
        h = 360
        a_resized = cv2.resize(cls.face_a, (360, h))
        b_resized = cv2.resize(cls.face_b, (360, h))
        cls.two_faces = np.hstack([a_resized, b_resized])

        # Blank image with no faces
        cls.no_face = np.full((320, 320, 3), 180, dtype=np.uint8)
        cv2.putText(cls.no_face, "NO FACE", (80, 160), cv2.FONT_HERSHEY_SIMPLEX, 1, (80, 80, 80), 2)

        # Slightly varied probe of face_a (slight brightness & border crop) simulating a second live frame
        probe = cls.face_a[10:-10, 10:-10].copy()
        cls.face_a_probe = cv2.convertScaleAbs(probe, alpha=1.05, beta=6)

    def setUp(self):
        self._orig_db_path = database.DB_PATH
        self._temp_dir = tempfile.mkdtemp(prefix="bhu_face_test_")
        database.DB_PATH = os.path.join(self._temp_dir, "test_bhu_drishti.db")
        database.init_db()
        self.client = flask_app.app.test_client()

    def tearDown(self):
        database.DB_PATH = self._orig_db_path
        shutil.rmtree(self._temp_dir, ignore_errors=True)

    def test_01_single_face_detection(self):
        res = detect_and_extract_face(self.face_a)
        self.assertTrue(res["ok"])
        self.assertEqual(res["code"], "SINGLE_FACE_VERIFIED")
        self.assertEqual(res["face_count"], 1)
        self.assertEqual(res["embedding_dim"], 128)
        self.assertGreaterEqual(res["face_confidence"], 0.65)

    def test_02_reject_no_face_detected(self):
        res = detect_and_extract_face(self.no_face)
        self.assertFalse(res["ok"])
        self.assertEqual(res["code"], "NO_FACE_DETECTED")
        self.assertEqual(res["face_count"], 0)

        # Enroll endpoint must also reject 0-face image
        citizens = self.client.get("/api/citizens").get_json()["citizens"]
        citizen_id = citizens[0]["id"]
        api_res = self.client.post(
            "/api/citizens/face/enroll",
            json={"user_id": citizen_id, "image": _encode_data_url(self.no_face)},
        )
        self.assertEqual(api_res.status_code, 400)
        body = api_res.get_json()
        self.assertEqual(body["code"], "NO_FACE_DETECTED")
        self.assertEqual(body["face_count"], 0)

    def test_03_block_multiple_faces(self):
        res = detect_and_extract_face(self.two_faces)
        self.assertFalse(res["ok"])
        self.assertEqual(res["code"], "MULTIPLE_FACES_DETECTED")
        self.assertGreaterEqual(res["face_count"], 2)

        citizens = self.client.get("/api/citizens").get_json()["citizens"]
        citizen_id = citizens[0]["id"]

        enroll_res = self.client.post(
            "/api/citizens/face/enroll",
            json={"user_id": citizen_id, "image": _encode_data_url(self.two_faces)},
        )
        self.assertEqual(enroll_res.status_code, 400)
        self.assertEqual(enroll_res.get_json()["code"], "MULTIPLE_FACES_DETECTED")

        login_res = self.client.post(
            "/api/auth/face-login",
            json={"image": _encode_data_url(self.two_faces)},
        )
        self.assertEqual(login_res.status_code, 400)
        self.assertEqual(login_res.get_json()["code"], "MULTIPLE_FACES_DETECTED")

    def test_04_enroll_and_verify_sqlite_persistence(self):
        # Verify seeded citizen exists and is initially unenrolled
        list_before = self.client.get("/api/citizens")
        self.assertEqual(list_before.status_code, 200)
        citizens_before = list_before.get_json()["citizens"]
        self.assertEqual(len(citizens_before), 1)
        ramlal = citizens_before[0]
        self.assertEqual(ramlal["email"], "citizen.ramlal@up.gov.in")
        self.assertFalse(ramlal["face_enrolled"])

        # Enroll face_a
        enroll_res = self.client.post(
            "/api/citizens/face/enroll",
            json={"user_id": ramlal["id"], "image": _encode_data_url(self.face_a)},
        )
        self.assertEqual(enroll_res.status_code, 200)
        enroll_data = enroll_res.get_json()
        self.assertEqual(enroll_data["status"], "SUCCESS")
        self.assertTrue(enroll_data["citizen"]["face_enrolled"])
        self.assertTrue(enroll_data["citizen"]["photo_data_url"].startswith("data:image/jpeg;base64,"))
        self.assertEqual(enroll_data["audit_block"]["event_type"], "CITIZEN_FACE_ENROLLMENT")

        # Confirm SQLite directly has embedding blob
        enrolled_rows = database.get_enrolled_citizen_embeddings()
        self.assertEqual(len(enrolled_rows), 1)
        self.assertEqual(enrolled_rows[0]["id"], ramlal["id"])
        self.assertEqual(len(enrolled_rows[0]["embedding"]), 128 * 4)

    def test_05_face_auth_registered_vs_unregistered_and_mismatch(self):
        # Register a second citizen (un-enrolled initially)
        reg_res = self.client.post(
            "/api/auth/register",
            json={
                "name": "Suresh Kumar",
                "email": "citizen.suresh@up.gov.in",
                "password": "Test@123",
                "role": "citizen",
                "designation": "Registered Farmer",
                "jurisdiction": "Village Rampur",
                "mobile": "9876509999",
            },
        )
        self.assertEqual(reg_res.status_code, 200)
        suresh_id = reg_res.get_json()["user_id"]

        citizens = self.client.get("/api/citizens").get_json()["citizens"]
        ramlal = next(c for c in citizens if c["email"] == "citizen.ramlal@up.gov.in")

        # Unenrolled citizen attempting 1:1 face login must be rejected
        unenrolled_login = self.client.post(
            "/api/auth/face-login",
            json={"user_id": suresh_id, "image": _encode_data_url(self.face_b)},
        )
        self.assertEqual(unenrolled_login.status_code, 401)
        self.assertEqual(unenrolled_login.get_json()["code"], "FACE_NOT_ENROLLED")

        # Enroll Ramlal with face_a
        self.assertEqual(
            self.client.post(
                "/api/citizens/face/enroll",
                json={"user_id": ramlal["id"], "image": _encode_data_url(self.face_a)},
            ).status_code,
            200,
        )

        # Registered citizen authenticates with live probe of face_a (1:N and 1:1)
        ok_login = self.client.post(
            "/api/auth/face-login",
            json={"image": _encode_data_url(self.face_a_probe)},
        )
        self.assertEqual(ok_login.status_code, 200)
        ok_data = ok_login.get_json()
        self.assertEqual(ok_data["status"], "SUCCESS")
        self.assertEqual(ok_data["user"]["id"], ramlal["id"])
        self.assertGreaterEqual(ok_data["similarity_score"], 0.40)

        # Unregistered person (face_b) attempting login must fail with 401 FACE_MISMATCH
        bad_login = self.client.post(
            "/api/auth/face-login",
            json={"image": _encode_data_url(self.face_b)},
        )
        self.assertEqual(bad_login.status_code, 401)
        bad_data = bad_login.get_json()
        self.assertEqual(bad_data["code"], "FACE_MISMATCH")
        self.assertLess(bad_data["similarity_score"], 0.40)

        # Check face_auth_logs recorded attempts
        logs = self.client.get("/api/citizens/face/logs").get_json()["logs"]
        self.assertGreaterEqual(len(logs), 3)


if __name__ == "__main__":
    unittest.main()

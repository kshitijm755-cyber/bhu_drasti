"""
Bhu-Drishti AI: Automated Khatauni OCR Test Suite
Tests:
1. Valid Khatauni upload (JPEG/PNG/PDF)
2. Invalid extension rejection (.exe, .txt)
3. Oversized file rejection (> 10MB)
4. English and Hindi Khasra extraction & Devanagari digit normalization
5. Owner, Father, Area, Village, and Tehsil extraction
6. Non-matching Khasra (e.g. 999)
7. Khasra 142 matching existing cadastral ground truth in parcel_store
8. Verification and save flow into SQLite & Blockchain Audit
"""

import sys
import io
import unittest
from PIL import Image, ImageDraw

# Ensure backend root is on sys.path
sys.path.insert(0, ".")

import app
from services.khatauni_ocr import (
    normalize_devanagari_digits,
    validate_uploaded_file,
    extract_structured_fields,
    match_khasra_to_parcel_store
)
from database import get_verified_khatauni_list


class TestKhatauniOCR(unittest.TestCase):
    def setUp(self):
        self.client = app.app.test_client()

    def test_01_devanagari_digit_normalization(self):
        hindi_text = "खसरा संख्या: १४२, क्षेत्रफल: १.८०००, खाता: ०००८८"
        normalized = normalize_devanagari_digits(hindi_text)
        self.assertIn("142", normalized)
        self.assertIn("1.8000", normalized)
        self.assertIn("00088", normalized)

    def test_02_file_validation_invalid_extension(self):
        valid, msg = validate_uploaded_file(b"MZ\x90\x00", "malware.exe")
        self.assertFalse(valid)
        self.assertIn("Unsupported file extension", msg)

    def test_03_file_validation_oversized(self):
        oversized_bytes = b"0" * (11 * 1024 * 1024)
        valid, msg = validate_uploaded_file(oversized_bytes, "huge.jpg")
        self.assertFalse(valid)
        self.assertIn("exceeds maximum allowed limit", msg)

    def test_04_file_validation_magic_bytes(self):
        # Fake png extension but bad header
        valid, msg = validate_uploaded_file(b"NOT_A_PNG", "fake.png")
        self.assertFalse(valid)
        self.assertIn("File header does not match", msg)

    def test_05_hindi_field_extraction(self):
        raw_text = (
            "उ० प्र० भू-राजस्व अधिनियम (Form P-II)\n"
            "ग्राम: रामपुर, परगना व तहसील: सदर, जनपद: बाराबंकी\n"
            "खाता संख्या: ०००८८\n"
            "खातेदार का नाम: रामलाल वर्मा सुत शिवचरन वर्मा नि० ग्राम\n"
            "खसरा संख्या (भूखंड): १४२\n"
            "क्षेत्रफल (हेक्टेयर): १.८०००\n"
        )
        tokens = [
            {"box": None, "text": "खसरा संख्या: १४२", "confidence": 0.96},
            {"box": None, "text": "रामलाल वर्मा", "confidence": 0.95},
            {"box": None, "text": "१.८०००", "confidence": 0.98}
        ]
        fields, conf = extract_structured_fields(raw_text, tokens)
        
        self.assertEqual(fields["khasra_number"], "142")
        self.assertEqual(fields["area_hectare"], 1.8000)
        self.assertIn("रामलाल", fields["owner_name"])
        self.assertIn("शिवचरन", fields["father_name"])
        self.assertEqual(fields["village"], "रामपुर")
        self.assertEqual(fields["tehsil"], "सदर")

    def test_06_khasra_match_existing_parcel_142(self):
        fields = {
            "khasra_number": "142",
            "owner_name": "Ramlal Verma",
            "father_name": "Shivcharan Verma",
            "area_hectare": 1.80,
            "village": "Rampur",
            "tehsil": "Sadar"
        }
        match = match_khasra_to_parcel_store(fields)
        self.assertIsNotNone(match)
        self.assertTrue(match["khasra_match"])
        self.assertEqual(match["khasra_no"], "142")
        self.assertEqual(match["ulpin"], "UP04-26N81E-0142")
        self.assertTrue(match["owner_match"])
        self.assertTrue(match["area_match"])
        self.assertIsNotNone(match["geometry"])

    def test_07_khasra_no_match(self):
        fields = {
            "khasra_number": "999",
            "owner_name": "Unknown",
            "father_name": None,
            "area_hectare": 0.5,
            "village": None,
            "tehsil": None
        }
        match = match_khasra_to_parcel_store(fields)
        self.assertIsNotNone(match)
        self.assertFalse(match["khasra_match"])
        self.assertIn("does not match any existing parcel", match["message"])

    def test_08_api_upload_missing_file(self):
        res = self.client.post("/api/ocr/khatauni")
        self.assertEqual(res.status_code, 400)
        self.assertIn("error", res.get_json())

    def test_09_api_upload_valid_khatauni_image(self):
        # Create valid test JPEG image in memory
        img = Image.new("RGB", (900, 450), color=(255, 255, 255))
        d = ImageDraw.Draw(img)
        d.text((30, 30), "UTTAR PRADESH REVENUE BOARD (FORM P-II)", fill=(0, 0, 0))
        d.text((30, 70), "Village: Rampur, Tehsil: Sadar, District: Barabanki", fill=(0, 0, 0))
        d.text((30, 110), "Khata No: 88, Khasra Number: 142", fill=(0, 0, 0))
        d.text((30, 150), "Owner Name: Ramlal Verma, Father Name: Shivcharan Verma", fill=(0, 0, 0))
        d.text((30, 190), "Recorded Area: 1.8000 Hectare", fill=(0, 0, 0))

        buf = io.BytesIO()
        img.save(buf, format="JPEG")
        buf.seek(0)

        res = self.client.post(
            "/api/ocr/khatauni",
            data={"file": (buf, "test_khatauni_142.jpg")},
            content_type="multipart/form-data"
        )
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["document_type"], "khatauni")
        self.assertEqual(data["fields"]["khasra_number"], "142")
        self.assertIsNotNone(data["parcel_match"])
        self.assertTrue(data["parcel_match"]["khasra_match"])
        self.assertEqual(data["parcel_match"]["khasra_no"], "142")
        self.assertTrue(data["image_preview_url"].startswith("data:image/jpeg;base64,"))

    def test_10_api_verify_and_save_flow(self):
        verify_payload = {
            "khasra_no": "142",
            "owner_name": "Ramlal Verma",
            "father_name": "Shivcharan Verma",
            "area_hectare": 1.80,
            "village": "Rampur",
            "tehsil": "Sadar",
            "raw_ocr_text": "Sample verified OCR text",
            "document_sha256": "abcdef1234567890" * 4,
            "verified_by": "Test Officer",
            "verification_notes": "Unit test verified record"
        }
        res = self.client.post("/api/ocr/verify", json=verify_payload)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["status"], "SUCCESS")
        self.assertIsNotNone(data["audit_block"])
        self.assertEqual(data["audit_block"]["khasra_no"], "142")

        # Query back saved record
        res_list = self.client.get("/api/ocr/verified-records?khasra_no=142")
        self.assertEqual(res_list.status_code, 200)
        records = res_list.get_json()["records"]
        self.assertTrue(len(records) >= 1)
        self.assertEqual(records[0]["khasra_no"], "142")
    def test_11_api_upload_valid_khatauni_pdf(self):
        # Create a test PDF using PyMuPDF
        import pymupdf
        doc = pymupdf.open()
        page = doc.new_page(width=595, height=842) # A4
        page.insert_text((50, 50), "UTTAR PRADESH REVENUE BOARD", fontsize=14)
        page.insert_text((50, 80), "Village: Rampur, Tehsil: Sadar", fontsize=11)
        page.insert_text((50, 110), "Khasra Number: 142", fontsize=11)
        page.insert_text((50, 140), "Owner Name: Ramlal Verma", fontsize=11)
        page.insert_text((50, 170), "Recorded Area: 1.8000 Hectare", fontsize=11)
        pdf_bytes = doc.tobytes()
        doc.close()

        res = self.client.post(
            "/api/ocr/khatauni",
            data={"file": (io.BytesIO(pdf_bytes), "test_khatauni_142.pdf")},
            content_type="multipart/form-data"
        )
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["document_type"], "khatauni")
        self.assertEqual(data["fields"]["khasra_number"], "142")
        self.assertIsNotNone(data["parcel_match"])
        self.assertTrue(data["parcel_match"]["khasra_match"])
        self.assertTrue(data["image_preview_url"].startswith("data:image/jpeg;base64,"))


if __name__ == "__main__":
    unittest.main()

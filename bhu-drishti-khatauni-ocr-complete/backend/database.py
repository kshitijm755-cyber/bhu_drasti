"""
Bhu-Drishti AI: SQLite Database & Authentication Engine
Stores users, hashed credentials with salts, and role-based access control
"""

import sqlite3
import hashlib
import os
import secrets
from typing import Optional, Dict, Any, List

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bhu_drishti.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password: str, salt: str) -> str:
    """Computes SHA-256 hash of password + salt"""
    salted = (password + salt).encode("utf-8")
    return hashlib.sha256(salted).hexdigest()

def init_db():
    """Initializes SQLite database and tables"""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Create Users Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        mobile TEXT,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        designation TEXT NOT NULL,
        jurisdiction TEXT NOT NULL,
        badge TEXT NOT NULL,
        initials TEXT NOT NULL,
        default_tab TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # Create Verified Khatauni Records Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS verified_khatauni_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        khasra_no TEXT NOT NULL,
        owner_name TEXT,
        father_name TEXT,
        area_hectare REAL,
        village TEXT,
        tehsil TEXT,
        raw_ocr_text TEXT,
        document_sha256 TEXT,
        verified_by TEXT DEFAULT 'Officer',
        verification_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # Create Citizen Face Enrollments Table (linked to users.id)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS citizen_face_enrollments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        embedding BLOB NOT NULL,
        embedding_dim INTEGER NOT NULL DEFAULT 128,
        photo_data_url TEXT NOT NULL,
        photo_sha256 TEXT NOT NULL,
        face_confidence REAL NOT NULL,
        detector_model TEXT NOT NULL DEFAULT 'YuNet-2023mar',
        recognizer_model TEXT NOT NULL DEFAULT 'SFace-2021dec',
        enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # Create Face Authentication Audit Logs Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS face_auth_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        attempted_identifier TEXT,
        matched INTEGER NOT NULL,
        face_count INTEGER NOT NULL,
        similarity_score REAL,
        reason TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );
    """)

    # Seed Default Official Stakeholders if table is empty
    cursor.execute("SELECT COUNT(*) as cnt FROM users")
    count = cursor.fetchone()["cnt"]
    
    if count == 0:
        seed_users = [
            {
                "email": "dm.barabanki@nic.in",
                "mobile": "9876500001",
                "password": "Collector@2026",
                "name": "Shri Satyendra Kumar, IAS",
                "role": "collector",
                "designation": "District Magistrate & Collector",
                "jurisdiction": "District Barabanki, UP",
                "badge": "IAS Cadre (DM)",
                "initials": "SK",
                "default_tab": "command"
            },
            {
                "email": "tehsildar.sadar@up.gov.in",
                "mobile": "9876500002",
                "password": "Tehsil@2026",
                "name": "Shri R.K. Srivastava, PCS",
                "role": "tehsildar",
                "designation": "Tehsildar & Assistant Collector 1st Class",
                "jurisdiction": "Tehsil Sadar, Barabanki",
                "badge": "Quasi-Judicial Magistrate",
                "initials": "RS",
                "default_tab": "legal"
            },
            {
                "email": "lekhpal.amit@up.gov.in",
                "mobile": "9876500003",
                "password": "Patwari@2026",
                "name": "Shri Amit Kumar",
                "role": "patwari",
                "designation": "Revenue Lekhpal / Field Patwari",
                "jurisdiction": "Halqa Rampur, Tehsil Sadar",
                "badge": "Field Ground Inspector",
                "initials": "AK",
                "default_tab": "patwari"
            },
            {
                "email": "citizen.ramlal@up.gov.in",
                "mobile": "9876543210",
                "password": "4892",
                "name": "Ramlal Verma s/o Shivcharan",
                "role": "citizen",
                "designation": "Registered Tenure-Holder / Farmer",
                "jurisdiction": "Khasra #142, Village Rampur",
                "badge": "Kisan Landowner",
                "initials": "RV",
                "default_tab": "citizen"
            }
        ]

        for u in seed_users:
            salt = secrets.token_hex(8)
            p_hash = hash_password(u["password"], salt)
            cursor.execute("""
            INSERT INTO users (email, mobile, password_hash, salt, name, role, designation, jurisdiction, badge, initials, default_tab)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                u["email"], u["mobile"], p_hash, salt, u["name"], u["role"], 
                u["designation"], u["jurisdiction"], u["badge"], u["initials"], u["default_tab"]
            ))

        conn.commit()
        print(f"Database seeded with {len(seed_users)} official users!")

    conn.close()

def verify_user(identifier: str, password: str) -> Optional[Dict[str, Any]]:
    """
    Verifies user credentials against SQLite database.
    Matches against either email or mobile number.
    """
    conn = get_connection()
    cursor = conn.cursor()
    
    clean_id = identifier.strip().lower()
    
    cursor.execute("""
    SELECT * FROM users WHERE LOWER(email) = ? OR mobile = ? OR role = ?
    """, (clean_id, clean_id, clean_id))
    
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        return None
        
    expected_hash = row["password_hash"]
    salt = row["salt"]
    calculated_hash = hash_password(password.strip(), salt)
    
    if calculated_hash == expected_hash:
        return {
            "id": row["id"],
            "email": row["email"],
            "mobile": row["mobile"],
            "name": row["name"],
            "role": row["role"],
            "designation": row["designation"],
            "jurisdiction": row["jurisdiction"],
            "badge": row["badge"],
            "initials": row["initials"],
            "default_tab": row["default_tab"]
        }
        
    return None

def get_demo_users_list() -> List[Dict[str, Any]]:
    """Returns list of all users for demo display with sample passwords"""
    passwords_map = {
        "dm.barabanki@nic.in": "Collector@2026",
        "tehsildar.sadar@up.gov.in": "Tehsil@2026",
        "lekhpal.amit@up.gov.in": "Patwari@2026",
        "citizen.ramlal@up.gov.in": "4892"
    }
    
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, email, mobile, name, role, designation, badge, initials, default_tab FROM users")
    rows = cursor.fetchall()
    conn.close()
    
    results = []
    for r in rows:
        d = dict(r)
        d["sample_password"] = passwords_map.get(d["email"], "demo123")
        results.append(d)
        
    return results

def register_new_user(email: str, password: str, name: str, role: str, designation: str, jurisdiction: str, mobile: str = "") -> Dict[str, Any]:
    """Registers a new officer or citizen in SQLite"""
    conn = get_connection()
    cursor = conn.cursor()
    
    salt = secrets.token_hex(8)
    p_hash = hash_password(password, salt)
    initials = "".join([part[0] for part in name.split() if part])[:2].upper() or "GO"
    
    default_tab_map = {
        "collector": "command",
        "tehsildar": "legal",
        "patwari": "patwari",
        "citizen": "citizen"
    }
    
    default_tab = default_tab_map.get(role, "command")
    
    try:
        cursor.execute("""
        INSERT INTO users (email, mobile, password_hash, salt, name, role, designation, jurisdiction, badge, initials, default_tab)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (email.lower(), mobile, p_hash, salt, name, role, designation, jurisdiction, f"{role.upper()} Verified", initials, default_tab))
        conn.commit()
        user_id = cursor.lastrowid
        conn.close()
        return {"status": "SUCCESS", "user_id": user_id, "message": "User registered successfully"}
    except sqlite3.IntegrityError:
        conn.close()
        return {"status": "ERROR", "message": "Email already exists in database"}

def save_verified_khatauni(
    khasra_no: str,
    owner_name: Optional[str] = None,
    father_name: Optional[str] = None,
    area_hectare: Optional[float] = None,
    village: Optional[str] = None,
    tehsil: Optional[str] = None,
    raw_ocr_text: Optional[str] = None,
    document_sha256: Optional[str] = None,
    verified_by: str = "Officer",
    verification_notes: Optional[str] = None
) -> Dict[str, Any]:
    """Saves a human-verified Khatauni OCR record into SQLite"""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO verified_khatauni_records 
    (khasra_no, owner_name, father_name, area_hectare, village, tehsil, raw_ocr_text, document_sha256, verified_by, verification_notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        str(khasra_no),
        owner_name,
        father_name,
        area_hectare,
        village,
        tehsil,
        raw_ocr_text,
        document_sha256,
        verified_by,
        verification_notes
    ))
    conn.commit()
    record_id = cursor.lastrowid
    conn.close()
    return {
        "status": "SUCCESS",
        "record_id": record_id,
        "khasra_no": str(khasra_no),
        "message": f"Verified record for Khasra #{khasra_no} saved successfully."
    }

def get_verified_khatauni_list(khasra_no: Optional[str] = None) -> List[Dict[str, Any]]:
    """Retrieves verified Khatauni records from SQLite"""
    conn = get_connection()
    cursor = conn.cursor()
    if khasra_no:
        cursor.execute("SELECT * FROM verified_khatauni_records WHERE khasra_no = ? ORDER BY created_at DESC", (str(khasra_no),))
    else:
        cursor.execute("SELECT * FROM verified_khatauni_records ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]


def _format_citizen_row(row: sqlite3.Row) -> Dict[str, Any]:
    """Formats a joined users + citizen_face_enrollments row safely without credentials or raw embeddings."""
    return {
        "id": row["id"],
        "email": row["email"],
        "mobile": row["mobile"],
        "name": row["name"],
        "role": row["role"],
        "designation": row["designation"],
        "jurisdiction": row["jurisdiction"],
        "badge": row["badge"],
        "initials": row["initials"],
        "default_tab": row["default_tab"],
        "face_enrolled": row["face_id"] is not None,
        "face_confidence": row["face_confidence"],
        "photo_sha256": row["photo_sha256"],
        "photo_data_url": row["photo_data_url"],
        "enrolled_at": row["enrolled_at"],
        "updated_at": row["updated_at"],
    }


def get_citizens_with_face_status() -> List[Dict[str, Any]]:
    """Returns all registered citizen accounts from SQLite along with face enrollment metadata."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT
            u.id, u.email, u.mobile, u.name, u.role, u.designation,
            u.jurisdiction, u.badge, u.initials, u.default_tab,
            f.id AS face_id, f.face_confidence, f.photo_sha256,
            f.photo_data_url, f.enrolled_at, f.updated_at
        FROM users u
        LEFT JOIN citizen_face_enrollments f ON u.id = f.user_id
        WHERE LOWER(u.role) = 'citizen'
        ORDER BY u.id ASC
    """)
    rows = cursor.fetchall()
    conn.close()
    return [_format_citizen_row(r) for r in rows]


def get_citizen_by_identifier(
    user_id: Optional[int] = None,
    identifier: Optional[str] = None
) -> Optional[Dict[str, Any]]:
    """Finds a real citizen account in SQLite by user_id, email, or mobile."""
    conn = get_connection()
    cursor = conn.cursor()
    base_sql = """
        SELECT
            u.id, u.email, u.mobile, u.name, u.role, u.designation,
            u.jurisdiction, u.badge, u.initials, u.default_tab,
            f.id AS face_id, f.face_confidence, f.photo_sha256,
            f.photo_data_url, f.enrolled_at, f.updated_at
        FROM users u
        LEFT JOIN citizen_face_enrollments f ON u.id = f.user_id
        WHERE LOWER(u.role) = 'citizen'
    """
    if user_id is not None:
        cursor.execute(base_sql + " AND u.id = ?", (int(user_id),))
    elif identifier:
        clean_id = identifier.strip().lower()
        cursor.execute(base_sql + " AND (LOWER(u.email) = ? OR u.mobile = ?)", (clean_id, identifier.strip()))
    else:
        conn.close()
        return None

    row = cursor.fetchone()
    conn.close()
    return _format_citizen_row(row) if row else None


def save_citizen_face_enrollment(
    user_id: int,
    embedding_bytes: bytes,
    embedding_dim: int,
    photo_data_url: str,
    photo_sha256: str,
    face_confidence: float,
) -> Dict[str, Any]:
    """Stores or updates a verified single-face biometric enrollment linked to an existing citizen user."""
    conn = get_connection()
    conn.execute("PRAGMA foreign_keys = ON;")
    cursor = conn.cursor()

    cursor.execute("SELECT id, name, email, role FROM users WHERE id = ? AND LOWER(role) = 'citizen'", (int(user_id),))
    citizen = cursor.fetchone()
    if not citizen:
        conn.close()
        raise ValueError(f"Citizen with user_id={user_id} not found in database.")

    cursor.execute("""
        INSERT INTO citizen_face_enrollments (
            user_id, embedding, embedding_dim, photo_data_url, photo_sha256, face_confidence
        )
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET
            embedding = excluded.embedding,
            embedding_dim = excluded.embedding_dim,
            photo_data_url = excluded.photo_data_url,
            photo_sha256 = excluded.photo_sha256,
            face_confidence = excluded.face_confidence,
            updated_at = CURRENT_TIMESTAMP
    """, (
        int(user_id),
        sqlite3.Binary(embedding_bytes),
        int(embedding_dim),
        photo_data_url,
        photo_sha256,
        float(face_confidence),
    ))
    conn.commit()
    conn.close()

    return get_citizen_by_identifier(user_id=int(user_id))


def get_enrolled_citizen_embeddings(
    user_id: Optional[int] = None,
    identifier: Optional[str] = None
) -> List[Dict[str, Any]]:
    """Fetches enrolled citizen records including binary 128-D embeddings for biometric matching."""
    conn = get_connection()
    cursor = conn.cursor()
    sql = """
        SELECT
            u.id, u.email, u.mobile, u.name, u.role, u.designation,
            u.jurisdiction, u.badge, u.initials, u.default_tab,
            f.embedding, f.embedding_dim, f.photo_sha256, f.enrolled_at
        FROM users u
        INNER JOIN citizen_face_enrollments f ON u.id = f.user_id
        WHERE LOWER(u.role) = 'citizen'
    """
    params: List[Any] = []
    if user_id is not None:
        sql += " AND u.id = ?"
        params.append(int(user_id))
    elif identifier:
        clean_id = identifier.strip().lower()
        sql += " AND (LOWER(u.email) = ? OR u.mobile = ?)"
        params.extend([clean_id, identifier.strip()])

    cursor.execute(sql, tuple(params))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]


def log_face_auth_attempt(
    user_id: Optional[int],
    attempted_identifier: Optional[str],
    matched: bool,
    face_count: int,
    similarity_score: Optional[float],
    reason: str
) -> None:
    """Records every face authentication attempt in SQLite."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO face_auth_logs (user_id, attempted_identifier, matched, face_count, similarity_score, reason)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        attempted_identifier,
        1 if matched else 0,
        int(face_count),
        float(similarity_score) if similarity_score is not None else None,
        reason,
    ))
    conn.commit()
    conn.close()


def get_recent_face_auth_logs(limit: int = 20) -> List[Dict[str, Any]]:
    """Returns recent face authentication audit logs."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT l.id, l.user_id, u.name AS citizen_name, u.email AS citizen_email,
               l.attempted_identifier, l.matched, l.face_count, l.similarity_score,
               l.reason, l.created_at
        FROM face_auth_logs l
        LEFT JOIN users u ON l.user_id = u.id
        ORDER BY l.id DESC
        LIMIT ?
    """, (int(limit),))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]



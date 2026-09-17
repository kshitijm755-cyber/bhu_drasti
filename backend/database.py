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

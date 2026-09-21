"""
Bhu-Drishti AI: Tamper-Evident Cryptographic Audit Trail
---------------------------------------------------------
SHA-256 Hash Chain + Merkle-Style Integrity Digest

Purpose:
- Maintain immutable parcel event history
- Detect modification of previous audit records
- Link every audit block to the previous block
- Generate an integrity digest
- Verify the complete audit chain

File:
    audit_trail.py
"""

import hashlib
from typing import List, Dict, Any, Optional


# ============================================================
# Utility
# ============================================================

def sha256_text(value: str) -> str:
    """Return SHA-256 hex digest for a string."""
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


# ============================================================
# Audit Block
# ============================================================

class AuditBlock:
    """
    Represents one immutable event in the parcel audit history.
    """

    def __init__(
        self,
        index: int,
        timestamp: str,
        khasra_no: str,
        event_type: str,
        actor: str,
        payload_summary: str,
        prev_hash: str
    ):
        self.index = index
        self.timestamp = timestamp
        self.khasra_no = khasra_no
        self.event_type = event_type
        self.actor = actor
        self.payload_summary = payload_summary
        self.prev_hash = prev_hash

        # Hash is calculated from the complete block content.
        self.block_hash = self.compute_hash()

    def compute_hash(self) -> str:
        """
        Calculate SHA-256 hash of the block.
        """

        content = (
            f"{self.index}|"
            f"{self.timestamp}|"
            f"{self.khasra_no}|"
            f"{self.event_type}|"
            f"{self.actor}|"
            f"{self.payload_summary}|"
            f"{self.prev_hash}"
        )

        return sha256_text(content)

    def verify_hash(self) -> bool:
        """
        Verify that the block has not been modified.
        """

        return self.block_hash == self.compute_hash()

    def to_dict(self) -> Dict[str, Any]:
        """
        Convert block to dictionary.
        """

        return {
            "index": self.index,
            "timestamp": self.timestamp,
            "khasra_no": self.khasra_no,
            "event_type": self.event_type,
            "actor": self.actor,
            "payload_summary": self.payload_summary,
            "prev_hash": self.prev_hash,
            "block_hash": self.block_hash,
        }


# ============================================================
# Audit Chain
# ============================================================

AUDIT_CHAIN: List[AuditBlock] = []


# ============================================================
# Add Block
# ============================================================

def add_audit_block(
    khasra_no: str,
    event_type: str,
    actor: str,
    payload_summary: str,
    timestamp: str
) -> AuditBlock:
    """
    Add a new block to the audit chain.

    Every block points to the hash of the immediately
    preceding block.
    """

    index = len(AUDIT_CHAIN)

    if index == 0:
        prev_hash = "0" * 64
    else:
        prev_hash = AUDIT_CHAIN[-1].block_hash

    block = AuditBlock(
        index=index,
        timestamp=timestamp,
        khasra_no=khasra_no,
        event_type=event_type,
        actor=actor,
        payload_summary=payload_summary,
        prev_hash=prev_hash
    )

    AUDIT_CHAIN.append(block)

    return block


# ============================================================
# Initial Ground-Truth Audit History
# ============================================================

add_audit_block(
    khasra_no="142",
    event_type="GENESIS_BANDOBAST",
    actor="Settlement Officer Barabanki",
    timestamp="1988-06-15T10:00:00Z",
    payload_summary=(
        "Initial cadastral consolidation. "
        "Parcel area 1.80 Ha recorded in name of Shivcharan Verma."
    )
)

add_audit_block(
    khasra_no="142",
    event_type="MUTATION_WARASAT",
    actor="Naib Tehsildar Sadar",
    timestamp="2005-08-20T14:30:00Z",
    payload_summary=(
        "Succession mutation following demise of tenure holder. "
        "Recorded in favor of Ramlal Verma."
    )
)

add_audit_block(
    khasra_no="142",
    event_type="GEOSPATIAL_SURVEY",
    actor="Survey of India CORS Network",
    timestamp="2021-11-10T11:15:00Z",
    payload_summary=(
        "High-resolution geospatial survey mapped the boundary. "
        "Discrepancy of 0.28 Ha flagged due to NHAI road corridor."
    )
)

add_audit_block(
    khasra_no="142",
    event_type="BANK_ENCUMBRANCE",
    actor="Punjab National Bank SRO Portal",
    timestamp="2022-04-14T16:45:00Z",
    payload_summary=(
        "Charge created for Rs 25,00,000 Agri-Term Loan. "
        "CERSAI reference CR-89410 registered."
    )
)

add_audit_block(
    khasra_no="142",
    event_type="AI_FRAUD_FLAG",
    actor="Bhu-Drishti Integrity Engine",
    timestamp="2026-09-08T10:00:00Z",
    payload_summary=(
        "High Risk Score 92/100 assigned. "
        "Automated Show-Cause Notice and Citizen SMS warning triggered."
    )
)


# ============================================================
# Chain Verification
# ============================================================

def verify_audit_chain() -> Dict[str, Any]:
    """
    Verify:
    1. Every block's own hash.
    2. Every block points to the previous block.
    3. Genesis block has the correct zero hash.
    """

    if not AUDIT_CHAIN:
        return {
            "integrity_status": "EMPTY_CHAIN",
            "valid": False,
            "total_blocks": 0,
            "tamper_detected": True,
            "errors": ["Audit chain is empty."]
        }

    errors = []

    # Verify genesis block.
    genesis = AUDIT_CHAIN[0]

    if genesis.prev_hash != "0" * 64:
        errors.append(
            "Genesis block has an invalid previous hash."
        )

    # Verify every block.
    for i, block in enumerate(AUDIT_CHAIN):

        # Verify block's own hash.
        if not block.verify_hash():
            errors.append(
                f"Block {block.index}: block hash mismatch."
            )

        # Verify previous block relationship.
        if i > 0:
            expected_prev_hash = AUDIT_CHAIN[i - 1].block_hash

            if block.prev_hash != expected_prev_hash:
                errors.append(
                    f"Block {block.index}: previous hash mismatch."
                )

    return {
        "integrity_status": (
            "CRYPTOGRAPHICALLY_VERIFIED"
            if not errors
            else "TAMPER_DETECTED"
        ),
        "valid": len(errors) == 0,
        "total_blocks": len(AUDIT_CHAIN),
        "tamper_detected": len(errors) > 0,
        "errors": errors
    }


# ============================================================
# Integrity Digest / Merkle-Style Root
# ============================================================

def calculate_merkle_root(blocks: Optional[List[AuditBlock]] = None) -> str:
    """
    Calculate a Merkle-style root from block hashes.

    If there is an odd number of hashes, the final hash is
    duplicated before hashing the pair.
    """

    if blocks is None:
        blocks = AUDIT_CHAIN

    if not blocks:
        return "0" * 64

    hashes = [block.block_hash for block in blocks]

    while len(hashes) > 1:

        next_level = []

        for i in range(0, len(hashes), 2):

            left = hashes[i]

            if i + 1 < len(hashes):
                right = hashes[i + 1]
            else:
                right = left

            combined = left + right

            next_level.append(
                sha256_text(combined)
            )

        hashes = next_level

    return hashes[0]


# ============================================================
# Get Audit Trail
# ============================================================

def get_audit_trail(khasra_no: str = "142") -> Dict[str, Any]:
    """
    Return audit history for a specific parcel.

    Use:
        get_audit_trail("142")

    Or:
        get_audit_trail("ALL")
    """

    if khasra_no == "ALL":
        chain_data = AUDIT_CHAIN
    else:
        chain_data = [
            block
            for block in AUDIT_CHAIN
            if block.khasra_no == khasra_no
        ]

    verification = verify_audit_chain()

    return {
        "khasra_no": khasra_no,
        "total_blocks": len(chain_data),
        "merkle_root": calculate_merkle_root(AUDIT_CHAIN),
        "integrity_status": verification["integrity_status"],
        "tamper_evident": True,
        "tamper_detected": verification["tamper_detected"],
        "chain_valid": verification["valid"],
        "verification_errors": verification["errors"],
        "blocks": [
            block.to_dict()
            for block in chain_data
        ]
    }


# ============================================================
# Get Single Block
# ============================================================

def get_audit_block(
    block_index: int
) -> Optional[Dict[str, Any]]:
    """
    Retrieve a specific audit block by index.
    """

    if block_index < 0 or block_index >= len(AUDIT_CHAIN):
        return None

    return AUDIT_CHAIN[block_index].to_dict()


# ============================================================
# Add Custom Audit Event
# ============================================================

def record_event(
    khasra_no: str,
    event_type: str,
    actor: str,
    payload_summary: str,
    timestamp: str
) -> Dict[str, Any]:
    """
    Public helper for recording a new parcel event.
    """

    block = add_audit_block(
        khasra_no=khasra_no,
        event_type=event_type,
        actor=actor,
        payload_summary=payload_summary,
        timestamp=timestamp
    )

    return {
        "success": True,
        "message": "Audit event recorded successfully.",
        "block": block.to_dict(),
        "chain_integrity": verify_audit_chain()
    }


# ============================================================
# Demonstration / Local Test
# ============================================================

if __name__ == "__main__":

    print("=" * 70)
    print("BHU-DRISHTI AI - AUDIT TRAIL")
    print("=" * 70)

    result = get_audit_trail("142")

    print("\nKhasra:", result["khasra_no"])
    print("Total Blocks:", result["total_blocks"])
    print("Integrity:", result["integrity_status"])
    print("Chain Valid:", result["chain_valid"])
    print("Tamper Detected:", result["tamper_detected"])
    print("Merkle Root:", result["merkle_root"])

    print("\nAudit Events:")
    print("-" * 70)

    for block in result["blocks"]:
        print(
            f"[{block['index']}] "
            f"{block['timestamp']} | "
            f"{block['event_type']}"
        )
        print(f"Actor: {block['actor']}")
        print(f"Hash: {block['block_hash']}")
        print(f"Previous: {block['prev_hash']}")
        print()

    print("=" * 70)

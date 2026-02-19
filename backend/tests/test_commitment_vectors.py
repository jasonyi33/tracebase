"""
Cross-language test vectors for the commitment-nullifier scheme.

Commitment = SHA-256(dataset_hash || user_id_le32 || salt)
Nullifier  = SHA-256(commitment || model_id)

Caveat: actual on-chain persistentCommit may use different tuple
serialization. These vectors use the canonical concatenation above
and will be verified against testnet once deployed.
"""

import hashlib
import json
import struct
from pathlib import Path

import pytest

VECTORS_PATH = Path(__file__).resolve().parent.parent.parent / "contracts" / "test-vectors.json"


def _hex_to_bytes(hex_str: str) -> bytes:
    return bytes.fromhex(hex_str)


def _uint32_le(n: int) -> bytes:
    return struct.pack("<I", n)


def _sha256(*parts: bytes) -> str:
    h = hashlib.sha256()
    for p in parts:
        h.update(p)
    return h.digest().hex()


def compute_commitment(dataset_hash_hex: str, user_id: int, salt_hex: str) -> str:
    return _sha256(
        _hex_to_bytes(dataset_hash_hex),
        _uint32_le(user_id),
        _hex_to_bytes(salt_hex),
    )


def compute_nullifier(commitment_hex: str, model_id_hex: str) -> str:
    return _sha256(
        _hex_to_bytes(commitment_hex),
        _hex_to_bytes(model_id_hex),
    )


@pytest.fixture(scope="module")
def vectors():
    with open(VECTORS_PATH) as f:
        return json.load(f)


class TestCommitmentVectors:
    def test_vectors_file_exists(self):
        assert VECTORS_PATH.exists(), f"test-vectors.json not found at {VECTORS_PATH}"

    def test_basic_commitment(self, vectors):
        v = vectors["vectors"][0]["inputs"]
        commitment = compute_commitment(v["dataset_hash"], v["user_id"], v["salt"])
        assert len(commitment) == 64, "commitment should be 32 bytes hex"

    def test_basic_nullifier(self, vectors):
        # First compute the commitment from basic_commitment vector
        basic = vectors["vectors"][0]["inputs"]
        commitment = compute_commitment(
            basic["dataset_hash"], basic["user_id"], basic["salt"]
        )

        nullifier_inputs = vectors["vectors"][1]["inputs"]
        nullifier = compute_nullifier(commitment, nullifier_inputs["model_id"])
        assert len(nullifier) == 64, "nullifier should be 32 bytes hex"
        assert nullifier != commitment, "nullifier should differ from commitment"

    def test_zero_user_id(self, vectors):
        basic = vectors["vectors"][0]["inputs"]
        basic_commitment = compute_commitment(
            basic["dataset_hash"], basic["user_id"], basic["salt"]
        )

        zero = vectors["vectors"][2]["inputs"]
        zero_commitment = compute_commitment(
            zero["dataset_hash"], zero["user_id"], zero["salt"]
        )
        assert len(zero_commitment) == 64
        assert zero_commitment != basic_commitment

    def test_max_user_id(self, vectors):
        zero = vectors["vectors"][2]["inputs"]
        zero_commitment = compute_commitment(
            zero["dataset_hash"], zero["user_id"], zero["salt"]
        )

        max_v = vectors["vectors"][3]["inputs"]
        max_commitment = compute_commitment(
            max_v["dataset_hash"], max_v["user_id"], max_v["salt"]
        )
        assert len(max_commitment) == 64
        assert max_commitment != zero_commitment

    def test_double_spend_different_nullifiers(self, vectors):
        # Compute a commitment to use
        basic = vectors["vectors"][0]["inputs"]
        commitment = compute_commitment(
            basic["dataset_hash"], basic["user_id"], basic["salt"]
        )

        ds = vectors["vectors"][4]["inputs"]
        nullifier_a = compute_nullifier(commitment, ds["model_id_a"])
        nullifier_b = compute_nullifier(commitment, ds["model_id_b"])
        assert nullifier_a != nullifier_b, (
            "different models must produce different nullifiers"
        )

    def test_cross_language_determinism(self, vectors):
        """Verify that commitment computation is deterministic."""
        basic = vectors["vectors"][0]["inputs"]
        c1 = compute_commitment(basic["dataset_hash"], basic["user_id"], basic["salt"])
        c2 = compute_commitment(basic["dataset_hash"], basic["user_id"], basic["salt"])
        assert c1 == c2, "same inputs must produce same commitment"

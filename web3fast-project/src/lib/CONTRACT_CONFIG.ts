export const CONTRACT_CONFIG = {
  name: "ConsentManager",
  address: "consent_manager_contract_address_placeholder", // Replace with actual deployed address
  functions: {
    record_consent: {
      name: "record_consent",
      params: [
        { name: "user_id", type: "Uint<32>" },
        { name: "consent_data_commitment", type: "Bytes<32>" },
      ],
      returns: "void",
      description: "Records user consent with a data commitment",
    },
    revoke_consent: {
      name: "revoke_consent",
      params: [
        { name: "user_id", type: "Uint<32>" },
        { name: "purpose_id", type: "Uint<32>" },
      ],
      returns: "void",
      description: "Revokes user consent for a specific purpose",
    },
    update_policy: {
      name: "update_policy",
      params: [
        { name: "policy_id", type: "Uint<32>" },
        { name: "policy_data_commitment", type: "Bytes<32>" },
      ],
      returns: "void",
      description: "Updates a policy with a new data commitment",
    },
    verify_consent: {
      name: "verify_consent",
      params: [
        { name: "user_id", type: "Uint<32>" },
        { name: "purpose_id", type: "Uint<32>" },
        { name: "consent_proof", type: "Bytes<64>" },
      ],
      returns: "void", // Compact circuits return [] for void
      description: "Verifies user consent using a zero-knowledge proof",
    },
    batch_anchor: {
      name: "batch_anchor",
      params: [{ name: "batch_commitment", type: "Bytes<32>" }],
      returns: "void",
      description: "Anchors a batch of consent records to the blockchain",
    },
  },
  mockState: {
    consentRecords: {},
    policyVersions: {},
    userConsents: {},
    nonce: 0,
    ownerId: 12345, // Example owner ID
  },
};

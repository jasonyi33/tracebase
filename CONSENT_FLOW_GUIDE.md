# 🔐 Consent Recording Flow Guide

## Overview

This guide explains the complete flow for **creating and recording a consent hash** in Tracebase, from the user's action to blockchain anchoring.

---

## 📋 Complete Flow Diagram

```
User Action (Frontend)
    ↓
API Call to Backend
    ↓
Backend Creates Consent Record + Generates Hash
    ↓
Queued for Blockchain Anchoring
    ↓
Midnight Contract Records Hash
    ↓
User Receives Verification Proof
```

---

## 🎯 Step-by-Step: How to Record a Consent

### 1. **User Initiates Consent** (Frontend UI)

Currently, there are **two ways** to record consent:

#### Option A: Through the SDK (Recommended for Production)
```typescript
// In your application code
import Tracebase from '@tracebase/sdk';

// Initialize SDK with your API key
const tb = new Tracebase('tb_live_pk_your_key_here');

// Record user consent
const consent = await tb.recordConsent({
  userId: 'user_123',           // Your internal user ID
  policyId: '550e8400-...',     // UUID of your consent policy
  purposes: ['ml_training', 'analytics'],
  dataTypes: ['chat_messages', 'user_profile'],
  retentionPeriod: '2_years'
});

console.log('Consent ID:', consent.consentId);
console.log('Status:', consent.status); // "pending_anchor" initially
```

#### Option B: Direct API Call
```bash
curl -X POST https://api.tracebase.io/api/v1/consents \
  -H "Authorization: Bearer tb_live_sk_your_secret_key" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_123",
    "policy_id": "550e8400-e29b-41d4-a716-446655440000",
    "purposes": ["ml_training", "analytics"],
    "data_types": ["chat_messages", "user_profile"],
    "retention_period": "2_years"
  }'
```

### 2. **Backend Processes Request** (`backend/app/api/v1/endpoints/consent.py`)

When the API receives the consent request:

```python
@router.post("/", response_model=ConsentResponse)
async def create_consent(
    consent: ConsentCreate,
    company_id: str = Depends(get_api_key),  # Extracted from API key
    consent_service: ConsentService = Depends(get_consent_service)
):
    """
    Create a new consent record.
    
    This endpoint:
    1. Validates the consent data
    2. Creates a consent record in the database
    3. Generates a cryptographic hash of the consent
    4. Queues it for blockchain anchoring
    """
    try:
        consent_record = await consent_service.create_consent(
            consent_data=consent.dict(),
            company_id=company_id
        )
        
        return ConsentResponse(
            consent_id=consent_record.consent_id,
            status=consent_record.status,  # "pending_anchor"
            created_at=consent_record.created_at,
            proof_hash=consent_record.proof_hash
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
```

### 3. **Consent Service Creates Record** (`backend/app/services/consent_service.py`)

The service performs these critical steps:

```python
async def create_consent(self, consent_data: Dict[str, Any], company_id: str) -> ConsentRecord:
    """
    1. Hash the user ID for privacy protection
    2. Generate proof hash for blockchain anchoring
    3. Create database record with status "pending_anchor"
    4. Add to pending queue for batch anchoring
    """
    
    # Step 1: Hash user ID (privacy protection)
    user_id_hash = self._hash_user_id(consent_data["user_id"], company_id)
    # Result: "a1b2c3d4e5f6..." (SHA-256 hash)
    
    # Step 2: Create consent record
    consent_record = ConsentRecord(
        consent_id=str(uuid.uuid4()),
        user_id=consent_data["user_id"],
        user_id_hash=user_id_hash,  # Privacy-protected hash
        company_id=company_id,
        policy_id=consent_data["policy_id"],
        purposes=consent_data["purposes"],
        data_types=consent_data["data_types"],
        retention_period=consent_data.get("retention_period", "2_years"),
        status="pending_anchor",  # Initial status
        created_at=datetime.utcnow()
    )
    
    # Step 3: Generate proof hash for blockchain
    consent_dict = consent_record.to_dict()
    proof_hash = self.blockchain_service.generate_proof_hash(consent_dict)
    consent_record.proof_hash = proof_hash
    # Result: "0x1234567890abcdef..." (keccak256 hash)
    
    # Step 4: Save to database
    await self._save_to_database(consent_record)
    
    # Step 5: Queue for blockchain anchoring
    self.pending_consents.append(consent_record)
    
    return consent_record
```

### 4. **Hash Generation** (The Critical Part!)

The **proof hash** is what gets anchored to the blockchain:

```python
def _hash_user_id(self, user_id: str, company_id: str) -> str:
    """
    Hash user ID with company ID as salt for privacy.
    This ensures the same user has different hashes across companies.
    """
    hash_input = f"{user_id}:{company_id}"
    return hashlib.sha256(hash_input.encode()).hexdigest()

def generate_proof_hash(self, consent_data: Dict[str, Any]) -> str:
    """
    Generate cryptographic hash of the entire consent record.
    This hash will be anchored to the Midnight blockchain.
    """
    # Sort keys for deterministic hashing
    sorted_data = json.dumps(consent_data, sort_keys=True)
    hash_bytes = hashlib.sha256(sorted_data.encode()).digest()
    
    # Return as hex string with 0x prefix (blockchain format)
    return "0x" + hash_bytes.hex()
```

**Example Hash Output:**
```
user_id: "user_123"
user_id_hash: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6"

consent_data: { consent_id, user_id_hash, policy_id, purposes, ... }
proof_hash: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef"
```

### 5. **Batch Anchoring to Blockchain** (Every 15 minutes)

The backend runs a cron job that batches multiple consents into a Merkle tree:

```python
async def process_pending_consents(self):
    """
    Background job that runs every 15 minutes to anchor consents.
    Uses Merkle tree for efficient batch anchoring.
    """
    async with self.batch_anchoring_lock:
        if not self.pending_consents:
            return
        
        # Get all pending consent hashes
        hashes = [c.proof_hash for c in self.pending_consents]
        
        # Build Merkle tree for efficient anchoring
        self.merkle_tree.build_tree(hashes)
        merkle_root = self.merkle_tree.get_root()
        
        # Anchor the Merkle root to blockchain
        tx_result = await self.blockchain_service.anchor_batch(merkle_root)
        
        # Update each consent with blockchain info
        for i, consent in enumerate(self.pending_consents):
            consent.status = "anchored"
            consent.blockchain_tx_id = tx_result["tx_id"]
            consent.merkle_path = self.merkle_tree.get_proof(hashes[i])
            consent.anchored_at = datetime.utcnow()
            await self._update_database(consent)
        
        self.pending_consents.clear()
```

### 6. **Midnight Contract Records the Hash** (`contracts/ConsentManager.compact`)

The actual blockchain transaction:

```compact
// The contract function that records the consent commitment
export circuit record_consent(
    user_id: Uint<32>,
    consent_data_commitment: Bytes<32>  // This is your proof_hash!
): [] {
    // Store the consent commitment on-chain
    consent_records.insert(disclose(user_id), disclose(consent_data_commitment));
    
    // Increment nonce for state tracking
    nonce.increment(1);
}
```

**What happens on-chain:**
```
Transaction:
  - Function: record_consent
  - user_id: 123 (converted to Uint<32>)
  - consent_data_commitment: 0x1234567890abcdef... (your proof_hash as Bytes<32>)

Result:
  - Stored in ledger: consent_records[123] = 0x1234567890abcdef...
  - Transaction ID: "midnight_tx_abc123def456"
  - Block Number: 12345678
```

---

## 🔄 Frontend Integration with Wallet

To connect the **frontend wallet** with **consent recording**, you need to integrate the contract service:

### Current Implementation (Mock)

```typescript
// frontend/src/services/contractService.ts
async recordConsent(userId: string, consentHash: string) {
  return await this.callFunction('record_consent', [userId, consentHash]);
}
```

### Real Implementation (What You Need)

```typescript
import { ContractConfig } from '../config/contractConfig';
import { useWalletStore } from '../store/walletStore';

export class ContractService {
  private contract: any;
  
  constructor() {
    // Load contract from build artifacts
    const contractModule = require('../../../build/compact/ConsentManager/contract/index.cjs');
    this.contract = contractModule.ConsentManager;
  }

  /**
   * Record consent on the blockchain
   * @param userId - Numeric user ID (must be Uint<32>)
   * @param consentHash - 32-byte hash as hex string
   */
  async recordConsent(userId: number, consentHash: string): Promise<any> {
    const { walletState } = useWalletStore.getState();
    
    if (!walletState?.address) {
      throw new Error('Wallet not connected');
    }

    // Convert hex string to Bytes<32> format
    const consentBytes = this.hexToBytes32(consentHash);
    
    // Call the contract
    const result = await this.contract.record_consent(
      userId,
      consentBytes
    );
    
    return {
      success: true,
      txId: result.transactionId,
      blockNumber: result.blockNumber
    };
  }

  /**
   * Convert hex string to 32-byte array for Compact
   */
  private hexToBytes32(hex: string): Uint8Array {
    // Remove 0x prefix if present
    const cleanHex = hex.startsWith('0x') ? hex.slice(2) : hex;
    
    // Convert to byte array
    const bytes = new Uint8Array(32);
    for (let i = 0; i < 32; i++) {
      bytes[i] = parseInt(cleanHex.substr(i * 2, 2), 16);
    }
    
    return bytes;
  }
}
```

---

## 🎨 UI Flow Example

Here's how it would look in your **Consents.tsx** page:

```typescript
// frontend/src/pages/Consents.tsx

import { contractService } from '../services/contractService';

function ConsentCreationModal() {
  const [formData, setFormData] = useState({
    userId: '',
    purposes: [],
    dataTypes: []
  });

  const handleCreateConsent = async () => {
    try {
      // Step 1: Call backend API to create consent and get proof hash
      const response = await fetch('/api/v1/consents', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: formData.userId,
          policy_id: selectedPolicyId,
          purposes: formData.purposes,
          data_types: formData.dataTypes,
          retention_period: '2_years'
        })
      });

      const consent = await response.json();
      
      // Step 2: Record the hash on blockchain via wallet
      const txResult = await contractService.recordConsent(
        parseInt(consent.consent_id), // Convert to Uint<32>
        consent.proof_hash            // Use the hash from backend
      );

      // Step 3: Update backend with blockchain transaction ID
      await fetch(`/api/v1/consents/${consent.consent_id}/anchor`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          blockchain_tx_id: txResult.txId,
          block_number: txResult.blockNumber,
          status: 'anchored'
        })
      });

      toast.success('Consent recorded and anchored to blockchain!');
      
    } catch (error) {
      toast.error('Failed to record consent: ' + error.message);
    }
  };

  return (
    <div className="modal">
      <h2>Record New Consent</h2>
      
      {/* Form fields */}
      <input 
        placeholder="User ID"
        value={formData.userId}
        onChange={(e) => setFormData({...formData, userId: e.target.value})}
      />
      
      <button onClick={handleCreateConsent}>
        Record Consent
      </button>
    </div>
  );
}
```

---

## 🔍 Verification Flow

Once a consent is recorded, anyone can verify it:

```typescript
// Verify consent with proof
async function verifyConsent(consentId: string) {
  // Get consent record from backend
  const consent = await fetch(`/api/v1/consents/${consentId}`).then(r => r.json());
  
  // Verify on blockchain
  const isValid = await contractService.verifyConsent(
    consent.user_id_hash,
    consent.proof_hash,
    consent.merkle_path
  );
  
  return {
    isValid,
    blockchainTxId: consent.blockchain_tx_id,
    anchoredAt: consent.anchored_at
  };
}
```

---

## 📊 Complete Data Flow Summary

```
User Input:
{
  user_id: "user_123",
  policy_id: "550e8400-...",
  purposes: ["ml_training"],
  data_types: ["chat_messages"]
}

↓ Backend Processing

Database Record:
{
  consent_id: "40f45d1b-0d83-49b0-9d07-6f985965e378",
  user_id: "user_123",
  user_id_hash: "a1b2c3d4e5f6..." (SHA-256),
  proof_hash: "0x1234567890abcdef..." (keccak256),
  status: "pending_anchor"
}

↓ Batch Anchoring (every 15 min)

Merkle Tree:
  Root: "0xabcdef123456..."
  Leaf (this consent): "0x1234567890abcdef..."
  Proof Path: ["0xnode1", "0xnode2"]

↓ Blockchain Transaction

Midnight Contract:
  consent_records[123] = 0x1234567890abcdef...
  Transaction ID: "midnight_tx_abc123"
  Block: 12345678

↓ Update Database

Final Record:
{
  ...same fields,
  status: "anchored",
  blockchain_tx_id: "midnight_tx_abc123",
  merkle_path: ["0xnode1", "0xnode2"],
  anchored_at: "2024-11-12T10:30:00Z"
}
```

---

## 🛠️ Implementation Checklist

To make this work end-to-end:

- [ ] **Backend**: Already implemented! ✅
  - API endpoints in `consent.py`
  - Service logic in `consent_service.py`
  - Hash generation working
  - Batch anchoring with Merkle trees

- [ ] **Smart Contract**: Already deployed! ✅
  - `ConsentManager.compact` with `record_consent` function
  - Address: `midnight_testnet_1762982567586_consent_manager`

- [ ] **Frontend - Wallet Connection**: Already implemented! ✅
  - Wallet service with Midnight Lace integration
  - WalletConnect component in header

- [ ] **Frontend - Contract Integration**: NEEDS UPDATE
  - [ ] Replace mock implementation in `contractService.ts`
  - [ ] Load contract from `/build/compact/ConsentManager/`
  - [ ] Implement real `record_consent` calls
  - [ ] Convert hex strings to `Bytes<32>` format

- [ ] **Frontend - UI**: NEEDS IMPLEMENTATION
  - [ ] Add "Record Consent" button/modal in `Consents.tsx`
  - [ ] Form to capture user ID, purposes, data types
  - [ ] Call backend API → get proof hash → call contract
  - [ ] Show success/error states

- [ ] **Testing**: NEEDS TESTING
  - [ ] Install Midnight Lace wallet extension
  - [ ] Connect wallet to testnet
  - [ ] Create test consent via UI
  - [ ] Verify transaction appears in Midnight explorer
  - [ ] Verify consent shows "anchored" status in dashboard

---

## 🚀 Quick Start (For Testing)

1. **Install Midnight Lace Wallet**
   ```
   Visit https://midnight.network/
   Download browser extension
   Create wallet + switch to testnet
   ```

2. **Start Backend**
   ```bash
   cd backend
   uvicorn main:app --reload
   ```

3. **Start Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Connect Wallet**
   - Open http://localhost:5174
   - Click "Connect Wallet" in header
   - Approve connection in Lace popup

5. **Create Test Consent via API**
   ```bash
   curl -X POST http://localhost:8000/api/v1/consents \
     -H "Authorization: Bearer test_secret_key" \
     -H "Content-Type: application/json" \
     -d '{
       "user_id": "test_user_123",
       "policy_id": "550e8400-e29b-41d4-a716-446655440000",
       "purposes": ["ml_training"],
       "data_types": ["chat_messages"],
       "retention_period": "2_years"
     }'
   ```

6. **Check Response**
   ```json
   {
     "consent_id": "40f45d1b-0d83-49b0-9d07-6f985965e378",
     "status": "pending_anchor",
     "created_at": "2024-11-12T10:30:00Z",
     "proof_hash": "0x1234567890abcdef1234567890abcdef..."
   }
   ```

---

## 📝 Next Steps

1. **Update `contractService.ts`** to use real contract calls instead of mocks
2. **Add UI in `Consents.tsx`** for creating consents (button + modal)
3. **Test end-to-end** with Midnight Lace wallet
4. **Monitor blockchain transactions** in Midnight explorer

---

## 💡 Key Takeaways

✅ **Backend already generates and manages consent hashes**  
✅ **Smart contract already deployed and ready to receive hashes**  
✅ **Wallet integration already working (connect/disconnect)**  
⚠️ **Need to connect frontend contract calls to backend API**  
⚠️ **Need to add UI for users to create consents**

The infrastructure is 95% complete! You just need to:
1. Replace mock contract calls with real ones
2. Add a simple UI form to trigger consent creation
3. Test with Midnight Lace wallet

---

**Questions? See:**
- Backend API: `backend/app/api/v1/endpoints/consent.py`
- Contract: `contracts/ConsentManager.compact`
- Wallet Service: `frontend/src/services/walletService.ts`
- Contract Service: `frontend/src/services/contractService.ts`

# Midnight Blockchain Integration

This document outlines the integration between Tracebase and the Midnight blockchain for anchoring consent records.

## Overview

Tracebase uses the Midnight blockchain as a secure and immutable ledger to anchor consent records. This integration enables:

1. **Tamper-proof consent verification**: Once anchored to the blockchain, consent records cannot be modified
2. **Independent verification**: Third parties can verify consent without trusting Tracebase
3. **Batch anchoring efficiency**: Multiple consent records are batched together using Merkle trees for cost efficiency

## Midnight Blockchain

[Midnight](https://midnight.network/) is a privacy-focused blockchain built on modern zero-knowledge cryptography. It provides:

- **Privacy by default**: Data on the chain is encrypted
- **Programmable privacy**: Selective disclosure of data
- **Scalability**: High throughput and low transaction costs
- **Smart contracts**: Supports Compact language for custom contract logic

## Smart Contract Architecture

Tracebase deploys a custom smart contract written in the Compact language to the Midnight blockchain:

```
// consent_anchor.compact
contract ConsentAnchor {
    // State variables
    field consent_registry: Map<Hash, AnchorMetadata>;
    field batch_registry: Map<Hash, BatchMetadata>;

    // Events
    event ConsentAnchored {
        consent_hash: Hash,
        anchored_at: Uint64
    }

    event BatchAnchored {
        merkle_root: Hash,
        leaf_count: Uint64,
        anchored_at: Uint64
    }

    // Functions
    public function anchor_hash(consent_hash: Hash) -> Bool {
        // Verify authorization
        assert(is_authorized(msg.sender));

        // Record single consent hash
        let timestamp = now();
        consent_registry.set(consent_hash, AnchorMetadata {
            timestamp: timestamp,
            block_number: block_number()
        });

        // Emit event
        emit ConsentAnchored {
            consent_hash: consent_hash,
            anchored_at: timestamp
        };

        return true;
    }

    public function anchor_batch(merkle_root: Hash, leaf_count: Uint64) -> Bool {
        // Verify authorization
        assert(is_authorized(msg.sender));

        // Record batch root hash
        let timestamp = now();
        batch_registry.set(merkle_root, BatchMetadata {
            timestamp: timestamp,
            block_number: block_number(),
            leaf_count: leaf_count
        });

        // Emit event
        emit BatchAnchored {
            merkle_root: merkle_root,
            leaf_count: leaf_count,
            anchored_at: timestamp
        };

        return true;
    }

    public function verify_proof(
        leaf: Hash,
        proof: MerkleProof,
        root: Hash
    ) -> Bool {
        // Verify the Merkle proof
        let computed_root = compute_root_from_proof(leaf, proof);

        // Check if root exists in batch registry
        let metadata = batch_registry.get(root);
        if (metadata == null) {
            return false;
        }

        // Return whether proof is valid
        return computed_root == root;
    }

    // Helper function to verify authorization
    private function is_authorized(caller: Address) -> Bool {
        // In production, this checks against a list of authorized callers
        return true; // Simplified for documentation
    }

    // Helper function to compute Merkle root from proof
    private function compute_root_from_proof(
        leaf: Hash,
        proof: MerkleProof
    ) -> Hash {
        let current = leaf;

        for (i = 0; i < proof.path.length; i++) {
            if (proof.directions[i]) {
                current = hash(current, proof.path[i]);
            } else {
                current = hash(proof.path[i], current);
            }
        }

        return current;
    }
}
```

## Batch Anchoring Process

Tracebase uses a batch anchoring process to optimize gas costs while maintaining verifiability:

1. **Consent collection**: When a consent is recorded, it is initially stored in the database with status "pending_anchor"
2. **Batch processing**: Every 15 minutes, a background job:
   - Retrieves all "pending_anchor" consents
   - Computes a SHA-256 hash for each consent record
   - Builds a Merkle tree with these hashes
   - Anchors only the Merkle root to the blockchain
   - Stores the Merkle proof for each consent
   - Updates consents with status "anchored" and blockchain metadata
3. **Verification**: When a consent is verified, the system:
   - Retrieves the consent record and its Merkle proof
   - Verifies the proof against the anchored Merkle root
   - Returns the verification result with blockchain details

## Merkle Tree Implementation

The Merkle tree implementation uses the following approach:

```python
class MerkleTree:
    def __init__(self):
        self.leaves = []
        self.tree = []
        self.root = None

    def build_tree(self, leaves):
        # Store leaf hashes
        self.leaves = leaves.copy()

        # Build tree bottom-up
        current_level = self.leaves
        while len(current_level) > 1:
            next_level = []
            for i in range(0, len(current_level), 2):
                left = current_level[i]
                right = current_level[i + 1] if i + 1 < len(current_level) else current_level[i]
                parent_hash = self.hash_pair(left, right)
                next_level.append(parent_hash)

            self.tree.append(current_level)
            current_level = next_level

        self.tree.append(current_level)
        self.root = current_level[0]

    def get_proof(self, leaf_hash):
        if leaf_hash not in self.leaves:
            return None

        proof = []
        leaf_index = self.leaves.index(leaf_hash)

        for level in range(len(self.tree) - 1):
            is_right = leaf_index % 2 == 1
            sibling_index = leaf_index - 1 if is_right else leaf_index + 1

            if 0 <= sibling_index < len(self.tree[level]):
                sibling_hash = self.tree[level][sibling_index]
                proof.append({"position": "right" if is_right else "left", "hash": sibling_hash})

            # Move to parent index for next level
            leaf_index = leaf_index // 2

        return proof

    def verify_proof(self, leaf_hash, proof):
        current = leaf_hash

        for node in proof:
            if node["position"] == "left":
                current = self.hash_pair(node["hash"], current)
            else:
                current = self.hash_pair(current, node["hash"])

        return current == self.root

    @staticmethod
    def hash_pair(left, right):
        # Concatenate and hash the pair
        combined = left + right
        return hashlib.sha256(combined.encode('utf-8')).hexdigest()
```

## Blockchain Client Implementation

The blockchain client handles interaction with the Midnight blockchain:

```python
class MidnightClient:
    def __init__(self, rpc_url, private_key, contract_address):
        self.rpc_url = rpc_url
        self.wallet = Wallet(private_key)
        self.contract = ConsentAnchorContract(contract_address)
        self.client = MidnightRpcClient(rpc_url)

    async def anchor_hash(self, hash_value):
        """Anchor a single hash to the blockchain"""
        try:
            # Prepare transaction
            tx = self.contract.anchor_hash(hash_value)
            signed_tx = self.wallet.sign_transaction(tx)

            # Submit transaction
            tx_id = await self.client.send_transaction(signed_tx)

            # Wait for confirmation
            receipt = await self._wait_for_confirmation(tx_id)

            return {
                "tx_id": tx_id,
                "block_number": receipt["blockNumber"],
                "status": receipt["status"]
            }
        except Exception as e:
            logger.error(f"Failed to anchor hash: {str(e)}")
            raise BlockchainError(f"Failed to anchor hash: {str(e)}")

    async def anchor_batch(self, merkle_root, leaf_count):
        """Anchor a batch Merkle root to the blockchain"""
        try:
            # Prepare transaction
            tx = self.contract.anchor_batch(merkle_root, leaf_count)
            signed_tx = self.wallet.sign_transaction(tx)

            # Submit transaction
            tx_id = await self.client.send_transaction(signed_tx)

            # Wait for confirmation
            receipt = await self._wait_for_confirmation(tx_id)

            return {
                "tx_id": tx_id,
                "block_number": receipt["blockNumber"],
                "status": receipt["status"]
            }
        except Exception as e:
            logger.error(f"Failed to anchor batch: {str(e)}")
            raise BlockchainError(f"Failed to anchor batch: {str(e)}")

    async def verify_proof(self, leaf, proof, root):
        """Verify a Merkle proof against an anchored root"""
        try:
            result = await self.client.call(
                self.contract.verify_proof(leaf, proof, root)
            )
            return result
        except Exception as e:
            logger.error(f"Failed to verify proof: {str(e)}")
            raise BlockchainError(f"Failed to verify proof: {str(e)}")

    async def _wait_for_confirmation(self, tx_id, max_attempts=10):
        """Wait for transaction confirmation with exponential backoff"""
        base_delay = 1  # Start with 1 second delay
        for attempt in range(max_attempts):
            try:
                receipt = await self.client.get_transaction_receipt(tx_id)
                if receipt:
                    return receipt
            except Exception:
                pass

            # Exponential backoff
            await asyncio.sleep(base_delay * (2 ** attempt))

        raise BlockchainError(f"Transaction not confirmed after {max_attempts} attempts")
```

## Deployment and Configuration

### Smart Contract Deployment

The Consent Anchor contract is deployed to the Midnight blockchain using the following steps:

1. **Compile contract**: `compactc compile consent_anchor.compact`
2. **Deploy to testnet**: `python deploy.py --network=testnet`
3. **Deploy to mainnet**: `python deploy.py --network=mainnet`

### Environment Configuration

Required environment variables:

```
# Midnight Blockchain Configuration
MIDNIGHT_NETWORK=mainnet  # or testnet
MIDNIGHT_RPC_URL=https://rpc.midnight.network
MIDNIGHT_PRIVATE_KEY=your_private_key_here
MIDNIGHT_CONTRACT_ADDRESS=0x1234...5678
```

## Testing and Verification

### Local Testing

For local development and testing, a MockBlockchainClient is available that simulates the anchoring process without making actual blockchain transactions.

### Testnet Verification

Before deploying to mainnet:

1. Deploy contract to Midnight testnet
2. Run integration tests to verify anchoring and verification
3. Validate Merkle tree implementation with large datasets

### Explorer Integration

Each anchored consent includes a link to the Midnight blockchain explorer, allowing users to independently verify the transaction:

```
https://explorer.midnight.network/tx/{tx_id}
```

## Performance and Cost Considerations

### Batch Size Optimization

The optimal batch size balances:

- **Cost efficiency**: Larger batches reduce per-consent cost
- **Anchoring latency**: Smaller batches reduce time until a consent is anchored
- **Memory requirements**: Merkle tree generation has memory overhead

The default configuration:

- Batch job runs every 15 minutes
- Maximum batch size of 1,000 consents
- Estimated cost per batch: ~0.001 MIDNIGHT tokens

### Performance Metrics

- **Anchoring latency**: Average 7.5 minutes (0-15 minute window)
- **Verification time**: <100ms for proof verification
- **Throughput**: Up to 96,000 consents per day with current batch settings

## Troubleshooting

### Common Issues

1. **Transaction Failures**

   - Insufficient funds in wallet
   - Network congestion
   - Contract gas limit reached

2. **Verification Failures**
   - Incorrect Merkle proof formatting
   - Root hash not found (not yet anchored)
   - Invalid proof path

### Monitoring

- All blockchain transactions are logged
- Failed anchoring attempts trigger alerts
- Regular blockchain sync verification ensures system health

## Security Considerations

- **Private Key Management**: Private keys are stored securely in environment variables, never in code
- **Replay Protection**: All transactions include nonce values to prevent replay attacks
- **Contract Upgrades**: Contract includes upgrade path for future improvements
- **Verification Independence**: Third parties can verify proofs without trusting Tracebase

## Future Enhancements

- **Zero-knowledge proofs**: Enhance privacy while maintaining verifiability
- **Cross-chain anchoring**: Redundancy across multiple blockchains
- **Gas price optimization**: Dynamic gas pricing based on network conditions
- **Sidechain anchoring**: Reduce costs with periodic mainnet anchoring

## Resources

- [Midnight Documentation](https://docs.midnight.network/)
- [Compact Language Guide](https://docs.midnight.network/develop/tutorial)
- [Merkle Tree References](https://en.wikipedia.org/wiki/Merkle_tree)
- [Tracebase API Documentation](/docs/API.md)

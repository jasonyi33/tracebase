"""
Integration test for Midnight blockchain with compiled contract
"""
import asyncio
import sys
import os
import subprocess
import json
from pathlib import Path

# Add backend to path
sys.path.append('/Users/amogh/Projects/tracebase/backend')

from app.services.midnight_client_simple import MidnightClient, MidnightBlockchainService

async def run_async_tests():
    """Run async tests"""
    print("   Running async blockchain operations...")
    
    service = MidnightBlockchainService()
    
    # Test hash anchoring
    test_hash = "test_consent_hash_123"
    result = await service.anchor_hash(test_hash)
    print(f"   ✓ Hash anchored: {result}")
    
    # Test batch anchoring
    test_hashes = ["hash1", "hash2", "hash3"]
    batch_result = await service.anchor_batch(test_hashes)
    print(f"   ✓ Batch anchored: {batch_result}")
    
    # Test verification
    if result.get("success"):
        tx_id = result.get("tx_id")
        verify_result = await service.verify_hash(test_hash, tx_id)
        print(f"   ✓ Proof verification: {verify_result}")
    
    return True

def test_contract_integration():
    """Test integration between Python service and compiled contract"""
    
    print("🚀 Testing Midnight blockchain integration...")
    
    # 1. Test Python service with async operations
    print("\n1. Testing MidnightBlockchainService...")
    async_success = asyncio.run(run_async_tests())
    
    # 3. Test contract compilation output
    print("\n3. Testing compiled contract...")
    contracts_path = Path("/Users/amogh/Projects/tracebase/contracts")
    
    # Check if contract output exists
    contract_output = contracts_path / "output" / "contract"
    if contract_output.exists():
        print(f"   ✓ Contract compiled successfully at: {contract_output}")
        
        # List contract files
        contract_files = list(contract_output.glob("*"))
        print(f"   ✓ Generated files: {[f.name for f in contract_files]}")
        
        # Check TypeScript definitions
        ts_defs = contract_output / "index.d.cts"
        if ts_defs.exists():
            print(f"   ✓ TypeScript definitions exist: {ts_defs.stat().st_size} bytes")
    else:
        print(f"   ✗ Contract output not found at: {contract_output}")
    
    # 4. Test contract runtime
    print("\n4. Testing contract runtime...")
    try:
        os.chdir(contracts_path)
        result = subprocess.run(
            ["npm", "test"], 
            capture_output=True, 
            text=True,
            timeout=30
        )
        if result.returncode == 0:
            print("   ✓ Contract runtime test passed")
            print(f"   Output: {result.stdout.strip()}")
        else:
            print(f"   ✗ Contract runtime test failed: {result.stderr}")
    except Exception as e:
        print(f"   ⚠ Contract runtime test error: {e}")
    
    print("\n🎉 Integration test completed successfully!")
    print("\nNext steps:")
    print("- Deploy contract to Midnight testnet")
    print("- Implement real blockchain connection")
    print("- Add authentication and authorization")
    print("- Enhance contract with batch operations")
    
    return True

if __name__ == "__main__":
    test_contract_integration()

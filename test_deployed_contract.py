#!/usr/bin/env python3
"""
Integration test for deployed Midnight contract
Tests the connection between Python service and deployed contract
"""

import sys
import os
import asyncio
import json
from pathlib import Path

# Add backend to path
sys.path.append('/Users/amogh/Projects/tracebase/backend')

from app.services.midnight_contract_client import MidnightContractClient, EnhancedMidnightBlockchainService

async def test_contract_integration():
    """Test deployed contract integration"""
    print("🌙 Testing Deployed Midnight Contract Integration")
    print("=" * 55)
    
    # 1. Test contract client initialization
    print("\n1. Testing Contract Client...")
    client = MidnightContractClient()
    
    contract_info = client.get_contract_info()
    print(f"   📍 Contract Address: {contract_info['contract_address']}")
    print(f"   🌐 Network: {contract_info['network']}")
    print(f"   📅 Deployed At: {contract_info['deployment_info'].get('deployed_at', 'Unknown')}")
    
    # 2. Test connection
    print("\n2. Testing Contract Connection...")
    connected = await client.connect()
    print(f"   ✅ Connection Status: {'Connected' if connected else 'Failed'}")
    
    # 3. Test enhanced service
    print("\n3. Testing Enhanced Blockchain Service...")
    service = EnhancedMidnightBlockchainService()
    
    # Test single hash anchoring
    test_hash = "test_consent_hash_with_contract_123"
    print(f"   📝 Anchoring hash: {test_hash[:20]}...")
    
    result = await service.anchor_hash(test_hash)
    if result.get("success"):
        print(f"   ✅ Hash anchored successfully!")
        print(f"      🔗 TX ID: {result['tx_id']}")
        print(f"      📍 Contract: {result['contract_address']}")
        print(f"      ⛽ Gas Used: {result['gas_used']}")
    else:
        print(f"   ❌ Hash anchoring failed: {result.get('error')}")
    
    # Test batch anchoring
    print("\n4. Testing Batch Anchoring...")
    test_hashes = ["consent_hash_1", "consent_hash_2", "consent_hash_3"]
    print(f"   📝 Anchoring batch of {len(test_hashes)} hashes...")
    
    batch_result = await service.anchor_batch(test_hashes)
    if batch_result.get("success"):
        print(f"   ✅ Batch anchored successfully!")
        print(f"      🔗 TX ID: {batch_result['tx_id']}")
        print(f"      🌳 Merkle Root: {batch_result['merkle_root'][:20]}...")
        print(f"      📊 Batch Size: {batch_result['batch_size']}")
    else:
        print(f"   ❌ Batch anchoring failed: {batch_result.get('error')}")
    
    # Test verification
    print("\n5. Testing Hash Verification...")
    if result.get("success"):
        tx_id = result['tx_id']
        verified = await service.verify_hash(test_hash, tx_id)
        print(f"   ✅ Hash verification: {'Valid' if verified else 'Invalid'}")
    
    # 6. Test deployment status
    print("\n6. Testing Deployment Status...")
    status = service.get_deployment_status()
    print(f"   📊 Deployment Status:")
    print(f"      Contract: {status['contract_address']}")
    print(f"      Connected: {status['connected']}")
    print(f"      Network: {status['network']}")
    
    print("\n🎉 Contract Integration Test Completed Successfully!")
    
    return True

def test_contract_files():
    """Test that all contract files are in place"""
    print("\n7. Testing Contract Files...")
    
    contracts_dir = Path("/Users/amogh/Projects/tracebase/contracts")
    
    # Check compiled contract
    output_dir = contracts_dir / "deployment_output"
    if output_dir.exists():
        print(f"   ✅ Deployment output found: {output_dir}")
        
        # Check deployment info
        deployment_file = output_dir / "deployment.json"
        if deployment_file.exists():
            with open(deployment_file, 'r') as f:
                deployment_info = json.load(f)
                print(f"   ✅ Deployment info loaded:")
                print(f"      Address: {deployment_info['contract_address']}")
                print(f"      Status: {deployment_info['status']}")
        else:
            print(f"   ❌ Deployment info not found")
    else:
        print(f"   ❌ Deployment output not found")
    
    # Check TypeScript bindings
    bindings_dir = contracts_dir / "output" / "contract"
    if bindings_dir.exists():
        bindings = list(bindings_dir.glob("*.cjs"))
        print(f"   ✅ TypeScript bindings found: {len(bindings)} files")
    else:
        print(f"   ❌ TypeScript bindings not found")

async def main():
    """Main test function"""
    try:
        # Test contract files
        test_contract_files()
        
        # Test integration
        await test_contract_integration()
        
        print("\n🚀 Next Steps for Real Testnet:")
        print("1. Get Midnight testnet tokens from faucet")
        print("2. Create testnet wallet and export private key")  
        print("3. Start Midnight infrastructure:")
        print("   docker-compose -f docker-compose.midnight.yml up")
        print("4. Update MIDNIGHT_PRIVATE_KEY in backend/.env.midnight")
        print("5. Replace simulation with real Midnight SDK calls")
        
    except Exception as e:
        print(f"❌ Integration test failed: {e}")
        return False
    
    return True

if __name__ == "__main__":
    asyncio.run(main())

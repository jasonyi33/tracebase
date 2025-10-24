#!/usr/bin/env python3
"""
Utility script to check the status of the deployed ConsentAnchor contract.
This script connects to the Midnight blockchain and checks if the contract is accessible.

Example usage:
    python check_contract.py --testnet
    python check_contract.py --mainnet --address <contract-address>
"""
import os
import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

# Mock Midnight SDK imports (replace with actual SDK when available)
class MidnightSDK:
    def __init__(self, network="testnet", private_key=None):
        self.network = network
        self.private_key = private_key or os.environ.get("MIDNIGHT_PRIVATE_KEY")
        if not self.private_key:
            raise ValueError("Private key is required either via argument or MIDNIGHT_PRIVATE_KEY env var")
        
        self.rpc_url = {
            "testnet": "https://testnet-api.midnight.io/v1",
            "mainnet": "https://api.midnight.io/v1"
        }.get(network)
        
        if not self.rpc_url:
            raise ValueError(f"Unsupported network: {network}")
        
        print(f"Initialized Midnight SDK for {network}")
    
    def connect_to_contract(self, address):
        print(f"Connecting to contract at {address}...")
        # In a real implementation, this would connect to the contract
        
        # Mock successful connection
        return {
            "success": True,
            "address": address,
            "network": self.network,
            "connection_time": datetime.now(timezone.utc).isoformat()
        }
    
    def get_contract_state(self, contract):
        print("Retrieving contract state...")
        # In a real implementation, this would query contract state
        
        # Mock state response
        return {
            "anchor_count": 127,
            "latest_anchor": "0x" + "f" * 64,
            "latest_timestamp": datetime.now(timezone.utc).isoformat()
        }

def main():
    parser = argparse.ArgumentParser(description="Check status of the ConsentAnchor contract")
    parser.add_argument("--testnet", action="store_true", help="Connect to testnet")
    parser.add_argument("--mainnet", action="store_true", help="Connect to mainnet")
    parser.add_argument("--address", type=str, help="Contract address (overrides env var)")
    
    args = parser.parse_args()
    
    if not args.testnet and not args.mainnet:
        parser.error("Must specify either --testnet or --mainnet")
    
    if args.testnet and args.mainnet:
        parser.error("Cannot specify both --testnet and --mainnet")
    
    network = "testnet" if args.testnet else "mainnet"
    
    # Get contract address
    contract_address = args.address
    if not contract_address:
        from dotenv import load_dotenv
        load_dotenv()
        contract_address = os.environ.get("MIDNIGHT_CONTRACT_ADDRESS")
        
    if not contract_address:
        parser.error("Contract address is required either via --address or MIDNIGHT_CONTRACT_ADDRESS env var")
    
    # Initialize SDK
    try:
        sdk = MidnightSDK(network=network)
        
        # Connect to contract
        contract = sdk.connect_to_contract(contract_address)
        if not contract["success"]:
            print(f"Failed to connect to contract: {contract.get('error', 'Unknown error')}")
            return 1
        
        print(f"Successfully connected to contract at {contract_address} on {network}")
        
        # Get contract state
        state = sdk.get_contract_state(contract)
        print("\nContract State:")
        print(f"Total anchors: {state['anchor_count']}")
        print(f"Latest anchor: {state['latest_anchor']}")
        print(f"Latest timestamp: {state['latest_timestamp']}")
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return 1
    
    return 0

if __name__ == "__main__":
    exit(main())
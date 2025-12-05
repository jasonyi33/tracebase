# Midnight Developer Tutorial Documentation

This directory contains the official Midnight Network developer tutorial documentation, copied from the [midnight-docs GitHub repository](https://github.com/midnightntwrk/midnight-docs).

## Source

- **Repository**: https://github.com/midnightntwrk/midnight-docs
- **Commit**: 5e18778a7f9b68e215c142d5b4964d1407c73049
- **Path**: `/docs/develop/tutorial/`
- **Downloaded**: November 12, 2025

## Contents

### Main Files
- `index.mdx` - Midnight developer tutorial introduction
- `high-level-arch.mdx` - Midnight architecture overview

### 1. Using Midnight DApps (`1-using/`)
Introduction to using Midnight decentralized applications:
- `index.mdx` - Overview of using Midnight DApps
- `chrome-ext.mdx` - Setting up the Lace browser extension
- `faucet.mdx` - Getting test DUST tokens from the faucet
- `proof-server.mdx` - Running the proof server locally
- `welcome.mdx` - Welcome message and getting started

### 2. Building Midnight DApps (`2-building/`)
Learn to compile and run existing Midnight DApps:
- `index.mdx` - Overview of building DApps
- `examples-repo.mdx` - Working with the examples repository
- `contract-details.mdx` - Understanding contract structure
- `counter-build.mdx` - Building the counter example
- `counter-run.mdx` - Running the counter DApp
- `dapp-details.mdx` - DApp architecture and details

### 3. Creating Midnight DApps (`3-creating/`)
Create your own Midnight DApps from scratch:
- `index.mdx` - Overview of creating DApps
- `scenario.mdx` - Tutorial scenario introduction
- `bboard-contract.mdx` - Building the bulletin board contract
- `bboard-dapp.mdx` - Building the bulletin board DApp
- `local-testing.mdx` - Testing DApps locally
- `updatability.mdx` - Contract updatability patterns

## Key Concepts Covered

### Architecture
- **Compact Language**: Domain-specific language for smart contracts
- **Proof Server**: Handles zero-knowledge proof generation
- **Lace Wallet**: Browser extension for Midnight tokens and DApp connection
- **ZK Proofs**: Zero-knowledge proofs for privacy-preserving transactions
- **tDUST**: Testnet token for transaction fees

### Development Flow
1. **Use** - Interact with existing Midnight DApps
2. **Build** - Compile and run example contracts
3. **Create** - Write your own contracts and DApps

### Deployment Options
- Local development (proof server + local node)
- Hybrid (local proof server + cloud services)
- Cloud-hosted (all services in cloud)

## Prerequisites

To work through this tutorial, you need:
- Docker installed for running proof server
- Node.js and TypeScript familiarity
- Basic understanding of smart contracts
- Comfort with command-line tools

## Tools Required

| Tool | Location |
|------|----------|
| Compact Compiler | [Release Notes](../../relnotes/compact) |
| Proof Server | [Release Notes](../../relnotes/proof-server) |
| Lace Wallet | [Chrome Web Store](https://chromewebstore.google.com/detail/lace-beta/hgeekaiplokcnmakghbdfbgnlfheichg) |
| Midnight Wallet SDK | [Release Notes](../../relnotes/wallet) |
| VSCode Extension | [Release Notes](../../relnotes/vs-code-extension) |
| Docker Images | [Docker Hub](https://hub.docker.com/u/midnightnetwork) |
| Node Libraries | [npm](https://www.npmjs.com/search?q=midnight-ntwrk) |

## Integration with Tracebase

This tutorial documentation is included in Tracebase to support:
- **Developer B** working on ZK proof generation
- Understanding Midnight Network architecture
- Learning Compact contract development
- Setting up proof server infrastructure
- Implementing witness functions and circuits

See also:
- [DEVELOPER_B_QUICKSTART.md](../../DEVELOPER_B_QUICKSTART.md) - Quick start guide for blockchain developer
- [MIDNIGHT_ZK_INTEGRATION.md](../../MIDNIGHT_ZK_INTEGRATION.md) - ZK proof integration architecture
- [PARALLEL_DEVELOPMENT_PLAN.md](../../PARALLEL_DEVELOPMENT_PLAN.md) - Team development strategy

## License

```
SPDX-License-Identifier: Apache-2.0

Copyright (C) 2025 Midnight Foundation

Licensed under the Apache License, Version 2.0 (the "License");
You may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

## Notes

⚠️ **Testnet Warning**: This documentation is specific to Midnight testnet. The testnet is a sandboxed development environment with NO guarantees that data will persist.

🔄 **Bech32m Addresses**: As of SDK v4.0.0, Midnight wallets use Bech32m address format by default. Ensure your tooling is updated.

📚 **Additional Resources**:
- Official docs: https://docs.midnight.network
- GitHub: https://github.com/midnightntwrk
- Examples: https://github.com/midnightntwrk/midnight-examples

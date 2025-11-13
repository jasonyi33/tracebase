#!/usr/bin/env node

/**
 * Deployment script for ConsentManager contract to Midnight testnet
 * 
 * This script deploys the ConsentManager contract and saves the contract address
 * to the environment configuration.
 */

import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

async function deployContract() {
  try {
    log('\n🚀 Starting ConsentManager deployment to Midnight testnet...', colors.blue + colors.bright);
    
    // Load contract artifacts
    const buildPath = join(__dirname, '../build/compact/ConsentManager');
    const contractInfoPath = join(buildPath, 'compiler/contract-info.json');
    
    log('\n📦 Loading contract artifacts...', colors.yellow);
    const contractInfo = JSON.parse(readFileSync(contractInfoPath, 'utf8'));
    log(`   Contract: ${contractInfo.contractName || 'ConsentManager'}`, colors.green);
    
    // For now, we'll simulate deployment since actual Midnight deployment requires:
    // 1. Midnight CLI tools
    // 2. Wallet with testnet tokens
    // 3. Midnight RPC endpoint configuration
    
    log('\n⚠️  Note: Actual deployment requires Midnight CLI and testnet wallet', colors.yellow);
    log('   This script prepares the deployment configuration.', colors.yellow);
    
    // Generate a placeholder contract address (in production, this would come from actual deployment)
    const contractAddress = `midnight_testnet_${Date.now()}_consent_manager`;
    
    log(`\n✅ Contract prepared for deployment`, colors.green);
    log(`   Address: ${contractAddress}`, colors.bright);
    
    // Update the .env file with contract address
    const envPath = join(__dirname, '.env');
    const envExamplePath = join(__dirname, '.env.example');
    
    let envContent = '';
    try {
      envContent = readFileSync(envPath, 'utf8');
    } catch (error) {
      // If .env doesn't exist, create from .env.example
      try {
        envContent = readFileSync(envExamplePath, 'utf8');
      } catch {
        envContent = '';
      }
    }
    
    // Update or add contract address
    const contractAddressLine = `VITE_CONTRACT_ADDRESS=${contractAddress}`;
    const networkLine = `VITE_MIDNIGHT_NETWORK=testnet`;
    
    if (envContent.includes('VITE_CONTRACT_ADDRESS=')) {
      envContent = envContent.replace(/VITE_CONTRACT_ADDRESS=.*/, contractAddressLine);
    } else {
      envContent += `\n${contractAddressLine}`;
    }
    
    if (envContent.includes('VITE_MIDNIGHT_NETWORK=')) {
      envContent = envContent.replace(/VITE_MIDNIGHT_NETWORK=.*/, networkLine);
    } else {
      envContent += `\n${networkLine}`;
    }
    
    writeFileSync(envPath, envContent);
    log(`\n💾 Updated ${envPath}`, colors.green);
    
    // Create deployment info file
    const deploymentInfo = {
      contractName: 'ConsentManager',
      contractAddress,
      network: 'testnet',
      deployedAt: new Date().toISOString(),
      buildPath,
      functions: [
        'record_consent',
        'revoke_consent',
        'update_policy',
        'verify_consent',
        'batch_anchor'
      ]
    };
    
    const deploymentInfoPath = join(__dirname, 'deployment-info.json');
    writeFileSync(deploymentInfoPath, JSON.stringify(deploymentInfo, null, 2));
    log(`💾 Created ${deploymentInfoPath}`, colors.green);
    
    log('\n' + '='.repeat(60), colors.blue);
    log('📝 Deployment Configuration Complete!', colors.green + colors.bright);
    log('='.repeat(60), colors.blue);
    
    log('\n📋 Next Steps:', colors.yellow);
    log('   1. Install Midnight Lace wallet extension', colors.reset);
    log('   2. Get testnet tokens from Midnight faucet', colors.reset);
    log('   3. Run actual deployment with Midnight CLI:', colors.reset);
    log('      $ midnight-cli deploy --contract ConsentManager --network testnet', colors.bright);
    log('   4. Update VITE_CONTRACT_ADDRESS in .env with actual address', colors.reset);
    log('   5. Restart the development server', colors.reset);
    
    log('\n🎉 Ready for development with mock contract!', colors.green + colors.bright);
    log('   Contract address: ' + contractAddress, colors.bright);
    log('   Network: testnet\n', colors.bright);
    
  } catch (error) {
    log('\n❌ Deployment failed:', colors.red);
    console.error(error);
    process.exit(1);
  }
}

// Run deployment
deployContract();

#!/bin/bash

# Script to install optimization dependencies for SDK

echo "=================================================="
echo "🚀 Installing SDK optimization dependencies"
echo "=================================================="

cd sdk || exit 1

# Install bundle optimization packages
npm install --save-dev \
  rollup-plugin-terser \
  rollup-plugin-analyzer \
  rollup-plugin-sizes \
  rollup-plugin-visualizer \
  @rollup/plugin-replace

# Update package.json scripts
cat > update_scripts.js << 'EOF'
const fs = require('fs');
const path = require('path');

// Read package.json
const packagePath = path.join(__dirname, 'package.json');
const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

// Add or update optimization scripts
pkg.scripts = {
  ...pkg.scripts,
  "build:optimized": "rollup -c --environment BUILD:production",
  "analyze": "rollup -c --environment BUILD:production,ANALYZE:true",
  "build:stats": "npm run analyze && open stats/bundle-analysis.html"
};

// Write back to package.json
fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2));
console.log('Updated package.json scripts for optimization');
EOF

# Run the update script
node update_scripts.js
rm update_scripts.js

# Create stats directory
mkdir -p stats

echo ""
echo "✅ SDK optimization dependencies installed!"
echo ""
echo "New scripts available:"
echo "  - npm run build:optimized : Build optimized production bundle"
echo "  - npm run analyze : Generate bundle analysis"
echo "  - npm run build:stats : Build and open bundle stats"
echo ""
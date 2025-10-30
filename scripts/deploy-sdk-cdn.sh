#!/bin/bash
set -e

# Configuration
SDK_DIR="./sdk"
DIST_DIR="$SDK_DIR/dist"
CDN_BUCKET="tracebase-sdk"  # Replace with your actual CDN bucket name
VERSION=$(node -p "require('./sdk/package.json').version")
CDN_BASE_PATH="v$VERSION"

echo "=== Tracebase SDK CDN Deployment ==="
echo "SDK Version: $VERSION"
echo "CDN Base Path: $CDN_BASE_PATH"

# Ensure SDK is built
echo "Building SDK..."
cd $SDK_DIR
npm ci
npm run build
cd ..

# Check if build was successful
if [ ! -d "$DIST_DIR" ]; then
    echo "Error: Build directory not found. Build may have failed."
    exit 1
fi

# Upload to CDN (Cloudflare R2 example)
# Note: This script assumes AWS CLI is configured with the appropriate credentials
# for Cloudflare R2 or your preferred CDN
echo "Uploading to CDN..."

# Upload versioned files (for specific version reference)
aws s3 cp $DIST_DIR/ s3://$CDN_BUCKET/$CDN_BASE_PATH/ --recursive \
    --endpoint-url https://youraccountid.r2.cloudflarestorage.com \
    --cache-control "public, max-age=31536000" \
    --acl public-read

# Upload latest files (for latest version reference)
aws s3 cp $DIST_DIR/ s3://$CDN_BUCKET/latest/ --recursive \
    --endpoint-url https://youraccountid.r2.cloudflarestorage.com \
    --cache-control "public, max-age=3600" \
    --acl public-read

# Invalidate CDN cache if needed (Cloudflare example)
echo "Invalidating CDN cache..."
# This is a placeholder - replace with your actual CDN invalidation command
# For example, for Cloudflare:
# curl -X POST "https://api.cloudflare.com/client/v4/zones/$CLOUDFLARE_ZONE_ID/purge_cache" \
#   -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
#   -H "Content-Type: application/json" \
#   --data '{"files":["https://cdn.tracebase.app/latest/*","https://cdn.tracebase.app/'$CDN_BASE_PATH'/*"]}'

echo "Creating version mapping file..."
echo "{\"latest\": \"$VERSION\", \"versions\": [\"$VERSION\"]}" > version-map.json
aws s3 cp version-map.json s3://$CDN_BUCKET/version-map.json \
    --endpoint-url https://youraccountid.r2.cloudflarestorage.com \
    --cache-control "public, max-age=300" \
    --content-type "application/json" \
    --acl public-read

echo "=== Deployment Complete ==="
echo "SDK available at:"
echo "- Latest: https://cdn.tracebase.app/latest/tracebase-sdk.min.js"
echo "- Versioned: https://cdn.tracebase.app/$CDN_BASE_PATH/tracebase-sdk.min.js"
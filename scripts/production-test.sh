#!/bin/bash
set -e

# Configuration
API_URL=${API_URL:-"https://api.tracebase.app"}
SDK_URL=${SDK_URL:-"https://cdn.tracebase.app/latest/tracebase-sdk.min.js"}
TEST_TIMEOUT=60  # seconds
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color
PASS_COUNT=0
FAIL_COUNT=0

# Helper function for formatted output
print_header() {
  echo "==================================================================="
  echo "=== $1"
  echo "==================================================================="
}

print_result() {
  if [ $2 -eq 0 ]; then
    echo -e "${GREEN}✅ PASS:${NC} $1"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo -e "${RED}❌ FAIL:${NC} $1"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

# Ensure API key is provided
if [ -z "$TRACEBASE_API_KEY" ]; then
  echo "Error: TRACEBASE_API_KEY environment variable is not set."
  echo "Please set your API key with: export TRACEBASE_API_KEY=your_api_key"
  exit 1
fi

print_header "Tracebase Production Testing"
echo "API URL: $API_URL"
echo "SDK URL: $SDK_URL"
echo "Started at: $(date)"
echo ""

# 1. Test API health
print_header "Testing API Health"
HEALTH_RESPONSE=$(curl -s -w "%{http_code}" -o /tmp/tracebase_health.json "$API_URL/health")
HTTP_CODE=${HEALTH_RESPONSE: -3}
if [ $HTTP_CODE -eq 200 ]; then
  print_result "API health endpoint returned 200 OK" 0
  cat /tmp/tracebase_health.json
else
  print_result "API health endpoint returned $HTTP_CODE" 1
  cat /tmp/tracebase_health.json
fi
echo ""

# 2. Test authentication
print_header "Testing Authentication"
AUTH_RESPONSE=$(curl -s -w "%{http_code}" -o /tmp/tracebase_auth.json \
  -H "Authorization: Bearer $TRACEBASE_API_KEY" \
  "$API_URL/api/v1/auth/verify")
HTTP_CODE=${AUTH_RESPONSE: -3}
if [ $HTTP_CODE -eq 200 ]; then
  print_result "API authentication succeeded" 0
  cat /tmp/tracebase_auth.json
else
  print_result "API authentication failed with code $HTTP_CODE" 1
  cat /tmp/tracebase_auth.json
fi
echo ""

# 3. Test policy retrieval
print_header "Testing Policy Retrieval"
POLICY_RESPONSE=$(curl -s -w "%{http_code}" -o /tmp/tracebase_policies.json \
  -H "Authorization: Bearer $TRACEBASE_API_KEY" \
  "$API_URL/api/v1/policies")
HTTP_CODE=${POLICY_RESPONSE: -3}
if [ $HTTP_CODE -eq 200 ]; then
  print_result "Policy retrieval succeeded" 0
  POLICY_COUNT=$(jq '. | length' /tmp/tracebase_policies.json)
  echo "Found $POLICY_COUNT policies"
else
  print_result "Policy retrieval failed with code $HTTP_CODE" 1
  cat /tmp/tracebase_policies.json
fi
echo ""

# 4. Test consent creation and verification flow
print_header "Testing Consent Flow"
echo "Creating test consent record..."

# Generate unique user ID
TEST_USER_ID="test-user-$(date +%s)"

# Create a consent record
CONSENT_RESPONSE=$(curl -s -w "%{http_code}" -o /tmp/tracebase_consent.json \
  -H "Authorization: Bearer $TRACEBASE_API_KEY" \
  -H "Content-Type: application/json" \
  -X POST \
  -d '{
    "user_id": "'"$TEST_USER_ID"'",
    "policy_id": "'"$(jq -r '.[0].id' /tmp/tracebase_policies.json)"'",
    "purposes": ["ml_training", "analytics"],
    "data_types": ["chat_messages", "user_profile"],
    "retention_period": "1_year"
  }' \
  "$API_URL/api/v1/consents")

HTTP_CODE=${CONSENT_RESPONSE: -3}
if [ $HTTP_CODE -eq 201 ]; then
  print_result "Consent record creation succeeded" 0
  CONSENT_ID=$(jq -r '.consent_id' /tmp/tracebase_consent.json)
  echo "Created consent ID: $CONSENT_ID"
  
  # Wait for consent to be anchored (may take a few seconds in production)
  echo "Waiting for consent anchoring (15s)..."
  sleep 15
  
  # Verify the consent record
  VERIFY_RESPONSE=$(curl -s -w "%{http_code}" -o /tmp/tracebase_verification.json \
    -H "Authorization: Bearer $TRACEBASE_API_KEY" \
    "$API_URL/api/v1/verify/$CONSENT_ID")
    
  HTTP_CODE=${VERIFY_RESPONSE: -3}
  if [ $HTTP_CODE -eq 200 ]; then
    print_result "Consent verification succeeded" 0
    VERIFICATION_STATUS=$(jq -r '.verified' /tmp/tracebase_verification.json)
    echo "Verification status: $VERIFICATION_STATUS"
    
    if [ "$VERIFICATION_STATUS" = "true" ]; then
      print_result "Consent was properly anchored and verified" 0
    else
      print_result "Consent was not properly anchored" 1
    fi
  else
    print_result "Consent verification failed with code $HTTP_CODE" 1
    cat /tmp/tracebase_verification.json
  fi
else
  print_result "Consent record creation failed with code $HTTP_CODE" 1
  cat /tmp/tracebase_consent.json
fi
echo ""

# 5. Test SDK availability
print_header "Testing SDK Availability"
SDK_RESPONSE=$(curl -s -w "%{http_code}" -o /tmp/tracebase_sdk.js "$SDK_URL")
HTTP_CODE=${SDK_RESPONSE: -3}
if [ $HTTP_CODE -eq 200 ]; then
  print_result "SDK is available for download" 0
  SDK_SIZE=$(wc -c < /tmp/tracebase_sdk.js)
  echo "SDK size: $SDK_SIZE bytes"
  
  # Check if SDK has expected content
  if grep -q "Tracebase SDK" /tmp/tracebase_sdk.js; then
    print_result "SDK contains expected content" 0
  else
    print_result "SDK doesn't contain expected content" 1
  fi
else
  print_result "SDK download failed with code $HTTP_CODE" 1
fi
echo ""

# 6. Test monitoring connectivity (Sentry)
print_header "Testing Monitoring Systems"
# This is a simple check to see if Sentry DNS is valid
# In a real-world scenario, you'd verify through the Sentry API
if [ ! -z "$SENTRY_DSN" ]; then
  if curl -s --head "https://sentry.io" | grep "200 OK" > /dev/null; then
    print_result "Sentry connectivity check passed" 0
  else
    print_result "Sentry connectivity check failed" 1
  fi
else
  echo "Skipping Sentry check (SENTRY_DSN not provided)"
fi
echo ""

# Summary
print_header "Test Summary"
echo "Tests passed: $PASS_COUNT"
echo "Tests failed: $FAIL_COUNT"
echo "Completed at: $(date)"

if [ $FAIL_COUNT -eq 0 ]; then
  echo -e "\n${GREEN}✅ All production tests passed!${NC}"
  exit 0
else
  echo -e "\n${RED}❌ Some production tests failed. Please review the output above.${NC}"
  exit 1
fi
# regulation testing guide

comprehensive testing for multi-regulation support (gdpr, ccpa, cpra, lgpd, pipeda)

## backend api testing

### geolocation detection endpoint

```bash
# test geolocation detection
curl http://localhost:8000/api/v1/geo/detect

# expected response for localhost (mock data)
{
  "success": true,
  "country_code": "US",
  "suggested_regulation": "CPRA",
  "region": "California",
  "city": "San Francisco",
  "applicable_regulations": ["CCPA", "CPRA"]
}
```

### policy creation with regulations

```bash
# create gdpr policy
curl -X POST http://localhost:8000/api/v1/policies \
  -H "Content-Type: application/json" \
  -d '{
    "name": "gdpr consent policy",
    "description": "data processing for eu users",
    "regulation_type": "GDPR",
    "jurisdictions": ["EU"],
    "legal_basis": "consent",
    "gdpr_metadata": {
      "dpo_contact": "dpo@company.com",
      "legal_basis": "consent",
      "legitimate_interest_assessment": null
    }
  }'

# create ccpa policy
curl -X POST http://localhost:8000/api/v1/policies \
  -H "Content-Type: application/json" \
  -d '{
    "name": "ccpa privacy policy",
    "description": "california consumer privacy",
    "regulation_type": "CCPA",
    "jurisdictions": ["US-CA"],
    "legal_basis": "opt_out",
    "ccpa_metadata": {
      "do_not_sell_link": "https://company.com/do-not-sell",
      "verified_request_process": "email verification required"
    }
  }'
```

## frontend regulation wizard testing

### test url

http://localhost:5174/policies

### test scenarios

#### 1. gdpr policy creation

1. open http://localhost:5174/policies
2. click "create new policy"
3. select regulation: gdpr
4. verify jurisdiction shows: eu countries (france, germany, etc.)
5. fill in required fields:
   - policy name: "gdpr test policy"
   - description: "testing gdpr compliance"
   - dpo contact: "dpo@test.com"
   - legal basis: "consent" or "legitimate interest"
6. click next through wizard
7. submit and verify policy appears with "gdpr" badge

#### 2. ccpa policy creation

1. click "create new policy"
2. select regulation: ccpa
3. verify jurisdiction shows: california
4. fill in required fields:
   - policy name: "ccpa test policy"
   - description: "california privacy"
   - do not sell link: "https://test.com/dns"
   - verified request process: "email verification"
5. submit and verify policy appears with "ccpa" badge

#### 3. lgpd policy creation

1. click "create new policy"
2. select regulation: lgpd
3. verify jurisdiction shows: brazil
4. fill in required fields:
   - policy name: "lgpd test policy"
   - description: "brazilian privacy"
   - dpo email: "dpo@test.com.br"
   - lawful basis: "consent"
5. submit and verify policy appears with "lgpd" badge

#### 4. pipeda policy creation

1. click "create new policy"
2. select regulation: pipeda
3. verify jurisdiction shows: canada
4. fill in required fields:
   - policy name: "pipeda test policy"
   - description: "canadian privacy"
   - privacy officer: "officer@test.ca"
   - consent type: "express"
5. submit and verify policy appears with "pipeda" badge

## sdk geolocation auto-detection testing

### test in browser console

```javascript
// open demo.html or demo2.html
// http://localhost:5173/demo.html (if sdk dev server running)

// test geolocation detector
const detector = new window.Tracebase.GeolocationDetector(
  "http://localhost:8000"
);
const result = await detector.detect();
console.log("detected regulation:", result.regulation_recommended);
console.log("jurisdiction:", result.jurisdiction);
console.log("confidence:", result.confidence);

// expected for localhost:
// regulation_recommended: "CPRA"
// jurisdiction: "US"
// confidence: "high"
```

### test regulation-aware modal

```javascript
// create modal with auto-detection
const modal = new window.Tracebase.ConsentModal({
  title: "your privacy choices",
  userId: "test-user-123",
  policyId: "test-policy-uuid",
  purposes: [
    { id: "ml_training", label: "ai model training" },
    { id: "analytics", label: "product analytics" },
  ],
  dataTypes: [{ id: "chat_messages", label: "chat conversations" }],
  autoDetectRegulation: true,
  apiUrl: "http://localhost:8000",
});

// show modal and check adaptation
const selection = await modal.show();
console.log("user selection:", selection);
console.log("detected regulation:", selection.regulation);

// for california (ccpa):
// - should show "do not sell" toggle
// - title should mention ccpa
// - opt-out model (not explicit consent)

// for eu (gdpr):
// - no "do not sell" toggle
// - emphasis on explicit consent
// - granular purpose selection
```

## backend unit tests

### run all tests

```bash
cd backend
pytest -v

# should show:
# - 14 geolocation tests passing
# - 12 regulation validator tests passing
# - 31 total tests passing, 1 skipped
```

### run specific regulation tests

```bash
# geolocation only
pytest tests/test_geolocation_service.py -v

# regulation validator only
pytest tests/test_regulation_validator.py -v

# blockchain service
pytest tests/test_blockchain_service.py -v
```

## sdk unit tests

### run all sdk tests

```bash
cd sdk
npm test

# should show:
# - 48 tests passing
# - 12 geolocation tests passing
# - client, modal, queue, logger tests passing
```

### run geolocation tests only

```bash
npm test -- geolocation.test.ts

# should show:
# - 12 tests passing
# - gdpr, ccpa, lgpd, pipeda detection
# - caching, localstorage persistence
# - error fallback handling
```

## integration testing checklist

- [ ] backend geolocation api returns correct regulation for ip addresses
- [ ] frontend wizard adapts form fields based on selected regulation
- [ ] sdk geolocation detector caches results for 24 hours
- [ ] consent modal shows regulation-specific ui (do not sell toggle for ccpa)
- [ ] policy validation enforces regulation-specific metadata requirements
- [ ] all 4 regulations (gdpr, ccpa, lgpd, pipeda) working end-to-end
- [ ] regulation badges display correctly in policy list
- [ ] backend tests all passing (31 passed, 1 skipped)
- [ ] sdk tests all passing (48 passed)
- [ ] frontend builds without errors

## known issues

- integration tests hanging: excluded in pytest.ini, need timeout configuration
- merkle tree proof test skipped: merkletools library compatibility issue

## next steps

1. manual testing of frontend regulation wizard
2. verify sdk demo pages work with geolocation detection
3. test e2e flow: wizard -> policy creation -> consent recording
4. verify regulation metadata validation working
5. update documentation with regulation examples

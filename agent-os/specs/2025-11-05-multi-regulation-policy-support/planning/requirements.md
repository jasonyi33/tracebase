# Multi-Regulation Policy Support - Requirements

## Overview
Add comprehensive support for multiple privacy regulations (GDPR, CCPA/CPRA, LGPD, PIPEDA) to Tracebase's policy management system. Each policy will be regulation-specific with appropriate fields, validation, and UI adaptations.

## User Requirements Summary

### 1. Regulation Priority & Scope
- **Phase 1**: Support all major regulations (GDPR, CCPA/CPRA, LGPD, PIPEDA)
- Each policy is **regulation-specific** (one regulation per policy)
- No multi-regulation policies in this phase

### 2. User Flow & Selection
- Policy creation uses **wizard approach**: "Where are your users located?"
- System guides users to appropriate regulation based on jurisdiction
- Clear, intuitive flow for non-technical compliance officers

### 3. Backward Compatibility & Migration
- **Existing policies**: Require manual migration by users
- **Existing consents**: Continue to work without changes
- Migration tool/guidance provided for updating old policies

### 4. SDK Behavior
- SDK **auto-detects** user jurisdiction via IP geolocation
- Consent modal UI **changes dynamically** based on detected regulation:
  - GDPR: Shows legal basis, explicit consent language, data subject rights
  - CCPA: Shows "Do Not Sell My Personal Information", notice-based language
  - LGPD: Similar to GDPR with Brazil-specific language
  - PIPEDA: Canadian-specific consent language

### 5. Validation & Business Rules
- System **enforces regulation-specific validation**:
  - GDPR: Requires legal basis, validates special category data flags
  - CCPA: Requires sale/sharing status, validates sensitive PI categories
  - Age requirements validated per regulation
  - Cross-border transfer mechanisms validated for GDPR/LGPD

### 6. UI Complexity Approach
- **Option D: Simple + Advanced**
- Basic form shows core fields
- "Advanced Settings" section reveals regulation-specific fields
- Progressive disclosure keeps UI clean for simple use cases

### 7. Data Model Approach
- **Hybrid approach**:
  - Core common fields as database columns
  - Regulation-specific complex data in JSONB fields
  - Balance between queryability and flexibility

### 8. Testing & Validation Requirements
- Include example data/fixtures for each regulation type
- Provide API testing examples with curl/Postman
- Include UI mockups/wireframes for new forms
- Comprehensive test coverage for validation logic

### 9. Documentation Scope
Implementation guide must include:
- ✅ Database migration scripts
- ✅ Backend API endpoint changes
- ✅ Frontend form components
- ✅ SDK modal changes
- ✅ Validation logic
- ✅ Testing strategy
- ✅ Example data/fixtures
- ✅ UI mockups

### 10. Timeline & Phasing
- **Single large feature** (not phased)
- All regulations implemented together
- Atomic deployment to avoid partial state

---

## Key Regulation Differences

### GDPR (EU)
- **Model**: Consent-based with 6 legal bases
- **Key Fields**: Legal basis, special category data, DPO contact, cross-border transfers
- **User Rights**: Access, erasure, portability, object, restrict processing
- **Age**: Varies by member state (13-16)
- **Unique Requirements**:
  - Explicit consent for special categories
  - Legitimate interest assessment
  - Data protection impact assessment (DPIA) for high-risk processing

### CCPA/CPRA (California)
- **Model**: Notice-and-opt-out (NOT consent-based)
- **Key Fields**: 11 PI categories, sale status, sharing status, business purposes
- **User Rights**: Know, delete, correct, opt-out of sale/sharing, limit sensitive PI use
- **Age**: 13-16 requires opt-IN for sale
- **Unique Requirements**:
  - "Do Not Sell" prominent link
  - Global Privacy Control (GPC) honor
  - Service provider vs third party distinction

### LGPD (Brazil)
- **Model**: Similar to GDPR with 10 legal bases
- **Key Fields**: Legal basis, sensitive data, international transfers
- **User Rights**: Similar to GDPR plus right to review automated decisions
- **Age**: 13 for consent
- **Unique Requirements**:
  - ANPD (National Data Protection Authority) compliance
  - Brazil-specific legal bases (e.g., credit protection)

### PIPEDA (Canada)
- **Model**: Consent-based (express or implied)
- **Key Fields**: Consent type, reasonable purposes, accountability
- **User Rights**: Access, correction, challenge compliance
- **Age**: 13 for meaningful consent
- **Unique Requirements**:
  - 10 Fair Information Principles
  - Reasonable purposes standard
  - Accountability principle

---

## Core Functional Requirements

### FR-1: Regulation Selection Wizard
- User starts policy creation with jurisdiction selection
- Wizard asks: "Where are your users primarily located?"
- Options: European Union, California/USA, Brazil, Canada, Other
- System recommends appropriate regulation(s)
- User confirms regulation choice before proceeding

### FR-2: Regulation-Specific Policy Schema
- Each policy stores its regulation type (GDPR, CCPA, LGPD, PIPEDA)
- Common fields: name, description, purposes, data_types, retention_period
- Regulation-specific fields stored in JSONB (gdpr_metadata, ccpa_metadata, etc.)
- Validation enforces required fields per regulation

### FR-3: Dynamic Policy Form
- Basic section: Name, description, purposes, data types, retention
- Advanced Settings section (collapsible):
  - GDPR: Legal basis, special category data, cross-border transfers, DPO info
  - CCPA: Sale status, sharing status, sensitive PI categories, service providers
  - LGPD: Legal basis, sensitive data, international transfers, ANPD compliance
  - PIPEDA: Consent type, accountability info, reasonable purposes justification

### FR-4: SDK Auto-Detection
- SDK uses IP geolocation to detect user jurisdiction
- Fallback to explicit regulation parameter if geolocation fails
- Developer can override with `regulation` parameter in SDK config

### FR-5: Dynamic Consent Modal
- Modal UI adapts based on detected regulation:
  - **GDPR Mode**:
    - "I consent to..." language
    - Legal basis displayed
    - Granular purpose toggles
    - Link to data subject rights
  - **CCPA Mode**:
    - "Notice of Collection" header
    - "Do Not Sell My Personal Information" prominent toggle
    - Business purposes listed
    - No individual purpose opt-ins (notice-only)
  - **LGPD Mode**:
    - Similar to GDPR with Portuguese translations
    - Brazilian-specific legal bases
  - **PIPEDA Mode**:
    - Express vs implied consent indication
    - Reasonable purposes explanation

### FR-6: Regulation-Specific Validation
- Backend validates required fields per regulation:
  - GDPR: legal_basis required if regulation is GDPR
  - CCPA: sale_status and sharing_status required if regulation is CCPA
  - Age requirements validated (min_age must be appropriate for regulation)
- Frontend shows helpful error messages explaining regulation requirements

### FR-7: Consent Record Enhancement
- Store user_jurisdiction with each consent (auto-detected or explicit)
- Store regulation_context array (which regulations this consent satisfies)
- Store consent_mechanism (explicit_opt_in, notice_only, opt_out, etc.)
- Store granular_permissions JSONB with detailed choices

### FR-8: Migration Tool
- Admin dashboard shows migration banner for old policies
- Migration wizard walks through:
  1. Select regulation for existing policy
  2. Fill in required regulation-specific fields
  3. Preview changes
  4. Confirm migration
- Existing consents linked to policy remain valid

### FR-9: Testing & Fixtures
- Fixture data for each regulation type with realistic values
- Test suite covers validation logic for all regulations
- Integration tests for SDK auto-detection
- E2E tests for dynamic modal rendering

### FR-10: Documentation
- Developer guide: How to use SDK with different regulations
- Compliance guide: Which regulation to choose
- API reference: New fields and validation rules
- Migration guide: How to update existing policies

---

## Non-Functional Requirements

### NFR-1: Performance
- Policy creation/update < 500ms
- SDK geolocation lookup < 200ms (with caching)
- Modal rendering < 100ms

### NFR-2: Backward Compatibility
- Existing API endpoints continue to work
- New fields are additive (no breaking changes to existing schemas)
- Old SDK versions gracefully degrade (no dynamic modal features)

### NFR-3: Accessibility
- Consent modal meets WCAG 2.1 AA standards
- Keyboard navigation fully supported
- Screen reader compatible

### NFR-4: Internationalization
- Modal supports translations for each regulation:
  - GDPR: English, German, French, Spanish, Italian
  - CCPA: English, Spanish
  - LGPD: Portuguese (Brazil)
  - PIPEDA: English, French

### NFR-5: Security
- Regulation-specific data encrypted at rest
- Audit log for policy migrations
- Rate limiting on geolocation API

---

## Success Criteria

1. ✅ User can create GDPR-compliant policy with all required fields in < 3 minutes
2. ✅ User can create CCPA-compliant policy with all required fields in < 3 minutes
3. ✅ SDK correctly detects user jurisdiction 95%+ of the time
4. ✅ Consent modal renders appropriate UI for each regulation
5. ✅ Validation prevents creation of non-compliant policies
6. ✅ Existing policies can be migrated without data loss
7. ✅ Existing consents continue to work after migration
8. ✅ All tests pass (unit, integration, E2E)
9. ✅ Documentation is complete and clear

---

## Out of Scope (Future Phases)

- Multi-regulation policies (policy supporting both GDPR + CCPA)
- Additional regulations (APPI Japan, POPIA South Africa, etc.)
- Automated regulation detection based on company profile
- Webhook notifications for regulation-specific events
- Advanced GDPR features (DPIA workflows, SCCs generator)
- Advanced CCPA features (financial incentive disclosures)

# Multi-Regulation Policy Support - Technical Specification

**Version:** 1.0
**Date:** November 5, 2025
**Status:** Draft
**Author:** Technical Specification

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Technical Architecture](#2-technical-architecture)
3. [Database Schema Design](#3-database-schema-design)
4. [API Specification](#4-api-specification)
5. [Frontend Implementation](#5-frontend-implementation)
6. [SDK Implementation](#6-sdk-implementation)
7. [Validation Rules](#7-validation-rules)
8. [Testing Strategy](#8-testing-strategy)
9. [Migration Strategy](#9-migration-strategy)
10. [Example Data](#10-example-data)
11. [Implementation Plan](#11-implementation-plan)
12. [Documentation Requirements](#12-documentation-requirements)

---

## 1. Executive Summary

### 1.1 Problem Statement

Tracebase currently supports only basic consent policies with limited fields. As AI companies expand globally, they need to comply with multiple privacy regulations:

- **GDPR** (European Union) - Consent-based with strict data protection rules
- **CCPA/CPRA** (California) - Notice-and-opt-out model with specific user rights
- **LGPD** (Brazil) - Similar to GDPR with Brazilian-specific requirements
- **PIPEDA** (Canada) - Consent-based with Fair Information Principles

Current limitations:
- No regulation-specific fields or validation
- No jurisdiction detection
- Generic consent modal that doesn't adapt to regulations
- No compliance guidance for policy creators

### 1.2 Solution Overview

Implement comprehensive multi-regulation support with:

1. **Regulation-Specific Policies**: Each policy declares its regulation type (GDPR, CCPA, LGPD, PIPEDA)
2. **Intelligent Wizard**: Guides users to select appropriate regulation based on jurisdiction
3. **Auto-Detection**: SDK automatically detects user location and adapts consent modal
4. **Dynamic UI**: Forms and modals change based on regulation requirements
5. **Smart Validation**: Enforces regulation-specific required fields and business rules
6. **Backward Compatible**: Existing consents continue to work; policies require migration

### 1.3 Business Value

**For Tracebase:**
- Expands addressable market to global AI companies
- Differentiates from competitors (OneTrust, DataGrail don't focus on AI use cases)
- Enables international expansion

**For Customers:**
- Simplifies multi-jurisdiction compliance
- Reduces legal risk through proper consent collection
- Accelerates time-to-market in new regions
- Provides clear compliance guidance

**Key Metrics:**
- Support 4 major privacy regulations (GDPR, CCPA, LGPD, PIPEDA)
- Reduce policy creation time by 40% through wizard guidance
- Achieve 95%+ accuracy in jurisdiction auto-detection
- Maintain 100% backward compatibility for existing consents

### 1.4 Success Criteria

| Criteria | Target | Measurement |
|----------|--------|-------------|
| Policy Creation Time | < 3 min per regulation | User testing |
| Jurisdiction Detection Accuracy | > 95% | Analytics tracking |
| Validation Coverage | 100% of regulation requirements | Test coverage |
| Backward Compatibility | 0 breaking changes | API version tests |
| Migration Success Rate | > 99% | Production metrics |
| Documentation Completeness | 100% of new features | Review checklist |

---

## 2. Technical Architecture

### 2.1 System Components Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  ┌──────────────────┐  ┌─────────────────────────────────┐  │
│  │ Regulation Wizard │  │  Dynamic Policy Form            │  │
│  │ - Jurisdiction    │  │  - Basic Fields                 │  │
│  │   Selection       │  │  - Advanced Settings (JSONB)    │  │
│  │ - Recommendation  │  │  - Regulation-Specific Sections │  │
│  └──────────────────┘  └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Backend API (FastAPI)                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Policy Service                                      │   │
│  │  - Regulation validation                             │   │
│  │  - JSONB serialization                               │   │
│  │  - Migration utilities                               │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Geolocation Service (NEW)                           │   │
│  │  - IP → Jurisdiction mapping                         │   │
│  │  - Caching layer                                     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                Database (PostgreSQL/Supabase)                │
│  ┌────────────────────┐    ┌──────────────────────────┐    │
│  │  policies          │    │  consent_events          │    │
│  │  + regulation_type │    │  + user_jurisdiction     │    │
│  │  + legal_basis     │    │  + regulation_context[]  │    │
│  │  + gdpr_metadata   │    │  + consent_mechanism     │    │
│  │  + ccpa_metadata   │    │  + granular_permissions  │    │
│  │  + lgpd_metadata   │    │  + consent_evidence      │    │
│  │  + pipeda_metadata │    │  + age_verified          │    │
│  └────────────────────┘    └──────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    JavaScript SDK                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Geolocation Module (NEW)                            │   │
│  │  - Detect user jurisdiction                          │   │
│  │  - Cache result                                      │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Dynamic Consent Modal (ENHANCED)                    │   │
│  │  - GDPR Mode: Explicit consent, legal basis          │   │
│  │  - CCPA Mode: Notice + Do Not Sell toggle            │   │
│  │  - LGPD Mode: Similar to GDPR, Portuguese            │   │
│  │  - PIPEDA Mode: Express/Implied consent              │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Data Flow: Policy Creation

```
User → Regulation Wizard
  ├─ "Where are your users located?"
  ├─ [EU / California / Brazil / Canada / Other]
  └─ System recommends regulation

User confirms regulation → Dynamic Form Loads
  ├─ Basic fields (name, description, purposes, data types)
  └─ Advanced Settings section
      ├─ GDPR: legal_basis, special_category_data, dpo_contact, etc.
      ├─ CCPA: sale_status, sharing_status, sensitive_pi_categories
      ├─ LGPD: legal_basis, sensitive_data, intl_transfers
      └─ PIPEDA: consent_type, reasonable_purposes

User submits → Backend Validation
  ├─ Validate required fields per regulation
  ├─ Validate JSONB structure
  └─ Return errors if validation fails

Validation passes → Save to Database
  ├─ Insert into policies table
  ├─ Store core fields in columns
  └─ Store regulation-specific fields in JSONB

Return policy ID → Frontend shows success
```

### 2.3 Data Flow: Consent Collection (SDK)

```
SDK initializes → Check jurisdiction cache
  └─ If not cached → Call geolocation API

Geolocation API
  ├─ Extract IP address from request
  ├─ Lookup IP → Country/Region
  ├─ Map to regulation (EU→GDPR, CA→CCPA, BR→LGPD, CA-country→PIPEDA)
  └─ Return jurisdiction + cache

SDK receives jurisdiction → Fetch policy by ID
  └─ Policy includes regulation_type

SDK renders consent modal
  ├─ Select template based on regulation_type
  ├─ GDPR: "I consent to..." + granular toggles + data rights link
  ├─ CCPA: "Notice of Collection" + "Do Not Sell" toggle
  ├─ LGPD: Similar to GDPR with Portuguese text
  └─ PIPEDA: Express consent with Fair Information Principles

User makes selection → SDK collects:
  ├─ purposes (GDPR/LGPD: granular; CCPA: all or notice-only)
  ├─ data_types
  ├─ retention_period
  ├─ doNotSell (CCPA only)
  ├─ consent_mechanism (explicit_opt_in, notice_only, opt_out)
  └─ user_jurisdiction

SDK calls API → Save consent_event
  ├─ Store core consent data
  ├─ Store regulation_context[] (which regulations satisfied)
  ├─ Store granular_permissions JSONB
  ├─ Store consent_evidence JSONB (modal text, IP, user agent)
  └─ Queue for blockchain anchoring

Return consentId → SDK resolves promise
```

### 2.4 Technology Stack

| Layer | Technology | Changes |
|-------|------------|---------|
| Frontend | React 19, TypeScript, Tailwind CSS | + New wizard component<br>+ Dynamic form fields<br>+ Regulation-specific sections |
| Backend | FastAPI, Python 3.12 | + Geolocation endpoint<br>+ Enhanced validation<br>+ Migration utilities |
| Database | PostgreSQL 15 (Supabase) | + New columns<br>+ JSONB fields<br>+ Indexes |
| SDK | TypeScript, Rollup | + Geolocation module<br>+ Dynamic modal templates<br>+ Regulation detection |
| Testing | Pytest, Vitest, Playwright | + Regulation-specific fixtures<br>+ Validation tests<br>+ E2E wizard tests |

### 2.5 Key Design Decisions

#### 2.5.1 Why Regulation-Specific Policies?

**Decision:** Each policy belongs to exactly one regulation (not multi-regulation).

**Rationale:**
- Clearer compliance boundaries (e.g., GDPR requires explicit consent, CCPA doesn't)
- Simpler validation logic (no conflicting requirements)
- Easier for users to understand (one policy = one legal framework)
- Future flexibility to support regulation-specific features

**Trade-off:** Companies operating in multiple jurisdictions need multiple policies. However, this is actually aligned with best practice (different privacy notices per jurisdiction).

#### 2.5.2 Why Hybrid Data Model?

**Decision:** Core fields as columns + JSONB for regulation-specific data.

**Rationale:**
- **Queryable:** Common fields (name, purposes, data_types) remain easy to query
- **Flexible:** Can add regulation-specific fields without schema migrations
- **Performant:** PostgreSQL JSONB is indexed and fast
- **Type-safe:** Pydantic models validate JSONB structure

**Example:**
```sql
-- Queryable: Get all GDPR policies
SELECT * FROM policies WHERE regulation_type = 'GDPR';

-- Also queryable: JSONB fields with GIN index
SELECT * FROM policies
WHERE gdpr_metadata->>'legal_basis' = 'consent';
```

#### 2.5.3 Why IP-Based Geolocation?

**Decision:** SDK auto-detects jurisdiction via IP geolocation.

**Rationale:**
- **User Experience:** No manual selection needed
- **Accuracy:** 95%+ accuracy for country-level detection
- **Privacy-Friendly:** IP is already sent in HTTP requests
- **Fallback:** Developer can override with explicit regulation parameter

**Implementation:** Use MaxMind GeoLite2 (free) or ipapi.co (API service).

#### 2.5.4 Why Manual Migration?

**Decision:** Existing policies require manual migration (not auto-migrated).

**Rationale:**
- **Accuracy:** Auto-migration would guess regulation type, potentially incorrectly
- **Compliance Risk:** Incorrect regulation type could lead to non-compliance
- **Data Quality:** Forces users to review and properly configure policies
- **User Control:** Users decide when and how to migrate

**Mitigation:** Provide clear migration wizard with defaults and guidance.

---

## 3. Database Schema Design

### 3.1 Policies Table Schema Changes

#### 3.1.1 New Columns

```sql
-- Migration: Add regulation support columns to policies table
-- File: backend/alembic/versions/YYYYMMDD_add_regulation_support.py

ALTER TABLE policies
ADD COLUMN regulation_type VARCHAR(20) NOT NULL DEFAULT 'UNSPECIFIED',
ADD COLUMN legal_basis VARCHAR(50),
ADD COLUMN is_sensitive_data BOOLEAN DEFAULT FALSE,
ADD COLUMN minimum_consent_age INTEGER DEFAULT 16,
ADD COLUMN user_rights TEXT[] DEFAULT ARRAY['access', 'deletion'],
ADD COLUMN applicable_jurisdictions TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN privacy_notice_url TEXT,
ADD COLUMN privacy_contact_email TEXT,
ADD COLUMN effective_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
ADD COLUMN last_reviewed_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN gdpr_metadata JSONB,
ADD COLUMN ccpa_metadata JSONB,
ADD COLUMN lgpd_metadata JSONB,
ADD COLUMN pipeda_metadata JSONB,
ADD COLUMN compliance_metadata JSONB;

-- Add check constraint for regulation_type
ALTER TABLE policies
ADD CONSTRAINT check_regulation_type
CHECK (regulation_type IN ('GDPR', 'CCPA', 'CPRA', 'LGPD', 'PIPEDA', 'UNSPECIFIED'));

-- Add check constraint for legal_basis (GDPR/LGPD)
ALTER TABLE policies
ADD CONSTRAINT check_legal_basis
CHECK (
  legal_basis IS NULL OR
  legal_basis IN (
    'consent', 'contract', 'legal_obligation',
    'vital_interests', 'public_task', 'legitimate_interests'
  )
);

-- Create GIN indexes for JSONB columns (for fast querying)
CREATE INDEX idx_policies_gdpr_metadata ON policies USING GIN (gdpr_metadata);
CREATE INDEX idx_policies_ccpa_metadata ON policies USING GIN (ccpa_metadata);
CREATE INDEX idx_policies_lgpd_metadata ON policies USING GIN (lgpd_metadata);
CREATE INDEX idx_policies_pipeda_metadata ON policies USING GIN (pipeda_metadata);

-- Create index on regulation_type for filtering
CREATE INDEX idx_policies_regulation_type ON policies(regulation_type);

-- Create index on applicable_jurisdictions for array queries
CREATE INDEX idx_policies_jurisdictions ON policies USING GIN (applicable_jurisdictions);
```

#### 3.1.2 Complete Schema After Changes

```sql
CREATE TABLE policies (
    -- Existing columns
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    purposes TEXT[] NOT NULL,
    data_types TEXT[] NOT NULL,
    retention_period TEXT,
    sharing_info TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE,

    -- NEW: Regulation support columns
    regulation_type VARCHAR(20) NOT NULL DEFAULT 'UNSPECIFIED',
    legal_basis VARCHAR(50),
    is_sensitive_data BOOLEAN DEFAULT FALSE,
    minimum_consent_age INTEGER DEFAULT 16,
    user_rights TEXT[] DEFAULT ARRAY['access', 'deletion'],
    applicable_jurisdictions TEXT[] DEFAULT ARRAY[]::TEXT[],
    privacy_notice_url TEXT,
    privacy_contact_email TEXT,
    effective_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_reviewed_date TIMESTAMP WITH TIME ZONE,

    -- NEW: Regulation-specific metadata (JSONB)
    gdpr_metadata JSONB,
    ccpa_metadata JSONB,
    lgpd_metadata JSONB,
    pipeda_metadata JSONB,
    compliance_metadata JSONB,

    -- Constraints
    CONSTRAINT check_regulation_type CHECK (
        regulation_type IN ('GDPR', 'CCPA', 'CPRA', 'LGPD', 'PIPEDA', 'UNSPECIFIED')
    ),
    CONSTRAINT check_legal_basis CHECK (
        legal_basis IS NULL OR
        legal_basis IN ('consent', 'contract', 'legal_obligation',
                       'vital_interests', 'public_task', 'legitimate_interests')
    )
);
```

#### 3.1.3 JSONB Structure Specifications

##### GDPR Metadata Structure

```typescript
interface GDPRMetadata {
  // Cross-border data transfers
  cross_border_transfers?: {
    enabled: boolean;
    mechanism: 'adequacy_decision' | 'standard_contractual_clauses' |
               'binding_corporate_rules' | 'derogations' | 'none';
    destination_countries: string[];  // ISO 3166-1 alpha-2 codes
    safeguards?: string;  // Description of safeguards
    scc_version?: string;  // e.g., "EU SCC 2021"
  };

  // Data Protection Officer
  dpo_contact?: {
    required: boolean;
    name?: string;
    email?: string;
    phone?: string;
  };

  // Automated decision making
  automated_decision_making?: {
    enabled: boolean;
    description?: string;
    logic_involved?: string;
    significance?: string;
    opt_out_available: boolean;
  };

  // Joint controllers
  joint_controllers?: Array<{
    name: string;
    contact: string;
    role: string;
  }>;

  // Legitimate interest assessment (if legal_basis = 'legitimate_interests')
  legitimate_interest?: {
    purpose: string;
    necessity_justification: string;
    balancing_test: string;
    user_expectations: string;
    mitigation_measures: string[];
  };

  // Special category data details
  special_category_details?: {
    categories: Array<'health' | 'biometric' | 'genetic' | 'racial_ethnic' |
                      'political_opinions' | 'religious_beliefs' | 'trade_union' |
                      'sexual_orientation'>;
    explicit_consent_obtained: boolean;
    additional_safeguards: string[];
  };

  // Data retention justification
  retention_justification?: string;

  // Data processors/sub-processors
  processors?: Array<{
    name: string;
    country: string;
    processing_activities: string;
    security_measures: string;
  }>;
}
```

**Example GDPR Metadata:**
```json
{
  "cross_border_transfers": {
    "enabled": true,
    "mechanism": "standard_contractual_clauses",
    "destination_countries": ["US", "UK"],
    "safeguards": "EU Standard Contractual Clauses 2021 Module 2 (Controller to Processor)",
    "scc_version": "EU SCC 2021"
  },
  "dpo_contact": {
    "required": true,
    "name": "Jane Smith",
    "email": "dpo@company.com",
    "phone": "+49-30-12345678"
  },
  "automated_decision_making": {
    "enabled": true,
    "description": "ML model predicts user preferences for content recommendations",
    "logic_involved": "Collaborative filtering algorithm",
    "significance": "Affects content shown to user",
    "opt_out_available": true
  },
  "special_category_details": {
    "categories": ["health"],
    "explicit_consent_obtained": true,
    "additional_safeguards": [
      "End-to-end encryption",
      "Pseudonymization",
      "Access controls"
    ]
  },
  "retention_justification": "Data retained for ML model training to improve service quality. Retention period aligns with user account lifecycle.",
  "processors": [
    {
      "name": "AWS (Amazon Web Services)",
      "country": "US",
      "processing_activities": "Cloud hosting and storage",
      "security_measures": "SOC 2 Type II certified, encryption at rest and in transit"
    }
  ]
}
```

##### CCPA Metadata Structure

```typescript
interface CCPAMetadata {
  // Personal information categories (statutory 11 categories)
  personal_info_categories: Array<
    'identifiers' | 'commercial_info' | 'biometric' | 'internet_activity' |
    'geolocation' | 'sensory_data' | 'professional_info' | 'education_info' |
    'inferences' | 'protected_classifications' | 'other'
  >;

  // Sale of personal information
  sale_of_personal_info: {
    is_sold: boolean;
    categories_sold?: string[];  // Which PI categories are sold
    third_parties?: Array<{
      name: string;
      categories_received: string[];
    }>;
  };

  // Sharing for cross-context behavioral advertising
  sharing_for_ads: {
    is_shared: boolean;
    categories_shared?: string[];
    ad_partners?: string[];
  };

  // Sensitive personal information
  sensitive_personal_info: {
    categories: Array<
      'ssn' | 'drivers_license' | 'passport' | 'account_credentials' |
      'precise_geolocation' | 'racial_ethnic_origin' | 'religious_beliefs' |
      'health' | 'sexual_orientation' | 'genetic_data' | 'biometric_for_id' |
      'personal_communications' | 'union_membership' | 'financial_account_info'
    >;
    limited_use_only: boolean;  // Used only for necessary purposes?
  };

  // Business purposes
  business_purposes: Array<
    'security' | 'debugging' | 'short_term_transient_use' | 'performing_services' |
    'internal_research' | 'quality_verification' | 'advertising_measurement'
  >;

  // Commercial purposes (if any)
  commercial_purposes?: string[];

  // Service providers
  service_providers: Array<{
    name: string;
    category: string;
    pi_categories_disclosed: string[];
    contract_type: 'service_provider' | 'contractor' | 'third_party';
  }>;

  // Retention by category
  retention_by_category: Record<string, string>;

  // Financial incentive programs
  financial_incentives?: Array<{
    name: string;
    description: string;
    material_terms: string;
    opt_in_required: boolean;
    value_estimation_method: string;
  }>;

  // Do Not Sell mechanism
  do_not_sell_mechanism: {
    webpage_url: string;
    toll_free_number?: string;
    email_address?: string;
  };

  // Global Privacy Control (GPC)
  gpc_honored: boolean;
}
```

**Example CCPA Metadata:**
```json
{
  "personal_info_categories": [
    "identifiers",
    "commercial_info",
    "internet_activity",
    "inferences"
  ],
  "sale_of_personal_info": {
    "is_sold": false
  },
  "sharing_for_ads": {
    "is_shared": true,
    "categories_shared": ["identifiers", "internet_activity"],
    "ad_partners": ["Google Ads", "Facebook Ads"]
  },
  "sensitive_personal_info": {
    "categories": ["precise_geolocation"],
    "limited_use_only": true
  },
  "business_purposes": [
    "performing_services",
    "internal_research",
    "quality_verification"
  ],
  "service_providers": [
    {
      "name": "Mixpanel",
      "category": "Analytics",
      "pi_categories_disclosed": ["identifiers", "internet_activity"],
      "contract_type": "service_provider"
    },
    {
      "name": "SendGrid",
      "category": "Email service",
      "pi_categories_disclosed": ["identifiers"],
      "contract_type": "service_provider"
    }
  ],
  "retention_by_category": {
    "identifiers": "7 years after account closure",
    "commercial_info": "5 years",
    "internet_activity": "2 years",
    "inferences": "Same as source data"
  },
  "do_not_sell_mechanism": {
    "webpage_url": "https://example.com/do-not-sell",
    "email_address": "privacy@example.com"
  },
  "gpc_honored": true
}
```

##### LGPD Metadata Structure

```typescript
interface LGPDMetadata {
  // Legal basis (similar to GDPR but with Brazil-specific bases)
  legal_basis_details?: {
    basis: 'consent' | 'legal_obligation' | 'public_administration' |
           'research' | 'contract' | 'judicial_process' | 'life_health_protection' |
           'credit_protection' | 'legitimate_interest';
    justification: string;
  };

  // Sensitive personal data
  sensitive_data?: {
    categories: Array<'racial_ethnic' | 'religious' | 'political' | 'union_membership' |
                     'philosophical' | 'health' | 'sexual_life' | 'genetic' | 'biometric'>;
    specific_consent_obtained: boolean;
    purpose: string;
  };

  // Children's data (under 13)
  childrens_data?: {
    collected: boolean;
    parental_consent_obtained?: boolean;
    best_interest_justification?: string;
  };

  // International data transfers
  international_transfers?: {
    countries: string[];
    mechanism: 'adequacy_decision' | 'standard_clauses' | 'specific_guarantees' |
               'consent' | 'legitimate_interests';
    safeguards?: string;
  };

  // Data protection officer (Encarregado)
  data_protection_officer?: {
    name: string;
    email: string;
    registration_number?: string;  // ANPD registration if required
  };

  // ANPD (National Data Protection Authority) requirements
  anpd_requirements?: {
    impact_assessment_completed: boolean;
    high_risk_processing: boolean;
    incident_notification_procedure?: string;
  };

  // Automated decisions
  automated_decisions?: {
    enabled: boolean;
    description?: string;
    review_procedure?: string;
  };
}
```

**Example LGPD Metadata:**
```json
{
  "legal_basis_details": {
    "basis": "legitimate_interest",
    "justification": "Processing necessary for product improvement and service optimization in accordance with user expectations"
  },
  "sensitive_data": {
    "categories": ["health"],
    "specific_consent_obtained": true,
    "purpose": "Personalized health recommendations based on user health data"
  },
  "international_transfers": {
    "countries": ["US"],
    "mechanism": "standard_clauses",
    "safeguards": "Standard contractual clauses approved by ANPD, encryption in transit and at rest"
  },
  "data_protection_officer": {
    "name": "Carlos Silva",
    "email": "encarregado@empresa.com.br"
  },
  "anpd_requirements": {
    "impact_assessment_completed": true,
    "high_risk_processing": false
  },
  "automated_decisions": {
    "enabled": true,
    "description": "ML algorithm for content recommendations",
    "review_procedure": "Users can request human review via privacy@empresa.com.br"
  }
}
```

##### PIPEDA Metadata Structure

```typescript
interface PIPEDAMetadata {
  // Type of consent
  consent_type: {
    type: 'express' | 'implied' | 'opt_out';
    justification?: string;  // Why implied or opt-out is appropriate
  };

  // Reasonable purposes
  reasonable_purposes: {
    purposes: string[];
    reasonableness_justification: string;
  };

  // Accountability
  accountability: {
    responsible_person: string;
    contact_email: string;
    privacy_officer?: string;
    policies_and_procedures: string;
  };

  // Third party disclosures
  third_party_disclosures?: Array<{
    organization: string;
    purpose: string;
    data_categories: string[];
    safeguards: string;
  }>;

  // Cross-border disclosures
  cross_border_disclosures?: {
    countries: string[];
    safeguards: string;
    accountability_maintained: boolean;
  };

  // Retention and disposal
  retention_and_disposal: {
    retention_schedule: string;
    disposal_method: string;
    compliance_reasons: string;
  };

  // Safeguards
  safeguards: {
    technical: string[];
    organizational: string[];
  };

  // Individual access procedures
  access_procedures: {
    request_method: string;
    response_timeframe: string;  // e.g., "30 days"
    fee_structure?: string;
  };

  // Complaint procedures
  complaint_procedures: {
    internal_process: string;
    opc_escalation_info: string;  // Office of the Privacy Commissioner
  };
}
```

**Example PIPEDA Metadata:**
```json
{
  "consent_type": {
    "type": "express",
    "justification": "Explicit opt-in required for ML training purposes"
  },
  "reasonable_purposes": {
    "purposes": [
      "Improve product recommendations",
      "Train machine learning models",
      "Quality assurance"
    ],
    "reasonableness_justification": "Purposes are directly related to our core service offering and improve user experience"
  },
  "accountability": {
    "responsible_person": "Sarah Johnson, Chief Privacy Officer",
    "contact_email": "privacy@company.ca",
    "privacy_officer": "Sarah Johnson",
    "policies_and_procedures": "https://company.ca/privacy-policy"
  },
  "third_party_disclosures": [
    {
      "organization": "AWS Canada",
      "purpose": "Cloud hosting",
      "data_categories": ["user_profile", "usage_data"],
      "safeguards": "Contractual protection, encryption, access controls"
    }
  ],
  "cross_border_disclosures": {
    "countries": ["US"],
    "safeguards": "Standard contractual clauses, encryption, data minimization",
    "accountability_maintained": true
  },
  "retention_and_disposal": {
    "retention_schedule": "Retained while account is active plus 1 year after closure",
    "disposal_method": "Secure deletion with verification",
    "compliance_reasons": "Business records retention requirements"
  },
  "safeguards": {
    "technical": [
      "Encryption at rest (AES-256)",
      "Encryption in transit (TLS 1.3)",
      "Access controls and authentication",
      "Regular security audits"
    ],
    "organizational": [
      "Employee privacy training",
      "Privacy by design principles",
      "Incident response plan",
      "Regular privacy assessments"
    ]
  },
  "access_procedures": {
    "request_method": "Email privacy@company.ca or submit online form",
    "response_timeframe": "30 days",
    "fee_structure": "No fee for initial request"
  },
  "complaint_procedures": {
    "internal_process": "Contact privacy@company.ca with complaint details. We will investigate and respond within 30 days.",
    "opc_escalation_info": "If unsatisfied with our response, you may file a complaint with the Office of the Privacy Commissioner of Canada at www.priv.gc.ca"
  }
}
```

### 3.2 Consent Events Table Schema Changes

#### 3.2.1 New Columns

```sql
-- Migration: Add regulation support to consent_events table
-- File: backend/alembic/versions/YYYYMMDD_add_consent_regulation_support.py

ALTER TABLE consent_events
ADD COLUMN regulation_context TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN user_jurisdiction VARCHAR(10),
ADD COLUMN consent_mechanism VARCHAR(50) DEFAULT 'explicit_opt_in',
ADD COLUMN granular_permissions JSONB,
ADD COLUMN consent_evidence JSONB,
ADD COLUMN withdrawal_info JSONB,
ADD COLUMN age_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN identity_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN verification_metadata JSONB,
ADD COLUMN notice_provided_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN global_privacy_control_honored BOOLEAN DEFAULT FALSE,
ADD COLUMN do_not_sell_status BOOLEAN,
ADD COLUMN limit_sensitive_use_status BOOLEAN;

-- Add check constraint for consent_mechanism
ALTER TABLE consent_events
ADD CONSTRAINT check_consent_mechanism
CHECK (
  consent_mechanism IN (
    'explicit_opt_in', 'implied_consent', 'notice_only',
    'opt_out_honored', 'parental_consent'
  )
);

-- Create GIN index for JSONB columns
CREATE INDEX idx_consent_events_granular_permissions
ON consent_events USING GIN (granular_permissions);

CREATE INDEX idx_consent_events_consent_evidence
ON consent_events USING GIN (consent_evidence);

-- Create index on user_jurisdiction
CREATE INDEX idx_consent_events_jurisdiction
ON consent_events(user_jurisdiction);

-- Create index on regulation_context array
CREATE INDEX idx_consent_events_regulation_context
ON consent_events USING GIN (regulation_context);
```

#### 3.2.2 Complete Schema After Changes

```sql
CREATE TABLE consent_events (
    -- Existing columns
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL,
    user_id_hash VARCHAR(64) NOT NULL,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    policy_id UUID NOT NULL REFERENCES policies(id) ON DELETE CASCADE,
    policy_version INTEGER NOT NULL,
    purposes TEXT[] NOT NULL,
    data_types TEXT[] NOT NULL,
    retention_period VARCHAR(50),
    status VARCHAR(50) DEFAULT 'pending_anchor',
    proof_hash VARCHAR(64),
    blockchain_tx_id VARCHAR(255),
    merkle_path JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    anchored_at TIMESTAMP WITH TIME ZONE,
    revoked BOOLEAN DEFAULT FALSE,
    revoked_at TIMESTAMP WITH TIME ZONE,
    revocation_reason TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,

    -- NEW: Regulation context columns
    regulation_context TEXT[] DEFAULT ARRAY[]::TEXT[],
    user_jurisdiction VARCHAR(10),
    consent_mechanism VARCHAR(50) DEFAULT 'explicit_opt_in',

    -- NEW: Detailed permissions and evidence (JSONB)
    granular_permissions JSONB,
    consent_evidence JSONB,
    withdrawal_info JSONB,

    -- NEW: Verification flags
    age_verified BOOLEAN DEFAULT FALSE,
    identity_verified BOOLEAN DEFAULT FALSE,
    verification_metadata JSONB,

    -- NEW: CCPA-specific fields
    notice_provided_at TIMESTAMP WITH TIME ZONE,
    global_privacy_control_honored BOOLEAN DEFAULT FALSE,
    do_not_sell_status BOOLEAN,
    limit_sensitive_use_status BOOLEAN,

    -- Constraints
    CONSTRAINT check_consent_mechanism CHECK (
        consent_mechanism IN (
            'explicit_opt_in', 'implied_consent', 'notice_only',
            'opt_out_honored', 'parental_consent'
        )
    )
);
```

#### 3.2.3 JSONB Structure for Consent Fields

##### Granular Permissions Structure

```typescript
interface GranularPermissions {
  // Purpose-level permissions (GDPR/LGPD)
  purposes?: Record<string, boolean>;  // e.g., { "ml_training": true, "marketing": false }

  // Data type-level permissions
  data_types?: Record<string, boolean>;  // e.g., { "chat_messages": true, "location": false }

  // CCPA-specific
  ccpa?: {
    sale_opt_out: boolean;
    sharing_opt_out: boolean;
    sensitive_use_limited: boolean;
  };

  // GDPR-specific
  gdpr?: {
    explicit_consent_given: boolean;
    special_category_consent: boolean;
    automated_decision_consent: boolean;
  };

  // Retention choice (if user has option)
  retention_choice?: string;
}
```

**Example:**
```json
{
  "purposes": {
    "ml_training": true,
    "analytics": true,
    "marketing": false,
    "data_sharing": false
  },
  "data_types": {
    "chat_messages": true,
    "user_profile": true,
    "location_data": false
  },
  "ccpa": {
    "sale_opt_out": true,
    "sharing_opt_out": false,
    "sensitive_use_limited": true
  }
}
```

##### Consent Evidence Structure

```typescript
interface ConsentEvidence {
  // Text shown to user
  consent_text_shown: string;

  // How consent was collected
  method: 'checkbox' | 'toggle' | 'button' | 'signature' | 'voice' | 'api';

  // Technical details
  ip_address?: string;
  user_agent?: string;
  language: string;
  timestamp: string;  // ISO 8601

  // Form/modal version
  form_version?: string;
  modal_version?: string;

  // Source
  source: 'web' | 'mobile_app' | 'api' | 'voice' | 'paper';
  platform?: string;  // e.g., "iOS 16.0", "Chrome 120.0"

  // Geolocation at time of consent
  geolocation?: {
    country: string;
    region?: string;
    city?: string;
  };
}
```

**Example:**
```json
{
  "consent_text_shown": "I consent to Acme AI using my chat messages for machine learning training and product analytics. My data will be retained for 2 years.",
  "method": "checkbox",
  "ip_address": "203.0.113.42",
  "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
  "language": "en-US",
  "timestamp": "2025-11-05T14:30:00Z",
  "form_version": "v2.1.0",
  "modal_version": "sdk-1.5.0",
  "source": "web",
  "platform": "Chrome 120.0",
  "geolocation": {
    "country": "US",
    "region": "CA",
    "city": "San Francisco"
  }
}
```

##### Withdrawal Info Structure

```typescript
interface WithdrawalInfo {
  // When withdrawal was requested
  withdrawn_at: string;  // ISO 8601

  // How withdrawal was requested
  method: 'email' | 'web_form' | 'phone' | 'api' | 'mail';

  // When withdrawal becomes effective
  effective_date: string;  // ISO 8601

  // Scope of withdrawal
  scope: 'full' | 'partial';

  // If partial, which purposes withdrawn
  withdrawn_purposes?: string[];

  // Reason (optional)
  reason?: string;

  // Confirmation details
  confirmation_sent: boolean;
  confirmation_method?: 'email' | 'sms' | 'in_app';

  // Processing details
  processed_by?: string;
  processing_notes?: string;
}
```

**Example:**
```json
{
  "withdrawn_at": "2025-11-10T09:15:00Z",
  "method": "email",
  "effective_date": "2025-11-15T00:00:00Z",
  "scope": "partial",
  "withdrawn_purposes": ["marketing"],
  "reason": "No longer interested in marketing communications",
  "confirmation_sent": true,
  "confirmation_method": "email",
  "processed_by": "support@company.com",
  "processing_notes": "Partial withdrawal processed, marketing consent removed"
}
```

### 3.3 Migration Scripts

#### 3.3.1 Forward Migration

```python
# File: backend/alembic/versions/20251105_add_multi_regulation_support.py

"""Add multi-regulation policy support

Revision ID: 20251105_add_multi_reg
Revises: previous_revision_id
Create Date: 2025-11-05 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers
revision = '20251105_add_multi_reg'
down_revision = 'previous_revision_id'
branch_labels = None
depends_on = None


def upgrade():
    """Add columns and indexes for multi-regulation support"""

    # ===== POLICIES TABLE CHANGES =====
    print("Adding regulation support columns to policies table...")

    # Add new columns
    op.add_column('policies', sa.Column('regulation_type', sa.VARCHAR(20),
                  nullable=False, server_default='UNSPECIFIED'))
    op.add_column('policies', sa.Column('legal_basis', sa.VARCHAR(50), nullable=True))
    op.add_column('policies', sa.Column('is_sensitive_data', sa.Boolean(),
                  nullable=False, server_default='false'))
    op.add_column('policies', sa.Column('minimum_consent_age', sa.Integer(),
                  nullable=False, server_default='16'))
    op.add_column('policies', sa.Column('user_rights', postgresql.ARRAY(sa.Text()),
                  nullable=False, server_default="ARRAY['access', 'deletion']"))
    op.add_column('policies', sa.Column('applicable_jurisdictions',
                  postgresql.ARRAY(sa.Text()), nullable=False, server_default='ARRAY[]::TEXT[]'))
    op.add_column('policies', sa.Column('privacy_notice_url', sa.Text(), nullable=True))
    op.add_column('policies', sa.Column('privacy_contact_email', sa.Text(), nullable=True))
    op.add_column('policies', sa.Column('effective_date',
                  sa.TIMESTAMP(timezone=True), server_default=sa.text('NOW()')))
    op.add_column('policies', sa.Column('last_reviewed_date',
                  sa.TIMESTAMP(timezone=True), nullable=True))

    # Add JSONB columns for regulation-specific metadata
    op.add_column('policies', sa.Column('gdpr_metadata', postgresql.JSONB(), nullable=True))
    op.add_column('policies', sa.Column('ccpa_metadata', postgresql.JSONB(), nullable=True))
    op.add_column('policies', sa.Column('lgpd_metadata', postgresql.JSONB(), nullable=True))
    op.add_column('policies', sa.Column('pipeda_metadata', postgresql.JSONB(), nullable=True))
    op.add_column('policies', sa.Column('compliance_metadata', postgresql.JSONB(), nullable=True))

    # Add check constraints
    op.create_check_constraint(
        'check_regulation_type',
        'policies',
        "regulation_type IN ('GDPR', 'CCPA', 'CPRA', 'LGPD', 'PIPEDA', 'UNSPECIFIED')"
    )

    op.create_check_constraint(
        'check_legal_basis',
        'policies',
        """legal_basis IS NULL OR
           legal_basis IN ('consent', 'contract', 'legal_obligation',
                          'vital_interests', 'public_task', 'legitimate_interests')"""
    )

    # Create indexes
    op.create_index('idx_policies_regulation_type', 'policies', ['regulation_type'])
    op.create_index('idx_policies_jurisdictions', 'policies', ['applicable_jurisdictions'],
                    postgresql_using='gin')
    op.create_index('idx_policies_gdpr_metadata', 'policies', ['gdpr_metadata'],
                    postgresql_using='gin')
    op.create_index('idx_policies_ccpa_metadata', 'policies', ['ccpa_metadata'],
                    postgresql_using='gin')
    op.create_index('idx_policies_lgpd_metadata', 'policies', ['lgpd_metadata'],
                    postgresql_using='gin')
    op.create_index('idx_policies_pipeda_metadata', 'policies', ['pipeda_metadata'],
                    postgresql_using='gin')

    print("✓ Policies table updated")

    # ===== CONSENT_EVENTS TABLE CHANGES =====
    print("Adding regulation support columns to consent_events table...")

    # Add new columns
    op.add_column('consent_events', sa.Column('regulation_context',
                  postgresql.ARRAY(sa.Text()), nullable=False, server_default='ARRAY[]::TEXT[]'))
    op.add_column('consent_events', sa.Column('user_jurisdiction',
                  sa.VARCHAR(10), nullable=True))
    op.add_column('consent_events', sa.Column('consent_mechanism',
                  sa.VARCHAR(50), nullable=False, server_default='explicit_opt_in'))
    op.add_column('consent_events', sa.Column('granular_permissions',
                  postgresql.JSONB(), nullable=True))
    op.add_column('consent_events', sa.Column('consent_evidence',
                  postgresql.JSONB(), nullable=True))
    op.add_column('consent_events', sa.Column('withdrawal_info',
                  postgresql.JSONB(), nullable=True))
    op.add_column('consent_events', sa.Column('age_verified',
                  sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('consent_events', sa.Column('identity_verified',
                  sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('consent_events', sa.Column('verification_metadata',
                  postgresql.JSONB(), nullable=True))
    op.add_column('consent_events', sa.Column('notice_provided_at',
                  sa.TIMESTAMP(timezone=True), nullable=True))
    op.add_column('consent_events', sa.Column('global_privacy_control_honored',
                  sa.Boolean(), nullable=False, server_default='false'))
    op.add_column('consent_events', sa.Column('do_not_sell_status',
                  sa.Boolean(), nullable=True))
    op.add_column('consent_events', sa.Column('limit_sensitive_use_status',
                  sa.Boolean(), nullable=True))

    # Add check constraint
    op.create_check_constraint(
        'check_consent_mechanism',
        'consent_events',
        """consent_mechanism IN ('explicit_opt_in', 'implied_consent', 'notice_only',
                                 'opt_out_honored', 'parental_consent')"""
    )

    # Create indexes
    op.create_index('idx_consent_events_jurisdiction', 'consent_events',
                    ['user_jurisdiction'])
    op.create_index('idx_consent_events_regulation_context', 'consent_events',
                    ['regulation_context'], postgresql_using='gin')
    op.create_index('idx_consent_events_granular_permissions', 'consent_events',
                    ['granular_permissions'], postgresql_using='gin')
    op.create_index('idx_consent_events_consent_evidence', 'consent_events',
                    ['consent_evidence'], postgresql_using='gin')

    print("✓ Consent_events table updated")
    print("✓ Migration completed successfully!")


def downgrade():
    """Remove multi-regulation support columns and indexes"""

    print("Rolling back multi-regulation support...")

    # ===== CONSENT_EVENTS TABLE ROLLBACK =====
    print("Removing consent_events indexes...")
    op.drop_index('idx_consent_events_consent_evidence', table_name='consent_events')
    op.drop_index('idx_consent_events_granular_permissions', table_name='consent_events')
    op.drop_index('idx_consent_events_regulation_context', table_name='consent_events')
    op.drop_index('idx_consent_events_jurisdiction', table_name='consent_events')

    print("Removing consent_events constraints...")
    op.drop_constraint('check_consent_mechanism', 'consent_events', type_='check')

    print("Removing consent_events columns...")
    op.drop_column('consent_events', 'limit_sensitive_use_status')
    op.drop_column('consent_events', 'do_not_sell_status')
    op.drop_column('consent_events', 'global_privacy_control_honored')
    op.drop_column('consent_events', 'notice_provided_at')
    op.drop_column('consent_events', 'verification_metadata')
    op.drop_column('consent_events', 'identity_verified')
    op.drop_column('consent_events', 'age_verified')
    op.drop_column('consent_events', 'withdrawal_info')
    op.drop_column('consent_events', 'consent_evidence')
    op.drop_column('consent_events', 'granular_permissions')
    op.drop_column('consent_events', 'consent_mechanism')
    op.drop_column('consent_events', 'user_jurisdiction')
    op.drop_column('consent_events', 'regulation_context')

    print("✓ Consent_events table rolled back")

    # ===== POLICIES TABLE ROLLBACK =====
    print("Removing policies indexes...")
    op.drop_index('idx_policies_pipeda_metadata', table_name='policies')
    op.drop_index('idx_policies_lgpd_metadata', table_name='policies')
    op.drop_index('idx_policies_ccpa_metadata', table_name='policies')
    op.drop_index('idx_policies_gdpr_metadata', table_name='policies')
    op.drop_index('idx_policies_jurisdictions', table_name='policies')
    op.drop_index('idx_policies_regulation_type', table_name='policies')

    print("Removing policies constraints...")
    op.drop_constraint('check_legal_basis', 'policies', type_='check')
    op.drop_constraint('check_regulation_type', 'policies', type_='check')

    print("Removing policies columns...")
    op.drop_column('policies', 'compliance_metadata')
    op.drop_column('policies', 'pipeda_metadata')
    op.drop_column('policies', 'lgpd_metadata')
    op.drop_column('policies', 'ccpa_metadata')
    op.drop_column('policies', 'gdpr_metadata')
    op.drop_column('policies', 'last_reviewed_date')
    op.drop_column('policies', 'effective_date')
    op.drop_column('policies', 'privacy_contact_email')
    op.drop_column('policies', 'privacy_notice_url')
    op.drop_column('policies', 'applicable_jurisdictions')
    op.drop_column('policies', 'user_rights')
    op.drop_column('policies', 'minimum_consent_age')
    op.drop_column('policies', 'is_sensitive_data')
    op.drop_column('policies', 'legal_basis')
    op.drop_column('policies', 'regulation_type')

    print("✓ Policies table rolled back")
    print("✓ Rollback completed successfully!")
```

#### 3.3.2 Data Migration for Existing Policies

```python
# File: backend/scripts/migrate_existing_policies.py

"""
Script to migrate existing policies to new regulation-aware schema.
Run after database migration is complete.
"""

import asyncio
from app.db.database import get_supabase
from app.core.config import settings
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def migrate_existing_policies():
    """
    Migrate existing policies with regulation_type='UNSPECIFIED' to default CCPA
    since the original system had CCPA support (doNotSell toggle).

    This is a SUGGESTION only. Actual migration requires user review.
    """
    supabase = get_supabase()

    logger.info("Fetching policies with regulation_type='UNSPECIFIED'...")

    result = supabase.table('policies').select('*').eq('regulation_type', 'UNSPECIFIED').execute()

    policies = result.data
    logger.info(f"Found {len(policies)} policies requiring migration")

    if len(policies) == 0:
        logger.info("No policies to migrate. Exiting.")
        return

    logger.info("=" * 60)
    logger.info("MIGRATION STRATEGY:")
    logger.info("Existing policies will be flagged for manual review.")
    logger.info("Default suggestion: CCPA (since system had doNotSell toggle)")
    logger.info("=" * 60)

    # Create migration report
    migration_report = []

    for policy in policies:
        policy_info = {
            'id': policy['id'],
            'name': policy['name'],
            'company_id': policy['company_id'],
            'current_regulation': policy['regulation_type'],
            'suggested_regulation': 'CCPA',
            'reason': 'Original system had CCPA doNotSell toggle',
            'action_required': 'Manual review and confirmation needed'
        }
        migration_report.append(policy_info)

        logger.info(f"\nPolicy: {policy['name']}")
        logger.info(f"  ID: {policy['id']}")
        logger.info(f"  Suggested: CCPA")
        logger.info(f"  Action: Manual review required via dashboard")

    # Save migration report
    logger.info("\n" + "=" * 60)
    logger.info(f"Migration report generated for {len(migration_report)} policies")
    logger.info("Users must use the dashboard migration wizard to complete migration")
    logger.info("=" * 60)

    return migration_report


if __name__ == "__main__":
    asyncio.run(migrate_existing_policies())
```

### 3.4 Performance Considerations

#### 3.4.1 Index Strategy

**GIN Indexes for JSONB:**
- Fast querying of JSON structure
- Supports existence operators (`?`, `?&`, `?|`)
- Supports path operators (`@>`, `<@`)

**Example queries using indexes:**
```sql
-- Find all GDPR policies with cross-border transfers
SELECT * FROM policies
WHERE regulation_type = 'GDPR'
  AND gdpr_metadata @> '{"cross_border_transfers": {"enabled": true}}'::jsonb;

-- Find consents with specific purpose granted
SELECT * FROM consent_events
WHERE granular_permissions @> '{"purposes": {"ml_training": true}}'::jsonb;
```

#### 3.4.2 Query Optimization

**Avoid:**
```sql
-- Slow: Full table scan with JSON parsing
SELECT * FROM policies
WHERE gdpr_metadata->>'legal_basis' = 'consent';
```

**Prefer:**
```sql
-- Fast: Uses GIN index
SELECT * FROM policies
WHERE regulation_type = 'GDPR'  -- Index on regulation_type first
  AND gdpr_metadata @> '{"legal_basis": "consent"}'::jsonb;  -- Then GIN index
```

#### 3.4.3 Storage Estimates

**Per Policy:**
- Core columns: ~500 bytes
- JSONB metadata (average): ~2-5 KB per regulation
- Total per policy: ~2.5 KB - 5 KB

**Per Consent Event:**
- Core columns: ~300 bytes
- JSONB fields (average): ~1-3 KB
- Total per consent: ~1.3 KB - 3.3 KB

**Storage growth:**
- 10,000 policies: ~25-50 MB
- 1,000,000 consents: ~1.3-3.3 GB

**Indexes add ~30-50% overhead to table size.**

---

## 4. API Specification

### 4.1 Policy Endpoints

#### 4.1.1 Create Policy (Enhanced)

**Endpoint:** `POST /api/v1/policies`

**Request Headers:**
```
Authorization: Bearer {api_key}
Content-Type: application/json
```

**Request Body (GDPR Example):**
```json
{
  "name": "EU User Data Policy",
  "description": "Policy for collecting and processing EU user data in compliance with GDPR",
  "regulation_type": "GDPR",
  "purposes": ["ml_training", "analytics", "product_improvement"],
  "data_types": ["chat_messages", "user_profile", "usage_data"],
  "retention_period": "2_years",
  "legal_basis": "consent",
  "is_sensitive_data": false,
  "minimum_consent_age": 16,
  "user_rights": ["access", "deletion", "portability", "object", "restrict_processing"],
  "applicable_jurisdictions": ["EU", "EU-DE", "EU-FR", "EU-ES"],
  "privacy_notice_url": "https://example.com/privacy-notice",
  "privacy_contact_email": "privacy@example.com",
  "gdpr_metadata": {
    "cross_border_transfers": {
      "enabled": true,
      "mechanism": "standard_contractual_clauses",
      "destination_countries": ["US"],
      "safeguards": "EU Standard Contractual Clauses 2021",
      "scc_version": "EU SCC 2021"
    },
    "dpo_contact": {
      "required": true,
      "name": "Jane Smith",
      "email": "dpo@example.com"
    },
    "automated_decision_making": {
      "enabled": true,
      "description": "ML model for content recommendations",
      "opt_out_available": true
    }
  }
}
```

**Request Body (CCPA Example):**
```json
{
  "name": "California User Data Policy",
  "description": "Notice of collection for California residents under CCPA/CPRA",
  "regulation_type": "CCPA",
  "purposes": ["analytics", "product_improvement", "advertising"],
  "data_types": ["identifiers", "commercial_info", "internet_activity"],
  "retention_period": "2_years",
  "minimum_consent_age": 16,
  "user_rights": ["know", "delete", "correct", "opt_out_sale", "opt_out_sharing"],
  "applicable_jurisdictions": ["US-CA"],
  "privacy_notice_url": "https://example.com/ccpa-notice",
  "privacy_contact_email": "privacy@example.com",
  "ccpa_metadata": {
    "personal_info_categories": [
      "identifiers",
      "commercial_info",
      "internet_activity",
      "inferences"
    ],
    "sale_of_personal_info": {
      "is_sold": false
    },
    "sharing_for_ads": {
      "is_shared": true,
      "categories_shared": ["identifiers", "internet_activity"],
      "ad_partners": ["Google Ads", "Facebook Ads"]
    },
    "sensitive_personal_info": {
      "categories": [],
      "limited_use_only": true
    },
    "business_purposes": [
      "performing_services",
      "internal_research"
    ],
    "service_providers": [
      {
        "name": "AWS",
        "category": "Cloud Hosting",
        "pi_categories_disclosed": ["identifiers", "internet_activity"],
        "contract_type": "service_provider"
      }
    ],
    "do_not_sell_mechanism": {
      "webpage_url": "https://example.com/do-not-sell",
      "email_address": "privacy@example.com"
    },
    "gpc_honored": true
  }
}
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "company_id": "12345678-1234-1234-1234-123456789012",
  "name": "EU User Data Policy",
  "description": "Policy for collecting and processing EU user data in compliance with GDPR",
  "version": "1.0",
  "regulation_type": "GDPR",
  "purposes": ["ml_training", "analytics", "product_improvement"],
  "data_types": ["chat_messages", "user_profile", "usage_data"],
  "retention_period": "2_years",
  "legal_basis": "consent",
  "is_sensitive_data": false,
  "minimum_consent_age": 16,
  "user_rights": ["access", "deletion", "portability", "object", "restrict_processing"],
  "applicable_jurisdictions": ["EU", "EU-DE", "EU-FR", "EU-ES"],
  "privacy_notice_url": "https://example.com/privacy-notice",
  "privacy_contact_email": "privacy@example.com",
  "effective_date": "2025-11-05T10:00:00Z",
  "created_at": "2025-11-05T10:00:00Z",
  "updated_at": "2025-11-05T10:00:00Z",
  "is_active": true,
  "gdpr_metadata": {
    "cross_border_transfers": {
      "enabled": true,
      "mechanism": "standard_contractual_clauses",
      "destination_countries": ["US"],
      "safeguards": "EU Standard Contractual Clauses 2021",
      "scc_version": "EU SCC 2021"
    },
    "dpo_contact": {
      "required": true,
      "name": "Jane Smith",
      "email": "dpo@example.com"
    },
    "automated_decision_making": {
      "enabled": true,
      "description": "ML model for content recommendations",
      "opt_out_available": true
    }
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "ValidationError",
  "message": "Regulation-specific validation failed",
  "details": {
    "regulation_type": "GDPR",
    "errors": [
      {
        "field": "legal_basis",
        "message": "legal_basis is required for GDPR policies"
      },
      {
        "field": "minimum_consent_age",
        "message": "For GDPR, minimum_consent_age must be between 13 and 16"
      }
    ]
  }
}
```

#### 4.1.2 Get Policy by ID (Enhanced)

**Endpoint:** `GET /api/v1/policies/{policy_id}`

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "company_id": "12345678-1234-1234-1234-123456789012",
  "name": "EU User Data Policy",
  "regulation_type": "GDPR",
  "legal_basis": "consent",
  "is_sensitive_data": false,
  "minimum_consent_age": 16,
  "user_rights": ["access", "deletion", "portability"],
  "applicable_jurisdictions": ["EU"],
  "privacy_notice_url": "https://example.com/privacy-notice",
  "gdpr_metadata": { ... },
  "version": "1.0",
  "created_at": "2025-11-05T10:00:00Z",
  "is_active": true
}
```

#### 4.1.3 List Policies (Enhanced with Filtering)

**Endpoint:** `GET /api/v1/policies`

**Query Parameters:**
- `regulation_type` (optional): Filter by regulation (GDPR, CCPA, LGPD, PIPEDA)
- `jurisdiction` (optional): Filter by jurisdiction (EU, US-CA, BR, CA)
- `is_active` (optional): Filter by active status (true/false)
- `page` (optional): Page number (default: 1)
- `per_page` (optional): Items per page (default: 20)

**Example Request:**
```
GET /api/v1/policies?regulation_type=GDPR&jurisdiction=EU&is_active=true
```

**Response:**
```json
{
  "policies": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "EU User Data Policy",
      "regulation_type": "GDPR",
      "applicable_jurisdictions": ["EU"],
      "is_active": true,
      "created_at": "2025-11-05T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 1,
    "total_pages": 1
  }
}
```

### 4.2 New Geolocation Endpoint

#### 4.2.1 Detect Jurisdiction

**Endpoint:** `GET /api/v1/geolocation/detect`

**Purpose:** Auto-detect user's jurisdiction based on IP address for SDK.

**Request Headers:**
```
X-Client-IP: 203.0.113.42  (optional, falls back to request IP)
```

**Response:**
```json
{
  "jurisdiction": "US-CA",
  "regulation_recommended": "CCPA",
  "country": "US",
  "region": "CA",
  "city": "San Francisco",
  "confidence": "high"
}
```

**Jurisdiction Mapping:**
```
EU countries → regulation_recommended: "GDPR"
US-CA → regulation_recommended: "CCPA"
BR → regulation_recommended: "LGPD"
CA (Canada) → regulation_recommended: "PIPEDA"
Other → regulation_recommended: null (user chooses)
```

**Caching Strategy:**
- Cache jurisdiction by IP for 24 hours
- Use Redis or in-memory cache
- Cache key: `geo:{ip_hash}`

### 4.3 Enhanced Consent Endpoints

#### 4.3.1 Record Consent (Enhanced)

**Endpoint:** `POST /api/v1/consents`

**Request Body (GDPR Example):**
```json
{
  "user_id": "user_12345",
  "policy_id": "550e8400-e29b-41d4-a716-446655440000",
  "purposes": ["ml_training", "analytics"],
  "data_types": ["chat_messages", "user_profile"],
  "retention_period": "2_years",
  "user_jurisdiction": "EU-DE",
  "regulation_context": ["GDPR"],
  "consent_mechanism": "explicit_opt_in",
  "granular_permissions": {
    "purposes": {
      "ml_training": true,
      "analytics": true,
      "marketing": false
    },
    "data_types": {
      "chat_messages": true,
      "user_profile": true,
      "location_data": false
    },
    "gdpr": {
      "explicit_consent_given": true,
      "special_category_consent": false,
      "automated_decision_consent": true
    }
  },
  "consent_evidence": {
    "consent_text_shown": "I consent to Acme AI using my chat messages...",
    "method": "checkbox",
    "ip_address": "203.0.113.42",
    "user_agent": "Mozilla/5.0...",
    "language": "de-DE",
    "timestamp": "2025-11-05T14:30:00Z",
    "form_version": "v2.1.0",
    "source": "web",
    "geolocation": {
      "country": "DE",
      "region": "Berlin"
    }
  },
  "age_verified": true
}
```

**Request Body (CCPA Example):**
```json
{
  "user_id": "user_67890",
  "policy_id": "7a8e9400-e29b-41d4-a716-446655440001",
  "purposes": ["analytics", "advertising"],
  "data_types": ["identifiers", "internet_activity"],
  "retention_period": "2_years",
  "user_jurisdiction": "US-CA",
  "regulation_context": ["CCPA"],
  "consent_mechanism": "notice_only",
  "granular_permissions": {
    "ccpa": {
      "sale_opt_out": true,
      "sharing_opt_out": false,
      "sensitive_use_limited": false
    }
  },
  "consent_evidence": {
    "consent_text_shown": "Notice: We collect your personal information...",
    "method": "button",
    "ip_address": "198.51.100.42",
    "user_agent": "Mozilla/5.0...",
    "language": "en-US",
    "timestamp": "2025-11-05T14:30:00Z",
    "source": "web"
  },
  "notice_provided_at": "2025-11-05T14:30:00Z",
  "global_privacy_control_honored": true,
  "do_not_sell_status": true
}
```

**Response (201 Created):**
```json
{
  "consent_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "user_id": "user_12345",
  "policy_id": "550e8400-e29b-41d4-a716-446655440000",
  "regulation_context": ["GDPR"],
  "user_jurisdiction": "EU-DE",
  "consent_mechanism": "explicit_opt_in",
  "status": "pending_anchor",
  "proof_url": "https://tracebase.io/proof/a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "created_at": "2025-11-05T14:30:00Z"
}
```

### 4.4 Validation Rules by Regulation

#### 4.4.1 GDPR Validation

**Required Fields:**
- `regulation_type`: Must be "GDPR"
- `legal_basis`: Required, must be one of: consent, contract, legal_obligation, vital_interests, public_task, legitimate_interests
- `applicable_jurisdictions`: Must include at least one EU country code
- `user_rights`: Must include at least: access, deletion, portability
- `minimum_consent_age`: Must be between 13-16

**Conditional Requirements:**
- If `legal_basis = "legitimate_interests"`: `gdpr_metadata.legitimate_interest` must be provided
- If `is_sensitive_data = true`: `gdpr_metadata.special_category_details` must be provided
- If `gdpr_metadata.cross_border_transfers.enabled = true`: `mechanism` and `destination_countries` required

**Validation Example (Backend):**
```python
# File: backend/app/services/validation/gdpr_validator.py

from typing import Dict, List, Any
from pydantic import ValidationError

class GDPRPolicyValidator:
    """Validates GDPR-specific policy requirements"""

    EU_COUNTRIES = [
        'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
        'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
        'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'
    ]

    VALID_LEGAL_BASES = [
        'consent', 'contract', 'legal_obligation',
        'vital_interests', 'public_task', 'legitimate_interests'
    ]

    REQUIRED_USER_RIGHTS = ['access', 'deletion', 'portability']

    def validate(self, policy_data: Dict[str, Any]) -> List[str]:
        """
        Validate GDPR policy data.
        Returns list of error messages (empty if valid).
        """
        errors = []

        # Check legal_basis is provided
        if not policy_data.get('legal_basis'):
            errors.append("legal_basis is required for GDPR policies")
        elif policy_data['legal_basis'] not in self.VALID_LEGAL_BASES:
            errors.append(
                f"legal_basis must be one of: {', '.join(self.VALID_LEGAL_BASES)}"
            )

        # Check minimum_consent_age
        age = policy_data.get('minimum_consent_age', 16)
        if not (13 <= age <= 16):
            errors.append("For GDPR, minimum_consent_age must be between 13 and 16")

        # Check jurisdictions include at least one EU country
        jurisdictions = policy_data.get('applicable_jurisdictions', [])
        has_eu_jurisdiction = any(
            j.startswith('EU') or j in self.EU_COUNTRIES
            for j in jurisdictions
        )
        if not has_eu_jurisdiction:
            errors.append(
                "GDPR policies must include at least one EU jurisdiction"
            )

        # Check required user rights
        user_rights = policy_data.get('user_rights', [])
        missing_rights = [
            right for right in self.REQUIRED_USER_RIGHTS
            if right not in user_rights
        ]
        if missing_rights:
            errors.append(
                f"GDPR policies must include these user rights: {', '.join(missing_rights)}"
            )

        # Validate GDPR metadata
        gdpr_meta = policy_data.get('gdpr_metadata', {})

        # If legitimate interests, need justification
        if policy_data.get('legal_basis') == 'legitimate_interests':
            if not gdpr_meta.get('legitimate_interest'):
                errors.append(
                    "When legal_basis is 'legitimate_interests', gdpr_metadata.legitimate_interest is required"
                )

        # If sensitive data, need details
        if policy_data.get('is_sensitive_data'):
            if not gdpr_meta.get('special_category_details'):
                errors.append(
                    "When is_sensitive_data is true, gdpr_metadata.special_category_details is required"
                )

        # If cross-border transfers enabled, validate details
        transfers = gdpr_meta.get('cross_border_transfers', {})
        if transfers.get('enabled'):
            if not transfers.get('mechanism'):
                errors.append(
                    "Cross-border transfers require a transfer mechanism"
                )
            if not transfers.get('destination_countries'):
                errors.append(
                    "Cross-border transfers require destination_countries list"
                )

        return errors
```

#### 4.4.2 CCPA Validation

**Required Fields:**
- `regulation_type`: Must be "CCPA" or "CPRA"
- `applicable_jurisdictions`: Must include "US-CA"
- `user_rights`: Must include: know, delete, opt_out_sale
- `minimum_consent_age`: Must be 13 or higher
- `ccpa_metadata.personal_info_categories`: Required, at least one category
- `ccpa_metadata.business_purposes`: Required, at least one purpose
- `ccpa_metadata.do_not_sell_mechanism`: Required with webpage_url

**Conditional Requirements:**
- If `ccpa_metadata.sale_of_personal_info.is_sold = true`: Must provide categories_sold and third_parties
- If `ccpa_metadata.sharing_for_ads.is_shared = true`: Must provide categories_shared

**Validation Example:**
```python
# File: backend/app/services/validation/ccpa_validator.py

from typing import Dict, List, Any

class CCPAPolicyValidator:
    """Validates CCPA/CPRA-specific policy requirements"""

    VALID_PI_CATEGORIES = [
        'identifiers', 'commercial_info', 'biometric', 'internet_activity',
        'geolocation', 'sensory_data', 'professional_info', 'education_info',
        'inferences', 'protected_classifications', 'other'
    ]

    VALID_BUSINESS_PURPOSES = [
        'security', 'debugging', 'short_term_transient_use', 'performing_services',
        'internal_research', 'quality_verification', 'advertising_measurement'
    ]

    REQUIRED_USER_RIGHTS = ['know', 'delete', 'opt_out_sale']

    def validate(self, policy_data: Dict[str, Any]) -> List[str]:
        """
        Validate CCPA policy data.
        Returns list of error messages (empty if valid).
        """
        errors = []

        # Check applicable_jurisdictions includes US-CA
        jurisdictions = policy_data.get('applicable_jurisdictions', [])
        if 'US-CA' not in jurisdictions:
            errors.append("CCPA policies must include 'US-CA' jurisdiction")

        # Check minimum_consent_age
        age = policy_data.get('minimum_consent_age', 16)
        if age < 13:
            errors.append("For CCPA, minimum_consent_age must be at least 13")

        # Check required user rights
        user_rights = policy_data.get('user_rights', [])
        missing_rights = [
            right for right in self.REQUIRED_USER_RIGHTS
            if right not in user_rights
        ]
        if missing_rights:
            errors.append(
                f"CCPA policies must include these user rights: {', '.join(missing_rights)}"
            )

        # Validate CCPA metadata
        ccpa_meta = policy_data.get('ccpa_metadata', {})

        if not ccpa_meta:
            errors.append("ccpa_metadata is required for CCPA policies")
            return errors  # Can't validate further without metadata

        # Check personal_info_categories
        pi_categories = ccpa_meta.get('personal_info_categories', [])
        if not pi_categories:
            errors.append("ccpa_metadata.personal_info_categories is required")
        else:
            invalid_categories = [
                cat for cat in pi_categories
                if cat not in self.VALID_PI_CATEGORIES
            ]
            if invalid_categories:
                errors.append(
                    f"Invalid PI categories: {', '.join(invalid_categories)}"
                )

        # Check business_purposes
        business_purposes = ccpa_meta.get('business_purposes', [])
        if not business_purposes:
            errors.append("ccpa_metadata.business_purposes is required")

        # Check do_not_sell_mechanism
        dns_mechanism = ccpa_meta.get('do_not_sell_mechanism', {})
        if not dns_mechanism.get('webpage_url'):
            errors.append(
                "ccpa_metadata.do_not_sell_mechanism.webpage_url is required"
            )

        # If selling PI, validate sale details
        sale_info = ccpa_meta.get('sale_of_personal_info', {})
        if sale_info.get('is_sold'):
            if not sale_info.get('categories_sold'):
                errors.append(
                    "When is_sold is true, categories_sold is required"
                )
            if not sale_info.get('third_parties'):
                errors.append(
                    "When is_sold is true, third_parties list is required"
                )

        # If sharing for ads, validate sharing details
        sharing_info = ccpa_meta.get('sharing_for_ads', {})
        if sharing_info.get('is_shared'):
            if not sharing_info.get('categories_shared'):
                errors.append(
                    "When is_shared is true, categories_shared is required"
                )

        return errors
```

#### 4.4.3 LGPD Validation

**Required Fields:**
- `regulation_type`: Must be "LGPD"
- `legal_basis`: Required (similar to GDPR but with LGPD-specific bases)
- `applicable_jurisdictions`: Must include "BR"
- `user_rights`: Must include: access, deletion, portability, review_automated_decisions
- `minimum_consent_age`: Must be 13 or higher

**Validation Example:**
```python
# File: backend/app/services/validation/lgpd_validator.py

from typing import Dict, List, Any

class LGPDPolicyValidator:
    """Validates LGPD-specific policy requirements"""

    VALID_LEGAL_BASES = [
        'consent', 'legal_obligation', 'public_administration', 'research',
        'contract', 'judicial_process', 'life_health_protection',
        'credit_protection', 'legitimate_interest'
    ]

    REQUIRED_USER_RIGHTS = [
        'access', 'deletion', 'portability', 'review_automated_decisions'
    ]

    def validate(self, policy_data: Dict[str, Any]) -> List[str]:
        """Validate LGPD policy data"""
        errors = []

        # Check legal_basis
        if not policy_data.get('legal_basis'):
            errors.append("legal_basis is required for LGPD policies")
        elif policy_data['legal_basis'] not in self.VALID_LEGAL_BASES:
            errors.append(
                f"legal_basis must be one of: {', '.join(self.VALID_LEGAL_BASES)}"
            )

        # Check jurisdictions include BR
        jurisdictions = policy_data.get('applicable_jurisdictions', [])
        if 'BR' not in jurisdictions:
            errors.append("LGPD policies must include 'BR' jurisdiction")

        # Check minimum_consent_age
        age = policy_data.get('minimum_consent_age', 13)
        if age < 13:
            errors.append("For LGPD, minimum_consent_age must be at least 13")

        # Check required user rights
        user_rights = policy_data.get('user_rights', [])
        missing_rights = [
            right for right in self.REQUIRED_USER_RIGHTS
            if right not in user_rights
        ]
        if missing_rights:
            errors.append(
                f"LGPD policies must include these user rights: {', '.join(missing_rights)}"
            )

        # Validate LGPD metadata
        lgpd_meta = policy_data.get('lgpd_metadata', {})

        # If sensitive data, need specific consent
        if policy_data.get('is_sensitive_data'):
            sensitive_data = lgpd_meta.get('sensitive_data', {})
            if not sensitive_data.get('specific_consent_obtained'):
                errors.append(
                    "Sensitive data requires specific_consent_obtained = true"
                )
            if not sensitive_data.get('purpose'):
                errors.append(
                    "Sensitive data requires explicit purpose"
                )

        return errors
```

#### 4.4.4 PIPEDA Validation

**Required Fields:**
- `regulation_type`: Must be "PIPEDA"
- `applicable_jurisdictions`: Must include "CA" (Canada) or specific provinces
- `user_rights`: Must include: access, correction, challenge_compliance
- `minimum_consent_age`: Must be 13 or higher
- `pipeda_metadata.consent_type`: Required
- `pipeda_metadata.reasonable_purposes`: Required
- `pipeda_metadata.accountability`: Required

**Validation Example:**
```python
# File: backend/app/services/validation/pipeda_validator.py

from typing import Dict, List, Any

class PIPEDAPolicyValidator:
    """Validates PIPEDA-specific policy requirements"""

    VALID_CONSENT_TYPES = ['express', 'implied', 'opt_out']
    REQUIRED_USER_RIGHTS = ['access', 'correction', 'challenge_compliance']

    def validate(self, policy_data: Dict[str, Any]) -> List[str]:
        """Validate PIPEDA policy data"""
        errors = []

        # Check jurisdictions include CA (Canada)
        jurisdictions = policy_data.get('applicable_jurisdictions', [])
        has_canada = any(j.startswith('CA') for j in jurisdictions)
        if not has_canada:
            errors.append(
                "PIPEDA policies must include 'CA' or Canadian province jurisdiction"
            )

        # Check minimum_consent_age
        age = policy_data.get('minimum_consent_age', 13)
        if age < 13:
            errors.append("For PIPEDA, minimum_consent_age must be at least 13")

        # Check required user rights
        user_rights = policy_data.get('user_rights', [])
        missing_rights = [
            right for right in self.REQUIRED_USER_RIGHTS
            if right not in user_rights
        ]
        if missing_rights:
            errors.append(
                f"PIPEDA policies must include these user rights: {', '.join(missing_rights)}"
            )

        # Validate PIPEDA metadata
        pipeda_meta = policy_data.get('pipeda_metadata', {})

        if not pipeda_meta:
            errors.append("pipeda_metadata is required for PIPEDA policies")
            return errors

        # Check consent_type
        consent_type_data = pipeda_meta.get('consent_type', {})
        if not consent_type_data.get('type'):
            errors.append("pipeda_metadata.consent_type.type is required")
        elif consent_type_data['type'] not in self.VALID_CONSENT_TYPES:
            errors.append(
                f"consent_type must be one of: {', '.join(self.VALID_CONSENT_TYPES)}"
            )

        # Check reasonable_purposes
        if not pipeda_meta.get('reasonable_purposes'):
            errors.append("pipeda_metadata.reasonable_purposes is required")

        # Check accountability
        accountability = pipeda_meta.get('accountability', {})
        if not accountability.get('responsible_person'):
            errors.append(
                "pipeda_metadata.accountability.responsible_person is required"
            )
        if not accountability.get('contact_email'):
            errors.append(
                "pipeda_metadata.accountability.contact_email is required"
            )

        return errors
```

---

*[Note: Due to output length constraints, the spec continues in the next section. This is Part 1 of the comprehensive specification covering Executive Summary, Architecture, Database Schema, and API Specification. Part 2 will cover Frontend Implementation, SDK, Testing, Migration, Examples, and Implementation Plan.]*

---

## CONTINUATION MARKER

**This specification continues with the following sections:**
- Section 5: Frontend Implementation
- Section 6: SDK Implementation
- Section 7: Validation Rules (detailed)
- Section 8: Testing Strategy
- Section 9: Migration Strategy
- Section 10: Example Data
- Section 11: Implementation Plan
- Section 12: Documentation Requirements

**To view the complete specification, please see:**
`agent-os/specs/2025-11-05-multi-regulation-policy-support/spec-part2.md`


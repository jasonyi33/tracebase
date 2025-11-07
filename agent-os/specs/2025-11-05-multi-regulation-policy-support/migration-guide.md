# Policy Migration Guide

## Overview

This guide explains how to migrate existing policies from `UNSPECIFIED` regulation type to specific regulations (GDPR, CCPA, LGPD, or PIPEDA).

## What is Policy Migration?

When the multi-regulation support feature was introduced, all existing policies were automatically set to `regulation_type='UNSPECIFIED'` to maintain backward compatibility. Policy migration is the process of updating these policies to specify which privacy regulation they comply with.

## Why Migrate Your Policies?

Migrating your policies provides several benefits:

1. **Compliance**: Ensures your policies meet specific regulatory requirements
2. **Clarity**: Makes it clear which regulation applies to each policy
3. **Features**: Unlocks regulation-specific features and validations
4. **User Experience**: Provides appropriate consent modals for users based on their jurisdiction

## Important Notes

**Existing Consents**: Migration does NOT affect existing consents. All consents collected under your policies remain valid and will continue to work after migration.

**Reversibility**: While you can update policies after migration, you cannot change the `regulation_type` back to `UNSPECIFIED` once migrated. Choose carefully.

**Validation**: After migration, policies will be validated against regulation-specific requirements. Ensure you have all required information before migrating.

## Migration Process

### Step 1: Access the Migration Wizard

1. Navigate to the **Policies** page in your dashboard
2. If you have unmigrated policies, you'll see a banner at the top with the count of policies needing migration
3. Click **"Start Migration Wizard"** to begin

Alternatively, you can migrate policies individually by editing them and changing the regulation type.

### Step 2: Review Policies to Migrate

The migration wizard will display all policies with `regulation_type='UNSPECIFIED'`. For each policy, you'll see:

- Policy name and description
- Current purposes and data types
- Creation date

### Step 3: Select a Regulation

For each policy, select the appropriate regulation:

- **GDPR** (European Union) - For EU/EEA users
- **CCPA/CPRA** (California, United States) - For California residents
- **LGPD** (Brazil) - For Brazilian users
- **PIPEDA** (Canada) - For Canadian users

The wizard may provide recommendations based on your policy content, but you should verify the selection matches your actual use case.

### Step 4: Fill Required Fields

Each regulation has specific required fields:

#### GDPR Requirements

- **Legal Basis**: Choose from consent, contract, legal_obligation, vital_interests, public_task, or legitimate_interests
- **Applicable Jurisdictions**: At least one EU country (e.g., "EU", "EU-DE", "EU-FR")
- **User Rights**: Must include access, deletion, and portability at minimum
- **Minimum Consent Age**: 13-16 years (varies by EU country)

Optional fields:
- DPO Email
- Special category data handling
- Cross-border transfer mechanisms

#### CCPA Requirements

- **Personal Information Categories**: Select from 11 statutory categories
- **Business Purposes**: Describe purposes for using personal information
- **Do Not Sell Mechanism**: URL where users can opt out (required)
- **Applicable Jurisdictions**: Must include "US-CA"

Optional fields:
- Sale/sharing of personal information details
- Global Privacy Control (GPC) support

#### LGPD Requirements

- **Legal Basis**: Choose from 10 LGPD-specific legal bases
- **Applicable Jurisdictions**: Must include "BR"
- **User Rights**: Must include access, deletion, portability, and review_automated_decisions

Optional fields:
- Data Protection Officer (Encarregado) email
- Sensitive personal data handling
- International transfers

#### PIPEDA Requirements

- **Consent Type**: express, implied, or opt_out
- **Accountability**: Responsible person name and contact email
- **Reasonable Purposes**: Justification for data collection
- **Applicable Jurisdictions**: Must include "CA" or specific province

### Step 5: Review and Confirm

Before confirming migration:

1. Review the policy name and selected regulation
2. Verify all required fields are filled correctly
3. Check applicable jurisdictions match your user base
4. Read the confirmation message

### Step 6: Complete Migration

Click **"Confirm Migration"** to update the policy. The migration will:

1. Update the policy with the new regulation type
2. Validate all regulation-specific requirements
3. Create an audit log entry
4. Return an error if validation fails

If migration fails due to validation errors, you'll see specific error messages explaining what needs to be corrected.

### Step 7: Repeat for All Policies

Continue through the wizard for each unmigrated policy. You can skip policies and return to them later if needed.

## Choosing the Right Regulation

### When to Choose GDPR

- Your users are primarily in the European Union or European Economic Area
- You process personal data of EU residents
- You offer goods or services to EU residents
- Example: A SaaS product with EU customers

### When to Choose CCPA

- Your users are California residents
- You conduct business in California
- You sell personal information of California residents
- Example: An e-commerce site with California customers

### When to Choose LGPD

- Your users are in Brazil
- You process personal data of Brazilian individuals
- You offer products or services in Brazil
- Example: A mobile app targeting Brazilian market

### When to Choose PIPEDA

- Your users are in Canada
- You conduct commercial activities in Canada
- You collect personal information across provincial borders
- Example: A Canadian business with nationwide customers

## Common Questions

### Can I have policies with different regulations?

Yes! You can have separate policies for different regulations. For example, one GDPR policy for EU users and one CCPA policy for California users.

### What happens to existing consents after migration?

Nothing changes. Existing consents remain valid and associated with the updated policy. The consent records are not modified.

### Can I change the regulation type after migration?

No. Once a policy is migrated to a specific regulation, the `regulation_type` field cannot be changed. However, you can update other fields within the regulation's constraints.

### What if I'm not sure which regulation applies?

1. Consult with your legal team or privacy counsel
2. Consider your user base's primary location
3. Review the regulation summaries in the migration wizard
4. Start with the most comprehensive regulation (often GDPR) if unsure

### Can I migrate policies via API?

Yes. Use the `PUT /api/v1/policies/{id}` endpoint with the `regulation_type` field and required regulation-specific fields. The API will validate the migration.

### What if migration fails?

If migration fails, you'll receive detailed error messages explaining which required fields are missing or invalid. Correct the errors and try again.

### How do I know which policies still need migration?

The migration banner on the Policies page shows the count of unmigrated policies. The banner will disappear once all policies are migrated.

### Can I dismiss the migration banner?

Yes. Click the "Remind me later" or X button on the banner. It will be hidden for 7 days, then reappear if you still have unmigrated policies.

## Regulation Summaries

### GDPR (General Data Protection Regulation)

**Jurisdiction**: European Union, European Economic Area

**Key Principles**:
- Lawfulness, fairness, and transparency
- Purpose limitation
- Data minimization
- Accuracy
- Storage limitation
- Integrity and confidentiality

**User Rights**: Access, rectification, erasure, restriction, portability, objection

**Learn More**: [GDPR Official Text](https://gdpr-info.eu/)

### CCPA/CPRA (California Consumer Privacy Act)

**Jurisdiction**: California, United States

**Key Principles**:
- Notice-based model (inform consumers about data practices)
- Right to know what personal information is collected
- Right to delete personal information
- Right to opt out of sale/sharing

**User Rights**: Know, delete, opt out of sale, limit use of sensitive information

**Learn More**: [CCPA Official Site](https://oag.ca.gov/privacy/ccpa)

### LGPD (Lei Geral de Proteção de Dados)

**Jurisdiction**: Brazil

**Key Principles**:
- Transparency and consent
- Data subject rights
- Accountability and data protection by design
- Lawful processing

**User Rights**: Access, correction, deletion, portability, information about sharing

**Learn More**: [LGPD Official Text (Portuguese)](http://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)

### PIPEDA (Personal Information Protection and Electronic Documents Act)

**Jurisdiction**: Canada

**Key Principles** (10 Fair Information Principles):
1. Accountability
2. Identifying purposes
3. Consent
4. Limiting collection
5. Limiting use, disclosure, and retention
6. Accuracy
7. Safeguards
8. Openness
9. Individual access
10. Challenging compliance

**User Rights**: Access, correction, challenge compliance

**Learn More**: [PIPEDA Official Site](https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/)

## Troubleshooting

### Error: "Missing required field: legal_basis"

**Solution**: For GDPR and LGPD policies, you must select a legal basis. Choose the one that best describes why you're processing personal data.

### Error: "Applicable jurisdictions must include EU/US-CA/BR/CA"

**Solution**: Add the appropriate jurisdiction code to the applicable_jurisdictions field. Each regulation requires specific jurisdictions.

### Error: "Personal information categories required for CCPA"

**Solution**: For CCPA policies, select at least one of the 11 statutory personal information categories that your policy covers.

### Error: "Do Not Sell mechanism URL required"

**Solution**: CCPA requires a URL where users can opt out of the sale of their personal information. Provide a valid URL (e.g., https://example.com/do-not-sell).

## Audit Trail

All migrations are logged in the audit table with the following information:

- Policy ID
- Old regulation type (UNSPECIFIED)
- New regulation type (GDPR, CCPA, LGPD, PIPEDA)
- User who performed migration
- Timestamp of migration
- Complete migration data

This audit trail enables compliance reporting and rollback if necessary.

## Support

If you need help with migration:

1. Review this guide and the FAQ section
2. Check the in-app help tooltips in the migration wizard
3. Consult your legal or privacy team for regulation selection
4. Contact support for technical assistance

## Changelog

- **2025-11-06**: Initial migration guide created

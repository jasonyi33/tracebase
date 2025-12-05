# 📋 Policy Management Guide - Where Do Policy IDs Come From?

## 🎯 Quick Answer

**Policy IDs are created when you define a Consent Policy in the Policies dashboard.** Users don't need to manually enter Policy IDs anymore - they simply select from available policies in a dropdown.

---

## 🔄 Complete Flow

### 1. **Company Admin Creates a Policy**

Policies are created in the **Policies** dashboard at `/dashboard/policies`:

```
Dashboard → Policies → "Create Policy" Button
```

**What's in a Policy:**
- **Name**: E.g., "ML Training Policy", "Marketing Policy"
- **Description**: What the policy covers
- **Version**: E.g., "1.0", "2.0"
- **Available Purposes**: What you can do with the data
  - ML Training
  - Analytics
  - Product Improvement
  - Marketing
  - Research
- **Available Data Types**: What data you collect
  - Chat Messages
  - User Profile
  - Behavioral Data
  - Usage Statistics
  - Generated Content
- **Retention Periods**: How long you keep the data
  - 30 days, 90 days, 1 year, 2 years, 5 years

**Example Policy:**
```json
{
  "id": "7a20f37e-76df-4708-9fbe-a8a89fe99278",  ← This is the Policy ID!
  "name": "Default Consent Policy",
  "description": "Default policy for handling user consents including ML training, analytics, and product improvement purposes.",
  "version": "1.0",
  "available_purposes": ["ml_training", "analytics", "product_improvement"],
  "available_data_types": ["chat_messages", "user_profile", "usage_data"],
  "retention_periods": ["1_year", "2_years"],
  "is_active": true
}
```

### 2. **System Generates a UUID**

When you create a policy, the backend automatically generates a unique Policy ID (UUID):

```python
# Backend: app/api/v1/endpoints/policies.py
policy_id = str(uuid.uuid4())  # e.g., "7a20f37e-76df-4708-9fbe-a8a89fe99278"
```

This ID is **permanently associated** with that policy.

### 3. **Policy Appears in Dropdown**

When users record consent, they see a dropdown with all active policies:

```
┌─────────────────────────────────────────┐
│ Consent Policy *                        │
│ ┌─────────────────────────────────────┐ │
│ │ Select a policy...              ▼  │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ Dropdown shows:                         │
│ • Default Consent Policy (v1.0)         │
│ • Marketing Policy (v2.0)               │
│ • GDPR ML Training Policy (v1.0)        │
│ • CCPA Marketing Policy (v2.0)          │
└─────────────────────────────────────────┘
```

When you select a policy, the form **automatically populates** with that policy's purposes, data types, and retention periods.

---

## 🎨 New User Experience

### Before (Old Way - Manual Entry) ❌

```
User had to:
1. Go to Policies page
2. Find the policy they want
3. Copy the UUID manually
4. Go back to Consents page
5. Paste the UUID into a text field
```

**Problems:**
- ❌ Too many steps
- ❌ Error-prone (typos, wrong UUID)
- ❌ Confusing UX
- ❌ No context about what the policy contains

### After (New Way - Dropdown Selection) ✅

```
User simply:
1. Click "Record Consent"
2. Select policy from dropdown
3. Purposes & data types auto-fill
4. Submit!
```

**Benefits:**
- ✅ One-click selection
- ✅ See policy name & version
- ✅ See policy description
- ✅ Auto-populate form fields
- ✅ Can't select wrong policy
- ✅ Link to create new policy if needed

---

## 📊 Default Policies

The system comes with **default mock policies** for development:

### Policy 1: Default Consent Policy
```json
{
  "id": "7a20f37e-76df-4708-9fbe-a8a89fe99278",
  "name": "Default Consent Policy",
  "description": "Default policy for handling user consents including ML training, analytics, and product improvement purposes.",
  "available_purposes": ["ml_training", "analytics", "product_improvement"],
  "available_data_types": ["chat_messages", "user_profile", "usage_data"],
  "retention_periods": ["1_year", "2_years"]
}
```

### Policy 2: Marketing and Analytics Policy
```json
{
  "id": "41f602be-06c2-4f6e-8312-343d58ac2990",
  "name": "Marketing and Analytics Policy",
  "description": "Comprehensive policy covering marketing communications and detailed analytics tracking.",
  "available_purposes": ["marketing", "analytics", "data_sharing"],
  "available_data_types": ["user_profile", "usage_data", "location_data"],
  "retention_periods": ["2_years", "5_years"]
}
```

These appear automatically in the dropdown!

---

## 🔧 Technical Implementation

### Backend API

**List all policies:**
```bash
GET /api/v1/policies
Authorization: Bearer your_api_key
```

**Response:**
```json
{
  "data": [
    {
      "id": "7a20f37e-76df-4708-9fbe-a8a89fe99278",
      "name": "Default Consent Policy",
      "version": "1.0",
      "available_purposes": ["ml_training", "analytics"],
      "available_data_types": ["chat_messages"],
      "retention_periods": ["1_year", "2_years"],
      "is_active": true
    }
  ],
  "total": 1,
  "page": 1
}
```

### Frontend Integration

**Hook to fetch policies:**
```typescript
// frontend/src/hooks/usePolicies.ts
const { policies, isLoading } = usePolicies();

// Returns array of ConsentPolicy objects
// Automatically falls back to mock data if API fails
```

**Dropdown component:**
```typescript
// frontend/src/components/consent/CreateConsentModal.tsx
const activePolicies = policies.filter(p => p.is_active);

<select value={formData.policyId} onChange={handlePolicyChange}>
  <option value="">Select a policy...</option>
  {activePolicies.map((policy) => (
    <option key={policy.id} value={policy.id}>
      {policy.name} (v{policy.version})
    </option>
  ))}
</select>
```

**Auto-populate on selection:**
```typescript
const handlePolicyChange = (policyId: string) => {
  const selectedPolicy = policies.find(p => p.id === policyId);
  
  setFormData(prev => ({
    ...prev,
    policyId,
    // Auto-fill with policy's available options
    purposes: selectedPolicy?.available_purposes || [],
    dataTypes: selectedPolicy?.available_data_types || [],
    retentionPeriod: selectedPolicy?.retention_periods?.[0] || '2_years',
  }));
};
```

---

## 🎯 How to Create a New Policy

### Via UI (Recommended)

1. **Navigate to Policies page:**
   ```
   Dashboard → Policies
   ```

2. **Click "Create Policy" button**

3. **Fill in the form:**
   - Name: "My Custom Policy"
   - Description: "What this policy covers..."
   - Purposes: Select checkboxes
   - Data Types: Select checkboxes
   - Retention Period: Choose from dropdown

4. **Submit**
   - System generates Policy ID automatically
   - Policy appears in dropdown immediately

### Via API (Programmatic)

```bash
POST /api/v1/policies
Authorization: Bearer your_secret_key
Content-Type: application/json

{
  "name": "My Custom Policy",
  "description": "What this policy covers...",
  "available_purposes": ["ml_training", "analytics"],
  "available_data_types": ["chat_messages", "user_profile"],
  "retention_periods": ["1_year", "2_years"]
}
```

**Response:**
```json
{
  "id": "newly-generated-uuid-here",  ← New Policy ID!
  "name": "My Custom Policy",
  "version": "1.0",
  "is_active": true,
  "created_at": "2024-11-12T10:30:00Z"
}
```

---

## 🔍 Finding Existing Policy IDs

If you need to see Policy IDs for API integration:

### Method 1: Policies Dashboard

1. Go to `/dashboard/policies`
2. Click on any policy card
3. Policy details modal shows the full ID
4. Click to copy

### Method 2: Browser Console

```javascript
// Open DevTools Console (F12)
// The policies are loaded in the dropdown

// View all policies
console.table(
  window.__POLICIES__ || 
  JSON.parse(localStorage.getItem('policies') || '[]')
);

// Or inspect the dropdown element
document.querySelector('select[name="policyId"]').options
```

### Method 3: API Call

```bash
# List all policies with IDs
curl -H "Authorization: Bearer your_api_key" \
  http://localhost:8000/api/v1/policies | jq '.data[] | {id, name, version}'
```

**Output:**
```json
{
  "id": "7a20f37e-76df-4708-9fbe-a8a89fe99278",
  "name": "Default Consent Policy",
  "version": "1.0"
}
{
  "id": "41f602be-06c2-4f6e-8312-343d58ac2990",
  "name": "Marketing and Analytics Policy",
  "version": "2.0"
}
```

---

## 🎨 UI Improvements Made

### Enhanced Consent Modal

**Before:**
```
┌───────────────────────────┐
│ Policy ID                 │
│ ┌───────────────────────┐ │
│ │ 550e8400-e29b-41d4... │ │  ← Manual UUID entry
│ └───────────────────────┘ │
│ UUID of your consent      │
│ policy                    │
└───────────────────────────┘
```

**After:**
```
┌────────────────────────────────────────┐
│ Consent Policy *                       │
│ ┌────────────────────────────────────┐ │
│ │ Default Consent Policy (v1.0)   ▼ │ │  ← Dropdown
│ └────────────────────────────────────┘ │
│                                        │
│ ┌────────────────────────────────────┐ │
│ │ 💜 Default policy for handling     │ │  ← Description
│ │    user consents including ML      │ │
│ │    training, analytics...          │ │
│ └────────────────────────────────────┘ │
│                                        │
│ 💡 Choose a consent policy.            │
│    Create a new policy if needed.     │  ← Helpful link
└────────────────────────────────────────┘
```

### Auto-Population Feature

When you select a policy, the form automatically fills in:
- ✅ Available purposes (pre-checked)
- ✅ Available data types (pre-checked)
- ✅ Default retention period

**You can still customize** by checking/unchecking items!

---

## 🚀 Developer Workflow

### For Companies Using Tracebase

```
1. Setup Phase:
   ├─ Create consent policies in dashboard
   ├─ Define purposes, data types, retention
   └─ Policies get unique UUIDs

2. Integration Phase:
   ├─ Install SDK: npm install @tracebase/sdk
   ├─ Initialize with API key
   └─ SDK automatically fetches policies

3. Runtime:
   ├─ User grants consent via UI
   ├─ User selects policy from dropdown
   ├─ SDK records with policy_id
   └─ Blockchain proof generated
```

### For SDK Users

```typescript
import Tracebase from '@tracebase/sdk';

const tb = new Tracebase('tb_live_pk_your_key');

// SDK fetches available policies automatically
const policies = await tb.getPolicies();

// Show policies to user in your UI
policies.forEach(policy => {
  console.log(`${policy.name} - ${policy.id}`);
});

// Record consent with selected policy
await tb.recordConsent({
  userId: 'user_123',
  policyId: selectedPolicy.id,  // From dropdown
  purposes: selectedPurposes,
  dataTypes: selectedDataTypes
});
```

---

## 📚 Related Documentation

- **Creating Policies**: See `frontend/src/pages/Policies.tsx`
- **Policy API**: See `backend/app/api/v1/endpoints/policies.py`
- **Policy Hook**: See `frontend/src/hooks/usePolicies.ts`
- **Consent Flow**: See `CONSENT_FLOW_GUIDE.md`

---

## ✅ Summary

**Where do Policy IDs come from?**
1. **Admins create policies** in the Policies dashboard
2. **System generates UUIDs** automatically
3. **Policies appear in dropdown** for consent recording
4. **Users select, not type** the policy ID
5. **Form auto-populates** with policy details

**Key Benefits:**
- ✅ No manual UUID entry
- ✅ Can't select wrong policy
- ✅ See policy details inline
- ✅ Auto-populate form fields
- ✅ Link to create new policies
- ✅ Better user experience

**The new flow is live and ready to test!** 🎉

Open http://localhost:5174/dashboard/consents and click "Record Consent" to see it in action!

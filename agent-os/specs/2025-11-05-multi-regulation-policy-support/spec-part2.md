# Multi-Regulation Policy Support - Technical Specification (Part 2)

**Continued from spec.md**

---

## 5. Frontend Implementation

### 5.1 Regulation Selection Wizard

#### 5.1.1 Wizard Flow

The wizard guides users through selecting the appropriate regulation for their policy.

**Step 1: Jurisdiction Selection**
```
┌─────────────────────────────────────────────────────────────┐
│  Create New Privacy Policy                                   │
│─────────────────────────────────────────────────────────────│
│                                                              │
│  Where are your users primarily located?                    │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  🇪🇺  European Union                                   │  │
│  │     GDPR (General Data Protection Regulation)         │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  🇺🇸  California, United States                        │  │
│  │     CCPA/CPRA (California Consumer Privacy Act)       │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  🇧🇷  Brazil                                           │  │
│  │     LGPD (Lei Geral de Proteção de Dados)            │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  🇨🇦  Canada                                           │  │
│  │     PIPEDA (Personal Information Protection Act)      │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  🌍  Other / Multiple Regions                         │  │
│  │     Choose your regulation manually                   │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│                                        [Cancel]  [Continue] │
└─────────────────────────────────────────────────────────────┘
```

**Step 2: Regulation Confirmation + Info**

After user selects jurisdiction, show confirmation with regulation details:

```
┌─────────────────────────────────────────────────────────────┐
│  ← Back    Create GDPR Policy                                │
│─────────────────────────────────────────────────────────────│
│                                                              │
│  You've selected: European Union (GDPR)                     │
│                                                              │
│  ℹ️  What you need to know about GDPR:                       │
│                                                              │
│  ✓ Legal Basis Required                                     │
│    You must specify a legal basis for data processing       │
│    (consent, contract, legitimate interests, etc.)          │
│                                                              │
│  ✓ Data Subject Rights                                      │
│    Must support: Access, Erasure, Portability, Object       │
│                                                              │
│  ✓ Age Requirements                                         │
│    Minimum consent age: 13-16 (varies by EU member state)   │
│                                                              │
│  ✓ Cross-Border Transfers                                   │
│    If transferring data outside EU, you'll need to          │
│    specify transfer mechanisms (SCCs, adequacy, etc.)       │
│                                                              │
│  📚 Learn more about GDPR compliance                        │
│                                                              │
│                            [Cancel]  [Start Creating Policy] │
└─────────────────────────────────────────────────────────────┘
```

#### 5.1.2 Component Implementation

**File:** `frontend/src/components/policies/RegulationWizard.tsx`

```typescript
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Info, ChevronRight } from 'lucide-react';

interface RegulationOption {
  id: string;
  name: string;
  code: 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA';
  jurisdiction: string;
  flag: string;
  description: string;
  requirements: string[];
  learnMoreUrl: string;
}

const REGULATION_OPTIONS: RegulationOption[] = [
  {
    id: 'gdpr',
    name: 'GDPR',
    code: 'GDPR',
    jurisdiction: 'European Union',
    flag: '🇪🇺',
    description: 'General Data Protection Regulation',
    requirements: [
      'Legal basis required for data processing',
      'Must support data subject rights (access, erasure, portability)',
      'Age of consent: 13-16 (varies by member state)',
      'Cross-border transfer mechanisms required for non-EU transfers',
      'DPO required for certain organizations'
    ],
    learnMoreUrl: 'https://docs.tracebase.io/gdpr'
  },
  {
    id: 'ccpa',
    name: 'CCPA/CPRA',
    code: 'CCPA',
    jurisdiction: 'California, United States',
    flag: '🇺🇸',
    description: 'California Consumer Privacy Act',
    requirements: [
      'Notice-based (not consent-based) model',
      'Must provide "Do Not Sell My Personal Information" opt-out',
      'Must honor Global Privacy Control (GPC) signals',
      'Minors 13-16 require opt-IN for sale of personal information',
      'Must categorize data into 11 statutory PI categories',
      'Must distinguish business vs commercial purposes'
    ],
    learnMoreUrl: 'https://docs.tracebase.io/ccpa'
  },
  {
    id: 'lgpd',
    name: 'LGPD',
    code: 'LGPD',
    jurisdiction: 'Brazil',
    flag: '🇧🇷',
    description: 'Lei Geral de Proteção de Dados',
    requirements: [
      'Legal basis required (similar to GDPR with Brazilian additions)',
      'Must support data subject rights',
      'Minimum consent age: 13 years',
      'Data Protection Officer (Encarregado) required for some organizations',
      'International transfer mechanisms required for data leaving Brazil'
    ],
    learnMoreUrl: 'https://docs.tracebase.io/lgpd'
  },
  {
    id: 'pipeda',
    name: 'PIPEDA',
    code: 'PIPEDA',
    jurisdiction: 'Canada',
    flag: '🇨🇦',
    description: 'Personal Information Protection and Electronic Documents Act',
    requirements: [
      'Consent-based model (express or implied)',
      'Must follow 10 Fair Information Principles',
      'Accountability principle - organization is responsible',
      'Minimum meaningful consent age: 13 years',
      'Must provide access and correction rights'
    ],
    learnMoreUrl: 'https://docs.tracebase.io/pipeda'
  }
];

interface RegulationWizardProps {
  onComplete: (regulation: 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA') => void;
  onCancel: () => void;
}

export const RegulationWizard: React.FC<RegulationWizardProps> = ({
  onComplete,
  onCancel
}) => {
  const [step, setStep] = useState<'select' | 'confirm'>('select');
  const [selectedRegulation, setSelectedRegulation] = useState<RegulationOption | null>(null);

  const handleSelectRegulation = (regulation: RegulationOption) => {
    setSelectedRegulation(regulation);
    setStep('confirm');
  };

  const handleConfirm = () => {
    if (selectedRegulation) {
      onComplete(selectedRegulation.code);
    }
  };

  const handleBack = () => {
    setStep('select');
    setSelectedRegulation(null);
  };

  if (step === 'select') {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Create New Privacy Policy</h2>
          <p className="text-gray-600">
            Select the privacy regulation that applies to your users
          </p>
        </div>

        <div className="space-y-4">
          {REGULATION_OPTIONS.map((regulation) => (
            <motion.button
              key={regulation.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelectRegulation(regulation)}
              className="w-full p-6 border-2 border-gray-200 rounded-lg hover:border-indigo-500 transition-colors text-left"
            >
              <div className="flex items-start gap-4">
                <span className="text-4xl">{regulation.flag}</span>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">
                    {regulation.jurisdiction}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {regulation.name} ({regulation.description})
                  </p>
                </div>
                <ChevronRight className="text-gray-400" />
              </div>
            </motion.button>
          ))}

          <button
            onClick={() => {
              // TODO: Implement custom regulation selection
              alert('Custom regulation selection coming soon');
            }}
            className="w-full p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors text-left"
          >
            <div className="flex items-start gap-4">
              <Globe className="text-gray-400 w-10 h-10" />
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-1">
                  Other / Multiple Regions
                </h3>
                <p className="text-sm text-gray-600">
                  Choose your regulation manually or create custom policy
                </p>
              </div>
              <ChevronRight className="text-gray-400" />
            </div>
          </button>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={onCancel}
            className="px-6 py-2 text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Confirmation step
  if (step === 'confirm' && selectedRegulation) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="mb-8">
          <button
            onClick={handleBack}
            className="text-indigo-600 hover:text-indigo-700 mb-4 flex items-center gap-2"
          >
            ← Back
          </button>
          <h2 className="text-2xl font-bold mb-2">
            Create {selectedRegulation.name} Policy
          </h2>
          <p className="text-gray-600">
            You've selected: {selectedRegulation.jurisdiction}
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <div className="flex items-start gap-3 mb-4">
            <Info className="text-blue-600 w-6 h-6 mt-1" />
            <div>
              <h3 className="font-semibold text-lg mb-2">
                What you need to know about {selectedRegulation.name}
              </h3>
            </div>
          </div>

          <ul className="space-y-3">
            {selectedRegulation.requirements.map((req, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="text-green-600 font-bold mt-1">✓</span>
                <span className="text-gray-700">{req}</span>
              </li>
            ))}
          </ul>

          <a
            href={selectedRegulation.learnMoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-blue-600 hover:text-blue-700"
          >
            📚 Learn more about {selectedRegulation.name} compliance →
          </a>
        </div>

        <div className="flex justify-end gap-4">
          <button
            onClick={onCancel}
            className="px-6 py-2 text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Start Creating Policy
          </button>
        </div>
      </div>
    );
  }

  return null;
};
```

### 5.2 Dynamic Policy Form

#### 5.2.1 Form Structure

The policy form adapts based on the selected regulation type:

**Common Fields (All Regulations):**
- Policy Name
- Description
- Purposes (multi-select)
- Data Types (multi-select)
- Retention Period
- Privacy Notice URL
- Privacy Contact Email

**Advanced Settings (Regulation-Specific, Collapsible):**
- GDPR: Legal basis, DPO contact, cross-border transfers, special category data
- CCPA: PI categories, sale status, service providers, "Do Not Sell" link
- LGPD: Legal basis, sensitive data, international transfers, ANPD requirements
- PIPEDA: Consent type, accountability, reasonable purposes

#### 5.2.2 Form Component

**File:** `frontend/src/components/policies/PolicyForm.tsx`

```typescript
import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { RegulationType } from '../../types';

interface PolicyFormProps {
  regulationType: RegulationType;
  initialData?: Partial<PolicyFormData>;
  onSubmit: (data: PolicyFormData) => Promise<void>;
  onCancel: () => void;
}

interface PolicyFormData {
  name: string;
  description: string;
  regulation_type: RegulationType;
  purposes: string[];
  data_types: string[];
  retention_period: string;
  privacy_notice_url: string;
  privacy_contact_email: string;

  // Regulation-specific
  legal_basis?: string;
  minimum_consent_age?: number;
  is_sensitive_data?: boolean;

  // JSONB metadata
  gdpr_metadata?: any;
  ccpa_metadata?: any;
  lgpd_metadata?: any;
  pipeda_metadata?: any;
}

export const PolicyForm: React.FC<PolicyFormProps> = ({
  regulationType,
  initialData,
  onSubmit,
  onCancel
}) => {
  const [formData, setFormData] = useState<PolicyFormData>({
    name: '',
    description: '',
    regulation_type: regulationType,
    purposes: [],
    data_types: [],
    retention_period: '2_years',
    privacy_notice_url: '',
    privacy_contact_email: '',
    minimum_consent_age: getDefaultConsentAge(regulationType),
    ...initialData
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Purpose options (same across all regulations)
  const purposeOptions = [
    { value: 'ml_training', label: 'Machine Learning Training' },
    { value: 'analytics', label: 'Product Analytics' },
    { value: 'product_improvement', label: 'Product Improvement' },
    { value: 'marketing', label: 'Marketing Communications' },
    { value: 'advertising', label: 'Advertising' },
    { value: 'research', label: 'Research & Development' },
    { value: 'security', label: 'Security & Fraud Prevention' }
  ];

  // Data type options
  const dataTypeOptions = [
    { value: 'chat_messages', label: 'Chat Messages' },
    { value: 'user_profile', label: 'User Profile Data' },
    { value: 'usage_data', label: 'Usage & Interaction Data' },
    { value: 'location_data', label: 'Location Data' },
    { value: 'device_info', label: 'Device Information' },
    { value: 'behavioral_data', label: 'Behavioral Data' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    const validationErrors = validateForm(formData, regulationType);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      setErrors({ submit: 'Failed to create policy. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePurpose = (purpose: string) => {
    setFormData(prev => ({
      ...prev,
      purposes: prev.purposes.includes(purpose)
        ? prev.purposes.filter(p => p !== purpose)
        : [...prev.purposes, purpose]
    }));
  };

  const toggleDataType = (dataType: string) => {
    setFormData(prev => ({
      ...prev,
      data_types: prev.data_types.includes(dataType)
        ? prev.data_types.filter(d => d !== dataType)
        : [...prev.data_types, dataType]
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold mb-2">
          Create {regulationType} Policy
        </h2>
        <p className="text-gray-600">
          Define how you collect and use data from your users
        </p>
      </div>

      {/* Basic Information Section */}
      <div className="bg-white border rounded-lg p-6 space-y-6">
        <h3 className="text-lg font-semibold">Basic Information</h3>

        {/* Policy Name */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Policy Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g., EU User Data Policy"
            required
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            rows={3}
            placeholder="Explain what this policy covers and why you collect this data"
            required
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description}</p>
          )}
        </div>

        {/* Purposes */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Data Collection Purposes *
          </label>
          <p className="text-sm text-gray-600 mb-3">
            Select all purposes for which you collect user data
          </p>
          <div className="grid grid-cols-2 gap-3">
            {purposeOptions.map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={formData.purposes.includes(option.value)}
                  onChange={() => togglePurpose(option.value)}
                  className="w-5 h-5 text-indigo-600 rounded"
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </div>
          {errors.purposes && (
            <p className="mt-2 text-sm text-red-600">{errors.purposes}</p>
          )}
        </div>

        {/* Data Types */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Data Types Collected *
          </label>
          <p className="text-sm text-gray-600 mb-3">
            Select all types of data you collect
          </p>
          <div className="grid grid-cols-2 gap-3">
            {dataTypeOptions.map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={formData.data_types.includes(option.value)}
                  onChange={() => toggleDataType(option.value)}
                  className="w-5 h-5 text-indigo-600 rounded"
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </div>
          {errors.data_types && (
            <p className="mt-2 text-sm text-red-600">{errors.data_types}</p>
          )}
        </div>

        {/* Retention Period */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Data Retention Period *
          </label>
          <select
            value={formData.retention_period}
            onChange={(e) => setFormData({ ...formData, retention_period: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            required
          >
            <option value="30_days">30 Days</option>
            <option value="90_days">90 Days</option>
            <option value="1_year">1 Year</option>
            <option value="2_years">2 Years</option>
            <option value="5_years">5 Years</option>
            <option value="indefinite">Indefinite (while account active)</option>
          </select>
        </div>

        {/* Privacy Notice URL */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Privacy Notice URL *
          </label>
          <input
            type="url"
            value={formData.privacy_notice_url}
            onChange={(e) => setFormData({ ...formData, privacy_notice_url: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="https://example.com/privacy"
            required
          />
          {errors.privacy_notice_url && (
            <p className="mt-1 text-sm text-red-600">{errors.privacy_notice_url}</p>
          )}
        </div>

        {/* Privacy Contact Email */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Privacy Contact Email *
          </label>
          <input
            type="email"
            value={formData.privacy_contact_email}
            onChange={(e) => setFormData({ ...formData, privacy_contact_email: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="privacy@example.com"
            required
          />
          {errors.privacy_contact_email && (
            <p className="mt-1 text-sm text-red-600">{errors.privacy_contact_email}</p>
          )}
        </div>
      </div>

      {/* Advanced Settings (Regulation-Specific) */}
      <div className="bg-white border rounded-lg">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50"
        >
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold">
              Advanced Settings ({regulationType})
            </h3>
            <span className="text-sm text-gray-600">
              Required for compliance
            </span>
          </div>
          {showAdvanced ? <ChevronUp /> : <ChevronDown />}
        </button>

        {showAdvanced && (
          <div className="px-6 pb-6 space-y-6 border-t">
            {renderRegulationSpecificFields(regulationType, formData, setFormData, errors)}
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 text-gray-600 hover:text-gray-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Creating...' : 'Create Policy'}
        </button>
      </div>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          {errors.submit}
        </div>
      )}
    </form>
  );
};

// Helper functions
function getDefaultConsentAge(regulationType: RegulationType): number {
  switch (regulationType) {
    case 'GDPR':
      return 16;
    case 'CCPA':
    case 'LGPD':
    case 'PIPEDA':
      return 13;
    default:
      return 16;
  }
}

function validateForm(data: PolicyFormData, regulationType: RegulationType): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.name || data.name.length < 3) {
    errors.name = 'Policy name must be at least 3 characters';
  }

  if (!data.description || data.description.length < 10) {
    errors.description = 'Description must be at least 10 characters';
  }

  if (data.purposes.length === 0) {
    errors.purposes = 'Select at least one purpose';
  }

  if (data.data_types.length === 0) {
    errors.data_types = 'Select at least one data type';
  }

  // Regulation-specific validation
  if (regulationType === 'GDPR' && !data.legal_basis) {
    errors.legal_basis = 'Legal basis is required for GDPR policies';
  }

  if (regulationType === 'CCPA' && !data.ccpa_metadata?.personal_info_categories) {
    errors.ccpa_metadata = 'Personal information categories are required for CCPA';
  }

  return errors;
}

function renderRegulationSpecificFields(
  regulationType: RegulationType,
  formData: PolicyFormData,
  setFormData: (data: PolicyFormData) => void,
  errors: Record<string, string>
) {
  switch (regulationType) {
    case 'GDPR':
      return <GDPRFields formData={formData} setFormData={setFormData} errors={errors} />;
    case 'CCPA':
      return <CCPAFields formData={formData} setFormData={setFormData} errors={errors} />;
    case 'LGPD':
      return <LGPDFields formData={formData} setFormData={setFormData} errors={errors} />;
    case 'PIPEDA':
      return <PIPEDAFields formData={formData} setFormData={setFormData} errors={errors} />;
    default:
      return null;
  }
}

// Regulation-specific field components
const GDPRFields: React.FC<any> = ({ formData, setFormData, errors }) => (
  <div className="space-y-6 pt-6">
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
      <Info className="text-blue-600 w-5 h-5 mt-0.5" />
      <div className="text-sm text-blue-800">
        GDPR requires you to specify a legal basis for data processing and support
        specific data subject rights.
      </div>
    </div>

    {/* Legal Basis */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Legal Basis for Processing *
      </label>
      <select
        value={formData.legal_basis || ''}
        onChange={(e) => setFormData({ ...formData, legal_basis: e.target.value })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        required
      >
        <option value="">Select legal basis...</option>
        <option value="consent">Consent - User has given explicit consent</option>
        <option value="contract">Contract - Necessary for contract performance</option>
        <option value="legal_obligation">Legal Obligation - Required by law</option>
        <option value="vital_interests">Vital Interests - Protect life/health</option>
        <option value="public_task">Public Task - Public interest task</option>
        <option value="legitimate_interests">Legitimate Interests - Business interests (requires balancing test)</option>
      </select>
      {errors.legal_basis && (
        <p className="mt-1 text-sm text-red-600">{errors.legal_basis}</p>
      )}
      {formData.legal_basis === 'legitimate_interests' && (
        <p className="mt-2 text-sm text-amber-700 bg-amber-50 p-3 rounded">
          ⚠️ When using legitimate interests, you must conduct and document a balancing test
          showing your interests don't override the rights and freedoms of data subjects.
        </p>
      )}
    </div>

    {/* Special Category Data */}
    <div>
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={formData.is_sensitive_data || false}
          onChange={(e) => setFormData({ ...formData, is_sensitive_data: e.target.checked })}
          className="w-5 h-5 text-indigo-600 rounded"
        />
        <div>
          <span className="font-medium">This policy covers special category data</span>
          <p className="text-sm text-gray-600">
            Health, biometric, racial/ethnic origin, religious beliefs, etc.
          </p>
        </div>
      </label>
      {formData.is_sensitive_data && (
        <div className="mt-3 ml-8 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm">
          ⚠️ Processing special category data requires explicit consent or another
          specific legal basis under Article 9 GDPR. Additional safeguards may be required.
        </div>
      )}
    </div>

    {/* Minimum Consent Age */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Minimum Age for Consent
      </label>
      <select
        value={formData.minimum_consent_age || 16}
        onChange={(e) => setFormData({ ...formData, minimum_consent_age: parseInt(e.target.value) })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
      >
        <option value={13}>13 years</option>
        <option value={14}>14 years</option>
        <option value={15}>15 years</option>
        <option value={16}>16 years (default)</option>
      </select>
      <p className="mt-1 text-sm text-gray-600">
        Age of consent varies by EU member state (13-16 years). Check requirements for your target countries.
      </p>
    </div>

    {/* DPO Contact */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Data Protection Officer (DPO) Email
      </label>
      <input
        type="email"
        value={formData.gdpr_metadata?.dpo_contact?.email || ''}
        onChange={(e) => setFormData({
          ...formData,
          gdpr_metadata: {
            ...formData.gdpr_metadata,
            dpo_contact: {
              ...formData.gdpr_metadata?.dpo_contact,
              email: e.target.value
            }
          }
        })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        placeholder="dpo@example.com (if applicable)"
      />
      <p className="mt-1 text-sm text-gray-600">
        Required for public authorities and large-scale processing of sensitive data
      </p>
    </div>

    {/* Cross-Border Transfers */}
    <div>
      <label className="flex items-center gap-3 cursor-pointer mb-3">
        <input
          type="checkbox"
          checked={formData.gdpr_metadata?.cross_border_transfers?.enabled || false}
          onChange={(e) => setFormData({
            ...formData,
            gdpr_metadata: {
              ...formData.gdpr_metadata,
              cross_border_transfers: {
                ...formData.gdpr_metadata?.cross_border_transfers,
                enabled: e.target.checked
              }
            }
          })}
          className="w-5 h-5 text-indigo-600 rounded"
        />
        <span className="font-medium">Data is transferred outside the EU</span>
      </label>

      {formData.gdpr_metadata?.cross_border_transfers?.enabled && (
        <div className="ml-8 space-y-4 p-4 border rounded-lg bg-gray-50">
          <div>
            <label className="block text-sm font-medium mb-2">
              Transfer Mechanism *
            </label>
            <select
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={formData.gdpr_metadata?.cross_border_transfers?.mechanism || ''}
              onChange={(e) => setFormData({
                ...formData,
                gdpr_metadata: {
                  ...formData.gdpr_metadata,
                  cross_border_transfers: {
                    ...formData.gdpr_metadata?.cross_border_transfers,
                    mechanism: e.target.value
                  }
                }
              })}
            >
              <option value="">Select mechanism...</option>
              <option value="adequacy_decision">Adequacy Decision</option>
              <option value="standard_contractual_clauses">Standard Contractual Clauses (SCCs)</option>
              <option value="binding_corporate_rules">Binding Corporate Rules (BCRs)</option>
              <option value="derogations">Derogations (specific situations)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Destination Countries
            </label>
            <input
              type="text"
              placeholder="e.g., US, UK, BR"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              onChange={(e) => setFormData({
                ...formData,
                gdpr_metadata: {
                  ...formData.gdpr_metadata,
                  cross_border_transfers: {
                    ...formData.gdpr_metadata?.cross_border_transfers,
                    destination_countries: e.target.value.split(',').map(c => c.trim())
                  }
                }
              })}
            />
          </div>
        </div>
      )}
    </div>
  </div>
);

const CCPAFields: React.FC<any> = ({ formData, setFormData, errors }) => (
  <div className="space-y-6 pt-6">
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
      <Info className="text-blue-600 w-5 h-5 mt-0.5" />
      <div className="text-sm text-blue-800">
        CCPA uses a notice-based model (not consent-based). You must categorize personal
        information and provide "Do Not Sell" opt-out mechanism.
      </div>
    </div>

    {/* Personal Information Categories */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Personal Information Categories Collected *
      </label>
      <p className="text-sm text-gray-600 mb-3">
        Select all categories of personal information you collect (CCPA statutory categories)
      </p>
      <div className="space-y-2">
        {[
          { value: 'identifiers', label: 'Identifiers (name, email, IP address, etc.)' },
          { value: 'commercial_info', label: 'Commercial information (purchase history, preferences)' },
          { value: 'internet_activity', label: 'Internet/network activity (browsing, search history)' },
          { value: 'geolocation', label: 'Geolocation data' },
          { value: 'biometric', label: 'Biometric information' },
          { value: 'sensory_data', label: 'Audio, visual, or similar data' },
          { value: 'professional_info', label: 'Professional or employment information' },
          { value: 'education_info', label: 'Education information' },
          { value: 'inferences', label: 'Inferences (profiles, preferences, behavior)' }
        ].map((category) => (
          <label
            key={category.value}
            className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
          >
            <input
              type="checkbox"
              checked={formData.ccpa_metadata?.personal_info_categories?.includes(category.value) || false}
              onChange={(e) => {
                const current = formData.ccpa_metadata?.personal_info_categories || [];
                const updated = e.target.checked
                  ? [...current, category.value]
                  : current.filter((c: string) => c !== category.value);
                setFormData({
                  ...formData,
                  ccpa_metadata: {
                    ...formData.ccpa_metadata,
                    personal_info_categories: updated
                  }
                });
              }}
              className="w-5 h-5 text-indigo-600 rounded"
            />
            <span className="text-sm">{category.label}</span>
          </label>
        ))}
      </div>
      {errors.ccpa_metadata && (
        <p className="mt-2 text-sm text-red-600">{errors.ccpa_metadata}</p>
      )}
    </div>

    {/* Sale of Personal Information */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Sale of Personal Information
      </label>
      <label className="flex items-center gap-3 cursor-pointer p-4 border rounded-lg">
        <input
          type="checkbox"
          checked={formData.ccpa_metadata?.sale_of_personal_info?.is_sold || false}
          onChange={(e) => setFormData({
            ...formData,
            ccpa_metadata: {
              ...formData.ccpa_metadata,
              sale_of_personal_info: {
                ...formData.ccpa_metadata?.sale_of_personal_info,
                is_sold: e.target.checked
              }
            }
          })}
          className="w-5 h-5 text-indigo-600 rounded"
        />
        <div>
          <span className="font-medium">We sell personal information</span>
          <p className="text-sm text-gray-600">
            "Sale" under CCPA includes sharing for monetary or other valuable consideration
          </p>
        </div>
      </label>
    </div>

    {/* Sharing for Cross-Context Behavioral Advertising */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Cross-Context Behavioral Advertising
      </label>
      <label className="flex items-center gap-3 cursor-pointer p-4 border rounded-lg">
        <input
          type="checkbox"
          checked={formData.ccpa_metadata?.sharing_for_ads?.is_shared || false}
          onChange={(e) => setFormData({
            ...formData,
            ccpa_metadata: {
              ...formData.ccpa_metadata,
              sharing_for_ads: {
                ...formData.ccpa_metadata?.sharing_for_ads,
                is_shared: e.target.checked
              }
            }
          })}
          className="w-5 h-5 text-indigo-600 rounded"
        />
        <div>
          <span className="font-medium">We share PI for cross-context behavioral advertising</span>
          <p className="text-sm text-gray-600">
            Sharing PI across different businesses/websites for targeted advertising
          </p>
        </div>
      </label>
    </div>

    {/* Do Not Sell Link */}
    <div>
      <label className="block text-sm font-medium mb-2">
        "Do Not Sell My Personal Information" Link *
      </label>
      <input
        type="url"
        value={formData.ccpa_metadata?.do_not_sell_mechanism?.webpage_url || ''}
        onChange={(e) => setFormData({
          ...formData,
          ccpa_metadata: {
            ...formData.ccpa_metadata,
            do_not_sell_mechanism: {
              ...formData.ccpa_metadata?.do_not_sell_mechanism,
              webpage_url: e.target.value
            }
          }
        })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        placeholder="https://example.com/do-not-sell"
        required
      />
      <p className="mt-1 text-sm text-gray-600">
        Must be a prominent link on your website/app
      </p>
    </div>

    {/* Global Privacy Control */}
    <div>
      <label className="flex items-center gap-3 cursor-pointer p-4 border rounded-lg">
        <input
          type="checkbox"
          checked={formData.ccpa_metadata?.gpc_honored || false}
          onChange={(e) => setFormData({
            ...formData,
            ccpa_metadata: {
              ...formData.ccpa_metadata,
              gpc_honored: e.target.checked
            }
          })}
          className="w-5 h-5 text-indigo-600 rounded"
        />
        <div>
          <span className="font-medium">Honor Global Privacy Control (GPC) signals</span>
          <p className="text-sm text-gray-600">
            Automatically opt-out users who send GPC signal
          </p>
        </div>
      </label>
    </div>
  </div>
);

const LGPDFields: React.FC<any> = ({ formData, setFormData, errors }) => (
  <div className="space-y-6 pt-6">
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
      <Info className="text-blue-600 w-5 h-5 mt-0.5" />
      <div className="text-sm text-blue-800">
        LGPD is similar to GDPR with Brazilian-specific requirements. You must specify
        a legal basis and support data subject rights.
      </div>
    </div>

    {/* Legal Basis */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Legal Basis for Processing *
      </label>
      <select
        value={formData.legal_basis || ''}
        onChange={(e) => setFormData({ ...formData, legal_basis: e.target.value })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        required
      >
        <option value="">Select legal basis...</option>
        <option value="consent">Consent - User has given consent</option>
        <option value="legal_obligation">Legal Obligation - Required by law</option>
        <option value="public_administration">Public Administration - By public authority</option>
        <option value="research">Research - Studies by research entity</option>
        <option value="contract">Contract - Contract performance</option>
        <option value="judicial_process">Judicial Process - Court or arbitration</option>
        <option value="life_health_protection">Life/Health Protection - Protect life/physical safety</option>
        <option value="credit_protection">Credit Protection - Credit protection entities</option>
        <option value="legitimate_interest">Legitimate Interest - Business interests</option>
      </select>
      {errors.legal_basis && (
        <p className="mt-1 text-sm text-red-600">{errors.legal_basis}</p>
      )}
    </div>

    {/* Sensitive Data */}
    <div>
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={formData.is_sensitive_data || false}
          onChange={(e) => setFormData({ ...formData, is_sensitive_data: e.target.checked })}
          className="w-5 h-5 text-indigo-600 rounded"
        />
        <div>
          <span className="font-medium">This policy covers sensitive personal data</span>
          <p className="text-sm text-gray-600">
            Racial/ethnic origin, religious beliefs, health, sexual life, genetic/biometric data
          </p>
        </div>
      </label>
    </div>

    {/* Data Protection Officer */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Data Protection Officer (Encarregado) Email
      </label>
      <input
        type="email"
        value={formData.lgpd_metadata?.data_protection_officer?.email || ''}
        onChange={(e) => setFormData({
          ...formData,
          lgpd_metadata: {
            ...formData.lgpd_metadata,
            data_protection_officer: {
              ...formData.lgpd_metadata?.data_protection_officer,
              email: e.target.value
            }
          }
        })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        placeholder="encarregado@empresa.com.br"
      />
      <p className="mt-1 text-sm text-gray-600">
        Contact for data subjects to communicate with the organization
      </p>
    </div>

    {/* International Transfers */}
    <div>
      <label className="flex items-center gap-3 cursor-pointer mb-3">
        <input
          type="checkbox"
          checked={formData.lgpd_metadata?.international_transfers?.countries?.length > 0 || false}
          onChange={(e) => {
            if (!e.target.checked) {
              setFormData({
                ...formData,
                lgpd_metadata: {
                  ...formData.lgpd_metadata,
                  international_transfers: {}
                }
              });
            }
          }}
          className="w-5 h-5 text-indigo-600 rounded"
        />
        <span className="font-medium">Data is transferred internationally</span>
      </label>
    </div>
  </div>
);

const PIPEDAFields: React.FC<any> = ({ formData, setFormData, errors }) => (
  <div className="space-y-6 pt-6">
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
      <Info className="text-blue-600 w-5 h-5 mt-0.5" />
      <div className="text-sm text-blue-800">
        PIPEDA follows 10 Fair Information Principles. You must obtain meaningful consent
        and maintain accountability for personal information.
      </div>
    </div>

    {/* Consent Type */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Type of Consent *
      </label>
      <select
        value={formData.pipeda_metadata?.consent_type?.type || ''}
        onChange={(e) => setFormData({
          ...formData,
          pipeda_metadata: {
            ...formData.pipeda_metadata,
            consent_type: {
              ...formData.pipeda_metadata?.consent_type,
              type: e.target.value
            }
          }
        })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        required
      >
        <option value="">Select consent type...</option>
        <option value="express">Express Consent - User explicitly opts in</option>
        <option value="implied">Implied Consent - Reasonable expectation from action</option>
        <option value="opt_out">Opt-out - Default collection with opt-out option</option>
      </select>
      <p className="mt-1 text-sm text-gray-600">
        Express consent required for sensitive information
      </p>
    </div>

    {/* Accountability */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Privacy Officer / Responsible Person *
      </label>
      <input
        type="text"
        value={formData.pipeda_metadata?.accountability?.responsible_person || ''}
        onChange={(e) => setFormData({
          ...formData,
          pipeda_metadata: {
            ...formData.pipeda_metadata,
            accountability: {
              ...formData.pipeda_metadata?.accountability,
              responsible_person: e.target.value
            }
          }
        })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        placeholder="e.g., Jane Smith, Chief Privacy Officer"
        required
      />
    </div>

    <div>
      <label className="block text-sm font-medium mb-2">
        Accountability Contact Email *
      </label>
      <input
        type="email"
        value={formData.pipeda_metadata?.accountability?.contact_email || ''}
        onChange={(e) => setFormData({
          ...formData,
          pipeda_metadata: {
            ...formData.pipeda_metadata,
            accountability: {
              ...formData.pipeda_metadata?.accountability,
              contact_email: e.target.value
            }
          }
        })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        placeholder="privacy@company.ca"
        required
      />
    </div>

    {/* Reasonable Purposes */}
    <div>
      <label className="block text-sm font-medium mb-2">
        Reasonable Purposes Justification *
      </label>
      <textarea
        value={formData.pipeda_metadata?.reasonable_purposes?.reasonableness_justification || ''}
        onChange={(e) => setFormData({
          ...formData,
          pipeda_metadata: {
            ...formData.pipeda_metadata,
            reasonable_purposes: {
              ...formData.pipeda_metadata?.reasonable_purposes,
              reasonableness_justification: e.target.value
            }
          }
        })}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
        rows={3}
        placeholder="Explain why your purposes are reasonable and appropriate for your business..."
        required
      />
      <p className="mt-1 text-sm text-gray-600">
        Purposes must be reasonable and appropriate for your business or organization
      </p>
    </div>
  </div>
);
```

### 5.3 Policy Migration UI

#### 5.3.1 Migration Banner

**File:** `frontend/src/components/policies/MigrationBanner.tsx`

```typescript
import React from 'react';
import { AlertCircle, X } from 'lucide-react';

interface MigrationBannerProps {
  unmigrated Count: number;
  onStartMigration: () => void;
  onDismiss: () => void;
}

export const MigrationBanner: React.FC<MigrationBannerProps> = ({
  unmigratedCount,
  onStartMigration,
  onDismiss
}) => {
  if (unmigratedCount === 0) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex items-start gap-4">
      <AlertCircle className="text-amber-600 w-6 h-6 mt-0.5 flex-shrink-0" />
      <div className="flex-1">
        <h3 className="font-semibold text-amber-900 mb-1">
          Action Required: Migrate Your Policies
        </h3>
        <p className="text-sm text-amber-800 mb-3">
          You have {unmigratedCount} {unmigratedCount === 1 ? 'policy' : 'policies'} that need
          to be updated to specify a regulation type. This is required for compliance.
        </p>
        <button
          onClick={onStartMigration}
          className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm font-medium"
        >
          Start Migration Wizard
        </button>
      </div>
      <button
        onClick={onDismiss}
        className="text-amber-600 hover:text-amber-800"
        aria-label="Dismiss"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
};
```

#### 5.3.2 Migration Wizard

The migration wizard walks users through updating existing policies to the new schema.

**Flow:**
1. List all policies with `regulation_type = 'UNSPECIFIED'`
2. For each policy, user selects appropriate regulation
3. User fills in required regulation-specific fields
4. Preview changes
5. Confirm and apply migration

**File:** `frontend/src/components/policies/MigrationWizard.tsx`

```typescript
import React, { useState } from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface MigrationWizardProps {
  unmigratedPolicies: Policy[];
  onComplete: () => void;
  onCancel: () => void;
}

export const MigrationWizard: React.FC<MigrationWizardProps> = ({
  unmigratedPolicies,
  onComplete,
  onCancel
}) => {
  const [currentPolicyIndex, setCurrentPolicyIndex] = useState(0);
  const [migrations, setMigrations] = useState<Record<string, any>>({});
  const [step, setStep] = useState<'select' | 'configure' | 'review'>('select');

  const currentPolicy = unmigratedPolicies[currentPolicyIndex];
  const totalPolicies = unmigratedPolicies.length;
  const completedCount = Object.keys(migrations).length;

  // Migration wizard implementation...
  // (Similar to RegulationWizard but for existing policies)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8">
        {/* Migration wizard UI */}
        <h2 className="text-2xl font-bold mb-4">Policy Migration Wizard</h2>
        <p className="text-gray-600 mb-6">
          Migrating {totalPolicies} {totalPolicies === 1 ? 'policy' : 'policies'} to new regulation-aware schema
        </p>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span>{completedCount} of {totalPolicies} completed</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all"
              style={{ width: `${(completedCount / totalPolicies) * 100}%` }}
            />
          </div>
        </div>

        {/* Wizard content based on step */}
        {/* ... */}
      </div>
    </div>
  );
};
```

---

## 6. SDK Implementation

### 6.1 Geolocation Detection

#### 6.1.1 Geolocation Module

**File:** `sdk/src/geolocation.ts`

```typescript
/**
 * Geolocation module for detecting user jurisdiction
 */

interface GeolocationResult {
  jurisdiction: string;
  regulation_recommended: 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA' | null;
  country: string;
  region?: string;
  city?: string;
  confidence: 'high' | 'medium' | 'low';
}

interface GeolocationCache {
  result: GeolocationResult;
  timestamp: number;
}

export class GeolocationDetector {
  private apiEndpoint: string;
  private cache: GeolocationCache | null = null;
  private cacheExpiry: number = 24 * 60 * 60 * 1000; // 24 hours

  constructor(apiEndpoint: string) {
    this.apiEndpoint = apiEndpoint;
    this.loadFromStorage();
  }

  /**
   * Detect user jurisdiction based on IP address
   * Uses cached result if available and not expired
   */
  async detect(): Promise<GeolocationResult> {
    // Check cache first
    if (this.cache && this.isCacheValid()) {
      return this.cache.result;
    }

    try {
      // Call backend geolocation API
      const response = await fetch(`${this.apiEndpoint}/api/v1/geolocation/detect`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Geolocation API returned ${response.status}`);
      }

      const result: GeolocationResult = await response.json();

      // Cache the result
      this.cacheResult(result);

      return result;
    } catch (error) {
      console.error('Geolocation detection failed:', error);

      // Fallback to default (no regulation recommendation)
      return {
        jurisdiction: 'UNKNOWN',
        regulation_recommended: null,
        country: 'UNKNOWN',
        confidence: 'low'
      };
    }
  }

  /**
   * Clear cached geolocation data
   */
  clearCache(): void {
    this.cache = null;
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('tracebase_geo_cache');
    }
  }

  private isCacheValid(): boolean {
    if (!this.cache) return false;
    const now = Date.now();
    return (now - this.cache.timestamp) < this.cacheExpiry;
  }

  private cacheResult(result: GeolocationResult): void {
    this.cache = {
      result,
      timestamp: Date.now()
    };

    // Persist to localStorage
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('tracebase_geo_cache', JSON.stringify(this.cache));
      } catch (e) {
        console.warn('Failed to cache geolocation in localStorage:', e);
      }
    }
  }

  private loadFromStorage(): void {
    if (typeof localStorage !== 'undefined') {
      try {
        const cached = localStorage.getItem('tracebase_geo_cache');
        if (cached) {
          this.cache = JSON.parse(cached);
        }
      } catch (e) {
        console.warn('Failed to load cached geolocation:', e);
      }
    }
  }
}
```

### 6.2 Dynamic Consent Modal

#### 6.2.1 Modal Template System

**File:** `sdk/src/modal-templates.ts`

```typescript
/**
 * Regulation-specific modal templates
 */

import { ConsentModalOptions } from './types';

export interface ModalTemplate {
  headerText: string;
  descriptionText: string;
  purposesSectionTitle: string;
  purposesHelpText: string;
  acceptButtonText: string;
  declineButtonText: string;
  customElements: {
    legalBasisNotice?: string;
    dataRightsLink?: {
      text: string;
      url: string;
    };
    doNotSellToggle?: boolean;
    gpcNotice?: string;
  };
}

export function getModalTemplate(
  regulationType: string,
  options: ConsentModalOptions
): ModalTemplate {
  switch (regulationType) {
    case 'GDPR':
      return getGDPRTemplate(options);
    case 'CCPA':
    case 'CPRA':
      return getCCPATemplate(options);
    case 'LGPD':
      return getLGPDTemplate(options);
    case 'PIPEDA':
      return getPIPEDATemplate(options);
    default:
      return getDefaultTemplate(options);
  }
}

function getGDPRTemplate(options: ConsentModalOptions): ModalTemplate {
  return {
    headerText: options.title || 'Your Privacy Choices',
    descriptionText: options.description ||
      'We value your privacy. Please review and consent to how we use your data.',
    purposesSectionTitle: 'I consent to my data being used for:',
    purposesHelpText: 'You can choose which purposes you consent to. You can withdraw your consent at any time.',
    acceptButtonText: 'Accept Selected',
    declineButtonText: 'Decline All',
    customElements: {
      legalBasisNotice: 'Processing is based on your consent under Article 6(1)(a) GDPR.',
      dataRightsLink: {
        text: 'Learn about your data rights',
        url: options.dataRightsUrl || `${options.privacyPolicyUrl}#data-rights`
      }
    }
  };
}

function getCCPATemplate(options: ConsentModalOptions): ModalTemplate {
  return {
    headerText: options.title || 'Notice of Collection',
    descriptionText: options.description ||
      'We collect and use personal information as described below. California residents have specific rights under CCPA.',
    purposesSectionTitle: 'Personal Information Uses:',
    purposesHelpText: 'We use your personal information for the following business purposes:',
    acceptButtonText: 'Acknowledge',
    declineButtonText: 'Learn More',
    customElements: {
      doNotSellToggle: true,
      gpcNotice: options.gpcEnabled ?
        'We honor Global Privacy Control (GPC) signals. If your browser sends a GPC signal, we will automatically opt you out of the sale of your personal information.'
        : undefined
    }
  };
}

function getLGPDTemplate(options: ConsentModalOptions): ModalTemplate {
  return {
    headerText: options.title || 'Suas Escolhas de Privacidade',
    descriptionText: options.description ||
      'Valorizamos sua privacidade. Revise e consinta como usamos seus dados.',
    purposesSectionTitle: 'Eu consinto que meus dados sejam usados para:',
    purposesHelpText: 'Você pode escolher quais finalidades você consente. Você pode retirar seu consentimento a qualquer momento.',
    acceptButtonText: 'Aceitar Selecionados',
    declineButtonText: 'Recusar Todos',
    customElements: {
      legalBasisNotice: 'O tratamento é baseado no seu consentimento conforme a LGPD.',
      dataRightsLink: {
        text: 'Conheça seus direitos sobre dados',
        url: options.dataRightsUrl || `${options.privacyPolicyUrl}#direitos`
      }
    }
  };
}

function getPIPEDATemplate(options: ConsentModalOptions): ModalTemplate {
  return {
    headerText: options.title || 'Your Privacy Choices',
    descriptionText: options.description ||
      'We are committed to protecting your privacy in accordance with PIPEDA principles.',
    purposesSectionTitle: 'We collect your information for:',
    purposesHelpText: 'Your consent helps us provide and improve our services.',
    acceptButtonText: 'I Consent',
    declineButtonText: 'Learn More',
    customElements: {
      dataRightsLink: {
        text: 'Your privacy rights under PIPEDA',
        url: options.dataRightsUrl || `${options.privacyPolicyUrl}#pipeda-rights`
      }
    }
  };
}

function getDefaultTemplate(options: ConsentModalOptions): ModalTemplate {
  return {
    headerText: options.title || 'Privacy Preferences',
    descriptionText: options.description ||
      'Please review how we collect and use your information.',
    purposesSectionTitle: 'Data Usage:',
    purposesHelpText: 'Select your preferences below.',
    acceptButtonText: 'Accept',
    declineButtonText: 'Decline',
    customElements: {}
  };
}
```

#### 6.2.2 Enhanced ConsentModal

**File:** `sdk/src/modal.ts` (enhanced version)

```typescript
import { GeolocationDetector } from './geolocation';
import { getModalTemplate, ModalTemplate } from './modal-templates';

export class ConsentModal {
  private geolocation: GeolocationDetector;
  private regulationType: string | null = null;
  private template: ModalTemplate | null = null;

  constructor(private options: ConsentModalOptions) {
    this.geolocation = new GeolocationDetector(options.apiEndpoint);
  }

  /**
   * Show the consent modal
   * Auto-detects jurisdiction and adapts UI
   */
  async show(): Promise<ConsentSelection | null> {
    // Detect user jurisdiction
    const geoResult = await this.geolocation.detect();

    // Get policy from backend
    const policy = await this.fetchPolicy(this.options.policyId);

    // Determine regulation type
    this.regulationType = this.options.regulationType ||
                          policy.regulation_type ||
                          geoResult.regulation_recommended ||
                          'DEFAULT';

    // Get appropriate template
    this.template = getModalTemplate(this.regulationType, this.options);

    // Render modal with template
    this.renderModal();

    // Return promise that resolves when user makes selection
    return new Promise((resolve) => {
      this.onConsentCallback = resolve;
    });
  }

  private renderModal(): void {
    if (!this.template) return;

    const modal = this.buildModalHTML(this.template);
    document.body.appendChild(modal);

    // Attach event listeners
    this.attachEventListeners();
  }

  private buildModalHTML(template: ModalTemplate): HTMLElement {
    const modal = document.createElement('div');
    modal.className = 'tracebase-modal';

    modal.innerHTML = `
      <div class="tracebase-modal-overlay"></div>
      <div class="tracebase-modal-content">
        <div class="tracebase-modal-header">
          <h2>${template.headerText}</h2>
          ${this.options.showCloseButton ? '<button class="close-btn">&times;</button>' : ''}
        </div>

        <div class="tracebase-modal-body">
          <p class="description">${template.descriptionText}</p>

          ${template.customElements.legalBasisNotice ?
            `<div class="legal-notice">${template.customElements.legalBasisNotice}</div>`
            : ''}

          <div class="purposes-section">
            <h3>${template.purposesSectionTitle}</h3>
            <p class="help-text">${template.purposesHelpText}</p>
            <div class="purposes-list">
              ${this.renderPurposes()}
            </div>
          </div>

          ${template.customElements.doNotSellToggle ?
            this.renderDoNotSellToggle()
            : ''}

          ${template.customElements.gpcNotice ?
            `<div class="gpc-notice">${template.customElements.gpcNotice}</div>`
            : ''}

          ${template.customElements.dataRightsLink ?
            `<a href="${template.customElements.dataRightsLink.url}" target="_blank" class="data-rights-link">
              ${template.customElements.dataRightsLink.text}
            </a>`
            : ''}
        </div>

        <div class="tracebase-modal-footer">
          <button class="btn-decline">${template.declineButtonText}</button>
          <button class="btn-accept">${template.acceptButtonText}</button>
        </div>

        <div class="tracebase-badge">
          <span>Verified by Tracebase</span>
          <svg><!-- blockchain icon --></svg>
        </div>
      </div>
    `;

    return modal;
  }

  private renderPurposes(): string {
    if (!this.options.purposes) return '';

    // For CCPA, purposes are informational (no toggles)
    if (this.regulationType === 'CCPA' || this.regulationType === 'CPRA') {
      return this.options.purposes.map(purpose => `
        <div class="purpose-item informational">
          <span class="purpose-icon">ℹ️</span>
          <span class="purpose-label">${purpose.label}</span>
        </div>
      `).join('');
    }

    // For GDPR/LGPD/PIPEDA, allow granular consent
    return this.options.purposes.map((purpose, index) => `
      <div class="purpose-item">
        <input type="checkbox" id="purpose-${index}" value="${purpose.id}" checked>
        <label for="purpose-${index}">${purpose.label}</label>
      </div>
    `).join('');
  }

  private renderDoNotSellToggle(): string {
    return `
      <div class="do-not-sell-section">
        <label class="toggle-label">
          <input type="checkbox" id="do-not-sell" class="toggle-input">
          <span class="toggle-slider"></span>
          <span class="toggle-text">Do Not Sell My Personal Information</span>
        </label>
        <p class="help-text">
          California residents have the right to opt-out of the sale of their personal information.
        </p>
      </div>
    `;
  }

  private attachEventListeners(): void {
    // Accept button
    const acceptBtn = document.querySelector('.btn-accept');
    acceptBtn?.addEventListener('click', () => this.handleAccept());

    // Decline button
    const declineBtn = document.querySelector('.btn-decline');
    declineBtn?.addEventListener('click', () => this.handleDecline());

    // Close button
    const closeBtn = document.querySelector('.close-btn');
    closeBtn?.addEventListener('click', () => this.handleDecline());
  }

  private handleAccept(): void {
    // Collect selected purposes
    const purposes: string[] = [];
    document.querySelectorAll('.purpose-item input[type="checkbox"]:checked').forEach(checkbox => {
      purposes.push((checkbox as HTMLInputElement).value);
    });

    // Get Do Not Sell status (if applicable)
    const doNotSellCheckbox = document.getElementById('do-not-sell') as HTMLInputElement;
    const doNotSell = doNotSellCheckbox?.checked || false;

    // Build consent selection
    const selection: ConsentSelection = {
      purposes: this.regulationType === 'CCPA' ?
                this.options.purposes?.map(p => p.id) || [] :
                purposes,
      dataTypes: this.options.dataTypes?.map(dt => dt.id) || [],
      retentionPeriod: this.options.retentionPeriods?.[0] || '2_years',
      doNotSell: doNotSell,
      regulation: this.regulationType || 'DEFAULT',
      timestamp: new Date().toISOString()
    };

    // Close modal
    this.closeModal();

    // Resolve promise
    if (this.onConsentCallback) {
      this.onConsentCallback(selection);
    }
  }

  private handleDecline(): void {
    this.closeModal();
    if (this.onCancelCallback) {
      this.onCancelCallback();
    }
  }

  private closeModal(): void {
    const modal = document.querySelector('.tracebase-modal');
    if (modal) {
      modal.remove();
    }
  }

  private async fetchPolicy(policyId: string): Promise<any> {
    const response = await fetch(`${this.options.apiEndpoint}/api/v1/policies/${policyId}`);
    return response.json();
  }
}
```

---

## 7. Testing Strategy

### 7.1 Test Categories

#### 7.1.1 Unit Tests

**Database Schema Tests:**
```python
# File: backend/tests/unit/test_schema_constraints.py

import pytest
from sqlalchemy.exc import IntegrityError, CheckViolation

def test_policy_regulation_type_constraint(db_session):
    """Test that regulation_type must be valid value"""
    policy = Policy(
        name="Test Policy",
        regulation_type="INVALID"  # Should fail
    )

    with pytest.raises(CheckViolation):
        db_session.add(policy)
        db_session.commit()

def test_policy_legal_basis_constraint(db_session):
    """Test that legal_basis must be valid value"""
    policy = Policy(
        name="Test Policy",
        regulation_type="GDPR",
        legal_basis="invalid_basis"  # Should fail
    )

    with pytest.raises(CheckViolation):
        db_session.add(policy)
        db_session.commit()

def test_gdpr_metadata_structure(db_session):
    """Test GDPR metadata JSONB structure"""
    policy = Policy(
        name="GDPR Policy",
        regulation_type="GDPR",
        legal_basis="consent",
        gdpr_metadata={
            "cross_border_transfers": {
                "enabled": True,
                "mechanism": "standard_contractual_clauses",
                "destination_countries": ["US"]
            }
        }
    )

    db_session.add(policy)
    db_session.commit()

    # Verify structure
    assert policy.gdpr_metadata["cross_border_transfers"]["enabled"] == True
    assert "US" in policy.gdpr_metadata["cross_border_transfers"]["destination_countries"]
```

**Validation Tests:**
```python
# File: backend/tests/unit/test_regulation_validation.py

import pytest
from app.services.validation.gdpr_validator import GDPRPolicyValidator
from app.services.validation.ccpa_validator import CCPAPolicyValidator

def test_gdpr_validation_requires_legal_basis():
    """Test that GDPR validation requires legal_basis"""
    validator = GDPRPolicyValidator()

    policy_data = {
        "name": "Test Policy",
        "regulation_type": "GDPR",
        # Missing legal_basis
        "applicable_jurisdictions": ["EU"]
    }

    errors = validator.validate(policy_data)
    assert len(errors) > 0
    assert any("legal_basis" in error for error in errors)

def test_gdpr_validation_age_range():
    """Test that GDPR minimum_consent_age must be 13-16"""
    validator = GDPRPolicyValidator()

    policy_data = {
        "name": "Test Policy",
        "regulation_type": "GDPR",
        "legal_basis": "consent",
        "minimum_consent_age": 12,  # Too young
        "applicable_jurisdictions": ["EU"]
    }

    errors = validator.validate(policy_data)
    assert any("13 and 16" in error for error in errors)

def test_ccpa_validation_requires_pi_categories():
    """Test that CCPA validation requires PI categories"""
    validator = CCPAPolicyValidator()

    policy_data = {
        "name": "Test Policy",
        "regulation_type": "CCPA",
        "applicable_jurisdictions": ["US-CA"],
        "ccpa_metadata": {}  # Missing personal_info_categories
    }

    errors = validator.validate(policy_data)
    assert any("personal_info_categories" in error for error in errors)
```

#### 7.1.2 Integration Tests

**API Endpoint Tests:**
```python
# File: backend/tests/integration/test_policy_api.py

import pytest
from fastapi.testclient import TestClient

def test_create_gdpr_policy(client: TestClient, auth_headers):
    """Test creating a GDPR policy via API"""
    policy_data = {
        "name": "EU User Data Policy",
        "description": "Policy for EU users",
        "regulation_type": "GDPR",
        "purposes": ["ml_training", "analytics"],
        "data_types": ["chat_messages", "user_profile"],
        "retention_period": "2_years",
        "legal_basis": "consent",
        "minimum_consent_age": 16,
        "applicable_jurisdictions": ["EU"],
        "privacy_notice_url": "https://example.com/privacy",
        "privacy_contact_email": "privacy@example.com",
        "gdpr_metadata": {
            "dpo_contact": {
                "required": True,
                "email": "dpo@example.com"
            }
        }
    }

    response = client.post(
        "/api/v1/policies",
        json=policy_data,
        headers=auth_headers
    )

    assert response.status_code == 201
    data = response.json()
    assert data["regulation_type"] == "GDPR"
    assert data["legal_basis"] == "consent"
    assert data["gdpr_metadata"]["dpo_contact"]["email"] == "dpo@example.com"

def test_create_gdpr_policy_missing_legal_basis(client: TestClient, auth_headers):
    """Test that creating GDPR policy without legal_basis fails"""
    policy_data = {
        "name": "EU Policy",
        "description": "Test",
        "regulation_type": "GDPR",
        "purposes": ["ml_training"],
        "data_types": ["chat_messages"],
        "retention_period": "2_years",
        # Missing legal_basis
        "applicable_jurisdictions": ["EU"],
        "privacy_notice_url": "https://example.com/privacy",
        "privacy_contact_email": "privacy@example.com"
    }

    response = client.post(
        "/api/v1/policies",
        json=policy_data,
        headers=auth_headers
    )

    assert response.status_code == 400
    data = response.json()
    assert "legal_basis" in data["details"]["errors"][0]["field"]

def test_create_ccpa_policy(client: TestClient, auth_headers):
    """Test creating a CCPA policy via API"""
    policy_data = {
        "name": "California Policy",
        "description": "Policy for CA residents",
        "regulation_type": "CCPA",
        "purposes": ["analytics", "advertising"],
        "data_types": ["identifiers", "internet_activity"],
        "retention_period": "2_years",
        "applicable_jurisdictions": ["US-CA"],
        "privacy_notice_url": "https://example.com/ccpa-notice",
        "privacy_contact_email": "privacy@example.com",
        "ccpa_metadata": {
            "personal_info_categories": ["identifiers", "internet_activity"],
            "business_purposes": ["performing_services"],
            "sale_of_personal_info": {
                "is_sold": False
            },
            "do_not_sell_mechanism": {
                "webpage_url": "https://example.com/do-not-sell"
            },
            "gpc_honored": True
        }
    }

    response = client.post(
        "/api/v1/policies",
        json=policy_data,
        headers=auth_headers
    )

    assert response.status_code == 201
    data = response.json()
    assert data["regulation_type"] == "CCPA"
    assert data["ccpa_metadata"]["gpc_honored"] == True
```

**Geolocation Tests:**
```python
# File: backend/tests/integration/test_geolocation.py

import pytest
from fastapi.testclient import TestClient

def test_geolocation_detect_eu(client: TestClient):
    """Test geolocation detection for EU IP"""
    # Simulate EU IP address
    response = client.get(
        "/api/v1/geolocation/detect",
        headers={"X-Client-IP": "185.60.216.35"}  # German IP
    )

    assert response.status_code == 200
    data = response.json()
    assert data["country"] == "DE"
    assert data["regulation_recommended"] == "GDPR"
    assert data["jurisdiction"] in ["EU-DE", "EU"]

def test_geolocation_detect_california(client: TestClient):
    """Test geolocation detection for California IP"""
    response = client.get(
        "/api/v1/geolocation/detect",
        headers={"X-Client-IP": "104.244.42.1"}  # California IP
    )

    assert response.status_code == 200
    data = response.json()
    assert data["country"] == "US"
    assert data["region"] == "CA"
    assert data["regulation_recommended"] == "CCPA"
    assert data["jurisdiction"] == "US-CA"
```

#### 7.1.3 End-to-End Tests

**Policy Creation Wizard E2E:**
```typescript
// File: frontend/tests/e2e/policy-creation-wizard.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Policy Creation Wizard', () => {
  test('should create GDPR policy through wizard', async ({ page }) => {
    // Navigate to policies page
    await page.goto('/dashboard/policies');

    // Click create policy button
    await page.click('button:has-text("Create Policy")');

    // Wizard Step 1: Select jurisdiction
    await expect(page.locator('h2')).toContainText('Create New Privacy Policy');
    await page.click('text=European Union');
    await page.click('button:has-text("Continue")');

    // Wizard Step 2: Confirmation
    await expect(page).toHaveURL(/.*regulation=GDPR/);
    await page.click('button:has-text("Start Creating Policy")');

    // Fill basic information
    await page.fill('input[name="name"]', 'EU User Data Policy');
    await page.fill('textarea[name="description"]', 'Policy for collecting EU user data');

    // Select purposes
    await page.check('text=Machine Learning Training');
    await page.check('text=Product Analytics');

    // Select data types
    await page.check('text=Chat Messages');
    await page.check('text=User Profile Data');

    // Select retention period
    await page.selectOption('select[name="retention_period"]', '2_years');

    // Fill URLs
    await page.fill('input[name="privacy_notice_url"]', 'https://example.com/privacy');
    await page.fill('input[name="privacy_contact_email"]', 'privacy@example.com');

    // Expand advanced settings
    await page.click('text=Advanced Settings');

    // Select legal basis
    await page.selectOption('select[name="legal_basis"]', 'consent');

    // Fill DPO email
    await page.fill('input[placeholder*="dpo@"]', 'dpo@example.com');

    // Submit form
    await page.click('button:has-text("Create Policy")');

    // Verify success
    await expect(page).toHaveURL(/.*\/policies$/);
    await expect(page.locator('.success-message')).toBeVisible();
    await expect(page.locator('text=EU User Data Policy')).toBeVisible();
  });

  test('should show validation errors for missing required fields', async ({ page }) => {
    await page.goto('/dashboard/policies/create?regulation=GDPR');

    // Try to submit without filling required fields
    await page.click('button:has-text("Advanced Settings")');
    await page.click('button:has-text("Create Policy")');

    // Check for validation errors
    await expect(page.locator('text=legal_basis is required')).toBeVisible();
  });
});
```

**SDK Modal E2E:**
```typescript
// File: sdk/tests/e2e/modal-rendering.spec.ts

import { test, expect } from '@playwright/test';

test.describe('SDK Consent Modal', () => {
  test('should render GDPR modal with correct elements', async ({ page }) => {
    // Load test page with SDK
    await page.goto('/test-modal.html?regulation=GDPR');

    // Trigger modal
    await page.click('#show-modal-btn');

    // Check modal is visible
    await expect(page.locator('.tracebase-modal')).toBeVisible();

    // Check GDPR-specific elements
    await expect(page.locator('text=I consent to my data being used for')).toBeVisible();
    await expect(page.locator('text=Learn about your data rights')).toBeVisible();
    await expect(page.locator('text=Article 6(1)(a) GDPR')).toBeVisible();

    // Check purpose toggles (GDPR allows granular consent)
    const mlCheckbox = page.locator('input[value="ml_training"]');
    await expect(mlCheckbox).toBeVisible();
    await expect(mlCheckbox).toBeChecked();

    // Uncheck one purpose
    await mlCheckbox.uncheck();

    // Accept
    await page.click('button:has-text("Accept Selected")');

    // Verify modal closed and consent recorded
    await expect(page.locator('.tracebase-modal')).not.toBeVisible();
    await expect(page.locator('#consent-result')).toContainText('Consent recorded');
  });

  test('should render CCPA modal with Do Not Sell toggle', async ({ page }) => {
    await page.goto('/test-modal.html?regulation=CCPA');

    await page.click('#show-modal-btn');

    // Check CCPA-specific elements
    await expect(page.locator('text=Notice of Collection')).toBeVisible();
    await expect(page.locator('text=Do Not Sell My Personal Information')).toBeVisible();

    // Check that purposes are informational (no toggles)
    const purposeToggles = page.locator('.purpose-item input[type="checkbox"]');
    await expect(purposeToggles).toHaveCount(0);

    // Toggle Do Not Sell
    const doNotSellToggle = page.locator('#do-not-sell');
    await expect(doNotSellToggle).toBeVisible();
    await doNotSellToggle.check();

    // Accept
    await page.click('button:has-text("Acknowledge")');

    // Verify Do Not Sell status in result
    await expect(page.locator('#consent-result')).toContainText('doNotSell: true');
  });
});
```

### 7.2 Test Fixtures

#### 7.2.1 Policy Fixtures

```python
# File: backend/tests/fixtures/policies.py

import pytest

@pytest.fixture
def gdpr_policy_data():
    """Complete GDPR policy data for testing"""
    return {
        "name": "EU User Data Policy",
        "description": "Policy for collecting and processing EU user data",
        "regulation_type": "GDPR",
        "purposes": ["ml_training", "analytics", "product_improvement"],
        "data_types": ["chat_messages", "user_profile", "usage_data"],
        "retention_period": "2_years",
        "legal_basis": "consent",
        "is_sensitive_data": False,
        "minimum_consent_age": 16,
        "user_rights": ["access", "deletion", "portability", "object"],
        "applicable_jurisdictions": ["EU", "EU-DE", "EU-FR"],
        "privacy_notice_url": "https://example.com/privacy",
        "privacy_contact_email": "privacy@example.com",
        "gdpr_metadata": {
            "cross_border_transfers": {
                "enabled": True,
                "mechanism": "standard_contractual_clauses",
                "destination_countries": ["US"],
                "safeguards": "EU Standard Contractual Clauses 2021"
            },
            "dpo_contact": {
                "required": True,
                "email": "dpo@example.com"
            },
            "automated_decision_making": {
                "enabled": True,
                "description": "ML content recommendations",
                "opt_out_available": True
            }
        }
    }

@pytest.fixture
def ccpa_policy_data():
    """Complete CCPA policy data for testing"""
    return {
        "name": "California User Data Policy",
        "description": "Notice of collection for California residents",
        "regulation_type": "CCPA",
        "purposes": ["analytics", "advertising", "product_improvement"],
        "data_types": ["identifiers", "commercial_info", "internet_activity"],
        "retention_period": "2_years",
        "minimum_consent_age": 16,
        "user_rights": ["know", "delete", "correct", "opt_out_sale"],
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
                "is_sold": False
            },
            "sharing_for_ads": {
                "is_shared": True,
                "categories_shared": ["identifiers", "internet_activity"],
                "ad_partners": ["Google Ads"]
            },
            "sensitive_personal_info": {
                "categories": [],
                "limited_use_only": True
            },
            "business_purposes": [
                "performing_services",
                "internal_research"
            ],
            "service_providers": [
                {
                    "name": "AWS",
                    "category": "Cloud Hosting",
                    "pi_categories_disclosed": ["identifiers"],
                    "contract_type": "service_provider"
                }
            ],
            "retention_by_category": {
                "identifiers": "7 years",
                "internet_activity": "2 years"
            },
            "do_not_sell_mechanism": {
                "webpage_url": "https://example.com/do-not-sell",
                "email_address": "privacy@example.com"
            },
            "gpc_honored": True
        }
    }

@pytest.fixture
def lgpd_policy_data():
    """Complete LGPD policy data for testing"""
    return {
        "name": "Brazil User Data Policy",
        "description": "Política de Dados para Usuários Brasileiros",
        "regulation_type": "LGPD",
        "purposes": ["ml_training", "analytics"],
        "data_types": ["chat_messages", "user_profile"],
        "retention_period": "2_years",
        "legal_basis": "consent",
        "minimum_consent_age": 13,
        "applicable_jurisdictions": ["BR"],
        "privacy_notice_url": "https://example.com.br/privacidade",
        "privacy_contact_email": "privacidade@example.com.br",
        "lgpd_metadata": {
            "legal_basis_details": {
                "basis": "consent",
                "justification": "Explicit user consent for ML training"
            },
            "data_protection_officer": {
                "name": "Carlos Silva",
                "email": "encarregado@example.com.br"
            },
            "international_transfers": {
                "countries": ["US"],
                "mechanism": "standard_clauses",
                "safeguards": "ANPD-approved standard clauses"
            }
        }
    }

@pytest.fixture
def pipeda_policy_data():
    """Complete PIPEDA policy data for testing"""
    return {
        "name": "Canadian User Data Policy",
        "description": "Privacy policy for Canadian users",
        "regulation_type": "PIPEDA",
        "purposes": ["product_improvement", "analytics"],
        "data_types": ["user_profile", "usage_data"],
        "retention_period": "2_years",
        "minimum_consent_age": 13,
        "applicable_jurisdictions": ["CA", "CA-ON", "CA-BC"],
        "privacy_notice_url": "https://example.ca/privacy",
        "privacy_contact_email": "privacy@example.ca",
        "pipeda_metadata": {
            "consent_type": {
                "type": "express",
                "justification": "Explicit opt-in for data usage"
            },
            "reasonable_purposes": {
                "purposes": ["Improve product", "Analyze usage patterns"],
                "reasonableness_justification": "Purposes directly support core service"
            },
            "accountability": {
                "responsible_person": "Sarah Johnson, CPO",
                "contact_email": "privacy@example.ca",
                "policies_and_procedures": "https://example.ca/privacy-policy"
            },
            "safeguards": {
                "technical": ["Encryption", "Access controls"],
                "organizational": ["Privacy training", "Incident response"]
            }
        }
    }
```

---

## 8. Migration Strategy

*(Continued in next message due to length...)*

---

**Status:** This is Part 2 of the specification. The document continues with:
- Section 8: Migration Strategy (detailed migration workflow)
- Section 9: Example Data (complete JSON examples)
- Section 10: Implementation Plan (task breakdown)
- Section 11: Documentation Requirements

Would you like me to continue with the remaining sections?

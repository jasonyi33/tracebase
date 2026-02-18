import React, { useState } from 'react'
import { ChevronDown, ChevronUp, Info, AlertCircle } from 'lucide-react'
import { usePolicies } from '../../hooks/usePolicies'
import { logger } from '../../utils/logger'

type RegulationType = 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA'

interface PolicyFormProps {
  regulationType: RegulationType
  initialData?: Partial<PolicyFormData>
  onComplete: (policyId: string) => void
  onCancel: () => void
}

interface PolicyFormData {
  name: string
  description: string
  regulation_type: RegulationType
  purposes: string[]
  data_types: string[]
  retention_period: string
  privacy_notice_url: string
  privacy_contact_email: string

  // Common regulation fields
  legal_basis?: string
  minimum_consent_age?: number
  is_sensitive_data?: boolean
  applicable_jurisdictions?: string[]

  // JSONB metadata
  gdpr_metadata?: any
  ccpa_metadata?: any
  lgpd_metadata?: any
  pipeda_metadata?: any
}

interface RegulationFieldsProps {
  formData: PolicyFormData
  updateField: (
    field: keyof PolicyFormData,
    value: PolicyFormData[keyof PolicyFormData]
  ) => void
  updateMetadata: (
    regulation: string,
    field: string,
    value: string | boolean | string[]
  ) => void
  errors: Record<string, string>
}

const PolicyForm: React.FC<PolicyFormProps> = ({
  regulationType,
  initialData,
  onComplete,
  onCancel,
}) => {
  const { createPolicy } = usePolicies()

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
    applicable_jurisdictions: getDefaultJurisdictions(regulationType),
    ...initialData,
  })

  const [showAdvanced, setShowAdvanced] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Purpose options (same across all regulations)
  const purposeOptions = [
    { value: 'ml_training', label: 'Machine Learning Training' },
    { value: 'analytics', label: 'Product Analytics' },
    { value: 'product_improvement', label: 'Product Improvement' },
    { value: 'marketing', label: 'Marketing Communications' },
    { value: 'advertising', label: 'Advertising' },
    { value: 'research', label: 'Research & Development' },
    { value: 'security', label: 'Security & Fraud Prevention' },
  ]

  // Data type options
  const dataTypeOptions = [
    { value: 'chat_messages', label: 'Chat Messages' },
    { value: 'user_profile', label: 'User Profile Data' },
    { value: 'usage_data', label: 'Usage & Interaction Data' },
    { value: 'location_data', label: 'Location Data' },
    { value: 'device_info', label: 'Device Information' },
    { value: 'behavioral_data', label: 'Behavioral Data' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate
    const validationErrors = validateForm(formData, regulationType)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      const result = await createPolicy.mutateAsync(formData)
      onComplete(result.id)
    } catch (error: any) {
      logger.error('Error creating policy:', error)
      // Check if it's a validation error from the API
      if (error?.response?.status === 400) {
        const apiErrors: Record<string, string> = {}
        if (error.response.data?.details?.errors) {
          error.response.data.details.errors.forEach((err: any) => {
            apiErrors[err.field] = err.message
          })
        }
        setErrors(apiErrors)
      } else {
        setErrors({ submit: 'Failed to create policy. Please try again.' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const togglePurpose = (purpose: string) => {
    setFormData(prev => ({
      ...prev,
      purposes: prev.purposes.includes(purpose)
        ? prev.purposes.filter(p => p !== purpose)
        : [...prev.purposes, purpose],
    }))
    if (errors.purposes) {
      setErrors(prev => ({ ...prev, purposes: '' }))
    }
  }

  const toggleDataType = (dataType: string) => {
    setFormData(prev => ({
      ...prev,
      data_types: prev.data_types.includes(dataType)
        ? prev.data_types.filter(d => d !== dataType)
        : [...prev.data_types, dataType],
    }))
    if (errors.data_types) {
      setErrors(prev => ({ ...prev, data_types: '' }))
    }
  }

  const updateField = (field: keyof PolicyFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const updateMetadata = (regulation: string, field: string, value: any) => {
    const metadataKey =
      `${regulation.toLowerCase()}_metadata` as keyof PolicyFormData
    setFormData(prev => ({
      ...prev,
      [metadataKey]: {
        ...((prev[metadataKey] as any) || {}),
        [field]: value,
      },
    }))
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden"
    >
      {/* Animated background blobs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute top-40 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className="absolute bottom-20 left-1/3 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-8 relative z-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-4">
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
            <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.3em] uppercase">
              {regulationType} Policy
            </span>
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
            Create {regulationType} Policy
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Define how you collect and use data from your users in compliance
            with {regulationType}
          </p>
        </div>

        {/* Basic Information Section */}
        <div className="rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 space-y-6">
          <h3 className="text-xl font-semibold text-white uppercase tracking-tight">
            Basic Information
          </h3>

          {/* Policy Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
            >
              Policy Name *
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={e => updateField('name', e.target.value)}
              className={`w-full px-4 py-3 bg-white/[0.02] border ${
                errors.name ? 'border-red-500/40' : 'border-white/[0.08]'
              } rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all`}
              placeholder="e.g., EU User Data Policy"
              required
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
            >
              Description *
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={e => updateField('description', e.target.value)}
              className={`w-full px-4 py-3 bg-white/[0.02] border ${
                errors.description ? 'border-red-500/40' : 'border-white/[0.08]'
              } rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all resize-none`}
              rows={4}
              placeholder="Explain what this policy covers and why you collect this data"
              required
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.description}
              </p>
            )}
          </div>

          {/* Purposes */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-3 uppercase tracking-wider">
              Data Collection Purposes *
            </label>
            <p className="text-sm text-white/50 mb-3">
              Select all purposes for which you collect user data
            </p>
            <div className="grid grid-cols-2 gap-3">
              {purposeOptions.map(option => (
                <label
                  key={option.value}
                  className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-all ${
                    formData.purposes.includes(option.value)
                      ? 'bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border-violet-500/30 text-violet-300'
                      : 'bg-white/[0.02] border-white/[0.08] text-white/60 hover:border-white/[0.15] hover:bg-white/[0.04]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.purposes.includes(option.value)}
                    onChange={() => togglePurpose(option.value)}
                    className="w-5 h-5 text-indigo-600 rounded"
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                </label>
              ))}
            </div>
            {errors.purposes && (
              <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.purposes}
              </p>
            )}
          </div>

          {/* Data Types */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-3 uppercase tracking-wider">
              Data Types Collected *
            </label>
            <p className="text-sm text-white/50 mb-3">
              Select all types of data you collect
            </p>
            <div className="grid grid-cols-2 gap-3">
              {dataTypeOptions.map(option => (
                <label
                  key={option.value}
                  className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-all ${
                    formData.data_types.includes(option.value)
                      ? 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-300'
                      : 'bg-white/[0.02] border-white/[0.08] text-white/60 hover:border-white/[0.15] hover:bg-white/[0.04]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.data_types.includes(option.value)}
                    onChange={() => toggleDataType(option.value)}
                    className="w-5 h-5 text-indigo-600 rounded"
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                </label>
              ))}
            </div>
            {errors.data_types && (
              <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.data_types}
              </p>
            )}
          </div>

          {/* Retention Period */}
          <div>
            <label
              htmlFor="retention"
              className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
            >
              Data Retention Period *
            </label>
            <select
              id="retention"
              value={formData.retention_period}
              onChange={e => updateField('retention_period', e.target.value)}
              className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all"
              required
            >
              <option value="30_days">30 Days</option>
              <option value="90_days">90 Days</option>
              <option value="1_year">1 Year</option>
              <option value="2_years">2 Years</option>
              <option value="5_years">5 Years</option>
              <option value="indefinite">
                Indefinite (while account active)
              </option>
            </select>
          </div>

          {/* Privacy Notice URL */}
          <div>
            <label
              htmlFor="privacy_url"
              className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
            >
              Privacy Notice URL *
            </label>
            <input
              type="url"
              id="privacy_url"
              value={formData.privacy_notice_url}
              onChange={e => updateField('privacy_notice_url', e.target.value)}
              className={`w-full px-4 py-3 bg-white/[0.02] border ${
                errors.privacy_notice_url
                  ? 'border-red-500/40'
                  : 'border-white/[0.08]'
              } rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all`}
              placeholder="https://example.com/privacy"
              required
            />
            {errors.privacy_notice_url && (
              <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.privacy_notice_url}
              </p>
            )}
          </div>

          {/* Privacy Contact Email */}
          <div>
            <label
              htmlFor="privacy_email"
              className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
            >
              Privacy Contact Email *
            </label>
            <input
              type="email"
              id="privacy_email"
              value={formData.privacy_contact_email}
              onChange={e =>
                updateField('privacy_contact_email', e.target.value)
              }
              className={`w-full px-4 py-3 bg-white/[0.02] border ${
                errors.privacy_contact_email
                  ? 'border-red-500/40'
                  : 'border-white/[0.08]'
              } rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all`}
              placeholder="privacy@example.com"
              required
            />
            {errors.privacy_contact_email && (
              <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.privacy_contact_email}
              </p>
            )}
          </div>
        </div>

        {/* Advanced Settings (Regulation-Specific) */}
        <div className="rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full px-8 py-6 flex items-center justify-between hover:bg-white/[0.02] transition-all"
          >
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-semibold text-white uppercase tracking-tight">
                Advanced Settings ({regulationType})
              </h3>
              <span className="text-sm text-white/60">
                Required for compliance
              </span>
            </div>
            {showAdvanced ? (
              <ChevronUp className="w-6 h-6 text-white/60" />
            ) : (
              <ChevronDown className="w-6 h-6 text-white/60" />
            )}
          </button>

          {showAdvanced && (
            <div className="px-8 pb-8 space-y-6 border-t border-white/[0.08]">
              <div className="pt-6">
                {renderRegulationSpecificFields(
                  regulationType,
                  formData,
                  setFormData,
                  updateField,
                  updateMetadata,
                  errors
                )}
              </div>
            </div>
          )}
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-8 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white font-medium tracking-tight uppercase disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 rounded-xl transition-all text-white font-medium tracking-tight uppercase shadow-lg shadow-violet-500/20 disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Creating...
              </>
            ) : (
              'Create Policy'
            )}
          </button>
        </div>

        {errors.submit && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
            <p className="text-sm text-red-400">{errors.submit}</p>
          </div>
        )}
      </div>
    </form>
  )
}

// Helper functions
function getDefaultConsentAge(regulationType: RegulationType): number {
  switch (regulationType) {
    case 'GDPR':
      return 16
    case 'CCPA':
    case 'LGPD':
    case 'PIPEDA':
      return 13
    default:
      return 16
  }
}

function getDefaultJurisdictions(regulationType: RegulationType): string[] {
  switch (regulationType) {
    case 'GDPR':
      return ['EU']
    case 'CCPA':
      return ['US-CA']
    case 'LGPD':
      return ['BR']
    case 'PIPEDA':
      return ['CA']
    default:
      return []
  }
}

function validateForm(
  data: PolicyFormData,
  regulationType: RegulationType
): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!data.name || data.name.length < 3) {
    errors.name = 'Policy name must be at least 3 characters'
  }

  if (!data.description || data.description.length < 10) {
    errors.description = 'Description must be at least 10 characters'
  }

  if (data.purposes.length === 0) {
    errors.purposes = 'Select at least one purpose'
  }

  if (data.data_types.length === 0) {
    errors.data_types = 'Select at least one data type'
  }

  if (!data.privacy_notice_url) {
    errors.privacy_notice_url = 'Privacy notice URL is required'
  }

  if (!data.privacy_contact_email) {
    errors.privacy_contact_email = 'Privacy contact email is required'
  }

  // Regulation-specific validation
  if (regulationType === 'GDPR' && !data.legal_basis) {
    errors.legal_basis = 'Legal basis is required for GDPR policies'
  }

  if (
    regulationType === 'CCPA' &&
    !data.ccpa_metadata?.personal_info_categories?.length
  ) {
    errors.ccpa_metadata =
      'Personal information categories are required for CCPA'
  }

  if (regulationType === 'LGPD' && !data.legal_basis) {
    errors.legal_basis = 'Legal basis is required for LGPD policies'
  }

  if (
    regulationType === 'PIPEDA' &&
    !data.pipeda_metadata?.consent_type?.type
  ) {
    errors.pipeda_metadata = 'Consent type is required for PIPEDA'
  }

  return errors
}

function renderRegulationSpecificFields(
  regulationType: RegulationType,
  formData: PolicyFormData,
  _setFormData: React.Dispatch<React.SetStateAction<PolicyFormData>>,
  updateField: (field: keyof PolicyFormData, value: any) => void,
  updateMetadata: (regulation: string, field: string, value: any) => void,
  errors: Record<string, string>
) {
  switch (regulationType) {
    case 'GDPR':
      return (
        <GDPRFields
          formData={formData}
          updateField={updateField}
          updateMetadata={updateMetadata}
          errors={errors}
        />
      )
    case 'CCPA':
      return (
        <CCPAFields
          formData={formData}
          updateField={updateField}
          updateMetadata={updateMetadata}
          errors={errors}
        />
      )
    case 'LGPD':
      return (
        <LGPDFields
          formData={formData}
          updateField={updateField}
          updateMetadata={updateMetadata}
          errors={errors}
        />
      )
    case 'PIPEDA':
      return (
        <PIPEDAFields
          formData={formData}
          updateField={updateField}
          updateMetadata={updateMetadata}
          errors={errors}
        />
      )
    default:
      return null
  }
}

// Regulation-specific field components
const GDPRFields: React.FC<RegulationFieldsProps> = ({
  formData,
  updateField,
  updateMetadata,
  errors,
}) => (
  <div className="space-y-6">
    <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl flex gap-3">
      <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
      <div className="text-sm text-blue-300">
        GDPR requires you to specify a legal basis for data processing and
        support specific data subject rights.
      </div>
    </div>

    {/* Legal Basis */}
    <div>
      <label
        htmlFor="legal_basis"
        className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
      >
        Legal Basis for Processing *
      </label>
      <select
        id="legal_basis"
        value={formData.legal_basis || ''}
        onChange={e => updateField('legal_basis', e.target.value)}
        className={`w-full px-4 py-3 bg-white/[0.02] border ${
          errors.legal_basis ? 'border-red-500/40' : 'border-white/[0.08]'
        } rounded-xl text-white focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all`}
        required
      >
        <option value="">Select legal basis...</option>
        <option value="consent">
          Consent - User has given explicit consent
        </option>
        <option value="contract">
          Contract - Necessary for contract performance
        </option>
        <option value="legal_obligation">
          Legal Obligation - Required by law
        </option>
        <option value="vital_interests">
          Vital Interests - Protect life/health
        </option>
        <option value="public_task">Public Task - Public interest task</option>
        <option value="legitimate_interests">
          Legitimate Interests - Business interests (requires balancing test)
        </option>
      </select>
      {errors.legal_basis && (
        <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {errors.legal_basis}
        </p>
      )}
      {formData.legal_basis === 'legitimate_interests' && (
        <p className="mt-2 text-sm text-amber-300 bg-amber-500/10 p-3 rounded-xl border border-amber-500/30">
          When using legitimate interests, you must conduct and document a
          balancing test showing your interests don't override the rights and
          freedoms of data subjects.
        </p>
      )}
    </div>

    {/* Special Category Data */}
    <div>
      <label className="flex items-start gap-3 cursor-pointer p-4 bg-white/[0.02] border border-white/[0.08] rounded-xl hover:border-white/[0.15] transition-all">
        <input
          type="checkbox"
          checked={formData.is_sensitive_data || false}
          onChange={e => updateField('is_sensitive_data', e.target.checked)}
          className="w-5 h-5 text-indigo-600 rounded mt-1"
        />
        <div>
          <span className="font-medium text-white">
            This policy covers special category data
          </span>
          <p className="text-sm text-white/60 mt-1">
            Health, biometric, racial/ethnic origin, religious beliefs, etc.
          </p>
        </div>
      </label>
      {formData.is_sensitive_data && (
        <div className="mt-3 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-sm text-amber-300">
          Processing special category data requires explicit consent or another
          specific legal basis under Article 9 GDPR. Additional safeguards may
          be required.
        </div>
      )}
    </div>

    {/* Minimum Consent Age */}
    <div>
      <label
        htmlFor="min_age"
        className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
      >
        Minimum Age for Consent
      </label>
      <select
        id="min_age"
        value={formData.minimum_consent_age || 16}
        onChange={e =>
          updateField('minimum_consent_age', parseInt(e.target.value))
        }
        className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all"
      >
        <option value={13}>13 years</option>
        <option value={14}>14 years</option>
        <option value={15}>15 years</option>
        <option value={16}>16 years (default)</option>
      </select>
      <p className="mt-1 text-sm text-white/50">
        Age of consent varies by EU member state (13-16 years). Check
        requirements for your target countries.
      </p>
    </div>

    {/* DPO Contact */}
    <div>
      <label
        htmlFor="dpo_email"
        className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
      >
        Data Protection Officer (DPO) Email
      </label>
      <input
        type="email"
        id="dpo_email"
        value={formData.gdpr_metadata?.dpo_contact?.email || ''}
        onChange={e =>
          updateMetadata('gdpr', 'dpo_contact', { email: e.target.value })
        }
        className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all"
        placeholder="dpo@example.com (if applicable)"
      />
      <p className="mt-1 text-sm text-white/50">
        Required for public authorities and large-scale processing of sensitive
        data
      </p>
    </div>

    {/* Cross-Border Transfers */}
    <div>
      <label className="flex items-start gap-3 cursor-pointer p-4 bg-white/[0.02] border border-white/[0.08] rounded-xl hover:border-white/[0.15] transition-all mb-3">
        <input
          type="checkbox"
          checked={
            formData.gdpr_metadata?.cross_border_transfers?.enabled || false
          }
          onChange={e =>
            updateMetadata('gdpr', 'cross_border_transfers', {
              ...formData.gdpr_metadata?.cross_border_transfers,
              enabled: e.target.checked,
            })
          }
          className="w-5 h-5 text-indigo-600 rounded mt-1"
        />
        <span className="font-medium text-white">
          Data is transferred outside the EU
        </span>
      </label>

      {formData.gdpr_metadata?.cross_border_transfers?.enabled && (
        <div className="space-y-4 p-4 border border-white/[0.08] rounded-xl bg-white/[0.02]">
          <div>
            <label
              htmlFor="transfer_mechanism"
              className="block text-sm font-medium text-white/70 mb-2"
            >
              Transfer Mechanism *
            </label>
            <select
              id="transfer_mechanism"
              className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/40"
              value={
                formData.gdpr_metadata?.cross_border_transfers?.mechanism || ''
              }
              onChange={e =>
                updateMetadata('gdpr', 'cross_border_transfers', {
                  ...formData.gdpr_metadata?.cross_border_transfers,
                  mechanism: e.target.value,
                })
              }
            >
              <option value="">Select mechanism...</option>
              <option value="adequacy_decision">Adequacy Decision</option>
              <option value="standard_contractual_clauses">
                Standard Contractual Clauses (SCCs)
              </option>
              <option value="binding_corporate_rules">
                Binding Corporate Rules (BCRs)
              </option>
              <option value="derogations">
                Derogations (specific situations)
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="dest_countries"
              className="block text-sm font-medium text-white/70 mb-2"
            >
              Destination Countries
            </label>
            <input
              type="text"
              id="dest_countries"
              placeholder="e.g., US, UK, BR"
              className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40"
              onChange={e =>
                updateMetadata('gdpr', 'cross_border_transfers', {
                  ...formData.gdpr_metadata?.cross_border_transfers,
                  destination_countries: e.target.value
                    .split(',')
                    .map(c => c.trim()),
                })
              }
            />
          </div>
        </div>
      )}
    </div>
  </div>
)

const CCPAFields: React.FC<RegulationFieldsProps> = ({
  formData,
  updateField: _updateField,
  updateMetadata,
  errors,
}) => {
  const togglePICategory = (category: string) => {
    const current = formData.ccpa_metadata?.personal_info_categories || []
    const updated = current.includes(category)
      ? current.filter((c: string) => c !== category)
      : [...current, category]
    updateMetadata('ccpa', 'personal_info_categories', updated)
  }

  return (
    <div className="space-y-6">
      <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl flex gap-3">
        <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-blue-300">
          CCPA uses a notice-based model (not consent-based). You must
          categorize personal information and provide "Do Not Sell" opt-out
          mechanism.
        </div>
      </div>

      {/* Personal Information Categories */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-3 uppercase tracking-wider">
          Personal Information Categories Collected *
        </label>
        <p className="text-sm text-white/50 mb-3">
          Select all categories of personal information you collect (CCPA
          statutory categories)
        </p>
        <div className="space-y-2">
          {[
            {
              value: 'identifiers',
              label: 'Identifiers (name, email, IP address, etc.)',
            },
            {
              value: 'commercial_info',
              label: 'Commercial information (purchase history, preferences)',
            },
            {
              value: 'internet_activity',
              label: 'Internet/network activity (browsing, search history)',
            },
            { value: 'geolocation', label: 'Geolocation data' },
            { value: 'biometric', label: 'Biometric information' },
            { value: 'sensory_data', label: 'Audio, visual, or similar data' },
            {
              value: 'professional_info',
              label: 'Professional or employment information',
            },
            { value: 'education_info', label: 'Education information' },
            {
              value: 'inferences',
              label: 'Inferences (profiles, preferences, behavior)',
            },
          ].map(category => (
            <label
              key={category.value}
              className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-all ${
                formData.ccpa_metadata?.personal_info_categories?.includes(
                  category.value
                )
                  ? 'bg-gradient-to-br from-orange-500/20 to-yellow-500/20 border-orange-500/30 text-orange-300'
                  : 'bg-white/[0.02] border-white/[0.08] text-white/60 hover:border-white/[0.15] hover:bg-white/[0.04]'
              }`}
            >
              <input
                type="checkbox"
                checked={
                  formData.ccpa_metadata?.personal_info_categories?.includes(
                    category.value
                  ) || false
                }
                onChange={() => togglePICategory(category.value)}
                className="w-5 h-5 text-indigo-600 rounded"
              />
              <span className="text-sm">{category.label}</span>
            </label>
          ))}
        </div>
        {errors.ccpa_metadata && (
          <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.ccpa_metadata}
          </p>
        )}
      </div>

      {/* Sale of Personal Information */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
          Sale of Personal Information
        </label>
        <label className="flex items-start gap-3 cursor-pointer p-4 border border-white/[0.08] rounded-xl hover:border-white/[0.15] transition-all bg-white/[0.02]">
          <input
            type="checkbox"
            checked={
              formData.ccpa_metadata?.sale_of_personal_info?.is_sold || false
            }
            onChange={e =>
              updateMetadata('ccpa', 'sale_of_personal_info', {
                ...formData.ccpa_metadata?.sale_of_personal_info,
                is_sold: e.target.checked,
              })
            }
            className="w-5 h-5 text-indigo-600 rounded mt-1"
          />
          <div>
            <span className="font-medium text-white">
              We sell personal information
            </span>
            <p className="text-sm text-white/60 mt-1">
              "Sale" under CCPA includes sharing for monetary or other valuable
              consideration
            </p>
          </div>
        </label>
      </div>

      {/* Sharing for Cross-Context Behavioral Advertising */}
      <div>
        <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
          Cross-Context Behavioral Advertising
        </label>
        <label className="flex items-start gap-3 cursor-pointer p-4 border border-white/[0.08] rounded-xl hover:border-white/[0.15] transition-all bg-white/[0.02]">
          <input
            type="checkbox"
            checked={
              formData.ccpa_metadata?.sharing_for_ads?.is_shared || false
            }
            onChange={e =>
              updateMetadata('ccpa', 'sharing_for_ads', {
                ...formData.ccpa_metadata?.sharing_for_ads,
                is_shared: e.target.checked,
              })
            }
            className="w-5 h-5 text-indigo-600 rounded mt-1"
          />
          <div>
            <span className="font-medium text-white">
              We share PI for cross-context behavioral advertising
            </span>
            <p className="text-sm text-white/60 mt-1">
              Sharing PI across different businesses/websites for targeted
              advertising
            </p>
          </div>
        </label>
      </div>

      {/* Do Not Sell Link */}
      <div>
        <label
          htmlFor="dns_url"
          className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
        >
          "Do Not Sell My Personal Information" Link *
        </label>
        <input
          type="url"
          id="dns_url"
          value={
            formData.ccpa_metadata?.do_not_sell_mechanism?.webpage_url || ''
          }
          onChange={e =>
            updateMetadata('ccpa', 'do_not_sell_mechanism', {
              ...formData.ccpa_metadata?.do_not_sell_mechanism,
              webpage_url: e.target.value,
            })
          }
          className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all"
          placeholder="https://example.com/do-not-sell"
          required
        />
        <p className="mt-1 text-sm text-white/50">
          Must be a prominent link on your website/app
        </p>
      </div>

      {/* Global Privacy Control */}
      <div>
        <label className="flex items-start gap-3 cursor-pointer p-4 border border-white/[0.08] rounded-xl hover:border-white/[0.15] transition-all bg-white/[0.02]">
          <input
            type="checkbox"
            checked={formData.ccpa_metadata?.gpc_honored || false}
            onChange={e =>
              updateMetadata('ccpa', 'gpc_honored', e.target.checked)
            }
            className="w-5 h-5 text-indigo-600 rounded mt-1"
          />
          <div>
            <span className="font-medium text-white">
              Honor Global Privacy Control (GPC) signals
            </span>
            <p className="text-sm text-white/60 mt-1">
              Automatically opt-out users who send GPC signal
            </p>
          </div>
        </label>
      </div>
    </div>
  )
}

const LGPDFields: React.FC<RegulationFieldsProps> = ({
  formData,
  updateField,
  updateMetadata,
  errors,
}) => (
  <div className="space-y-6">
    <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl flex gap-3">
      <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
      <div className="text-sm text-blue-300">
        LGPD is similar to GDPR with Brazilian-specific requirements. You must
        specify a legal basis and support data subject rights.
      </div>
    </div>

    {/* Legal Basis */}
    <div>
      <label
        htmlFor="lgpd_legal_basis"
        className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
      >
        Legal Basis for Processing *
      </label>
      <select
        id="lgpd_legal_basis"
        value={formData.legal_basis || ''}
        onChange={e => updateField('legal_basis', e.target.value)}
        className={`w-full px-4 py-3 bg-white/[0.02] border ${
          errors.legal_basis ? 'border-red-500/40' : 'border-white/[0.08]'
        } rounded-xl text-white focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all`}
        required
      >
        <option value="">Select legal basis...</option>
        <option value="consent">Consent - User has given consent</option>
        <option value="legal_obligation">
          Legal Obligation - Required by law
        </option>
        <option value="public_administration">
          Public Administration - By public authority
        </option>
        <option value="research">Research - Studies by research entity</option>
        <option value="contract">Contract - Contract performance</option>
        <option value="judicial_process">
          Judicial Process - Court or arbitration
        </option>
        <option value="life_health_protection">
          Life/Health Protection - Protect life/physical safety
        </option>
        <option value="credit_protection">
          Credit Protection - Credit protection entities
        </option>
        <option value="legitimate_interest">
          Legitimate Interest - Business interests
        </option>
      </select>
      {errors.legal_basis && (
        <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {errors.legal_basis}
        </p>
      )}
    </div>

    {/* Sensitive Data */}
    <div>
      <label className="flex items-start gap-3 cursor-pointer p-4 bg-white/[0.02] border border-white/[0.08] rounded-xl hover:border-white/[0.15] transition-all">
        <input
          type="checkbox"
          checked={formData.is_sensitive_data || false}
          onChange={e => updateField('is_sensitive_data', e.target.checked)}
          className="w-5 h-5 text-indigo-600 rounded mt-1"
        />
        <div>
          <span className="font-medium text-white">
            This policy covers sensitive personal data
          </span>
          <p className="text-sm text-white/60 mt-1">
            Racial/ethnic origin, religious beliefs, health, sexual life,
            genetic/biometric data
          </p>
        </div>
      </label>
    </div>

    {/* Data Protection Officer */}
    <div>
      <label
        htmlFor="lgpd_dpo"
        className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
      >
        Data Protection Officer (Encarregado) Email
      </label>
      <input
        type="email"
        id="lgpd_dpo"
        value={formData.lgpd_metadata?.data_protection_officer?.email || ''}
        onChange={e =>
          updateMetadata('lgpd', 'data_protection_officer', {
            email: e.target.value,
          })
        }
        className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all"
        placeholder="encarregado@empresa.com.br"
      />
      <p className="mt-1 text-sm text-white/50">
        Contact for data subjects to communicate with the organization
      </p>
    </div>

    {/* International Transfers */}
    <div>
      <label className="flex items-start gap-3 cursor-pointer p-4 bg-white/[0.02] border border-white/[0.08] rounded-xl hover:border-white/[0.15] transition-all">
        <input
          type="checkbox"
          checked={
            (formData.lgpd_metadata?.international_transfers?.countries
              ?.length || 0) > 0
          }
          onChange={e => {
            if (!e.target.checked) {
              updateMetadata('lgpd', 'international_transfers', {})
            }
          }}
          className="w-5 h-5 text-indigo-600 rounded mt-1"
        />
        <span className="font-medium text-white">
          Data is transferred internationally
        </span>
      </label>
    </div>
  </div>
)

const PIPEDAFields: React.FC<RegulationFieldsProps> = ({
  formData,
  updateField: _updateField,
  updateMetadata,
  errors,
}) => (
  <div className="space-y-6">
    <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl flex gap-3">
      <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
      <div className="text-sm text-blue-300">
        PIPEDA follows 10 Fair Information Principles. You must obtain
        meaningful consent and maintain accountability for personal information.
      </div>
    </div>

    {/* Consent Type */}
    <div>
      <label
        htmlFor="consent_type"
        className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
      >
        Type of Consent *
      </label>
      <select
        id="consent_type"
        value={formData.pipeda_metadata?.consent_type?.type || ''}
        onChange={e =>
          updateMetadata('pipeda', 'consent_type', { type: e.target.value })
        }
        className={`w-full px-4 py-3 bg-white/[0.02] border ${
          errors.pipeda_metadata ? 'border-red-500/40' : 'border-white/[0.08]'
        } rounded-xl text-white focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all`}
        required
      >
        <option value="">Select consent type...</option>
        <option value="express">
          Express Consent - User explicitly opts in
        </option>
        <option value="implied">
          Implied Consent - Reasonable expectation from action
        </option>
        <option value="opt_out">
          Opt-out - Default collection with opt-out option
        </option>
      </select>
      {errors.pipeda_metadata && (
        <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {errors.pipeda_metadata}
        </p>
      )}
      <p className="mt-1 text-sm text-white/50">
        Express consent required for sensitive information
      </p>
    </div>

    {/* Privacy Officer */}
    <div>
      <label
        htmlFor="privacy_officer"
        className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
      >
        Privacy Officer / Responsible Person *
      </label>
      <input
        type="text"
        id="privacy_officer"
        value={
          formData.pipeda_metadata?.accountability?.responsible_person || ''
        }
        onChange={e =>
          updateMetadata('pipeda', 'accountability', {
            ...formData.pipeda_metadata?.accountability,
            responsible_person: e.target.value,
          })
        }
        className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all"
        placeholder="e.g., Jane Smith, Chief Privacy Officer"
        required
      />
    </div>

    {/* Accountability Contact Email */}
    <div>
      <label
        htmlFor="accountability_email"
        className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
      >
        Accountability Contact Email *
      </label>
      <input
        type="email"
        id="accountability_email"
        value={formData.pipeda_metadata?.accountability?.contact_email || ''}
        onChange={e =>
          updateMetadata('pipeda', 'accountability', {
            ...formData.pipeda_metadata?.accountability,
            contact_email: e.target.value,
          })
        }
        className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all"
        placeholder="privacy@company.ca"
        required
      />
    </div>

    {/* Reasonable Purposes */}
    <div>
      <label
        htmlFor="reasonable_purposes"
        className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider"
      >
        Reasonable Purposes Justification *
      </label>
      <textarea
        id="reasonable_purposes"
        value={
          formData.pipeda_metadata?.reasonable_purposes
            ?.reasonableness_justification || ''
        }
        onChange={e =>
          updateMetadata('pipeda', 'reasonable_purposes', {
            ...formData.pipeda_metadata?.reasonable_purposes,
            reasonableness_justification: e.target.value,
          })
        }
        className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all resize-none"
        rows={3}
        placeholder="Explain why your purposes are reasonable and appropriate for your business..."
        required
      />
      <p className="mt-1 text-sm text-white/50">
        Purposes must be reasonable and appropriate for your business or
        organization
      </p>
    </div>
  </div>
)

export default PolicyForm

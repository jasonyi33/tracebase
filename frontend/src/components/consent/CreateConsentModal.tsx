import React, { useState } from 'react';
import { X, Shield, Loader2, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';
import { contractService } from '../../services/contractService';
import { useWalletStore } from '../../store/walletStore';
import { usePolicies } from '../../hooks/usePolicies';

interface CreateConsentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface FormData {
  userId: string;
  policyId: string;
  purposes: string[];
  dataTypes: string[];
  retentionPeriod: string;
}

const PURPOSES_OPTIONS = [
  { value: 'ml_training', label: 'ML Training' },
  { value: 'analytics', label: 'Analytics' },
  { value: 'product_improvement', label: 'Product Improvement' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'research', label: 'Research' },
];

const DATA_TYPES_OPTIONS = [
  { value: 'chat_messages', label: 'Chat Messages' },
  { value: 'user_profile', label: 'User Profile' },
  { value: 'behavioral_data', label: 'Behavioral Data' },
  { value: 'usage_statistics', label: 'Usage Statistics' },
  { value: 'generated_content', label: 'Generated Content' },
];

const RETENTION_PERIODS = [
  { value: '30_days', label: '30 Days' },
  { value: '90_days', label: '90 Days' },
  { value: '1_year', label: '1 Year' },
  { value: '2_years', label: '2 Years' },
  { value: '5_years', label: '5 Years' },
];

export const CreateConsentModal: React.FC<CreateConsentModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { walletState } = useWalletStore();
  const { policies } = usePolicies();
  const [step, setStep] = useState<'form' | 'processing' | 'success' | 'error'>('form');
  const [error, setError] = useState<string>('');
  const [txId, setTxId] = useState<string>('');
  
  const [formData, setFormData] = useState<FormData>({
    userId: '',
    policyId: '',
    purposes: [],
    dataTypes: [],
    retentionPeriod: '2_years',
  });

  // Get active policies only
  const activePolicies = policies.filter(p => p.is_active);

  // When a policy is selected, auto-populate purposes and data types
  const handlePolicyChange = (policyId: string) => {
    const selectedPolicy = policies.find(p => p.id === policyId);
    
    setFormData(prev => ({
      ...prev,
      policyId,
      // Auto-populate with policy's available options (user can modify)
      purposes: selectedPolicy?.available_purposes || [],
      dataTypes: selectedPolicy?.available_data_types || [],
      retentionPeriod: selectedPolicy?.retention_periods?.[0] || '2_years',
    }));
  };

  const handlePurposeToggle = (purpose: string) => {
    setFormData(prev => ({
      ...prev,
      purposes: prev.purposes.includes(purpose)
        ? prev.purposes.filter(p => p !== purpose)
        : [...prev.purposes, purpose],
    }));
  };

  const handleDataTypeToggle = (dataType: string) => {
    setFormData(prev => ({
      ...prev,
      dataTypes: prev.dataTypes.includes(dataType)
        ? prev.dataTypes.filter(d => d !== dataType)
        : [...prev.dataTypes, dataType],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!walletState?.address) {
      setError('Please connect your wallet first');
      return;
    }

    if (formData.purposes.length === 0) {
      setError('Please select at least one purpose');
      return;
    }

    if (formData.dataTypes.length === 0) {
      setError('Please select at least one data type');
      return;
    }

    setStep('processing');
    setError('');

    try {
      // Step 1: Call backend API to create consent and get proof hash
      console.log('📝 Creating consent record in backend...');
      
      const requestData = {
        user_id: formData.userId,
        policy_id: formData.policyId,
        purposes: formData.purposes,
        data_types: formData.dataTypes,
        retention_period: formData.retentionPeriod,
      };
      console.log('Request data:', requestData);
      
      const response = await fetch('/api/v1/consent', {  // Fixed: removed 's' to match backend
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Using demo token for development (bypasses Supabase auth)
          'Authorization': 'Bearer demo_dev_token',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to create consent';
        try {
          const errorData = await response.json();
          console.error('Backend error response:', errorData);
          
          // Handle Pydantic validation errors (422)
          if (errorData.detail && Array.isArray(errorData.detail)) {
            const validationErrors = errorData.detail.map((err: any) => 
              `${err.loc?.join('.') || 'field'}: ${err.msg}`
            ).join(', ');
            errorMessage = `Validation error: ${validationErrors}`;
          } else if (errorData.detail) {
            errorMessage = errorData.detail;
          }
        } catch (jsonError) {
          // If JSON parsing fails, use response status text
          errorMessage = `${response.status} ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const consent = await response.json();
      console.log('✅ Consent created:', consent);

      // Step 2: Record the hash on blockchain via wallet
      console.log('⛓️  Recording consent on blockchain...');
      const txResult = await contractService.recordConsent(
        consent.consent_id,
        consent.proof_hash
      );

      if (!txResult.success) {
        throw new Error(txResult.error || 'Blockchain transaction failed');
      }

      console.log('✅ Blockchain transaction successful:', txResult);
      setTxId(txResult.transactionId || 'unknown');

      // Step 3: Update backend with blockchain transaction ID
      if (txResult.transactionId && txResult.transactionId !== 'unknown') {
        console.log('💾 Updating backend with transaction ID...');
        await fetch(`/api/v1/consent/${consent.consent_id}/anchor`, {  // Fixed: removed 's'
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer demo_dev_token',
          },
          body: JSON.stringify({
            blockchain_tx_id: txResult.transactionId,
            status: 'anchored',
          }),
        });
      }

      setStep('success');
      
      // Auto-close after 2 seconds
      setTimeout(() => {
        onSuccess();
        handleClose();
      }, 2000);

    } catch (err: any) {
      console.error('❌ Failed to create consent:', err);
      setError(err.message || 'Failed to create consent');
      setStep('error');
    }
  };

  const handleClose = () => {
    setStep('form');
    setError('');
    setTxId('');
    setFormData({
      userId: '',
      policyId: '',
      purposes: [],
      dataTypes: [],
      retentionPeriod: '2_years',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl mx-4 bg-gray-900 border border-purple-500/20 rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900 border-b border-purple-500/20 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Shield className="w-5 h-5 text-purple-400" />
            </div>
            <h2 className="text-xl font-semibold text-white">Record New Consent</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            disabled={step === 'processing'}
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'form' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* User ID */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  User ID
                </label>
                <input
                  type="text"
                  value={formData.userId}
                  onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g., user_123"
                  required
                />
                <p className="mt-1 text-xs text-gray-500">
                  Your internal user identifier (will be hashed for privacy)
                </p>
              </div>

              {/* Policy Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Consent Policy *
                </label>
                <div className="relative">
                  <select
                    value={formData.policyId}
                    onChange={(e) => handlePolicyChange(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent cursor-pointer"
                    required
                  >
                    <option value="">Select a policy...</option>
                    {activePolicies.map((policy) => (
                      <option key={policy.id} value={policy.id}>
                        {policy.name} (v{policy.version})
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
                {formData.policyId ? (
                  <div className="mt-2 p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                    <p className="text-xs text-purple-300">
                      {policies.find(p => p.id === formData.policyId)?.description}
                    </p>
                  </div>
                ) : (
                  <div className="mt-2 flex items-start gap-2 text-xs text-gray-500">
                    <span>💡</span>
                    <div>
                      <span>Choose a consent policy. </span>
                      <button
                        type="button"
                        onClick={() => window.open('/dashboard/policies', '_blank')}
                        className="text-purple-400 hover:text-purple-300 underline"
                      >
                        Create a new policy
                      </button>
                      <span> if needed.</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Purposes */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Purposes
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PURPOSES_OPTIONS.map((purpose) => (
                    <button
                      key={purpose.value}
                      type="button"
                      onClick={() => handlePurposeToggle(purpose.value)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        formData.purposes.includes(purpose.value)
                          ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      {purpose.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Data Types */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Data Types
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {DATA_TYPES_OPTIONS.map((dataType) => (
                    <button
                      key={dataType.value}
                      type="button"
                      onClick={() => handleDataTypeToggle(dataType.value)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        formData.dataTypes.includes(dataType.value)
                          ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      {dataType.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Retention Period */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Retention Period
                </label>
                <select
                  value={formData.retentionPeriod}
                  onChange={(e) => setFormData({ ...formData, retentionPeriod: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {RETENTION_PERIODS.map((period) => (
                    <option key={period.value} value={period.value}>
                      {period.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              {/* Wallet Warning */}
              {!walletState?.address && (
                <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  <p className="text-sm text-amber-400">
                    Please connect your Midnight Lace wallet to continue
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!walletState?.address}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Record Consent on Blockchain
              </button>
            </form>
          )}

          {step === 'processing' && (
            <div className="py-12 text-center">
              <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">
                Recording Consent...
              </h3>
              <p className="text-gray-400 text-sm">
                Creating consent record and anchoring to blockchain
              </p>
            </div>
          )}

          {step === 'success' && (
            <div className="py-12 text-center">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Consent Recorded Successfully!
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                Your consent has been anchored to the Midnight blockchain
              </p>
              {txId && (
                <div className="inline-block px-4 py-2 bg-gray-800 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Transaction ID</p>
                  <p className="text-sm text-purple-400 font-mono">{txId}</p>
                </div>
              )}
            </div>
          )}

          {step === 'error' && (
            <div className="py-12 text-center">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Failed to Record Consent
              </h3>
              <p className="text-gray-400 text-sm mb-4">{error}</p>
              <button
                onClick={() => setStep('form')}
                className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

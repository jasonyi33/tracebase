import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  AlertCircle,
  Info,
  Loader
} from 'lucide-react';
import type { ConsentPolicy, RegulationType } from '../../types';

interface MigrationWizardProps {
  unmigratedPolicies: ConsentPolicy[];
  onComplete: () => void;
  onCancel: () => void;
  onMigratePolicy: (
    policyId: string,
    migrationData: Partial<ConsentPolicy>
  ) => Promise<void>;
}

interface MigrationState {
  policyId: string;
  regulationType: RegulationType;
  migrationData: Partial<ConsentPolicy>;
  status: 'pending' | 'in_progress' | 'completed' | 'error';
  error?: string;
}

const REGULATION_OPTIONS = [
  {
    code: 'GDPR' as RegulationType,
    name: 'GDPR',
    jurisdiction: 'European Union',
    flag: '🇪🇺',
    requiredFields: ['legal_basis', 'applicable_jurisdictions', 'user_rights']
  },
  {
    code: 'CCPA' as RegulationType,
    name: 'CCPA/CPRA',
    jurisdiction: 'California, United States',
    flag: '🇺🇸',
    requiredFields: [
      'ccpa_metadata.personal_info_categories',
      'ccpa_metadata.business_purposes',
      'ccpa_metadata.do_not_sell_mechanism'
    ]
  },
  {
    code: 'LGPD' as RegulationType,
    name: 'LGPD',
    jurisdiction: 'Brazil',
    flag: '🇧🇷',
    requiredFields: ['legal_basis', 'applicable_jurisdictions']
  },
  {
    code: 'PIPEDA' as RegulationType,
    name: 'PIPEDA',
    jurisdiction: 'Canada',
    flag: '🇨🇦',
    requiredFields: [
      'pipeda_metadata.consent_type',
      'pipeda_metadata.accountability',
      'pipeda_metadata.reasonable_purposes'
    ]
  }
];

export const MigrationWizard: React.FC<MigrationWizardProps> = ({
  unmigratedPolicies,
  onComplete,
  onCancel,
  onMigratePolicy
}) => {
  const [currentStep, setCurrentStep] = useState<
    'list' | 'select_regulation' | 'configure' | 'review'
  >('list');
  const [currentPolicyIndex, setCurrentPolicyIndex] = useState(0);
  const [selectedRegulation, setSelectedRegulation] =
    useState<RegulationType | null>(null);
  const [migrationStates, setMigrationStates] = useState<
    Record<string, MigrationState>
  >({});
  const [configData, setConfigData] = useState<Partial<ConsentPolicy>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentPolicy = unmigratedPolicies[currentPolicyIndex];
  const totalPolicies = unmigratedPolicies.length;
  const completedCount = Object.values(migrationStates).filter(
    (s) => s.status === 'completed'
  ).length;

  useEffect(() => {
    // Initialize migration states
    const initialStates: Record<string, MigrationState> = {};
    unmigratedPolicies.forEach((policy) => {
      initialStates[policy.id] = {
        policyId: policy.id,
        regulationType: 'GDPR',
        migrationData: {},
        status: 'pending'
      };
    });
    setMigrationStates(initialStates);
  }, [unmigratedPolicies]);

  const handleSelectRegulation = (regulation: RegulationType) => {
    setSelectedRegulation(regulation);
    setCurrentStep('configure');
  };

  const handleConfigureComplete = (data: Partial<ConsentPolicy>) => {
    setConfigData(data);
    setCurrentStep('review');
  };

  const handleConfirmMigration = async () => {
    if (!currentPolicy || !selectedRegulation) return;

    setIsSubmitting(true);

    try {
      const migrationData: Partial<ConsentPolicy> = {
        regulation_type: selectedRegulation,
        ...configData
      };

      // Update migration state
      setMigrationStates((prev) => ({
        ...prev,
        [currentPolicy.id]: {
          ...prev[currentPolicy.id],
          status: 'in_progress',
          regulationType: selectedRegulation,
          migrationData
        }
      }));

      // Call the migration API
      await onMigratePolicy(currentPolicy.id, migrationData);

      // Mark as completed
      setMigrationStates((prev) => ({
        ...prev,
        [currentPolicy.id]: {
          ...prev[currentPolicy.id],
          status: 'completed'
        }
      }));

      // Move to next policy or complete
      if (currentPolicyIndex < totalPolicies - 1) {
        setCurrentPolicyIndex(currentPolicyIndex + 1);
        setCurrentStep('list');
        setSelectedRegulation(null);
        setConfigData({});
      } else {
        // All policies migrated
        onComplete();
      }
    } catch (error) {
      // Mark as error
      setMigrationStates((prev) => ({
        ...prev,
        [currentPolicy.id]: {
          ...prev[currentPolicy.id],
          status: 'error',
          error: error instanceof Error ? error.message : 'Migration failed'
        }
      }));

      setCurrentStep('list');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkipPolicy = () => {
    if (currentPolicyIndex < totalPolicies - 1) {
      setCurrentPolicyIndex(currentPolicyIndex + 1);
      setCurrentStep('list');
      setSelectedRegulation(null);
      setConfigData({});
    } else {
      onComplete();
    }
  };

  const renderProgressBar = () => (
    <div className="mb-8">
      <div className="flex justify-between text-sm text-gray-600 mb-2">
        <span>Migration Progress</span>
        <span>
          {completedCount} of {totalPolicies} completed
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
          style={{ width: `${(completedCount / totalPolicies) * 100}%` }}
        />
      </div>
    </div>
  );

  const renderPolicyList = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Policies Requiring Migration
      </h3>

      <div className="space-y-3">
        {unmigratedPolicies.map((policy, index) => {
          const state = migrationStates[policy.id];
          const isCurrent = index === currentPolicyIndex;

          return (
            <div
              key={policy.id}
              className={`border rounded-lg p-4 ${
                isCurrent
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{policy.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    {policy.description}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>
                      Purposes: {policy.available_purposes?.join(', ') || 'None'}
                    </span>
                  </div>
                </div>

                <div className="flex-shrink-0 ml-4">
                  {state?.status === 'completed' && (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-5 w-5" />
                      <span className="text-sm font-medium">Migrated</span>
                    </div>
                  )}
                  {state?.status === 'error' && (
                    <div className="flex items-center gap-2 text-red-600">
                      <AlertCircle className="h-5 w-5" />
                      <span className="text-sm font-medium">Error</span>
                    </div>
                  )}
                  {state?.status === 'pending' && isCurrent && (
                    <div className="text-indigo-600 font-medium text-sm">
                      Current
                    </div>
                  )}
                </div>
              </div>

              {isCurrent && state?.status !== 'completed' && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => setCurrentStep('select_regulation')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
                  >
                    Migrate This Policy
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleSkipPolicy}
                    className="ml-3 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Skip for now
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderRegulationSelection = () => (
    <div>
      <button
        onClick={() => setCurrentStep('list')}
        className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-6"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to policy list
      </button>

      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Select Regulation for: {currentPolicy?.name}
      </h3>
      <p className="text-sm text-gray-600 mb-6">
        Choose the privacy regulation that applies to this policy
      </p>

      <div className="space-y-3">
        {REGULATION_OPTIONS.map((option) => (
          <button
            key={option.code}
            onClick={() => handleSelectRegulation(option.code)}
            className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-indigo-500 transition-colors text-left flex items-start gap-4"
          >
            <span className="text-3xl">{option.flag}</span>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">
                {option.jurisdiction}
              </h4>
              <p className="text-sm text-gray-600">{option.name}</p>
              <p className="text-xs text-gray-500 mt-1">
                Required: {option.requiredFields.join(', ')}
              </p>
            </div>
            <ChevronRight className="text-gray-400 flex-shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );

  const renderConfiguration = () => {
    if (!selectedRegulation) return null;

    return (
      <div>
        <button
          onClick={() => setCurrentStep('select_regulation')}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-6"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to regulation selection
        </button>

        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Configure {selectedRegulation} Settings
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          Fill in the required fields for {selectedRegulation} compliance
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">
                Configuration Preview (Simplified)
              </p>
              <p>
                In a full implementation, this would show regulation-specific
                form fields similar to the PolicyForm component. For this
                migration wizard, you would fill in the required fields for{' '}
                {selectedRegulation}.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() =>
              handleConfigureComplete({
                applicable_jurisdictions:
                  selectedRegulation === 'GDPR'
                    ? ['EU']
                    : selectedRegulation === 'CCPA'
                    ? ['US-CA']
                    : selectedRegulation === 'LGPD'
                    ? ['BR']
                    : ['CA']
              })
            }
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          >
            Continue to Review
          </button>
          <button
            onClick={() => setCurrentStep('select_regulation')}
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  };

  const renderReview = () => (
    <div>
      <button
        onClick={() => setCurrentStep('configure')}
        className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-6"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to configuration
      </button>

      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Review Migration
      </h3>
      <p className="text-sm text-gray-600 mb-6">
        Please review the changes before confirming
      </p>

      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <div className="space-y-4">
          <div>
            <span className="text-sm text-gray-600">Policy Name:</span>
            <p className="font-medium">{currentPolicy?.name}</p>
          </div>

          <div>
            <span className="text-sm text-gray-600">New Regulation Type:</span>
            <p className="font-medium">{selectedRegulation}</p>
          </div>

          <div>
            <span className="text-sm text-gray-600">
              Applicable Jurisdictions:
            </span>
            <p className="font-medium">
              {configData.applicable_jurisdictions?.join(', ') || 'Not set'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <p className="font-medium mb-1">Important Note</p>
            <p>
              This migration will update the policy to {selectedRegulation}.
              Existing consents remain valid and will continue to work. You can
              always update the policy settings later if needed.
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleConfirmMigration}
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader className="h-4 w-4 animate-spin" />
              Migrating...
            </>
          ) : (
            <>
              <CheckCircle className="h-4 w-4" />
              Confirm Migration
            </>
          )}
        </button>
        <button
          onClick={() => setCurrentStep('configure')}
          disabled={isSubmitting}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Policy Migration Wizard
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Update your policies to specify regulation types
            </p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close wizard"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {renderProgressBar()}

          {currentStep === 'list' && renderPolicyList()}
          {currentStep === 'select_regulation' && renderRegulationSelection()}
          {currentStep === 'configure' && renderConfiguration()}
          {currentStep === 'review' && renderReview()}
        </div>
      </div>
    </div>
  );
};

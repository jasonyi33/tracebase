import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../common/Button';
import { ChevronLeft, ChevronRight, ExternalLink, CheckCircle2, Info } from 'lucide-react';

// Regulation option data structure
interface RegulationOption {
  id: string;
  name: string;
  code: string;
  jurisdiction: string;
  flag: string;
  description: string;
  requirements: string[];
  learnMoreUrl: string;
}

const REGULATION_OPTIONS: RegulationOption[] = [
  {
    id: 'gdpr',
    name: 'General Data Protection Regulation',
    code: 'GDPR',
    jurisdiction: 'European Union',
    flag: '🇪🇺',
    description: 'Required for processing personal data of EU residents',
    requirements: [
      'Legal basis for data processing (consent, contract, legitimate interests, etc.)',
      'Data subject rights implementation (access, erasure, portability, objection, restriction)',
      'Special category data handling with explicit consent',
      'Cross-border transfer mechanisms (adequacy decisions, SCCs, BCRs)',
      'Data Protection Officer (DPO) contact information if required',
      'Minimum consent age: 13-16 years (varies by member state)',
    ],
    learnMoreUrl: 'https://gdpr.eu/what-is-gdpr/',
  },
  {
    id: 'ccpa',
    name: 'California Consumer Privacy Act',
    code: 'CCPA',
    jurisdiction: 'California, USA',
    flag: '🇺🇸',
    description: 'Required for businesses collecting personal information of California residents',
    requirements: [
      'Personal information categories (11 categories: identifiers, commercial info, biometric, etc.)',
      'Business purposes for data collection clearly stated',
      '"Do Not Sell My Personal Information" mechanism prominently displayed',
      'Sale and sharing status of personal information disclosed',
      'Service provider vs third party distinctions',
      'Global Privacy Control (GPC) signal honored',
      'Minimum opt-in age for sale: 13-16 years',
    ],
    learnMoreUrl: 'https://oag.ca.gov/privacy/ccpa',
  },
  {
    id: 'lgpd',
    name: 'Lei Geral de Proteção de Dados',
    code: 'LGPD',
    jurisdiction: 'Brazil',
    flag: '🇧🇷',
    description: 'Required for processing personal data of Brazilian residents',
    requirements: [
      'Legal basis for data processing (10 bases including consent, compliance, credit protection)',
      'Sensitive data handling with explicit consent or legal authorization',
      'Data subject rights similar to GDPR plus review of automated decisions',
      'International data transfers with adequate safeguards',
      'ANPD (National Data Protection Authority) compliance',
      'Minimum consent age: 13 years',
    ],
    learnMoreUrl: 'https://www.gov.br/cidadania/pt-br/acesso-a-informacao/lgpd',
  },
  {
    id: 'pipeda',
    name: 'Personal Information Protection and Electronic Documents Act',
    code: 'PIPEDA',
    jurisdiction: 'Canada',
    flag: '🇨🇦',
    description: 'Required for commercial activities involving personal information in Canada',
    requirements: [
      'Consent type specification (express, implied, or opt-out)',
      '10 Fair Information Principles compliance',
      'Reasonable purposes justification for data collection',
      'Accountability principle with designated responsible person',
      'Data subject rights: access, correction, challenge compliance',
      'Minimum meaningful consent age: 13 years',
    ],
    learnMoreUrl: 'https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/',
  },
];

type WizardStep = 'selection' | 'confirmation';

const RegulationWizard: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<WizardStep>('selection');
  const [selectedRegulation, setSelectedRegulation] = useState<RegulationOption | null>(null);

  const handleSelectRegulation = (regulation: RegulationOption) => {
    setSelectedRegulation(regulation);
    setCurrentStep('confirmation');
  };

  const handleBack = () => {
    setCurrentStep('selection');
    setSelectedRegulation(null);
  };

  const handleCancel = () => {
    navigate('/dashboard/policies');
  };

  const handleStartCreating = () => {
    if (selectedRegulation) {
      navigate(`/dashboard/policies/create?regulation=${selectedRegulation.code}`);
    }
  };

  return (
    <div className="min-h-screen bg-dark-500 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-white">
              {currentStep === 'selection' ? 'Create New Policy' : 'Confirm Regulation'}
            </h1>
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
          <div className="flex items-center space-x-2 text-gray-400 text-sm">
            <span className={currentStep === 'selection' ? 'text-midnight-400 font-medium' : ''}>
              1. Select Regulation
            </span>
            <ChevronRight className="w-4 h-4" />
            <span className={currentStep === 'confirmation' ? 'text-midnight-400 font-medium' : ''}>
              2. Review Requirements
            </span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-500">3. Configure Policy</span>
          </div>
        </div>

        {/* Step 1: Jurisdiction Selection */}
        {currentStep === 'selection' && (
          <div className="space-y-6">
            <div className="bg-dark-400 rounded-lg p-6 border border-dark-300">
              <div className="flex items-start space-x-3">
                <Info className="w-5 h-5 text-midnight-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h2 className="text-xl font-semibold text-white mb-2">
                    Where are your users located?
                  </h2>
                  <p className="text-gray-400">
                    Select the jurisdiction that applies to your data processing activities.
                    This will determine which privacy regulation you need to comply with.
                  </p>
                </div>
              </div>
            </div>

            {/* Regulation Options Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {REGULATION_OPTIONS.map((regulation) => (
                <button
                  key={regulation.id}
                  onClick={() => handleSelectRegulation(regulation)}
                  className="bg-dark-400 border border-dark-300 rounded-lg p-6 text-left
                           hover:border-midnight-400 hover:bg-dark-300 transition-all duration-200
                           focus:outline-none focus:ring-2 focus:ring-midnight-400 focus:ring-offset-2 focus:ring-offset-dark-500
                           group"
                >
                  <div className="flex items-start space-x-4">
                    <div className="text-5xl flex-shrink-0">{regulation.flag}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold text-white group-hover:text-midnight-400 transition-colors">
                          {regulation.jurisdiction}
                        </h3>
                        <span className="px-3 py-1 bg-midnight-500/20 text-midnight-400 text-xs font-medium rounded-full">
                          {regulation.code}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        {regulation.description}
                      </p>
                      <div className="mt-4 flex items-center text-midnight-400 text-sm font-medium">
                        <span>Select</span>
                        <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Confirmation & Requirements */}
        {currentStep === 'confirmation' && selectedRegulation && (
          <div className="space-y-6">
            {/* Regulation Summary */}
            <div className="bg-dark-400 rounded-lg p-6 border border-dark-300">
              <div className="flex items-start space-x-4">
                <div className="text-5xl flex-shrink-0">{selectedRegulation.flag}</div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h2 className="text-2xl font-bold text-white">
                      {selectedRegulation.jurisdiction}
                    </h2>
                    <span className="px-3 py-1 bg-midnight-500/20 text-midnight-400 text-sm font-medium rounded-full">
                      {selectedRegulation.code}
                    </span>
                  </div>
                  <p className="text-xl text-gray-300 mb-1">{selectedRegulation.name}</p>
                  <p className="text-gray-400">{selectedRegulation.description}</p>
                </div>
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-dark-400 rounded-lg p-6 border border-dark-300">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                What you need to know about {selectedRegulation.code}
              </h3>
              <p className="text-gray-400 mb-6">
                When creating a {selectedRegulation.code} policy, you'll need to provide the following information:
              </p>
              <ul className="space-y-3">
                {selectedRegulation.requirements.map((requirement, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-midnight-500/20 flex items-center justify-center mt-0.5">
                      <span className="text-midnight-400 text-xs font-medium">{index + 1}</span>
                    </div>
                    <span className="text-gray-300 leading-relaxed">{requirement}</span>
                  </li>
                ))}
              </ul>

              {/* Learn More Link */}
              <div className="mt-6 pt-6 border-t border-dark-300">
                <a
                  href={selectedRegulation.learnMoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-midnight-400 hover:text-midnight-300 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  <span className="font-medium">Learn more about {selectedRegulation.code}</span>
                </a>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4">
              <Button
                variant="outline"
                leftIcon={<ChevronLeft className="w-4 h-4" />}
                onClick={handleBack}
              >
                Back
              </Button>
              <Button
                variant="primary"
                rightIcon={<ChevronRight className="w-4 h-4" />}
                onClick={handleStartCreating}
              >
                Start Creating Policy
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegulationWizard;

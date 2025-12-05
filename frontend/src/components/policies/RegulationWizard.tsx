import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
    flag: 'EU',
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
    flag: 'US',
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
    flag: 'BR',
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
    flag: 'CA',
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
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-[32rem] h-[32rem] bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Top Navigation Bar */}
        <div className="border-b border-white/[0.08] bg-gradient-to-r from-white/[0.02] to-transparent backdrop-blur-xl">
          <div className="max-w-[1800px] mx-auto px-8 py-6 flex items-center justify-between">
            <div>
              <h1
                className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.95] text-white"
                style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  fontWeight: 700,
                  letterSpacing: '-0.04em'
                }}
              >
                {currentStep === 'selection' ? 'Create New Policy' : 'Confirm Regulation'}
              </h1>
              <p className="text-white/70 text-lg leading-relaxed tracking-tight mt-2">Configure compliance policies for your data processing activities</p>
            </div>
            <button
              onClick={handleCancel}
              className="px-6 py-3 rounded-xl bg-white/[0.02] border border-white/[0.1] hover:border-white/[0.2] hover:bg-white/[0.05] text-white font-medium transition-all duration-300"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex">
          {/* Left Sidebar - Progress Timeline */}
          <div className="w-80 border-r border-white/[0.08] bg-gradient-to-b from-white/[0.02] to-transparent backdrop-blur-xl p-8">
            <div className="space-y-8">
              <div>
                <h3 className="text-xs font-semibold text-white/40 tracking-wider uppercase mb-4">Policy Creation</h3>

                {/* Visual Timeline */}
                <div className="relative space-y-6">
                  {/* Timeline Line */}
                  <div className="absolute left-4 top-6 bottom-6 w-px bg-gradient-to-b from-violet-500/40 via-indigo-500/40 to-blue-500/40"></div>

                  {/* Step 1 */}
                  <div className="relative flex items-start gap-4">
                    <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'selection' ? 'bg-gradient-to-br from-violet-500 to-indigo-500 ring-4 ring-violet-500/20' : 'bg-white/[0.08] border border-white/[0.2]'} transition-all duration-300`}>
                      {currentStep !== 'selection' && selectedRegulation ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <span className={`text-sm font-bold ${currentStep === 'selection' ? 'text-white' : 'text-white/40'}`}>1</span>
                      )}
                    </div>
                    <div className="flex-1 pt-1">
                      <h4 className={`font-semibold ${currentStep === 'selection' ? 'text-white' : 'text-white/60'}`}>Select Regulation</h4>
                      <p className="text-xs text-white/40 mt-1">Choose applicable jurisdiction</p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="relative flex items-start gap-4">
                    <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'confirmation' ? 'bg-gradient-to-br from-violet-500 to-indigo-500 ring-4 ring-violet-500/20' : 'bg-white/[0.08] border border-white/[0.2]'} transition-all duration-300`}>
                      <span className={`text-sm font-bold ${currentStep === 'confirmation' ? 'text-white' : 'text-white/40'}`}>2</span>
                    </div>
                    <div className="flex-1 pt-1">
                      <h4 className={`font-semibold ${currentStep === 'confirmation' ? 'text-white' : 'text-white/60'}`}>Review Requirements</h4>
                      <p className="text-xs text-white/40 mt-1">Understand compliance needs</p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="relative flex items-start gap-4">
                    <div className="relative z-10 w-8 h-8 rounded-full bg-white/[0.08] border border-white/[0.2] flex items-center justify-center transition-all duration-300">
                      <span className="text-sm font-bold text-white/40">3</span>
                    </div>
                    <div className="flex-1 pt-1">
                      <h4 className="font-semibold text-white/60">Configure Policy</h4>
                      <p className="text-xs text-white/40 mt-1">Set up data processing rules</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Help Section */}
              {currentStep === 'selection' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 p-6"
                >
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-white mb-2">Need Help?</h4>
                      <p className="text-sm text-white/70 leading-relaxed">
                        Not sure which regulation applies? Select based on where your users are located or where your company operates.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Selected Regulation Summary */}
              {selectedRegulation && currentStep === 'confirmation' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border border-violet-500/20 p-6"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl font-bold tracking-tight">{selectedRegulation.flag}</span>
                    <span className="px-3 py-1 bg-violet-500/20 border border-violet-500/30 text-violet-300 text-xs font-bold rounded-full">
                      {selectedRegulation.code}
                    </span>
                  </div>
                  <h4 className="font-bold text-white mb-1">{selectedRegulation.jurisdiction}</h4>
                  <p className="text-xs text-white/60">{selectedRegulation.name}</p>
                </motion.div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-[1400px] mx-auto px-12 py-12">
              {/* Step 1: Jurisdiction Selection */}
              {currentStep === 'selection' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="space-y-8"
                >
                  <div>
                    <h2 className="text-lg font-medium tracking-tight text-white/90 mb-2">Select Jurisdiction</h2>
                    <p className="text-white/60">Choose the regulation that applies to your data processing activities based on where your users are located.</p>
                  </div>

                  {/* Regulation Options Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {REGULATION_OPTIONS.map((regulation, index) => (
                      <motion.button
                        key={regulation.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
                        onClick={() => handleSelectRegulation(regulation)}
                        className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 text-left transition-all duration-500 hover:border-violet-500/40 hover:bg-white/[0.05] hover:scale-[1.01] hover:shadow-2xl hover:shadow-violet-500/20 focus:outline-none focus:ring-2 focus:ring-violet-400"
                      >
                        {/* Gradient overlay on hover */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                          <div className="absolute inset-0 bg-gradient-to-r from-violet-500/20 via-indigo-500/20 to-violet-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
                        </div>

                        {/* Shimmer effect */}
                        <div className="absolute inset-0 overflow-hidden">
                          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                        </div>

                        <div className="relative z-10">
                          {/* Header */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-4">
                              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/30 flex items-center justify-center">
                                <span className="text-2xl font-bold text-violet-300">{regulation.flag}</span>
                              </div>
                              <div>
                                <h3 className="text-xl font-bold text-white mb-1">
                                  {regulation.jurisdiction}
                                </h3>
                                <span className="px-3 py-1 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold rounded-full tracking-wider">
                                  {regulation.code}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="space-y-4">
                            <div>
                              <p className="text-sm font-medium text-white/90 mb-1">{regulation.name}</p>
                              <p className="text-sm text-white/60 leading-relaxed">
                                {regulation.description}
                              </p>
                            </div>

                            {/* Stats */}
                            <div className="flex items-center gap-4 pt-4 border-t border-white/[0.05]">
                              <div className="flex items-center gap-2 text-xs text-white/50">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{regulation.requirements.length} Requirements</span>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-emerald-400/80">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                <span>Blockchain Verified</span>
                              </div>
                            </div>

                            {/* Action */}
                            <div className="flex items-center justify-between pt-2">
                              <span className="text-sm font-medium text-violet-400 group-hover:text-violet-300 transition-colors">
                                Select Regulation
                              </span>
                              <ChevronRight className="w-5 h-5 text-violet-400 group-hover:translate-x-1 transition-transform" />
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 2: Confirmation & Requirements */}
              {currentStep === 'confirmation' && selectedRegulation && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="space-y-8"
                >
                  <div>
                    <h2 className="text-lg font-medium tracking-tight text-white/90 mb-2">Review Requirements</h2>
                    <p className="text-white/60">Review the compliance requirements for {selectedRegulation.jurisdiction} before proceeding.</p>
                  </div>

                  {/* Requirements Card */}
                  <div className="rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8">
                    <div className="flex items-start gap-3 mb-6">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2">
                          {selectedRegulation.code} Compliance Requirements
                        </h3>
                        <p className="text-white/60">
                          When creating a {selectedRegulation.code} policy, you'll need to provide the following information:
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {selectedRegulation.requirements.map((requirement, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 + index * 0.05 }}
                          className="flex items-start gap-3 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] hover:border-white/[0.08] transition-all duration-300"
                        >
                          <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/30 flex items-center justify-center mt-0.5">
                            <span className="text-violet-300 text-xs font-bold">{index + 1}</span>
                          </div>
                          <span className="text-sm text-white/80 leading-relaxed">{requirement}</span>
                        </motion.div>
                      ))}
                    </div>

                    {/* Learn More Link */}
                    <div className="mt-8 pt-8 border-t border-white/[0.05] flex items-center justify-between">
                      <a
                        href={selectedRegulation.learnMoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 transition-colors group"
                      >
                        <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        <span className="font-medium">Learn More About {selectedRegulation.code}</span>
                      </a>
                      <div className="flex items-center gap-2 text-xs text-emerald-400/80">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span>Blockchain Verified</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between gap-4">
                    <button
                      onClick={handleBack}
                      className="flex items-center gap-2 px-8 py-4 rounded-xl bg-white/[0.02] border border-white/[0.1] hover:border-white/[0.2] hover:bg-white/[0.05] text-white font-medium transition-all duration-300"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      onClick={handleStartCreating}
                      className="flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/50 hover:scale-[1.02]"
                    >
                      <span>Start Creating Policy</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegulationWizard;

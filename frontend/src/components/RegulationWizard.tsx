import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Globe, 
  FileText, 
  CheckCircle,
  AlertCircle,
  Loader2 
} from 'lucide-react';
import type { RegulationType, GeolocationResponse, RegulationInfo } from '../types';
import apiClient from '../api/client';

interface RegulationWizardProps {
  onComplete: (regulationData: RegulationFormData) => void;
  onCancel: () => void;
}

export interface RegulationFormData {
  regulation_type: RegulationType;
  jurisdictions: string[];
  legal_basis?: string;
  privacy_contact?: string;
  gdpr_metadata?: any;
  ccpa_metadata?: any;
  lgpd_metadata?: any;
  pipeda_metadata?: any;
}

const REGULATION_METADATA: Record<RegulationType, RegulationInfo> = {
  GDPR: {
    name: 'General Data Protection Regulation',
    abbreviation: 'GDPR',
    jurisdictions: ['EU', 'EEA'],
    jurisdiction_name: 'European Union & EEA',
    color: '#3b82f6',
    emoji: '🇪🇺',
    effective_date: '2018-05-25',
    url: 'https://gdpr-info.eu/'
  },
  CCPA: {
    name: 'California Consumer Privacy Act',
    abbreviation: 'CCPA',
    jurisdictions: ['US-CA'],
    jurisdiction_name: 'California, USA',
    color: '#10b981',
    emoji: '🇺🇸',
    effective_date: '2020-01-01',
    url: 'https://oag.ca.gov/privacy/ccpa'
  },
  CPRA: {
    name: 'California Privacy Rights Act',
    abbreviation: 'CPRA',
    jurisdictions: ['US-CA'],
    jurisdiction_name: 'California, USA',
    color: '#059669',
    emoji: '🇺🇸',
    effective_date: '2023-01-01',
    url: 'https://oag.ca.gov/privacy/ccpa'
  },
  LGPD: {
    name: 'Lei Geral de Proteção de Dados',
    abbreviation: 'LGPD',
    jurisdictions: ['BR'],
    jurisdiction_name: 'Brazil',
    color: '#eab308',
    emoji: '🇧🇷',
    effective_date: '2020-09-18',
    url: 'https://www.gov.br/cidadania/pt-br/acesso-a-informacao/lgpd'
  },
  PIPEDA: {
    name: 'Personal Information Protection and Electronic Documents Act',
    abbreviation: 'PIPEDA',
    jurisdictions: ['CA'],
    jurisdiction_name: 'Canada',
    color: '#a855f7',
    emoji: '🇨🇦',
    effective_date: '2001-01-01',
    url: 'https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/'
  },
  UNSPECIFIED: {
    name: 'No Specific Regulation',
    abbreviation: 'None',
    jurisdictions: [],
    jurisdiction_name: 'Global',
    color: '#6b7280',
    emoji: '🌐',
    url: ''
  }
};

export default function RegulationWizard({ onComplete, onCancel }: RegulationWizardProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<RegulationFormData>({
    regulation_type: 'UNSPECIFIED' as RegulationType,
    jurisdictions: [],
    legal_basis: '',
    privacy_contact: '',
  });
  
  const [geoDetecting, setGeoDetecting] = useState(false);
  const [geoData, setGeoData] = useState<GeolocationResponse | null>(null);
  const [showGeoSuggestion, setShowGeoSuggestion] = useState(false);

  // auto-detect geolocation on mount
  useEffect(() => {
    detectGeolocation();
  }, []);

  const detectGeolocation = async () => {
    setGeoDetecting(true);
    try {
      const data: GeolocationResponse = await apiClient.detectGeolocation();
      setGeoData(data);
      
      if (data.success && data.suggested_regulation && data.suggested_regulation !== 'UNSPECIFIED') {
        setShowGeoSuggestion(true);
      }
    } catch (error) {
      console.error('geolocation detection failed:', error);
    } finally {
      setGeoDetecting(false);
    }
  };

  const applySuggestedRegulation = () => {
    if (geoData?.suggested_regulation) {
      setFormData(prev => ({
        ...prev,
        regulation_type: geoData.suggested_regulation,
        jurisdictions: geoData.country_code ? [geoData.country_code] : []
      }));
      setShowGeoSuggestion(false);
    }
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleComplete = () => {
    onComplete(formData);
  };

  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex items-start gap-3">
        <Globe className="w-6 h-6 text-violet-400 mt-1" />
        <div>
          <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif' }}>
            select regulation
          </h3>
          <p className="text-sm text-gray-400">
            choose the privacy regulation that applies to your jurisdiction
          </p>
        </div>
      </div>

      {/* geolocation suggestion */}
      {geoDetecting && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-violet-500/10 border border-violet-500/20">
          <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
          <span className="text-sm text-violet-200">detecting your location...</span>
        </div>
      )}

      {showGeoSuggestion && geoData?.suggested_regulation && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-3 rounded-lg bg-blue-500/10 border border-blue-500/20"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
                style={{ backgroundColor: `${REGULATION_METADATA[geoData.suggested_regulation]?.color}20` }}
              >
                {REGULATION_METADATA[geoData.suggested_regulation]?.emoji}
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  we detected you're in {geoData.city}, {geoData.country_name}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  suggested regulation: <span className="text-blue-400 font-medium">{geoData.suggested_regulation}</span>
                </p>
              </div>
            </div>
            <button
              onClick={applySuggestedRegulation}
              className="px-3 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            >
              apply
            </button>
          </div>
        </motion.div>
      )}

      {/* regulation selector */}
      <div className="space-y-3">
        {Object.entries(REGULATION_METADATA).map(([key, info]) => {
          const isSelected = formData.regulation_type === key;
          
          return (
            <button
              key={key}
              onClick={() => setFormData(prev => ({ 
                ...prev, 
                regulation_type: key as RegulationType,
                jurisdictions: info.jurisdictions 
              }))}
              className={`
                w-full px-4 py-4 rounded-lg border transition-all text-left
                ${isSelected 
                  ? 'border-violet-500 bg-violet-500/10' 
                  : 'border-gray-700 bg-gray-800/40 hover:border-gray-600'
                }
              `}
            >
              <div className="flex items-start gap-4">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ backgroundColor: `${info.color}20` }}
                >
                  {info.emoji}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white" style={{ fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif' }}>
                      {info.abbreviation}
                    </span>
                    {isSelected && <CheckCircle className="w-4 h-4 text-violet-400" />}
                  </div>
                  <p className="text-sm text-gray-400 mb-1">{info.name}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{info.jurisdiction_name}</span>
                    {info.effective_date && (
                      <>
                        <span>•</span>
                        <span>effective {new Date(info.effective_date).getFullYear()}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex items-start gap-3">
        <FileText className="w-6 h-6 text-violet-400 mt-1" />
        <div>
          <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif' }}>
            regulation details
          </h3>
          <p className="text-sm text-gray-400">
            provide regulation-specific information for {REGULATION_METADATA[formData.regulation_type]?.abbreviation || 'compliance'}
          </p>
        </div>
      </div>

      {/* privacy contact */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          privacy contact email
        </label>
        <input
          type="email"
          value={formData.privacy_contact || ''}
          onChange={(e) => setFormData(prev => ({ ...prev, privacy_contact: e.target.value }))}
          placeholder="privacy@company.com"
          className="w-full px-4 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
        />
      </div>

      {/* regulation-specific fields */}
      {formData.regulation_type === 'GDPR' && (
        <div className="space-y-4 p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
          <h4 className="text-sm font-semibold text-blue-300">gdpr requirements</h4>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              legal basis for processing
            </label>
            <select
              value={formData.legal_basis || ''}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                legal_basis: e.target.value,
                gdpr_metadata: {
                  ...prev.gdpr_metadata,
                  legal_basis: e.target.value
                }
              }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            >
              <option value="">select legal basis</option>
              <option value="consent">consent</option>
              <option value="contract">contract</option>
              <option value="legal_obligation">legal obligation</option>
              <option value="vital_interests">vital interests</option>
              <option value="public_task">public task</option>
              <option value="legitimate_interests">legitimate interests</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              data protection officer contact
            </label>
            <input
              type="email"
              value={formData.gdpr_metadata?.dpo_contact || ''}
              onChange={(e) => setFormData(prev => ({ 
                ...prev,
                gdpr_metadata: {
                  ...prev.gdpr_metadata,
                  dpo_contact: e.target.value
                }
              }))}
              placeholder="dpo@company.com"
              className="w-full px-4 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
          </div>
        </div>
      )}

      {(formData.regulation_type === 'CCPA' || formData.regulation_type === 'CPRA') && (
        <div className="space-y-4 p-4 rounded-lg bg-green-500/5 border border-green-500/20">
          <h4 className="text-sm font-semibold text-green-300">
            {formData.regulation_type === 'CPRA' ? 'cpra' : 'ccpa'} requirements
          </h4>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              do not sell my personal information link
            </label>
            <input
              type="url"
              value={formData.ccpa_metadata?.do_not_sell_link || ''}
              onChange={(e) => setFormData(prev => ({ 
                ...prev,
                ccpa_metadata: {
                  ...prev.ccpa_metadata,
                  do_not_sell_link: e.target.value
                }
              }))}
              placeholder="https://company.com/do-not-sell"
              className="w-full px-4 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              opt-out link
            </label>
            <input
              type="url"
              value={formData.ccpa_metadata?.opt_out_link || ''}
              onChange={(e) => setFormData(prev => ({ 
                ...prev,
                ccpa_metadata: {
                  ...prev.ccpa_metadata,
                  opt_out_link: e.target.value
                }
              }))}
              placeholder="https://company.com/opt-out"
              className="w-full px-4 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
          </div>
        </div>
      )}

      {formData.regulation_type === 'LGPD' && (
        <div className="space-y-4 p-4 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
          <h4 className="text-sm font-semibold text-yellow-300">lgpd requirements</h4>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              data protection officer (required)
            </label>
            <input
              type="email"
              value={formData.lgpd_metadata?.dpo_email || ''}
              onChange={(e) => setFormData(prev => ({ 
                ...prev,
                lgpd_metadata: {
                  ...prev.lgpd_metadata,
                  dpo_email: e.target.value
                }
              }))}
              placeholder="dpo@company.com.br"
              className="w-full px-4 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              security measures
            </label>
            <textarea
              value={formData.lgpd_metadata?.security_measures || ''}
              onChange={(e) => setFormData(prev => ({ 
                ...prev,
                lgpd_metadata: {
                  ...prev.lgpd_metadata,
                  security_measures: e.target.value
                }
              }))}
              placeholder="describe your data security measures..."
              rows={3}
              className="w-full px-4 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
          </div>
        </div>
      )}

      {formData.regulation_type === 'PIPEDA' && (
        <div className="space-y-4 p-4 rounded-lg bg-purple-500/5 border border-purple-500/20">
          <h4 className="text-sm font-semibold text-purple-300">pipeda requirements</h4>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              consent type
            </label>
            <select
              value={formData.pipeda_metadata?.consent_type || ''}
              onChange={(e) => setFormData(prev => ({ 
                ...prev,
                pipeda_metadata: {
                  ...prev.pipeda_metadata,
                  consent_type: e.target.value
                }
              }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            >
              <option value="">select consent type</option>
              <option value="express">express consent</option>
              <option value="implied">implied consent</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              purpose limitation
            </label>
            <textarea
              value={formData.pipeda_metadata?.purpose_limitation || ''}
              onChange={(e) => setFormData(prev => ({ 
                ...prev,
                pipeda_metadata: {
                  ...prev.pipeda_metadata,
                  purpose_limitation: e.target.value
                }
              }))}
              placeholder="describe how you limit data collection to specific purposes..."
              rows={3}
              className="w-full px-4 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
          </div>
        </div>
      )}

      {formData.regulation_type === 'UNSPECIFIED' && (
        <div className="px-4 py-3 rounded-lg bg-gray-500/10 border border-gray-500/20">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm text-gray-300 font-medium">no specific regulation selected</p>
              <p className="text-xs text-gray-400 mt-1">
                you can proceed without selecting a specific regulation, but it's recommended for compliance
              </p>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex items-start gap-3">
        <CheckCircle className="w-6 h-6 text-violet-400 mt-1" />
        <div>
          <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif' }}>
            review & confirm
          </h3>
          <p className="text-sm text-gray-400">
            verify your regulation configuration before proceeding
          </p>
        </div>
      </div>

      {/* summary */}
      <div className="space-y-4">
        <div className="px-4 py-3 rounded-lg bg-gray-800/40 border border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{ backgroundColor: `${REGULATION_METADATA[formData.regulation_type]?.color}20` }}
            >
              {REGULATION_METADATA[formData.regulation_type]?.emoji}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {REGULATION_METADATA[formData.regulation_type]?.name}
              </p>
              <p className="text-xs text-gray-400">
                {REGULATION_METADATA[formData.regulation_type]?.jurisdiction_name}
              </p>
            </div>
          </div>
        </div>

        {formData.privacy_contact && (
          <div className="px-4 py-3 rounded-lg bg-gray-800/40 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">privacy contact</p>
            <p className="text-sm text-white">{formData.privacy_contact}</p>
          </div>
        )}

        {formData.legal_basis && (
          <div className="px-4 py-3 rounded-lg bg-gray-800/40 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">legal basis</p>
            <p className="text-sm text-white capitalize">{formData.legal_basis.replace(/_/g, ' ')}</p>
          </div>
        )}

        {formData.gdpr_metadata?.dpo_contact && (
          <div className="px-4 py-3 rounded-lg bg-gray-800/40 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">dpo contact</p>
            <p className="text-sm text-white">{formData.gdpr_metadata.dpo_contact}</p>
          </div>
        )}

        {formData.ccpa_metadata?.do_not_sell_link && (
          <div className="px-4 py-3 rounded-lg bg-gray-800/40 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">do not sell link</p>
            <p className="text-sm text-white truncate">{formData.ccpa_metadata.do_not_sell_link}</p>
          </div>
        )}

        {formData.lgpd_metadata?.dpo_email && (
          <div className="px-4 py-3 rounded-lg bg-gray-800/40 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">lgpd dpo email</p>
            <p className="text-sm text-white">{formData.lgpd_metadata.dpo_email}</p>
          </div>
        )}

        {formData.pipeda_metadata?.consent_type && (
          <div className="px-4 py-3 rounded-lg bg-gray-800/40 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">consent type</p>
            <p className="text-sm text-white capitalize">{formData.pipeda_metadata.consent_type}</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden"
      >
        {/* header */}
        <div className="px-6 py-4 border-b border-gray-700 bg-gradient-to-r from-violet-900/30 to-indigo-900/30">
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif' }}>
            regulation configuration wizard
          </h2>
          <p className="text-sm text-gray-400 mt-1">step {step} of 3</p>
        </div>

        {/* progress bar */}
        <div className="h-1 bg-gray-800">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-600 to-indigo-600"
            initial={{ width: '33%' }}
            animate={{ width: `${(step / 3) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* content */}
        <div className="px-6 py-6 max-h-[60vh] overflow-y-auto">
          <AnimatePresence mode="wait">
            {step === 1 && <div key="step1">{renderStep1()}</div>}
            {step === 2 && <div key="step2">{renderStep2()}</div>}
            {step === 3 && <div key="step3">{renderStep3()}</div>}
          </AnimatePresence>
        </div>

        {/* footer */}
        <div className="px-6 py-4 border-t border-gray-700 bg-gray-800/40 flex items-center justify-between">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            cancel
          </button>

          <div className="flex items-center gap-3">
            {step > 1 && (
              <button
                onClick={handleBack}
                className="px-4 py-2 text-sm font-medium text-white bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                back
              </button>
            )}

            {step < 3 ? (
              <button
                onClick={handleNext}
                className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-lg transition-colors flex items-center gap-2"
              >
                next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-lg transition-colors flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                complete
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

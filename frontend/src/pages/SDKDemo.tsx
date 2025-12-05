import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Shield,
  Wifi,
  WifiOff,
  Check,
  X,
  PlayCircle,
  RefreshCw,
  Globe,
  Lock,
  Terminal
} from 'lucide-react';

// Mock Tracebase SDK
const Tracebase = {
  initialized: false,
  config: {} as any,
  consents: [] as any[],
  queue: [] as any[],
  isOnline: true,

  init(config: any) {
    this.initialized = true;
    this.config = config;
    console.log('Tracebase initialized:', config);
    return Promise.resolve();
  },

  showModal(options: any = {}) {
    console.log('Tracebase.showModal called with:', options);
    return new Promise((resolve, reject) => {
      // Store promise callbacks
      (window as any).modalPromiseResolve = resolve;
      (window as any).modalPromiseReject = reject;
      (window as any).currentModalOptions = options;

      // Show the actual modal overlay using the global handler
      setTimeout(() => {
        if (typeof (window as any).showModalOverlay === 'function') {
          (window as any).showModalOverlay(options);
        } else {
          console.error('Modal overlay handler not yet initialized');
          showModalOverlay(options); // Fallback to the stub
        }
      }, 10);
    });
  },

  detectRegulation() {
    const regulations = ['gdpr', 'ccpa', 'lgpd', 'pipeda'];
    return (window as any).currentRegulation || regulations[Math.floor(Math.random() * regulations.length)];
  },

  getActiveConsent() {
    return this.consents[0] || null;
  },

  async getUserConsents() {
    return this.consents;
  },

  async revokeConsent(consentId: string, reason: string) {
    const consent = this.consents.find(c => c.id === consentId);
    if (consent) {
      consent.revoked = true;
      consent.revocationReason = reason;
    }
  },

  async getQueueStatus() {
    return {
      pending: this.queue.length,
      synced: this.consents.length
    };
  },

  async syncQueue() {
    if (this.queue.length > 0) {
      this.consents.push(...this.queue);
      this.queue = [];
    }
  }
};

// Modal overlay component
const ConsentModal = ({
  isOpen,
  onClose,
  onAccept,
  regulation = 'gdpr',
  purposes = ['ml_training', 'analytics'],
  modalOptions = {}
}: any) => {
  const [selectedPurposes, setSelectedPurposes] = useState(new Set(purposes));

  // Use the regulation from modalOptions if available
  const activeRegulation = modalOptions.regulation || regulation;
  const activePurposes = modalOptions.purposes || purposes;

  useEffect(() => {
    // Initialize selected purposes from modalOptions when modal opens
    if (isOpen && modalOptions.purposes) {
      setSelectedPurposes(new Set(modalOptions.purposes));
    }
  }, [isOpen, modalOptions.purposes]);

  const regulationInfo = {
    gdpr: {
      title: 'GDPR Compliance',
      subtitle: 'We value your privacy and data protection rights',
      description: 'Under GDPR, you have the right to control how your data is used.'
    },
    ccpa: {
      title: 'CCPA Notice',
      subtitle: 'Your California privacy rights are important to us',
      description: 'Under CCPA, you have the right to opt-out of the sale of your personal information.'
    },
    lgpd: {
      title: 'LGPD Conformidade',
      subtitle: 'Seus direitos de privacidade são importantes para nós',
      description: 'De acordo com a LGPD, você tem direito ao controle de seus dados.'
    },
    pipeda: {
      title: 'PIPEDA Compliance',
      subtitle: 'Your privacy is protected under Canadian law',
      description: 'Under PIPEDA, we require your meaningful consent for data collection.'
    }
  };

  const purposeDescriptions: any = {
    ml_training: {
      name: 'Machine Learning Training',
      description: 'Use your data to improve our AI models'
    },
    analytics: {
      name: 'Analytics & Insights',
      description: 'Understand usage patterns and improve our service'
    },
    product_improvement: {
      name: 'Product Improvement',
      description: 'Enhance features based on user feedback'
    },
    marketing: {
      name: 'Marketing Communications',
      description: 'Send relevant updates and offers'
    },
    research: {
      name: 'Research & Development',
      description: 'Develop new features and technologies'
    }
  };

  const info = regulationInfo[activeRegulation as keyof typeof regulationInfo] || regulationInfo.gdpr;

  const handleAccept = () => {
    const consentData = {
      id: `consent-${Date.now()}`,
      purposes: Array.from(selectedPurposes),
      regulation: activeRegulation,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };

    // Call the promise resolve if available
    if ((window as any).modalPromiseResolve) {
      (window as any).modalPromiseResolve(consentData);
      (window as any).modalPromiseResolve = null;
      (window as any).modalPromiseReject = null;
    }

    onAccept(Array.from(selectedPurposes));
    onClose();
  };

  const handleDecline = () => {
    // Call the promise reject if available
    if ((window as any).modalPromiseReject) {
      (window as any).modalPromiseReject(new Error('Consent declined'));
      (window as any).modalPromiseResolve = null;
      (window as any).modalPromiseReject = null;
    }

    onClose();
  };

  const togglePurpose = (purpose: string) => {
    const newSet = new Set(selectedPurposes);
    if (newSet.has(purpose)) {
      newSet.delete(purpose);
    } else {
      newSet.add(purpose);
    }
    setSelectedPurposes(newSet);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg"
      >
        <div className="relative bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 rounded-2xl shadow-2xl border border-purple-500/20 overflow-hidden">
          {/* Glow effect */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-purple-500/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-blue-500/30 rounded-full blur-3xl" />

          {/* Content */}
          <div className="relative p-6">
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">{info.title}</h2>
              <p className="text-gray-300">{info.subtitle}</p>
            </div>

            {/* Info box */}
            <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
              <p className="text-gray-300 text-sm">{info.description}</p>
            </div>

            {/* Purposes */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-4">Data Collection Purposes</h3>
              <div className="space-y-3">
                {activePurposes.map((purpose: string) => {
                  const desc = purposeDescriptions[purpose] || { name: purpose, description: '' };
                  return (
                    <div
                      key={purpose}
                      className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-white">{desc.name}</div>
                        <div className="text-sm text-gray-400">{desc.description}</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={selectedPurposes.has(purpose)}
                          onChange={() => togglePurpose(purpose)}
                        />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3">
              <button
                onClick={handleDecline}
                className="flex-1 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
              >
                Decline
              </button>
              <button
                onClick={handleAccept}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg transition-colors"
              >
                Accept Selected
              </button>
            </div>

            <p className="mt-4 text-xs text-gray-400 text-center">
              Your consent is securely recorded on the blockchain for immutable verification.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

function showModalOverlay(options: any) {
  // This is handled by React component now
  console.log('Modal overlay requested with options:', options);
}

const SDKDemo = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRegulation, setCurrentRegulation] = useState('gdpr');
  const [consents, setConsents] = useState<any[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [queuedConsents, setQueuedConsents] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({
    totalConsents: 0,
    blockchainAnchors: 0,
    pendingSync: 0,
    verificationRequests: 0
  });
  const [activeTab, setActiveTab] = useState('quickstart');
  const [modalOptions, setModalOptions] = useState<any>({});

  useEffect(() => {
    // Initialize SDK
    Tracebase.init({
      apiKey: 'tb_test_pk_demo_key',
      theme: { primaryColor: '#8B5CF6' }
    });

    // Set up global modal handler
    (window as any).showModalOverlay = (options: any) => {
      setModalOptions(options);
      setIsModalOpen(true);
    };
  }, []);

  const showBasicModal = () => {
    Tracebase.showModal({
      purposes: ['ml_training', 'product_improvement']
    }).then((consent: any) => {
      console.log('Consent accepted:', consent);
      // Handle consent
    }).catch((error: any) => {
      console.log('Consent declined:', error);
    });
  };

  const showCustomModal = () => {
    Tracebase.showModal({
      purposes: ['analytics', 'marketing', 'research'],
      theme: {
        primaryColor: '#EC4899',
        borderRadius: '16px'
      }
    }).then((consent: any) => {
      console.log('Custom consent accepted:', consent);
    }).catch((error: any) => {
      console.log('Custom consent declined:', error);
    });
  };

  const showRegulationModal = () => {
    Tracebase.showModal({
      regulation: currentRegulation,
      purposes: ['ml_training', 'analytics', 'product_improvement']
    }).then((consent: any) => {
      console.log(`${currentRegulation.toUpperCase()} consent recorded`);
    }).catch((error: any) => {
      console.log('Consent declined');
    });
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    if ((window as any).modalPromiseReject) {
      (window as any).modalPromiseReject({ code: 'USER_DECLINED', message: 'User declined consent' });
    }
  };

  const handleModalAccept = (purposes: string[]) => {
    const consent = {
      id: 'consent_' + Date.now(),
      purposes: purposes,
      regulation: modalOptions?.regulation || currentRegulation,
      timestamp: new Date().toISOString(),
      status: isOnline ? 'recorded' : 'queued',
      userId: 'demo_user_' + Math.random().toString(36).substr(2, 9)
    };

    if (isOnline) {
      setConsents([...consents, consent]);
      setMetrics(prev => ({
        ...prev,
        totalConsents: prev.totalConsents + 1,
        blockchainAnchors: prev.blockchainAnchors + 1
      }));
    } else {
      setQueuedConsents([...queuedConsents, consent]);
      setMetrics(prev => ({
        ...prev,
        pendingSync: prev.pendingSync + 1
      }));
    }

    setIsModalOpen(false);

    if ((window as any).modalPromiseResolve) {
      (window as any).modalPromiseResolve(consent);
    }
  };

  const goOffline = () => {
    setIsOnline(false);
    Tracebase.isOnline = false;
  };

  const goOnline = () => {
    setIsOnline(true);
    Tracebase.isOnline = true;
    // Sync queued consents
    if (queuedConsents.length > 0) {
      setConsents([...consents, ...queuedConsents]);
      setMetrics(prev => ({
        ...prev,
        totalConsents: prev.totalConsents + queuedConsents.length,
        blockchainAnchors: prev.blockchainAnchors + queuedConsents.length,
        pendingSync: 0
      }));
      setQueuedConsents([]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Tracebase SDK Demo
          </h1>
          <p className="text-gray-300 text-lg">
            Interactive demonstration of the Tracebase consent management SDK
          </p>
        </div>

        {/* Network Status */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              isOnline ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              <span className="font-medium">{isOnline ? 'Online' : 'Offline'}</span>
            </div>
            <button
              onClick={isOnline ? goOffline : goOnline}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              Toggle Network
            </button>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 backdrop-blur-xl rounded-xl p-4 border border-white/10">
            <div className="text-3xl font-bold text-white mb-1">{metrics.totalConsents}</div>
            <div className="text-sm text-gray-400">Total Consents</div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-xl p-4 border border-white/10">
            <div className="text-3xl font-bold text-white mb-1">{metrics.blockchainAnchors}</div>
            <div className="text-sm text-gray-400">Blockchain Anchors</div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-xl p-4 border border-white/10">
            <div className="text-3xl font-bold text-white mb-1">{metrics.pendingSync}</div>
            <div className="text-sm text-gray-400">Pending Sync</div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-xl p-4 border border-white/10">
            <div className="text-3xl font-bold text-white mb-1">{metrics.verificationRequests}</div>
            <div className="text-sm text-gray-400">Verifications</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {['quickstart', 'regulations', 'offline', 'verification'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Code Examples */}
          <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Code2 className="w-5 h-5" />
              Code Example
            </h2>

            {activeTab === 'quickstart' && (
              <div>
                <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                  <code>{`// Initialize SDK
Tracebase.init({
  apiKey: 'tb_test_pk_your_key',
  theme: { primaryColor: '#8B5CF6' }
});

// Show consent modal
await Tracebase.showModal({
  purposes: ['ml_training', 'analytics']
});`}</code>
                </pre>

                <div className="mt-4 space-y-2">
                  <button
                    onClick={showBasicModal}
                    className="w-full px-4 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Show Basic Modal
                  </button>
                  <button
                    onClick={showCustomModal}
                    className="w-full px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                  >
                    Show Custom Modal
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'regulations' && (
              <div>
                <div className="mb-4">
                  <div className="flex gap-2">
                    {['gdpr', 'ccpa', 'lgpd', 'pipeda'].map((reg) => (
                      <button
                        key={reg}
                        onClick={() => setCurrentRegulation(reg)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          currentRegulation === reg
                            ? 'bg-purple-600 text-white'
                            : 'bg-white/10 text-gray-300 hover:bg-white/20'
                        }`}
                      >
                        {reg.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                  <code>{`// Auto-detect regulation
const regulation = Tracebase.detectRegulation();

// Or specify regulation
await Tracebase.showModal({
  regulation: '${currentRegulation}',
  purposes: ['ml_training']
});`}</code>
                </pre>

                <button
                  onClick={showRegulationModal}
                  className="mt-4 w-full px-4 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg transition-colors"
                >
                  Show {currentRegulation.toUpperCase()} Modal
                </button>
              </div>
            )}

            {activeTab === 'offline' && (
              <div>
                <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                  <code>{`// Consents are queued offline
const consent = await Tracebase.showModal({
  purposes: ['analytics']
});

// Check queue status
const status = await Tracebase.getQueueStatus();
console.log(\`\${status.pending} pending\`);

// Sync when online
await Tracebase.syncQueue();`}</code>
                </pre>

                <div className="mt-4 p-4 bg-orange-500/10 rounded-lg border border-orange-500/20">
                  <p className="text-sm text-orange-400">
                    {isOnline
                      ? 'Toggle network offline to test queuing'
                      : `${queuedConsents.length} consent(s) queued for sync`}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'verification' && (
              <div>
                <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                  <code>{`// Get verification proof
const proof = await Tracebase
  .getVerificationProof(consentId);

// Verify on blockchain
const isValid = await Tracebase
  .verifyOnChain(proof);

// Public verification URL
const url = Tracebase
  .getVerificationUrl(consentId);`}</code>
                </pre>

                <button
                  onClick={() => setMetrics(prev => ({ ...prev, verificationRequests: prev.verificationRequests + 1 }))}
                  className="mt-4 w-full px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                >
                  Simulate Verification
                </button>
              </div>
            )}
          </div>

          {/* Live Demo */}
          <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Terminal className="w-5 h-5" />
              Console Output
            </h2>

            <div className="bg-black/30 rounded-lg p-4 h-64 overflow-y-auto">
              <div className="space-y-2 text-sm font-mono">
                <div className="text-green-400">✓ SDK initialized</div>
                {consents.map((consent, index) => (
                  <div key={index} className="text-gray-300">
                    <span className="text-blue-400">[{new Date(consent.timestamp).toLocaleTimeString()}]</span>
                    {' '}Consent recorded: {consent.id.slice(-8)}
                  </div>
                ))}
                {queuedConsents.map((consent, index) => (
                  <div key={index} className="text-yellow-400">
                    <span className="text-blue-400">[{new Date(consent.timestamp).toLocaleTimeString()}]</span>
                    {' '}Consent queued (offline): {consent.id.slice(-8)}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <button
                onClick={() => {
                  setConsents([]);
                  setQueuedConsents([]);
                  setMetrics({
                    totalConsents: 0,
                    blockchainAnchors: 0,
                    pendingSync: 0,
                    verificationRequests: 0
                  });
                }}
                className="w-full px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Reset Demo
              </button>
            </div>
          </div>
        </div>

        {/* Integration Guide Link */}
        <div className="mt-8 p-6 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-xl border border-purple-500/20">
          <h3 className="text-lg font-bold text-white mb-2">Ready to integrate?</h3>
          <p className="text-gray-300 mb-4">
            Check out our comprehensive integration guide and API documentation.
          </p>
          <a
            href="/docs/sdk"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
          >
            <Code2 className="w-4 h-4" />
            View Documentation
          </a>
        </div>
      </div>

      {/* Consent Modal */}
      <ConsentModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onAccept={handleModalAccept}
        regulation={modalOptions.regulation || currentRegulation}
        purposes={modalOptions.purposes || ['ml_training', 'analytics']}
        modalOptions={modalOptions}
      />
    </div>
  );
};

export default SDKDemo;
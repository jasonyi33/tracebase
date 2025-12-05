import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Book,
  PlayCircle,
  Copy,
  Check,
  ChevronRight,
  Package,
  Zap,
  Shield,
  Globe,
  Wifi,
  WifiOff,
  RefreshCw,
  Terminal,
  FileCode,
  Settings,
  Database,
  Lock,
  ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import SDKDemo from './SDKDemo';

const SDKDocumentation = () => {
  const [activeSection, setActiveSection] = useState('quickstart');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [showDemo, setShowDemo] = useState(false);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const sections = [
    { id: 'quickstart', name: 'Quick Start', icon: Zap },
    { id: 'installation', name: 'Installation', icon: Package },
    { id: 'initialization', name: 'Initialization', icon: Settings },
    { id: 'consent', name: 'Consent Management', icon: Shield },
    { id: 'regulations', name: 'Multi-Regulation', icon: Globe },
    { id: 'offline', name: 'Offline Support', icon: Wifi },
    { id: 'verification', name: 'Blockchain Verification', icon: Lock },
    { id: 'api', name: 'API Reference', icon: Book },
    { id: 'demo', name: 'Interactive Demo', icon: PlayCircle },
  ];

  const codeExamples = {
    quickstart: `// Quick Start - Get running in 3 lines
import Tracebase from '@tracebase/sdk';

Tracebase.init({ apiKey: 'tb_test_pk_your_key' });
await Tracebase.showModal({ purposes: ['ml_training'] });`,

    installation: `# NPM
npm install @tracebase/sdk

# Yarn
yarn add @tracebase/sdk

# CDN (for quick prototypes)
<script src="https://cdn.tracebase.ai/sdk/v1/tracebase.min.js"></script>`,

    initialization: `import Tracebase from '@tracebase/sdk';

// Basic initialization
Tracebase.init({
  apiKey: 'tb_test_pk_your_api_key',
  environment: 'test'  // or 'production'
});

// Advanced initialization with custom theme
Tracebase.init({
  apiKey: 'tb_test_pk_your_api_key',
  theme: {
    primaryColor: '#6B46C1',
    fontFamily: '"Inter", sans-serif',
    borderRadius: '12px',
    logo: 'https://yourcompany.com/logo.svg'
  },
  offline: {
    enabled: true,
    maxQueueSize: 100,
    syncInterval: 30000  // 30 seconds
  }
});`,

    consent: `// Show consent modal
const consent = await Tracebase.showModal({
  purposes: ['ml_training', 'analytics', 'product_improvement'],
  dataTypes: ['chat_messages', 'usage_data']
});

// Check if user has active consent
const hasConsent = await Tracebase.verifyConsent(
  userId,
  ['ml_training']
);

// Get all user consents
const consents = await Tracebase.getUserConsents(userId);

// Revoke consent
await Tracebase.revokeConsent(consentId, 'user_request');

// Update consent preferences
await Tracebase.updateConsent(consentId, {
  purposes: ['ml_training'],  // Remove 'analytics'
  retentionPeriod: '1_year'    // Change from 2_years
});`,

    regulations: `// Auto-detect user's regulation
const regulation = await Tracebase.detectRegulation();
// Returns: 'gdpr' | 'ccpa' | 'lgpd' | 'pipeda'

// Show regulation-specific modal
await Tracebase.showModal({
  regulation: 'ccpa',  // Force specific regulation
  purposes: ['ml_training']
});

// The SDK automatically:
// - Detects user location
// - Shows appropriate UI (GDPR, CCPA, LGPD, PIPEDA)
// - Displays in local language (Portuguese for Brazil)
// - Includes required legal text`,

    offline: `// Consents work offline automatically
const consent = await Tracebase.showModal({
  purposes: ['analytics']
});
// If offline, consent is queued in IndexedDB

// Check offline queue status
const status = await Tracebase.getQueueStatus();
console.log(\`\${status.pending} consents pending sync\`);

// Manual sync when online
await Tracebase.syncQueue();

// Listen for sync events
Tracebase.on('sync:complete', (synced) => {
  console.log(\`Synced \${synced.count} consents\`);
});`,

    verification: `// Get blockchain verification proof
const proof = await Tracebase.getVerificationProof(consentId);

// Verify consent on blockchain
const isValid = await Tracebase.verifyOnChain(proof);

// Generate public verification URL
const verifyUrl = Tracebase.getVerificationUrl(consentId);
// https://tracebase.ai/verify/consent_abc123

// Get Merkle proof for batch verification
const merkleProof = await Tracebase.getMerkleProof(consentId);`,

    api: `// Core Methods

// Initialize SDK
Tracebase.init(config: InitConfig): Promise<void>

// Show consent modal
Tracebase.showModal(options?: ModalOptions): Promise<ConsentRecord>

// Record consent programmatically
Tracebase.recordConsent(consent: ConsentRequest): Promise<ConsentRecord>

// Get user's consents
Tracebase.getUserConsents(userId?: string): Promise<ConsentRecord[]>

// Revoke consent
Tracebase.revokeConsent(consentId: string, reason: string): Promise<void>

// Verify consent
Tracebase.verifyConsent(userId: string, purposes: string[]): Promise<boolean>

// Get blockchain proof
Tracebase.getVerificationProof(consentId: string): Promise<VerificationProof>

// Offline queue management
Tracebase.getQueueStatus(): Promise<QueueStatus>
Tracebase.syncQueue(): Promise<void>
Tracebase.clearQueue(): Promise<void>

// Event listeners
Tracebase.on(event: string, callback: Function): void
Tracebase.off(event: string, callback: Function): void`
  };

  if (showDemo) {
    return <SDKDemo />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-500 via-dark-400 to-dark-500">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="border-b border-white/10 bg-dark-400/50 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link
                  to="/dashboard/api-keys"
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to API Keys
                </Link>
                <div className="h-6 w-px bg-white/20" />
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Code2 className="w-6 h-6" />
                  SDK Documentation
                </h1>
              </div>
              <button
                onClick={() => setShowDemo(true)}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg transition-all flex items-center gap-2"
              >
                <PlayCircle className="w-4 h-4" />
                Interactive Demo
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
              <div className="sticky top-4">
                <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 overflow-hidden">
                  <div className="p-4 border-b border-white/10">
                    <h2 className="text-lg font-semibold text-white">Contents</h2>
                  </div>
                  <nav className="p-2">
                    {sections.map((section) => {
                      const Icon = section.icon;
                      return (
                        <button
                          key={section.id}
                          onClick={() => setActiveSection(section.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-3 transition-all ${
                            activeSection === section.id
                              ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-white'
                              : 'text-gray-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="flex-1">{section.name}</span>
                          {activeSection === section.id && (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                {/* Quick Links */}
                <div className="mt-6 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-xl p-4 border border-purple-500/20">
                  <h3 className="text-sm font-semibold text-white mb-3">Quick Links</h3>
                  <div className="space-y-2">
                    <a
                      href="https://github.com/tracebase/sdk"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                    >
                      <FileCode className="w-4 h-4" />
                      GitHub Repository
                    </a>
                    <a
                      href="https://www.npmjs.com/package/@tracebase/sdk"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                    >
                      <Package className="w-4 h-4" />
                      NPM Package
                    </a>
                    <button
                      onClick={() => setShowDemo(true)}
                      className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Try Live Demo
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="lg:col-span-3">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Quick Start */}
                {activeSection === 'quickstart' && (
                  <>
                    <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                      <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                        <Zap className="w-6 h-6 text-yellow-400" />
                        Quick Start
                      </h2>
                      <p className="text-gray-300 mb-6">
                        Get up and running with Tracebase SDK in under 5 minutes. Our SDK handles all the complexity
                        of consent management, multi-regulation compliance, and blockchain verification.
                      </p>

                      <div className="relative">
                        <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                          <code>{codeExamples.quickstart}</code>
                        </pre>
                        <button
                          onClick={() => copyToClipboard(codeExamples.quickstart, 'quickstart')}
                          className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                        >
                          {copiedCode === 'quickstart' ? (
                            <Check className="w-4 h-4 text-green-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                      </div>

                      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white/5 rounded-lg p-4">
                          <div className="flex items-center gap-2 text-purple-400 mb-2">
                            <Shield className="w-5 h-5" />
                            <span className="font-semibold">Privacy-First</span>
                          </div>
                          <p className="text-sm text-gray-400">
                            User privacy protected with SHA-256 hashing and encryption
                          </p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-4">
                          <div className="flex items-center gap-2 text-blue-400 mb-2">
                            <Database className="w-5 h-5" />
                            <span className="font-semibold">Blockchain-Verified</span>
                          </div>
                          <p className="text-sm text-gray-400">
                            Every consent anchored to blockchain for immutable proof
                          </p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-4">
                          <div className="flex items-center gap-2 text-green-400 mb-2">
                            <Globe className="w-5 h-5" />
                            <span className="font-semibold">Multi-Regulation</span>
                          </div>
                          <p className="text-sm text-gray-400">
                            Automatic GDPR, CCPA, LGPD, and PIPEDA compliance
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-xl p-6 border border-purple-500/20">
                      <h3 className="text-lg font-semibold text-white mb-3">Why Tracebase SDK?</h3>
                      <ul className="space-y-2 text-gray-300">
                        <li className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-green-400 mt-0.5" />
                          <span>10-minute integration with any JavaScript framework</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-green-400 mt-0.5" />
                          <span>Automatic multi-regulation compliance (GDPR, CCPA, LGPD, PIPEDA)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-green-400 mt-0.5" />
                          <span>Offline-first with automatic sync when connection returns</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-green-400 mt-0.5" />
                          <span>Blockchain verification for tamper-proof consent records</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-green-400 mt-0.5" />
                          <span>Beautiful, customizable UI that matches your brand</span>
                        </li>
                      </ul>
                    </div>
                  </>
                )}

                {/* Installation */}
                {activeSection === 'installation' && (
                  <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <Package className="w-6 h-6" />
                      Installation
                    </h2>
                    <p className="text-gray-300 mb-6">
                      Install the Tracebase SDK using your preferred package manager or include it via CDN.
                    </p>

                    <div className="relative">
                      <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                        <code>{codeExamples.installation}</code>
                      </pre>
                      <button
                        onClick={() => copyToClipboard(codeExamples.installation, 'installation')}
                        className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        {copiedCode === 'installation' ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                      <h3 className="text-sm font-semibold text-blue-400 mb-2">Package Details</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-400">Size:</span>
                          <span className="ml-2 text-white">48KB minified + gzipped</span>
                        </div>
                        <div>
                          <span className="text-gray-400">License:</span>
                          <span className="ml-2 text-white">MIT</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Dependencies:</span>
                          <span className="ml-2 text-white">Zero runtime dependencies</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Browser Support:</span>
                          <span className="ml-2 text-white">Chrome 90+, Firefox 88+, Safari 14+</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Initialization */}
                {activeSection === 'initialization' && (
                  <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <Settings className="w-6 h-6" />
                      Initialization
                    </h2>
                    <p className="text-gray-300 mb-6">
                      Configure the SDK with your API key and customize the appearance to match your brand.
                    </p>

                    <div className="relative">
                      <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                        <code>{codeExamples.initialization}</code>
                      </pre>
                      <button
                        onClick={() => copyToClipboard(codeExamples.initialization, 'initialization')}
                        className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        {copiedCode === 'initialization' ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Consent Management */}
                {activeSection === 'consent' && (
                  <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <Shield className="w-6 h-6" />
                      Consent Management
                    </h2>
                    <p className="text-gray-300 mb-6">
                      Complete consent lifecycle management with simple, promise-based APIs.
                    </p>

                    <div className="relative">
                      <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                        <code>{codeExamples.consent}</code>
                      </pre>
                      <button
                        onClick={() => copyToClipboard(codeExamples.consent, 'consent')}
                        className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        {copiedCode === 'consent' ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Multi-Regulation */}
                {activeSection === 'regulations' && (
                  <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <Globe className="w-6 h-6" />
                      Multi-Regulation Support
                    </h2>
                    <p className="text-gray-300 mb-6">
                      Automatic detection and compliance with global privacy regulations.
                    </p>

                    <div className="relative">
                      <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                        <code>{codeExamples.regulations}</code>
                      </pre>
                      <button
                        onClick={() => copyToClipboard(codeExamples.regulations, 'regulations')}
                        className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        {copiedCode === 'regulations' ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div className="bg-white/5 rounded-lg p-4">
                        <h4 className="font-semibold text-white mb-2">🇪🇺 GDPR (Europe)</h4>
                        <p className="text-sm text-gray-400">
                          Granular consent, data portability, right to erasure
                        </p>
                      </div>
                      <div className="bg-white/5 rounded-lg p-4">
                        <h4 className="font-semibold text-white mb-2">🇺🇸 CCPA (California)</h4>
                        <p className="text-sm text-gray-400">
                          Do not sell option, categories disclosure, opt-out rights
                        </p>
                      </div>
                      <div className="bg-white/5 rounded-lg p-4">
                        <h4 className="font-semibold text-white mb-2">🇧🇷 LGPD (Brazil)</h4>
                        <p className="text-sm text-gray-400">
                          Portuguese UI, ANPD compliance, data transfer notices
                        </p>
                      </div>
                      <div className="bg-white/5 rounded-lg p-4">
                        <h4 className="font-semibold text-white mb-2">🇨🇦 PIPEDA (Canada)</h4>
                        <p className="text-sm text-gray-400">
                          Meaningful consent, accountability, withdrawal options
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Offline Support */}
                {activeSection === 'offline' && (
                  <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <Wifi className="w-6 h-6" />
                      Offline Support
                    </h2>
                    <p className="text-gray-300 mb-6">
                      Never lose a consent. The SDK queues all operations offline and syncs when connectivity returns.
                    </p>

                    <div className="relative">
                      <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                        <code>{codeExamples.offline}</code>
                      </pre>
                      <button
                        onClick={() => copyToClipboard(codeExamples.offline, 'offline')}
                        className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        {copiedCode === 'offline' ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Blockchain Verification */}
                {activeSection === 'verification' && (
                  <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <Lock className="w-6 h-6" />
                      Blockchain Verification
                    </h2>
                    <p className="text-gray-300 mb-6">
                      Every consent is cryptographically secured and verifiable on the blockchain.
                    </p>

                    <div className="relative">
                      <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                        <code>{codeExamples.verification}</code>
                      </pre>
                      <button
                        onClick={() => copyToClipboard(codeExamples.verification, 'verification')}
                        className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        {copiedCode === 'verification' ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* API Reference */}
                {activeSection === 'api' && (
                  <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <Book className="w-6 h-6" />
                      API Reference
                    </h2>
                    <p className="text-gray-300 mb-6">
                      Complete reference for all SDK methods and types.
                    </p>

                    <div className="relative">
                      <pre className="bg-black/30 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
                        <code>{codeExamples.api}</code>
                      </pre>
                      <button
                        onClick={() => copyToClipboard(codeExamples.api, 'api')}
                        className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        {copiedCode === 'api' ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Interactive Demo */}
                {activeSection === 'demo' && (
                  <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                      <PlayCircle className="w-6 h-6" />
                      Interactive Demo
                    </h2>
                    <p className="text-gray-300 mb-6">
                      Try the SDK features in a live, interactive environment. See how consent modals work,
                      test offline capabilities, and explore blockchain verification.
                    </p>

                    <button
                      onClick={() => setShowDemo(true)}
                      className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg transition-all flex items-center justify-center gap-3 text-lg font-semibold"
                    >
                      <Terminal className="w-6 h-6" />
                      Launch Interactive Demo
                    </button>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white/5 rounded-lg p-4">
                        <h4 className="font-semibold text-white mb-2">🎯 What You Can Test</h4>
                        <ul className="text-sm text-gray-400 space-y-1">
                          <li>• Show different consent modal types</li>
                          <li>• Switch between regulations (GDPR, CCPA, etc.)</li>
                          <li>• Test offline queuing and sync</li>
                          <li>• View real-time metrics</li>
                        </ul>
                      </div>
                      <div className="bg-white/5 rounded-lg p-4">
                        <h4 className="font-semibold text-white mb-2">🛠️ Demo Features</h4>
                        <ul className="text-sm text-gray-400 space-y-1">
                          <li>• Live code examples</li>
                          <li>• Console output monitoring</li>
                          <li>• Network status simulation</li>
                          <li>• Blockchain anchoring simulation</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SDKDocumentation;
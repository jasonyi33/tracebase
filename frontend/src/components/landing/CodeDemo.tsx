import { useState } from 'react';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Package, Plug, CheckCircle2 } from 'lucide-react';

const CodeDemo = () => {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.2 });
  const [activeTab, setActiveTab] = useState<'sdk' | 'api' | 'verify'>('sdk');

  const codeExamples = {
    sdk: `// Install SDK
npm install @tracebase/consent-sdk

// Initialize in your app
import { TracebaseSDK } from '@tracebase/consent-sdk';

const tracebase = new TracebaseSDK({
  apiKey: 'tb_live_pk_...',
  policyId: 'your-policy-id'
});

// Show consent modal
const consent = await tracebase.showConsentModal({
  userId: 'user-123',
  purposes: ['ml_training', 'analytics'],
  dataTypes: ['chat_messages']
});

// Consent is automatically anchored to blockchain
console.log(consent.proofHash);
// => "0x..."`,

    api: `// Record consent via API
const response = await fetch('https://api.tracebase.io/v1/consents', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer tb_live_sk_...',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    userId: 'user-123',
    policyId: 'policy-uuid',
    purposes: ['ml_training', 'product_improvement'],
    dataTypes: ['chat_messages', 'user_profile'],
    retentionPeriod: '2_years'
  })
});

const consent = await response.json();
// => { consentId: '...', status: 'pending_anchor', ... }`,

    verify: `// Verify consent coverage
const response = await fetch(
  'https://api.tracebase.io/v1/verify/:consentId',
  {
    headers: {
      'Authorization': 'Bearer tb_live_sk_...'
    }
  }
);

const verification = await response.json();

// Check blockchain proof
if (verification.verified && verification.blockchainTxId) {
  console.log('Consent verified on-chain!');
  console.log('Tx:', verification.blockchainTxId);
  console.log('Merkle proof:', verification.merkleProof);
}

// Response time: <200ms`
  };

  const tabs = [
    { id: 'sdk' as const, label: 'JavaScript SDK', Icon: Package },
    { id: 'api' as const, label: 'REST API', Icon: Plug },
    { id: 'verify' as const, label: 'Verification', Icon: CheckCircle2 }
  ];

  return (
    <div ref={elementRef} className="relative py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Section header */}
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6">
              <span className="text-blue-300 text-sm font-medium tracking-wider uppercase">
                Developer Experience
              </span>
            </div>
            <h2 className="text-5xl md:text-6xl font-bold text-white leading-[1.1] tracking-tight mb-6" style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.03em'
            }}>
              Integrate in{' '}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                under 10 minutes
              </span>
            </h2>
            <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
              Simple API, powerful features. Start collecting verified consent immediately.
            </p>
          </div>

          {/* Code demo */}
          <div className="max-w-5xl mx-auto">
            {/* Tabs */}
            <div className="flex flex-wrap gap-3 mb-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/30'
                      : 'bg-white/[0.04] border border-white/[0.08] text-white/70 hover:text-white hover:border-white/20'
                  }`}
                  style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
                  }}
                >
                  <tab.Icon className="w-5 h-5 mr-2 inline" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Code block */}
            <div className="relative group">
              {/* Glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl opacity-20 group-hover:opacity-30 blur transition-opacity duration-500"></div>

              <div className="relative bg-[#0a0a0f] border border-white/[0.08] rounded-2xl overflow-hidden">
                {/* Code header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                  </div>
                  <span className="text-white/40 text-sm font-mono">example.ts</span>
                  <button className="text-white/40 hover:text-white/70 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>

                {/* Code content */}
                <div className="p-6 overflow-x-auto">
                  <pre className="text-sm leading-relaxed">
                    <code className="text-white/90 font-mono whitespace-pre">
                      {codeExamples[activeTab]}
                    </code>
                  </pre>
                </div>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12">
              <div className="text-center p-6 bg-white/[0.02] border border-white/[0.08] rounded-xl backdrop-blur-xl">
                <div className="text-3xl font-bold text-white mb-2" style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  letterSpacing: '-0.02em'
                }}>
                  {'<50KB'}
                </div>
                <div className="text-sm text-white/60">SDK Bundle Size</div>
              </div>
              <div className="text-center p-6 bg-white/[0.02] border border-white/[0.08] rounded-xl backdrop-blur-xl">
                <div className="text-3xl font-bold text-white mb-2" style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  letterSpacing: '-0.02em'
                }}>
                  {'<200ms'}
                </div>
                <div className="text-sm text-white/60">API Response Time</div>
              </div>
              <div className="text-center p-6 bg-white/[0.02] border border-white/[0.08] rounded-xl backdrop-blur-xl">
                <div className="text-3xl font-bold text-white mb-2" style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  letterSpacing: '-0.02em'
                }}>
                  Zero
                </div>
                <div className="text-sm text-white/60">Dependencies</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeDemo;

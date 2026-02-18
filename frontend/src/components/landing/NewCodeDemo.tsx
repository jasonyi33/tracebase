import { motion } from 'framer-motion'
import { useState } from 'react'

const codeExamples = [
  {
    id: 'react',
    label: 'React',
    language: 'typescript',
    code: `import Tracebase from '@tracebase/sdk';
import { useEffect } from 'react';

function App() {
  useEffect(() => {
    // Initialize Tracebase
    Tracebase.init({
      apiKey: 'tb_live_pk_...',
      userId: currentUser.id,
    });

    // Show consent modal
    Tracebase.showConsentModal({
      onAccept: (consent) => {
        console.log('Consent granted:', consent);
      },
      onDecline: () => {
        console.log('Consent declined');
      }
    });
  }, []);

  return <YourApp />;
}`,
  },
  {
    id: 'node',
    label: 'Node.js',
    language: 'javascript',
    code: `const Tracebase = require('@tracebase/sdk');

// Initialize with your API key
const tb = new Tracebase({
  apiKey: process.env.TRACEBASE_SECRET_KEY
});

// Record consent
const consent = await tb.recordConsent({
  userId: 'user-123',
  policyId: 'policy-uuid',
  purposes: ['ml_training', 'analytics'],
  dataTypes: ['chat_messages', 'user_profile'],
  retentionPeriod: '2_years'
});

console.log('Consent ID:', consent.consentId);
console.log('Proof URL:', consent.proofUrl);`,
  },
  {
    id: 'python',
    label: 'Python',
    language: 'python',
    code: `from tracebase import Tracebase

# Initialize client
tb = Tracebase(api_key=os.getenv('TRACEBASE_SECRET_KEY'))

# Record consent
consent = tb.record_consent(
    user_id='user-123',
    policy_id='policy-uuid',
    purposes=['ml_training', 'analytics'],
    data_types=['chat_messages', 'user_profile'],
    retention_period='2_years'
)

print(f"Consent ID: {consent.consent_id}")
print(f"Proof URL: {consent.proof_url}")`,
  },
  {
    id: 'verify',
    label: 'Verification',
    language: 'bash',
    code: `# Verify consent via API (no auth needed)
curl https://api.tracebase.io/v1/verify/{consent_id}

# Response
{
  "valid": true,
  "consent_id": "550e8400-e29b-41d4-a716-446655440000",
  "anchored_at": "2024-01-15T10:30:00Z",
  "blockchain_tx": "0x8f3a2b1c...",
  "proof_url": "https://proof.tracebase.io/550e8400...",
  "purposes": ["ml_training", "analytics"],
  "data_types": ["chat_messages"]
}`,
  },
]

const NewCodeDemo = () => {
  const [activeTab, setActiveTab] = useState('react')
  const activeExample =
    codeExamples.find(ex => ex.id === activeTab) || codeExamples[0]

  return (
    <section className="relative py-32 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-blue-500/10 border border-blue-500/20">
              <span className="text-blue-300 text-sm font-medium tracking-wider uppercase">
                Developer Experience
              </span>
            </div>
          </div>
          <h2
            className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight"
            style={{
              fontFamily:
                '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.03em',
            }}
          >
            Integration that
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
              developers love
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
            Clean API, comprehensive SDKs for all major languages, and
            documentation that actually helps.
          </p>
        </motion.div>

        {/* Code Demo */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative"
        >
          {/* Tab Navigation */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
            {codeExamples.map(example => (
              <button
                key={example.id}
                onClick={() => setActiveTab(example.id)}
                className={`px-6 py-3 rounded-lg text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                  activeTab === example.id
                    ? 'bg-violet-500/20 text-white border border-violet-500/40'
                    : 'bg-white/[0.02] text-white/60 border border-white/[0.08] hover:bg-white/[0.04] hover:text-white/80'
                }`}
              >
                {example.label}
              </button>
            ))}
          </div>

          {/* Code Block */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="relative rounded-2xl bg-[#0d0d12] border border-white/[0.08] overflow-hidden group"
          >
            {/* Code header */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                <span className="ml-3 text-sm text-white/40 font-mono">
                  {activeExample.id}.
                  {activeExample.language === 'python'
                    ? 'py'
                    : activeExample.language === 'bash'
                      ? 'sh'
                      : activeExample.language === 'javascript'
                        ? 'js'
                        : 'tsx'}
                </span>
              </div>

              <button
                onClick={() =>
                  navigator.clipboard.writeText(activeExample.code)
                }
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] text-white/60 hover:text-white text-sm transition-all duration-200"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                <span>Copy</span>
              </button>
            </div>

            {/* Code content with syntax highlighting simulation */}
            <div className="p-8 overflow-x-auto">
              <pre className="text-sm md:text-base font-mono leading-relaxed">
                <code
                  className="text-white/80"
                  dangerouslySetInnerHTML={{
                    __html: highlightCode(
                      activeExample.code,
                      activeExample.language
                    ),
                  }}
                ></code>
              </pre>
            </div>

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
          </motion.div>

          {/* Features below code */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08]"
            >
              <div className="text-2xl mb-3">⚡</div>
              <h4 className="text-lg font-semibold text-white mb-2">
                Fast Integration
              </h4>
              <p className="text-white/60 text-sm">
                Add consent management in less than 10 minutes with our
                plug-and-play SDK.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08]"
            >
              <div className="text-2xl mb-3">📦</div>
              <h4 className="text-lg font-semibold text-white mb-2">
                Offline Queue
              </h4>
              <p className="text-white/60 text-sm">
                Built-in offline support with IndexedDB. Never lose consent
                data, even with poor connectivity.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08]"
            >
              <div className="text-2xl mb-3">📚</div>
              <h4 className="text-lg font-semibold text-white mb-2">
                Great Docs
              </h4>
              <p className="text-white/60 text-sm">
                Comprehensive documentation with examples, guides, and API
                references.
              </p>
            </motion.div>
          </div>

          {/* Bottom decorative glow */}
          <div className="absolute -z-10 bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-64 bg-gradient-to-t from-violet-500/20 via-transparent to-transparent blur-3xl pointer-events-none"></div>
        </motion.div>
      </div>
    </section>
  )
}

// Escape HTML entities to prevent XSS
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

// Simple syntax highlighting function
function highlightCode(code: string, _language: string): string {
  const keywords = [
    'import',
    'from',
    'const',
    'let',
    'var',
    'function',
    'async',
    'await',
    'return',
    'if',
    'else',
    'for',
    'while',
    'new',
    'class',
    'extends',
    'export',
    'default',
    'require',
    'def',
    'print',
    'curl',
  ]

  let highlighted = escapeHtml(code)

  // Highlight keywords
  keywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    highlighted = highlighted.replace(
      regex,
      `<span style="color: #a78bfa">${keyword}</span>`
    )
  })

  // Highlight strings
  highlighted = highlighted.replace(
    /(["&#039;`])(?:(?=(\\?))\2.)*?\1/g,
    '<span style="color: #86efac">$&</span>'
  )

  // Highlight comments
  highlighted = highlighted.replace(
    /(\/\/.*$|#.*$)/gm,
    '<span style="color: #6b7280">$1</span>'
  )

  // Highlight numbers
  highlighted = highlighted.replace(
    /\b(\d+)\b/g,
    '<span style="color: #fbbf24">$1</span>'
  )

  return highlighted
}

export default NewCodeDemo

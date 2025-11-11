import { useState } from 'react';
import { motion } from 'framer-motion';
import { Highlight, themes } from 'prism-react-renderer';
import { Code2, Server, FileCode } from 'lucide-react';

const InteractiveCodeEditor = () => {
  const [activeTab, setActiveTab] = useState('react');
  const [output, setOutput] = useState('// Output will appear here\nconsole.log("Consent recorded successfully!");');

  const codeExamples = {
    react: `import Tracebase from '@tracebase/sdk';

const tracebase = new Tracebase({
  publishableKey: 'tb_live_pk_...'
});

function ConsentButton() {
  const handleConsent = async () => {
    const consent = await tracebase.recordConsent({
      userId: 'user-123',
      policyId: 'policy-abc',
      purposes: ['ml_training', 'analytics'],
      dataTypes: ['chat_messages']
    });
    
    console.log('Consent ID:', consent.consentId);
    console.log('Blockchain TX:', consent.blockchainTxId);
  };

  return (
    <button onClick={handleConsent}>
      Grant Consent
    </button>
  );
}`,
    node: `const Tracebase = require('@tracebase/sdk');

const tracebase = new Tracebase({
  secretKey: 'tb_live_sk_...'
});

// Record consent on backend
app.post('/api/consent', async (req, res) => {
  const { userId, policyId } = req.body;
  
  try {
    const consent = await tracebase.recordConsent({
      userId,
      policyId,
      purposes: ['ml_training', 'analytics'],
      dataTypes: ['chat_messages'],
      retentionPeriod: '2_years'
    });
    
    res.json({
      success: true,
      consentId: consent.consentId,
      proof: consent.proofHash
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});`,
    python: `from tracebase import Tracebase

tracebase = Tracebase(
    secret_key="tb_live_sk_..."
)

# Record consent
def record_user_consent(user_id, policy_id):
    consent = tracebase.record_consent(
        user_id=user_id,
        policy_id=policy_id,
        purposes=["ml_training", "analytics"],
        data_types=["chat_messages"],
        retention_period="2_years"
    )
    
    print(f"Consent ID: {consent.consent_id}")
    print(f"Blockchain TX: {consent.blockchain_tx_id}")
    print(f"Merkle Proof: {consent.merkle_path}")
    
    return consent

# Verify consent
def verify_consent(consent_id):
    result = tracebase.verify_consent(consent_id)
    return result.verified`
  };

  const tabs = [
    { id: 'react', label: 'React', Icon: Code2 },
    { id: 'node', label: 'Node.js', Icon: Server },
    { id: 'python', label: 'Python', Icon: FileCode }
  ];

  return (
    <section className="relative py-32 overflow-hidden bg-gradient-to-b from-[#0a0a0f] to-[#1a1a2e]">
      <div className="max-w-[1920px] mx-auto px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20">
              <span className="text-violet-300 text-sm font-medium tracking-wider uppercase">
                Interactive Playground
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            letterSpacing: '-0.03em'
          }}>
            Start building in
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              under 5 minutes
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
            Drop-in SDK for React, Node.js, Python, and more. No complex setup required.
          </p>
        </motion.div>

        {/* Code editor */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="grid lg:grid-cols-2 gap-8"
        >
          {/* Editor panel */}
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl blur-xl opacity-20"></div>
            <div className="relative bg-[#1a1a2e]/90 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
              {/* Tab bar */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-black/20">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      activeTab === tab.id
                        ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                        : 'text-white/50 hover:text-white/70 hover:bg-white/5'
                    }`}
                  >
                    <tab.Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Code content */}
              <div className="relative overflow-auto" style={{ maxHeight: '600px' }}>
                <Highlight
                  theme={themes.nightOwl}
                  code={codeExamples[activeTab as keyof typeof codeExamples]}
                  language={activeTab === 'python' ? 'python' : 'jsx'}
                >
                  {({ className, style, tokens, getLineProps, getTokenProps }) => (
                    <pre className={`${className} p-6 text-sm leading-relaxed`} style={style}>
                      {tokens.map((line, i) => (
                        <div key={i} {...getLineProps({ line })} className="table-row">
                          <span className="table-cell text-right pr-4 text-white/30 select-none" style={{ width: '1%' }}>
                            {i + 1}
                          </span>
                          <span className="table-cell">
                            {line.map((token, key) => (
                              <span key={key} {...getTokenProps({ token })} />
                            ))}
                          </span>
                        </div>
                      ))}
                    </pre>
                  )}
                </Highlight>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-6 py-3 border-t border-white/10 bg-black/20">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-xs text-white/50">Ready</span>
                  </div>
                </div>
                <button 
                  onClick={() => setOutput(`✅ Consent recorded!\nConsent ID: ${Math.random().toString(36).substring(7)}\nBlockchain TX: 0x${Math.random().toString(16).substring(2, 10)}`)}
                  className="px-4 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/30 text-violet-300 text-xs font-medium transition-all"
                >
                  ▶ Run Code
                </button>
              </div>
            </div>
          </div>

          {/* Output panel */}
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl blur-xl opacity-20"></div>
            <div className="relative bg-[#1a1a2e]/90 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden h-full">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-3 border-b border-white/10 bg-black/20">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-white/70">Console Output</span>
                </div>
                <button className="text-white/50 hover:text-white/70 text-xs">
                  Clear
                </button>
              </div>

              {/* Output content */}
              <div className="p-6 font-mono text-sm text-green-400 leading-relaxed min-h-[540px]">
                {output.split('\n').map((line, i) => (
                  <div key={i} className="mb-2">
                    <span className="text-white/30 mr-4">{'>'}</span>
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature highlights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="grid md:grid-cols-3 gap-6 mt-12"
        >
          <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl">
            <div className="text-3xl mb-4">⚡</div>
            <h3 className="text-white font-semibold mb-2">Lightning Fast</h3>
            <p className="text-white/60 text-sm">Sub-200ms response times for all consent operations</p>
          </div>
          <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl">
            <div className="text-3xl mb-4">🔒</div>
            <h3 className="text-white font-semibold mb-2">Privacy First</h3>
            <p className="text-white/60 text-sm">User IDs are hashed before storage—zero PII exposure</p>
          </div>
          <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl">
            <div className="text-3xl mb-4">⛓️</div>
            <h3 className="text-white font-semibold mb-2">Blockchain Verified</h3>
            <p className="text-white/60 text-sm">Every consent anchored to Midnight for immutability</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default InteractiveCodeEditor;

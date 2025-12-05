import { useState } from 'react';
import * as React from 'react';
import { motion } from 'framer-motion';
import { LiveProvider, LiveEditor, LiveError, LivePreview } from 'react-live';
import { themes } from 'prism-react-renderer';
import { Code2, Server, FileCode, Zap, Lock, Link, Lightbulb } from 'lucide-react';

const mockTracebase = {
  recordConsent: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      consentId: 'consent_' + Math.random().toString(36).substring(7),
      blockchainTxId: '0x' + Math.random().toString(16).substring(2, 18),
      proofHash: '0x' + Math.random().toString(16).substring(2, 66),
      status: 'pending_anchor'
    };
  }
};

const InteractiveCodeEditor = () => {
  const [activeTab, setActiveTab] = useState('react');

  const codeExamples: Record<string, string> = {
    react: 'function ConsentButton() {\n  const [status, setStatus] = React.useState(\'\');\n  \n  const handleConsent = async () => {\n    setStatus(\'recording consent...\');\n    const consent = await Tracebase.recordConsent();\n    setStatus(\'consent id: \' + consent.consentId);\n  };\n\n  return (\n    <div style={{ padding: \'20px\', fontFamily: \'DM Sans, -apple-system, BlinkMacSystemFont, sans-serif\' }}>\n      <button onClick={handleConsent} style={{\n        background: \'linear-gradient(135deg, #8b5cf6, #a855f7)\',\n        color: \'white\', padding: \'12px 24px\', border: \'none\',\n        borderRadius: \'8px\', cursor: \'pointer\', fontSize: \'16px\'\n      }}>\n        grant consent\n      </button>\n      {status && <div style={{\n        marginTop: \'16px\', padding: \'12px\',\n        background: \'#10b981\', color: \'white\',\n        borderRadius: \'8px\', fontSize: \'14px\'\n      }}>{status}</div>}\n    </div>\n  );\n}\n\nrender(<ConsentButton />);',
    node: 'function APIResponse() {\n  const response = {\n    success: true,\n    consentId: "consent_xyz789",\n    blockchainTx: "0x1a2b3c4d",\n    proof: "0xabcd1234..."\n  };\n\n  return (\n    <pre style={{\n      padding: \'16px\',\n      background: \'#1a1a2e\',\n      color: \'#10b981\',\n      borderRadius: \'8px\',\n      fontSize: \'14px\',\n      fontFamily: \'monospace\'\n    }}>\n      {JSON.stringify(response, null, 2)}\n    </pre>\n  );\n}\n\nrender(<APIResponse />);',
    python: 'function PythonResponse() {\n  const data = {\n    consent_id: "consent_abc123",\n    blockchain_tx: "0x9f8e7d6c",\n    merkle_proof: ["0xaaa...", "0xbbb...", "0xccc..."]\n  };\n\n  return (\n    <div style={{ padding: \'20px\', fontFamily: \'monospace\' }}>\n      <div style={{\n        background: \'#1a1a2e\', padding: \'16px\',\n        borderRadius: \'8px\', color: \'#10b981\', fontSize: \'14px\'\n      }}>\n        {Object.entries(data).map(([key, value]) => (\n          <div key={key} style={{ marginBottom: \'8px\' }}>\n            <span style={{ color: \'#8b5cf6\' }}>"{key}"</span>\n            : {JSON.stringify(value)}\n          </div>\n        ))}\n      </div>\n    </div>\n  );\n}\n\nrender(<PythonResponse />);'
  };

  const scope = {
    Tracebase: mockTracebase,
    React,
    useState
  };

  const tabs = [
    { id: 'react', label: 'react', Icon: Code2 },
    { id: 'node', label: 'node.js', Icon: Server },
    { id: 'python', label: 'python', Icon: FileCode }
  ];

  return (
    <section className="relative py-20 overflow-hidden">
      <div className="max-w-[1920px] mx-auto px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-10"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20">
              <span className="text-violet-300 text-sm font-medium tracking-wider">
                interactive playground
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            fontWeight: 700,
            letterSpacing: '-0.04em'
          }}>
            start building in<br />
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              under 5 minutes
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed" style={{
            fontFamily: 'DM Sans, -apple-system, BlinkMacSystemFont, sans-serif'
          }}>
            edit the code below and see live results. drop-in sdk for react, node.js, python, and more.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className="grid lg:grid-cols-2 gap-8"
        >
          <LiveProvider
            key={activeTab}
            code={codeExamples[activeTab]}
            scope={scope}
            theme={themes.nightOwl}
            noInline
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl blur-xl opacity-20"></div>
              <div className="relative bg-[#1a1a2e]/90 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-black/20">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={'flex items-center gap-2 px-4 py-2 rounded-lg transition-all ' + (
                        activeTab === tab.id
                          ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                          : 'text-white/50 hover:text-white/70 hover:bg-white/5'
                      )}
                    >
                      <tab.Icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </button>
                  ))}
                </div>

                <div className="relative overflow-auto" style={{ maxHeight: '600px' }}>
                  <LiveEditor
                    style={{
                      fontFamily: 'Menlo, Monaco, "Courier New", monospace',
                      fontSize: '14px',
                      lineHeight: '1.6',
                      padding: '24px',
                      minHeight: '500px'
                    }}
                  />
                </div>

                <LiveError 
                  style={{
                    fontFamily: 'Menlo, Monaco, "Courier New", monospace',
                    fontSize: '12px',
                    padding: '12px 24px',
                    margin: 0,
                    background: '#ff0000',
                    color: '#ffffff'
                  }}
                />

                <div className="flex items-center justify-between px-6 py-3 border-t border-white/10 bg-black/20">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span className="text-xs text-white/50">ready — try editing</span>
                    </div>
                  </div>
                  <div className="text-xs text-white/40">live preview →</div>
                </div>

              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl blur-xl opacity-20"></div>
              <div className="relative bg-[#1a1a2e]/90 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden h-full">
                <div className="flex items-center justify-between px-6 py-3 border-b border-white/10 bg-black/20">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse"></div>
                    <span className="text-sm font-medium text-white/70">live preview</span>
                  </div>
                  <div className="text-xs text-white/40">auto-updating</div>
                </div>

                <div className="p-6 min-h-[540px] bg-white/[0.02]">
                  <LivePreview />
                </div>
              </div>
            </div>
          </LiveProvider>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ delay: 0.3, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="grid md:grid-cols-3 gap-6 mt-12"
        >
          <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl">
            <Zap className="w-8 h-8 text-violet-400 mb-4" />
            <h3 className="text-white font-semibold mb-2">lightning fast</h3>
            <p className="text-white/60 text-sm">sub-200ms response times for all consent operations</p>
          </div>
          <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl">
            <Lock className="w-8 h-8 text-violet-400 mb-4" />
            <h3 className="text-white font-semibold mb-2">privacy first</h3>
            <p className="text-white/60 text-sm">user ids are hashed before storage—zero pii exposure</p>
          </div>
          <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl">
            <Link className="w-8 h-8 text-violet-400 mb-4" />
            <h3 className="text-white font-semibold mb-2">blockchain verified</h3>
            <p className="text-white/60 text-sm">every consent anchored to midnight for immutability</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ delay: 0.5, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="mt-12 p-6 rounded-xl bg-violet-500/5 border border-violet-500/20"
        >
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-violet-400" />
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2">try it yourself!</h4>
              <p className="text-white/70 text-sm leading-relaxed">
                this is a fully interactive code editor. modify the code on the left and watch the preview update in real-time on the right.
                try changing the button text, colors, or add your own logic!
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default InteractiveCodeEditor;

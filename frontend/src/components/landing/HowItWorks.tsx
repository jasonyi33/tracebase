import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const steps = [
  {
    number: '01',
    title: 'Collect Consent',
    description: 'Integrate our SDK in 3 lines of code. Present users with a beautiful consent modal that explains exactly what data you collect and how you use it.',
    code: `import Tracebase from '@tracebase/sdk';

Tracebase.init({ apiKey: 'your_key' });
Tracebase.showConsentModal();`,
    details: [
      'Customizable consent modal UI',
      'Granular purpose selection',
      'Multi-language support',
      'Mobile-responsive design'
    ]
  },
  {
    number: '02',
    title: 'Anchor to Blockchain',
    description: 'Every consent record is hashed and anchored to the Midnight blockchain within 15 minutes. Uses zero-knowledge proofs to maintain privacy.',
    code: `// Automatic batch anchoring
{
  "consent_id": "550e8400...",
  "status": "anchored",
  "blockchain_tx": "0x8f3a...",
  "merkle_proof": [...]
}`,
    details: [
      'Batch anchoring for efficiency',
      'Merkle tree proofs',
      'Immutable audit trail',
      'Privacy-preserving ZK proofs'
    ]
  },
  {
    number: '03',
    title: 'Verify & Prove',
    description: 'Generate cryptographic proofs that any consent exists and is valid. Share proof URLs with partners, regulators, or auditors—no API keys needed.',
    code: `// Public verification endpoint
GET /verify/{consent_id}

{
  "valid": true,
  "anchored_at": "2024-01-15T...",
  "proof_url": "https://proof.tracebase..."
}`,
    details: [
      'Instant verification',
      'Sharable proof URLs',
      'No authentication required',
      'Cryptographically secure'
    ]
  }
];

const HowItWorks = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <section id="how-it-works" className="relative py-32 px-6">
      {/* Background grain texture inspired by Bitrobot */}
      <div className="absolute inset-0 opacity-[0.015]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat',
        backgroundSize: '200px 200px'
      }}></div>

      <div className="relative max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-24"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">
              <span className="text-indigo-300 text-sm font-medium tracking-wider uppercase">
                How It Works
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            letterSpacing: '-0.03em'
          }}>
            From consent to proof
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
              in three simple steps
            </span>
          </h2>
        </motion.div>

        {/* Steps */}
        <div ref={ref} className="space-y-24">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 60 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
            >
              {/* Left side - Content */}
              <div className={index % 2 === 1 ? 'lg:order-2' : ''}>
                {/* Step number with Bitrobot style */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.2 + 0.2 }}
                  className="mb-6"
                >
                  <span className="text-8xl font-bold text-white/[0.08] tracking-tighter" style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    letterSpacing: '-0.05em'
                  }}>
                    {step.number}
                  </span>
                </motion.div>

                <h3 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight" style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  letterSpacing: '-0.03em'
                }}>
                  {step.title}
                </h3>

                <p className="text-xl text-white/70 mb-8 leading-relaxed">
                  {step.description}
                </p>

                {/* Feature list */}
                <ul className="space-y-3">
                  {step.details.map((detail, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.2 + i * 0.1 }}
                      className="flex items-center gap-3 text-white/60"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-400"></div>
                      <span>{detail}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Right side - Code block */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 + 0.3 }}
                className={`relative ${index % 2 === 1 ? 'lg:order-1' : ''}`}
              >
                <div className="relative p-8 rounded-2xl bg-[#0d0d12] border border-white/[0.08] backdrop-blur-xl overflow-hidden group hover:border-violet-500/30 transition-colors duration-500">
                  {/* Code header */}
                  <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/[0.08]">
                    <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                    <span className="ml-3 text-xs text-white/40 font-mono">step_{step.number}.js</span>
                  </div>

                  {/* Code content */}
                  <pre className="text-sm md:text-base text-white/80 font-mono leading-relaxed overflow-x-auto">
                    <code>{step.code}</code>
                  </pre>

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                </div>

                {/* Decorative elements */}
                <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-br from-violet-500/10 via-transparent to-indigo-500/10 blur-3xl opacity-50"></div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center mt-24"
        >
          <a
            href="https://docs.tracebase.io/quickstart"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold tracking-tight text-lg hover:shadow-2xl hover:shadow-violet-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>View Integration Guide</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;

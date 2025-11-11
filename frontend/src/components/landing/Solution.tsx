import { useScrollAnimation } from '../../hooks/useScrollAnimation';

const Solution = () => {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.2 });

  const steps = [
    {
      number: '01',
      title: 'Collect',
      subtitle: 'Drop-in SDK',
      description: 'Integrate our JavaScript SDK in under 10 minutes. Pre-built UI components make consent collection effortless.',
      icon: (
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'violet'
    },
    {
      number: '02',
      title: 'Anchor',
      subtitle: 'Blockchain verification',
      description: 'Consent events are batched and anchored to Midnight blockchain every 15 minutes with Merkle tree proofs.',
      icon: (
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      ),
      color: 'indigo'
    },
    {
      number: '03',
      title: 'Verify',
      subtitle: 'Cryptographic proof',
      description: 'Data marketplaces verify consent coverage via API. Each proof is cryptographically verifiable on-chain.',
      icon: (
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      color: 'blue'
    }
  ];

  return (
    <div ref={elementRef} className="relative py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Section header */}
          <div className="text-center mb-20">
            <div className="inline-block px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
              <span className="text-emerald-300 text-sm font-medium tracking-wider uppercase">
                The Solution
              </span>
            </div>
            <h2 className="text-5xl md:text-6xl font-bold text-white leading-[1.1] tracking-tight mb-6" style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.03em'
            }}>
              Three steps to{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                verifiable consent
              </span>
            </h2>
            <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
              Tracebase provides end-to-end infrastructure for blockchain-verified consent management
            </p>
          </div>

          {/* Steps */}
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="relative group"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                {/* Connection line */}
                {idx < steps.length - 1 && (
                  <div className="hidden md:block absolute top-20 left-full w-full h-0.5 bg-gradient-to-r from-white/20 to-transparent -translate-y-1/2 z-0"></div>
                )}

                <div className="relative z-10 h-full bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] rounded-3xl p-8 backdrop-blur-xl group-hover:border-violet-500/40 group-hover:shadow-xl group-hover:shadow-violet-500/10 transition-all duration-500">
                  {/* Step number */}
                  <div className="text-6xl font-bold bg-gradient-to-br from-white/10 to-white/5 bg-clip-text text-transparent mb-4" style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    letterSpacing: '-0.02em'
                  }}>
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div className="mb-6">
                    <div className={`inline-flex w-16 h-16 rounded-2xl bg-${step.color}-500/10 border border-${step.color}-500/20 items-center justify-center text-${step.color}-400 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-${step.color}-500/20 transition-all duration-300`}>
                      {step.icon}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-2xl font-bold text-white mb-2 tracking-tight" style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    letterSpacing: '-0.02em'
                  }}>
                    {step.title}
                  </h3>
                  <p className="text-sm text-violet-400 mb-4 font-medium uppercase tracking-wider">
                    {step.subtitle}
                  </p>
                  <p className="text-white/70 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="mt-16 text-center">
            <p className="text-white/60 mb-6">
              See how it works in action
            </p>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-violet-500/40 text-white font-medium backdrop-blur-xl hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300"
            >
              <span>View live demo</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Solution;

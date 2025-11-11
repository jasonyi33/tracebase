import { useScrollAnimation } from '../../hooks/useScrollAnimation';

const Trust = () => {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.2 });

  const trustFeatures = [
    {
      title: 'Blockchain-Anchored',
      description: 'Every consent record is anchored to Midnight blockchain with cryptographic proof',
      stat: '100%',
      statLabel: 'Immutable'
    },
    {
      title: 'Privacy-Preserving',
      description: 'User IDs are hashed before storage. Zero-knowledge proofs protect sensitive data',
      stat: 'SHA-256',
      statLabel: 'Hashing'
    },
    {
      title: 'Regulatory Ready',
      description: 'Built-in CCPA compliance with automated audit trails and disclosure responses',
      stat: 'CCPA',
      statLabel: 'Compliant'
    }
  ];

  const securityPoints = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      text: 'API key authentication with rate limiting'
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      text: 'Merkle tree batch verification for efficiency'
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      ),
      text: 'Individual cryptographic proofs for each consent'
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      ),
      text: 'Real-time monitoring and audit trails'
    }
  ];

  return (
    <div ref={elementRef} className="relative py-32 px-6 bg-gradient-to-b from-transparent via-indigo-500/[0.02] to-transparent">
      <div className="max-w-7xl mx-auto">
        <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Section header */}
          <div className="text-center mb-20">
            <div className="inline-block px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
              <span className="text-emerald-300 text-sm font-medium tracking-wider uppercase">
                Security & Trust
              </span>
            </div>
            <h2 className="text-5xl md:text-6xl font-bold text-white leading-[1.1] tracking-tight mb-6" style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.03em'
            }}>
              Built on{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                blockchain security
              </span>
            </h2>
            <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
              Enterprise-grade security with cryptographic guarantees you can trust
            </p>
          </div>

          {/* Trust features */}
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {trustFeatures.map((feature, idx) => (
              <div
                key={idx}
                className="relative group"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="h-full bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] rounded-2xl p-8 backdrop-blur-xl transition-all duration-500 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/10">
                  {/* Stat */}
                  <div className="text-5xl font-bold bg-gradient-to-br from-emerald-400 to-cyan-400 bg-clip-text text-transparent mb-2" style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    letterSpacing: '-0.02em'
                  }}>
                    {feature.stat}
                  </div>
                  <div className="text-emerald-400 text-sm font-medium mb-6 uppercase tracking-wider">
                    {feature.statLabel}
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-white mb-3 tracking-tight" style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    letterSpacing: '-0.02em'
                  }}>
                    {feature.title}
                  </h3>
                  <p className="text-white/60 leading-relaxed text-sm">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Security points */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] rounded-3xl p-10 backdrop-blur-xl">
              <h3 className="text-2xl font-bold text-white mb-8 text-center tracking-tight" style={{
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                letterSpacing: '-0.02em'
              }}>
                Security by Design
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                {securityPoints.map((point, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] transition-all duration-300 hover:border-emerald-500/30 hover:bg-white/[0.04]"
                  >
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      {point.icon}
                    </div>
                    <p className="text-white/80 text-sm leading-relaxed pt-2">
                      {point.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Blockchain badge */}
              <div className="mt-10 text-center">
                <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="text-emerald-300 font-medium">
                    Powered by Midnight Blockchain
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Trust;

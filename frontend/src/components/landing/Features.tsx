import { useScrollAnimation } from '../../hooks/useScrollAnimation';

const Features = () => {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.2 });

  const features = [
    {
      title: 'Immutable Blockchain Proof',
      description: 'Every consent event is cryptographically anchored to Midnight blockchain, providing tamper-proof verification that satisfies regulatory requirements.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      color: 'violet',
      gradient: 'from-violet-500/10 to-violet-500/5'
    },
    {
      title: 'Drop-in JavaScript SDK',
      description: 'Under 50KB bundle size with zero dependencies. Pre-built UI components and automatic offline queuing make integration effortless.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
      color: 'indigo',
      gradient: 'from-indigo-500/10 to-indigo-500/5'
    },
    {
      title: 'Real-Time Dashboard',
      description: 'Monitor consent collection rates, track verification requests, and analyze compliance metrics with live updates and customizable reports.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: 'blue',
      gradient: 'from-blue-500/10 to-blue-500/5'
    },
    {
      title: '100% CCPA Compliant',
      description: 'Built-in support for CCPA requirements including opt-out mechanisms, data deletion requests, and automated disclosure responses.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'cyan',
      gradient: 'from-cyan-500/10 to-cyan-500/5'
    },
    {
      title: 'Dataset Verification API',
      description: 'Data marketplaces can verify consent coverage via simple API. Sub-200ms response times with cryptographic proof validation.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      ),
      color: 'emerald',
      gradient: 'from-emerald-500/10 to-emerald-500/5'
    },
    {
      title: 'Merkle Tree Batching',
      description: 'Efficient batch anchoring every 15 minutes reduces blockchain costs while maintaining individual proof verification for each consent.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      ),
      color: 'purple',
      gradient: 'from-purple-500/10 to-purple-500/5'
    }
  ];

  return (
    <div ref={elementRef} className="relative py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Section header */}
          <div className="text-center mb-20">
            <div className="inline-block px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 mb-6">
              <span className="text-violet-300 text-sm font-medium tracking-wider uppercase">
                Platform Features
              </span>
            </div>
            <h2 className="text-5xl md:text-6xl font-bold text-white leading-[1.1] tracking-tight mb-6" style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.03em'
            }}>
              Everything you need for{' '}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                compliant AI
              </span>
            </h2>
            <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
              Enterprise-grade consent infrastructure built for modern AI companies
            </p>
          </div>

          {/* Features grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="group relative"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className={`h-full bg-gradient-to-br ${feature.gradient} border border-white/[0.08] rounded-2xl p-8 backdrop-blur-xl transition-all duration-500 hover:border-${feature.color}-500/40 hover:shadow-xl hover:shadow-${feature.color}-500/10 hover:scale-[1.02]`}>
                  {/* Icon */}
                  <div className="mb-6">
                    <div className={`inline-flex w-14 h-14 rounded-xl bg-${feature.color}-500/10 border border-${feature.color}-500/20 items-center justify-center text-${feature.color}-400 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-${feature.color}-500/20 transition-all duration-300`}>
                      {feature.icon}
                    </div>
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

                  {/* Hover indicator */}
                  <div className={`mt-6 flex items-center gap-2 text-${feature.color}-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                    <span className="text-sm font-medium">Learn more</span>
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Features;

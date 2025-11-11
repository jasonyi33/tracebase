import { useScrollAnimation } from '../../hooks/useScrollAnimation';

const TargetAudience = () => {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.2 });

  const audiences = [
    {
      title: 'AI Startups',
      subtitle: 'Build Trust from Day One',
      description: 'Focus on building great AI products while we handle consent compliance. Our SDK integrates in under 10 minutes with pre-built UI components.',
      benefits: [
        'Pre-built consent modal components',
        'Automatic CCPA compliance',
        'Blockchain-verified records',
        'Developer-friendly API'
      ],
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      gradient: 'from-violet-600 to-indigo-600',
      accentColor: 'violet'
    },
    {
      title: 'Data Marketplaces',
      subtitle: 'Verify Consent at Scale',
      description: 'Ensure every dataset transaction is backed by cryptographic proof of consent. Protect your platform from compliance risks.',
      benefits: [
        'Fast verification API (<200ms)',
        'Cryptographic proof validation',
        'Audit trail for regulators',
        'Automated compliance checks'
      ],
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
        </svg>
      ),
      gradient: 'from-indigo-600 to-blue-600',
      accentColor: 'indigo'
    }
  ];

  return (
    <div ref={elementRef} className="relative py-32 px-6 bg-gradient-to-b from-transparent via-violet-500/[0.02] to-transparent">
      <div className="max-w-7xl mx-auto">
        <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Section header */}
          <div className="text-center mb-20">
            <div className="inline-block px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-6">
              <span className="text-indigo-300 text-sm font-medium tracking-wider uppercase">
                Built For You
              </span>
            </div>
            <h2 className="text-5xl md:text-6xl font-bold text-white leading-[1.1] tracking-tight mb-6" style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.03em'
            }}>
              Powering the{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
                AI ecosystem
              </span>
            </h2>
          </div>

          {/* Audience cards */}
          <div className="grid md:grid-cols-2 gap-8">
            {audiences.map((audience, idx) => (
              <div
                key={idx}
                className="group relative"
                style={{ animationDelay: `${idx * 0.2}s` }}
              >
                <div className="relative h-full bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] rounded-3xl p-10 backdrop-blur-xl overflow-hidden transition-all duration-500 hover:border-white/20 hover:shadow-2xl hover:shadow-violet-500/10">
                  {/* Background gradient on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${audience.gradient} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500`}></div>

                  {/* Content */}
                  <div className="relative z-10">
                    {/* Icon */}
                    <div className="mb-6">
                      <div className={`inline-flex w-20 h-20 rounded-2xl bg-gradient-to-br ${audience.gradient} bg-opacity-10 items-center justify-center text-${audience.accentColor}-400 group-hover:scale-110 transition-transform duration-300`}>
                        {audience.icon}
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-3xl font-bold text-white mb-2 tracking-tight" style={{
                      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em'
                    }}>
                      {audience.title}
                    </h3>
                    <p className={`text-${audience.accentColor}-400 text-lg mb-6 font-medium`}>
                      {audience.subtitle}
                    </p>
                    <p className="text-white/70 text-base leading-relaxed mb-8">
                      {audience.description}
                    </p>

                    {/* Benefits list */}
                    <div className="space-y-3">
                      {audience.benefits.map((benefit, benefitIdx) => (
                        <div key={benefitIdx} className="flex items-start gap-3">
                          <div className={`flex-shrink-0 w-5 h-5 rounded-full bg-${audience.accentColor}-500/20 border border-${audience.accentColor}-500/30 flex items-center justify-center mt-0.5`}>
                            <svg className={`w-3 h-3 text-${audience.accentColor}-400`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span className="text-white/80 text-sm leading-relaxed">
                            {benefit}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* CTA */}
                    <div className="mt-8">
                      <a
                        href="#demo"
                        className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r ${audience.gradient} text-white font-semibold hover:shadow-lg hover:shadow-${audience.accentColor}-500/30 hover:scale-105 transition-all duration-300`}
                      >
                        <span>Get Started</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </a>
                    </div>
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

export default TargetAudience;

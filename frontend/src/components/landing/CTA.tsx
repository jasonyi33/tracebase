import { useState } from 'react';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import WaitlistModal from '../common/WaitlistModal';

const CTA = () => {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.3 });
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);

  return (
    <div ref={elementRef} className="relative py-32 px-6">
      <div className="max-w-5xl mx-auto">
        <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Main CTA card - NO ORBS */}
          <div className="relative overflow-hidden bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.12] rounded-3xl p-12 md:p-16 backdrop-blur-xl">
            {/* Background gradient - NO ORBS */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-indigo-500/10 to-blue-500/10"></div>

            {/* Content */}
            <div className="relative z-10 text-center">
              <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight mb-6" style={{
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                letterSpacing: '-0.04em'
              }}>
                Ready to build{' '}
                <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent">
                  compliant AI?
                </span>
              </h2>

              <p className="text-xl md:text-2xl text-white/70 leading-relaxed max-w-2xl mx-auto mb-10">
                Start collecting blockchain-verified consent in under 10 minutes. Free for development.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
                <button
                  onClick={() => setIsWaitlistOpen(true)}
                  className="group relative overflow-hidden w-full sm:w-auto px-10 py-5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold tracking-tight text-lg border border-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                  style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}
                >
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                  <div className="relative flex items-center justify-center gap-2">
                    <span>Join Waitlist</span>
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                </button>

                <a
                  href="https://docs.tracebase.io"
                  className="group w-full sm:w-auto px-10 py-5 rounded-xl bg-white/[0.06] border border-white/[0.12] hover:border-violet-500/40 text-white font-semibold tracking-tight text-lg backdrop-blur-xl hover:shadow-lg hover:shadow-violet-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                  style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}
                >
                  <div className="relative flex items-center justify-center gap-2">
                    <span>View Documentation</span>
                    <svg className="w-5 h-5 group-hover:rotate-45 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </div>
                </a>
              </div>

              {/* Trust indicators - NO BORDER DIVIDER */}
              <div className="flex flex-wrap items-center justify-center gap-8 pt-8">
                <div className="flex items-center gap-2 text-white/60">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-sm font-medium">Free development tier</span>
                </div>
                <div className="flex items-center gap-2 text-white/60">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-sm font-medium">No credit card required</span>
                </div>
                <div className="flex items-center gap-2 text-white/60">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-sm font-medium">10-minute setup</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Waitlist Modal */}
      <WaitlistModal isOpen={isWaitlistOpen} onClose={() => setIsWaitlistOpen(false)} />
    </div>
  );
};

export default CTA;

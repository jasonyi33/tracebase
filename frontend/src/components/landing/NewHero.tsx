import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const NewHero = () => {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-6 py-20">
      {/* Navigation - NO BORDER */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0a0a0f]/80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <img src="/logo.png" alt="Tracebase" className="w-10 h-10" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">
              Tracebase
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-white/70 hover:text-white transition-colors text-sm font-medium"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-white/70 hover:text-white transition-colors text-sm font-medium"
            >
              How it Works
            </a>
            <a
              href="#pricing"
              className="text-white/70 hover:text-white transition-colors text-sm font-medium"
            >
              Pricing
            </a>
            <a
              href="https://docs.tracebase.io"
              className="text-white/70 hover:text-white transition-colors text-sm font-medium"
              target="_blank"
              rel="noopener noreferrer"
            >
              Docs
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium text-white/70 hover:text-white transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/30"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto pt-20">
        <div className="text-center space-y-8">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-block"
          >
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm">
              <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse"></div>
              <span className="text-violet-300 text-sm font-medium tracking-wider uppercase">
                Blockchain-Verified Consent
              </span>
            </div>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-[1.1] tracking-tight"
            style={{
              fontFamily:
                '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.04em',
            }}
          >
            Build trust with
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent">
              verifiable consent
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl md:text-2xl text-white/70 leading-relaxed tracking-tight max-w-3xl mx-auto"
          >
            The first consent management platform built for AI companies.
            Collect granular consent, anchor it to the blockchain, and prove
            compliance to partners and regulators.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6"
          >
            <Link
              to="/login"
              className="group relative overflow-hidden w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold tracking-tight text-lg border border-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
              style={{
                fontFamily:
                  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              }}
            >
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
              <div className="relative flex items-center justify-center gap-2">
                <span>Start Building Free</span>
                <svg
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>
            </Link>

            <a
              href="https://docs.tracebase.io"
              className="group w-full sm:w-auto px-8 py-4 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-violet-500/40 text-white font-semibold tracking-tight text-lg backdrop-blur-xl hover:shadow-lg hover:shadow-violet-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
              style={{
                fontFamily:
                  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              }}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="relative flex items-center justify-center gap-2">
                <span>Read the Docs</span>
                <svg
                  className="w-5 h-5 group-hover:rotate-45 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </div>
            </a>
          </motion.div>

          {/* Quick stats - NO BORDER DIVIDER */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-16 max-w-3xl mx-auto mt-16"
          >
            <div>
              <div
                className="text-4xl font-bold text-white mb-2 tracking-tight"
                style={{
                  fontFamily:
                    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  letterSpacing: '-0.02em',
                }}
              >
                {'<200ms'}
              </div>
              <div className="text-sm text-white/60 tracking-tight">
                API Response Time
              </div>
            </div>
            <div>
              <div
                className="text-4xl font-bold text-white mb-2 tracking-tight"
                style={{
                  fontFamily:
                    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  letterSpacing: '-0.02em',
                }}
              >
                100%
              </div>
              <div className="text-sm text-white/60 tracking-tight">
                CCPA Compliant
              </div>
            </div>
            <div>
              <div
                className="text-4xl font-bold text-white mb-2 tracking-tight"
                style={{
                  fontFamily:
                    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  letterSpacing: '-0.02em',
                }}
              >
                {'<10min'}
              </div>
              <div className="text-sm text-white/60 tracking-tight">
                Integration Time
              </div>
            </div>
          </motion.div>

          {/* Trusted by section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="pt-20"
          >
            <p className="text-sm text-white/40 mb-8 uppercase tracking-wider font-medium">
              Trusted by leading AI companies
            </p>
            <div className="flex flex-wrap items-center justify-center gap-12 opacity-50">
              {/* Placeholder for company logos - you can add actual logos later */}
              <div className="text-white/60 text-xl font-bold">Company A</div>
              <div className="text-white/60 text-xl font-bold">Company B</div>
              <div className="text-white/60 text-xl font-bold">Company C</div>
              <div className="text-white/60 text-xl font-bold">Company D</div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default NewHero

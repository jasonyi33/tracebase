import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Lock, Link2, CheckCircle, Target, Zap, BarChart3 } from 'lucide-react';

const features = [
  {
    icon: Lock,
    title: 'Granular Consent Collection',
    description: 'Collect user-specific consent for ML training, analytics, product improvement, and more. Give users full control over their data.',
    metrics: { value: '15+', label: 'Consent Categories' }
  },
  {
    icon: Link2,
    title: 'Blockchain Anchoring',
    description: 'Every consent record is anchored to Midnight blockchain with zero-knowledge proofs. Immutable, verifiable, and privacy-preserving.',
    metrics: { value: '<15min', label: 'Anchoring Time' }
  },
  {
    icon: CheckCircle,
    title: 'Instant Verification',
    description: 'Generate cryptographic proofs that any consent record exists and is valid. Share proof URLs with partners, regulators, or auditors.',
    metrics: { value: '100%', label: 'Verifiable' }
  },
  {
    icon: Target,
    title: 'Privacy-First Architecture',
    description: 'User identities are hashed before storage. Zero-knowledge proofs ensure verification without exposing sensitive data.',
    metrics: { value: 'SHA-256', label: 'Encryption' }
  },
  {
    icon: Zap,
    title: 'Developer-Friendly SDK',
    description: 'Drop-in JavaScript SDK with offline queue, consent modal UI, and automatic retry logic. Integration takes less than 10 minutes.',
    metrics: { value: '3 lines', label: 'of Code' }
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description: 'Track consent rates, revocation trends, and compliance metrics in a beautiful dashboard. Export reports for audits.',
    metrics: { value: 'Live', label: 'Dashboard' }
  }
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0 }
};

const NewFeatures = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section id="features" className="relative py-32 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20">
              <span className="text-violet-300 text-sm font-medium tracking-wider uppercase">
                Features
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            letterSpacing: '-0.03em'
          }}>
            Everything you need for
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent">
              compliant AI development
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
            Built specifically for AI companies who need to prove they have proper consent for training data, analytics, and product improvement.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          ref={ref}
          variants={container}
          initial="hidden"
          animate={isInView ? "show" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={item}
              whileHover={{ scale: 1.03, y: -8 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="group relative p-8 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-violet-500/40 backdrop-blur-xl transition-all duration-500"
            >
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/10 via-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative z-10">
                {/* Icon */}
                <div className="mb-6 group-hover:scale-110 transition-transform duration-300 text-violet-400">
                  <feature.icon className="w-12 h-12" />
                </div>

                {/* Title */}
                <h3 className="text-2xl font-bold text-white mb-4 tracking-tight" style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  letterSpacing: '-0.02em'
                }}>
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-white/60 leading-relaxed mb-6">
                  {feature.description}
                </p>

                {/* Animated Metric */}
                <div className="pt-6 border-t border-white/[0.08]">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="flex items-baseline gap-2"
                  >
                    <span className="text-3xl font-bold text-violet-400 tracking-tight" style={{
                      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em'
                    }}>
                      {feature.metrics.value}
                    </span>
                    <span className="text-sm text-white/50 font-medium">
                      {feature.metrics.label}
                    </span>
                  </motion.div>
                </div>
              </div>

              {/* Bottom glow effect */}
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-20"
        >
          <a
            href="https://docs.tracebase.io"
            className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 font-medium transition-colors group"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Explore all features</span>
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default NewFeatures;

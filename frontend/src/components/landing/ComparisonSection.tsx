import { motion } from 'framer-motion';
import { Check, X, Zap, Shield, TrendingUp } from 'lucide-react';

const ComparisonSection = () => {
  const features = [
    {
      category: 'Integration',
      items: [
        { name: 'Setup Time', tracebase: '< 5 minutes', onetrust: '2-4 weeks', datagrail: '1-2 weeks' },
        { name: 'Code Required', tracebase: '3 lines', onetrust: 'Heavy SDK', datagrail: 'Heavy SDK' },
        { name: 'SDK Size', tracebase: '< 10KB', onetrust: '~150KB', datagrail: '~200KB' },
      ],
    },
    {
      category: 'Capabilities',
      items: [
        { name: 'Blockchain Verification', tracebase: true, onetrust: false, datagrail: false },
        { name: 'Public Proof URLs', tracebase: true, onetrust: false, datagrail: false },
        { name: 'Granular Purposes', tracebase: true, onetrust: true, datagrail: true },
        { name: 'Dataset Verification API', tracebase: true, onetrust: false, datagrail: false },
        { name: 'Offline Queue', tracebase: true, onetrust: false, datagrail: false },
      ],
    },
    {
      category: 'Performance',
      items: [
        { name: 'API Latency', tracebase: '< 200ms', onetrust: '~800ms', datagrail: '~1.2s' },
        { name: 'Blockchain Anchoring', tracebase: '< 15 min', onetrust: 'N/A', datagrail: 'N/A' },
        { name: 'Uptime SLA', tracebase: '99.99%', onetrust: '99.9%', datagrail: '99.5%' },
      ],
    },
    {
      category: 'Pricing',
      items: [
        { name: 'Starting Price', tracebase: '$0/month', onetrust: '$5K/year', datagrail: '$10K/year' },
        { name: 'Pay As You Grow', tracebase: true, onetrust: false, datagrail: false },
        { name: 'Free Tier', tracebase: '10K consents/mo', onetrust: false, datagrail: false },
      ],
    },
  ];

  return (
    <section className="relative py-16 bg-gradient-to-b from-[#0a0a0f] to-[#0f0f14] overflow-hidden">
      <div className="relative w-full max-w-[1400px] mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-4">
            <TrendingUp className="w-3.5 h-3.5 text-violet-400" />
            <span className="text-sm text-gray-400">why tracebase</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            built for ai companies, not enterprises
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            traditional consent tools are designed for websites and cookie banners. tracebase is purpose-built for ai training data and data marketplaces.
          </p>
        </motion.div>

        {/* Comparison Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          className="max-w-6xl mx-auto"
        >
          {/* Table Header */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            <div className="p-4 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10">
              <h3 className="text-base font-semibold text-white">feature</h3>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 backdrop-blur-xl border border-violet-400/30 relative overflow-hidden">
              <div className="absolute top-2 right-2">
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs font-bold text-white">
                  best
                </span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-5 h-5 text-white" />
                <h3 className="text-base font-bold text-white">tracebase</h3>
              </div>
              <p className="text-xs text-white/80">blockchain-verified</p>
            </div>
            <div className="p-4 rounded-xl bg-[#1a1a2e]/40 backdrop-blur-xl border border-white/10">
              <h3 className="text-base font-semibold text-gray-400">onetrust</h3>
              <p className="text-xs text-gray-500">cookie consent</p>
            </div>
            <div className="p-4 rounded-xl bg-[#1a1a2e]/40 backdrop-blur-xl border border-white/10">
              <h3 className="text-base font-semibold text-gray-400">datagrail</h3>
              <p className="text-xs text-gray-500">privacy ops</p>
            </div>
          </div>

          {/* Feature Rows by Category */}
          {features.map((category, catIndex) => (
            <div key={catIndex} className="mb-6">
              <h4 className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-3 px-4">
                {category.category}
              </h4>
              {category.items.map((item, itemIndex) => (
                <motion.div
                  key={itemIndex}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: 0.3 + (catIndex * 0.1) + (itemIndex * 0.05), duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
                  className="grid grid-cols-4 gap-3 mb-3"
                >
                  <div className="p-4 rounded-lg bg-[#1a1a2e]/20 backdrop-blur-xl border border-white/5 flex items-center">
                    <span className="text-sm text-gray-400">{item.name.toLowerCase()}</span>
                  </div>
                  <div className="p-4 rounded-lg bg-violet-500/10 backdrop-blur-xl border border-violet-500/20 flex items-center justify-center">
                    {typeof item.tracebase === 'boolean' ? (
                      item.tracebase ? (
                        <Check className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <X className="w-5 h-5 text-red-400" />
                      )
                    ) : (
                      <span className="text-sm font-semibold text-white">{item.tracebase}</span>
                    )}
                  </div>
                  <div className="p-4 rounded-lg bg-[#1a1a2e]/15 backdrop-blur-xl border border-white/5 flex items-center justify-center">
                    {typeof item.onetrust === 'boolean' ? (
                      item.onetrust ? (
                        <Check className="w-5 h-5 text-emerald-400/50" />
                      ) : (
                        <X className="w-5 h-5 text-red-400/50" />
                      )
                    ) : (
                      <span className="text-sm text-gray-500">{item.onetrust}</span>
                    )}
                  </div>
                  <div className="p-4 rounded-lg bg-[#1a1a2e]/15 backdrop-blur-xl border border-white/5 flex items-center justify-center">
                    {typeof item.datagrail === 'boolean' ? (
                      item.datagrail ? (
                        <Check className="w-5 h-5 text-emerald-400/50" />
                      ) : (
                        <X className="w-5 h-5 text-red-400/50" />
                      )
                    ) : (
                      <span className="text-sm text-gray-500">{item.datagrail}</span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <a
            href="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold hover:shadow-xl hover:shadow-violet-500/30 transition-all"
          >
            <Zap className="w-4 h-4" />
            <span>start building free</span>
          </a>
          <p className="mt-3 text-sm text-gray-500">
            no credit card required • 10,000 free consents per month
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ComparisonSection;

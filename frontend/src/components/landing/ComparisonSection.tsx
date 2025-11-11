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
    <section className="relative py-32 bg-gradient-to-b from-[#0a0a0f] to-[#1a1a2e] overflow-hidden">
      <div className="relative w-full max-w-[1920px] mx-auto px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20 mb-6">
            <TrendingUp className="w-4 h-4 text-violet-400" />
            <span className="text-sm font-medium text-violet-400">Why Tracebase</span>
          </div>
          <h2 className="text-5xl font-bold text-white mb-6">
            Built for AI companies, not enterprises
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto">
            Traditional consent tools are designed for websites and cookie banners. Tracebase is
            purpose-built for AI training data and data marketplaces.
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
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-violet-900/20 to-purple-900/20 backdrop-blur-xl border border-white/10">
              <h3 className="text-lg font-semibold text-white">Feature</h3>
            </div>
            <div className="p-6 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-600 backdrop-blur-xl border border-violet-400/50 relative overflow-hidden">
              <div className="absolute top-2 right-2">
                <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold text-white">
                  BEST
                </span>
              </div>
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-6 h-6 text-white" />
                <h3 className="text-lg font-bold text-white">Tracebase</h3>
              </div>
              <p className="text-xs text-white/80">Blockchain-verified</p>
            </div>
            <div className="p-6 rounded-2xl bg-[#1a1a2e]/50 backdrop-blur-xl border border-white/10">
              <h3 className="text-lg font-semibold text-white/80">OneTrust</h3>
              <p className="text-xs text-white/50">Cookie consent</p>
            </div>
            <div className="p-6 rounded-2xl bg-[#1a1a2e]/50 backdrop-blur-xl border border-white/10">
              <h3 className="text-lg font-semibold text-white/80">DataGrail</h3>
              <p className="text-xs text-white/50">Privacy ops</p>
            </div>
          </div>

          {/* Feature Rows by Category */}
          {features.map((category, catIndex) => (
            <div key={catIndex} className="mb-8">
              <h4 className="text-sm font-semibold text-violet-400 uppercase tracking-wider mb-4 px-6">
                {category.category}
              </h4>
              {category.items.map((item, itemIndex) => (
                <motion.div
                  key={itemIndex}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: 0.3 + (catIndex * 0.1) + (itemIndex * 0.05), duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
                  className="grid grid-cols-4 gap-4 mb-4"
                >
                  <div className="p-6 rounded-xl bg-[#1a1a2e]/30 backdrop-blur-xl border border-white/5 flex items-center">
                    <span className="text-sm text-white/80">{item.name}</span>
                  </div>
                  <div className="p-6 rounded-xl bg-violet-500/10 backdrop-blur-xl border border-violet-500/20 flex items-center justify-center">
                    {typeof item.tracebase === 'boolean' ? (
                      item.tracebase ? (
                        <Check className="w-6 h-6 text-green-400" />
                      ) : (
                        <X className="w-6 h-6 text-red-400" />
                      )
                    ) : (
                      <span className="text-sm font-semibold text-white">{item.tracebase}</span>
                    )}
                  </div>
                  <div className="p-6 rounded-xl bg-[#1a1a2e]/20 backdrop-blur-xl border border-white/5 flex items-center justify-center">
                    {typeof item.onetrust === 'boolean' ? (
                      item.onetrust ? (
                        <Check className="w-6 h-6 text-green-400/50" />
                      ) : (
                        <X className="w-6 h-6 text-red-400/50" />
                      )
                    ) : (
                      <span className="text-sm text-white/60">{item.onetrust}</span>
                    )}
                  </div>
                  <div className="p-6 rounded-xl bg-[#1a1a2e]/20 backdrop-blur-xl border border-white/5 flex items-center justify-center">
                    {typeof item.datagrail === 'boolean' ? (
                      item.datagrail ? (
                        <Check className="w-6 h-6 text-green-400/50" />
                      ) : (
                        <X className="w-6 h-6 text-red-400/50" />
                      )
                    ) : (
                      <span className="text-sm text-white/60">{item.datagrail}</span>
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
          className="mt-16 text-center"
        >
          <a
            href="/signup"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold text-lg hover:shadow-2xl hover:shadow-violet-500/50 transition-all"
          >
            <Zap className="w-5 h-5" />
            <span>Start Building Free</span>
          </a>
          <p className="mt-4 text-sm text-white/50">
            No credit card required • 10,000 free consents per month
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ComparisonSection;

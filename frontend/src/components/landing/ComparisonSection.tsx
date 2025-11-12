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
    <section className="relative py-16 overflow-hidden">
      <div className="relative w-full max-w-7xl mx-auto px-8">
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

        {/* Bento Box Comparison Grid */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Hero Card - Tracebase (spans 2 columns) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-2 p-8 rounded-2xl bg-gradient-to-br from-violet-600/90 to-indigo-600/90 backdrop-blur-xl border border-violet-400/30 relative overflow-hidden"
          >
            <div className="absolute top-4 right-4">
              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold text-white">
                recommended
              </span>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-8 h-8 text-white" />
              <h3 className="text-2xl font-bold text-white">tracebase</h3>
            </div>
            <p className="text-white/90 text-lg mb-6">blockchain-verified consent management for ai companies</p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                <div className="text-2xl font-bold text-white mb-1">< 5 min</div>
                <div className="text-sm text-white/80">setup time</div>
              </div>
              <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                <div className="text-2xl font-bold text-white mb-1">3 lines</div>
                <div className="text-sm text-white/80">of code</div>
              </div>
              <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                <div className="text-2xl font-bold text-white mb-1">< 10KB</div>
                <div className="text-sm text-white/80">SDK size</div>
              </div>
              <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                <div className="text-2xl font-bold text-white mb-1">$0</div>
                <div className="text-sm text-white/80">to start</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {['Blockchain Verified', 'Public Proofs', 'Offline Queue', 'Dataset API'].map((feature) => (
                <div key={feature} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm">
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span className="text-sm text-white">{feature}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Competitors - Stacked Cards */}
          <div className="space-y-6">
            {/* OneTrust Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="p-6 rounded-2xl bg-[#1a1a2e]/60 backdrop-blur-xl border border-white/10"
            >
              <h3 className="text-lg font-semibold text-gray-300 mb-1">onetrust</h3>
              <p className="text-sm text-gray-500 mb-4">cookie consent platform</p>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">setup</span>
                  <span className="text-sm text-gray-300">2-4 weeks</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">starting at</span>
                  <span className="text-sm text-gray-300">$5K/year</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">blockchain</span>
                  <X className="w-4 h-4 text-red-400/70" />
                </div>
              </div>
            </motion.div>

            {/* DataGrail Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="p-6 rounded-2xl bg-[#1a1a2e]/60 backdrop-blur-xl border border-white/10"
            >
              <h3 className="text-lg font-semibold text-gray-300 mb-1">datagrail</h3>
              <p className="text-sm text-gray-500 mb-4">privacy operations</p>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">setup</span>
                  <span className="text-sm text-gray-300">1-2 weeks</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">starting at</span>
                  <span className="text-sm text-gray-300">$10K/year</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">blockchain</span>
                  <X className="w-4 h-4 text-red-400/70" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Feature Category Cards - Spanning full width below */}
          {features.map((category, catIndex) => (
            <motion.div
              key={catIndex}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.4 + (catIndex * 0.1) }}
              className="p-6 rounded-2xl bg-[#1a1a2e]/40 backdrop-blur-xl border border-white/10"
            >
              <h4 className="text-sm font-semibold text-violet-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                {category.category}
              </h4>
              <div className="space-y-3">
                {category.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">{item.name.toLowerCase()}</span>
                    <div className="flex items-center gap-2">
                      {typeof item.tracebase === 'boolean' ? (
                        item.tracebase ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <X className="w-4 h-4 text-red-400" />
                        )
                      ) : (
                        <span className="text-sm font-semibold text-white">{item.tracebase}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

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

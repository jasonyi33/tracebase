import { motion } from 'framer-motion';
import { Check, X, /* Zap, */ Shield, TrendingUp } from 'lucide-react';

const ComparisonSection = () => {

  const features = [
    {
      category: 'integration',
      items: [
        { name: 'setup time', tracebase: '< 5 minutes', onetrust: '2-4 weeks', datagrail: '1-2 weeks' },
        { name: 'code required', tracebase: '3 lines', onetrust: 'heavy sdk', datagrail: 'heavy sdk' },
        { name: 'sdk size', tracebase: '< 10kb', onetrust: '~150kb', datagrail: '~200kb' },
      ],
    },
    {
      category: 'capabilities',
      items: [
        { name: 'blockchain verification', tracebase: true, onetrust: false, datagrail: false },
        { name: 'public proof urls', tracebase: true, onetrust: false, datagrail: false },
        { name: 'granular purposes', tracebase: true, onetrust: true, datagrail: true },
        { name: 'dataset verification api', tracebase: true, onetrust: false, datagrail: false },
        { name: 'offline queue', tracebase: true, onetrust: false, datagrail: false },
      ],
    },
    {
      category: 'performance',
      items: [
        { name: 'API latency', tracebase: '< 200ms', onetrust: '~800ms', datagrail: '~1.2s' },
        { name: 'blockchain anchoring', tracebase: '< 15 min', onetrust: 'n/a', datagrail: 'n/a' },
        { name: 'uptime sla', tracebase: '99.99%', onetrust: '99.9%', datagrail: '99.5%' },
      ],
    },
    {
      category: 'pricing',
      items: [
        { name: 'starting price', tracebase: '$0/month', onetrust: '$5k/year', datagrail: '$10k/year' },
        { name: 'pay as you grow', tracebase: true, onetrust: false, datagrail: false },
        { name: 'free tier', tracebase: '10k consents/mo', onetrust: false, datagrail: false },
      ],
    },
  ];

  return (
    <section className="relative py-20 overflow-hidden">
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
            <span className="text-sm text-gray-400">why Tracebase</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            fontWeight: 700,
            letterSpacing: '-0.04em'
          }}>
            built for AI companies, not enterprises
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto" style={{
            fontFamily: 'DM Sans, -apple-system, BlinkMacSystemFont, sans-serif'
          }}>
            traditional consent tools are designed for websites and cookie banners. Tracebase is purpose-built for AI training data and data marketplaces.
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
                <h3 className="text-base font-bold text-white">Tracebase</h3>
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
              <h4 className="text-xs font-semibold text-violet-400 tracking-wider mb-3 px-4">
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
                    <span className="text-sm text-gray-400">{item.name}</span>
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
{/* HIDDEN: Start building free CTA - uncomment to restore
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
*/}
        </motion.div>
      </div>
    </section>
  );
};

export default ComparisonSection;

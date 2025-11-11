import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const testimonials = [
  {
    quote: "Tracebase gave us the compliance infrastructure we needed to scale our AI training pipeline. We can now prove to our investors and partners that every piece of training data has proper consent.",
    author: "Sarah Chen",
    role: "Head of ML, AI Research Lab",
    company: "Leading AI Startup",
    avatar: "SC"
  },
  {
    quote: "The blockchain anchoring is genius. We can share proof URLs with regulators without exposing our user database. It's exactly what AI companies need right now.",
    author: "Michael Rodriguez",
    role: "VP Engineering",
    company: "Enterprise AI Platform",
    avatar: "MR"
  },
  {
    quote: "Integration took less than 10 minutes. The SDK just works, the offline queue is bulletproof, and the dashboard gives us the analytics we need for quarterly audits.",
    author: "Emily Watson",
    role: "CTO",
    company: "AI Agent Platform",
    avatar: "EW"
  }
];

const stats = [
  {
    value: '10M+',
    label: 'Consent Records',
    subtext: 'Anchored to blockchain'
  },
  {
    value: '99.99%',
    label: 'Uptime',
    subtext: 'Last 12 months'
  },
  {
    value: '<200ms',
    label: 'API Latency',
    subtext: 'P95 response time'
  },
  {
    value: '100%',
    label: 'CCPA Compliant',
    subtext: 'Verified by auditors'
  }
];

const SocialProof = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section className="relative py-16 overflow-hidden bg-gradient-to-b from-[#0a0a0f] to-[#1a1a2e]">
      {/* Background gradient blobs */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-violet-500/20 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-[120px]"></div>

      <div className="relative max-w-[1920px] mx-auto px-8">
        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="mb-20"
        >
          <div className="text-center mb-10">
            <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight" style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.03em'
            }}>
              Trusted by
              <br />
              <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent">
                leading AI companies
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                className="relative p-8 rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl text-center group hover:border-violet-500/40 hover:scale-105 transition-all duration-300"
              >
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6, delay: index * 0.1 + 0.2, type: "spring", ease: [0.25, 0.1, 0.25, 1] }}
                  className="text-5xl font-bold text-white mb-3 tracking-tight"
                  style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    letterSpacing: '-0.03em'
                  }}
                >
                  {stat.value}
                </motion.div>
                <div className="text-lg font-semibold text-white/80 mb-2">
                  {stat.label}
                </div>
                <div className="text-sm text-white/50">
                  {stat.subtext}
                </div>

                {/* Hover gradient */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/10 via-transparent to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Testimonials Section */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="mb-12"
        >
          <div className="text-center mb-10">
            <div className="inline-block mb-6">
              <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20">
                <span className="text-violet-300 text-sm font-medium tracking-wider uppercase">
                  Testimonials
                </span>
              </div>
            </div>
            <h3 className="text-4xl md:text-5xl font-bold text-white tracking-tight" style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.03em'
            }}>
              What developers are saying
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                whileHover={{ y: -8 }}
                className="relative p-8 rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl group hover:border-violet-500/40 transition-all duration-500"
              >
                {/* Quote icon */}
                <div className="text-6xl text-violet-400/20 mb-4 leading-none">"</div>

                {/* Quote text */}
                <p className="text-white/80 leading-relaxed mb-8 text-lg">
                  {testimonial.quote}
                </p>

                {/* Author info */}
                <div className="flex items-center gap-4 pt-6 border-t border-white/[0.08]">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-violet-500/30">
                    {testimonial.avatar}
                  </div>

                  {/* Author details */}
                  <div>
                    <div className="text-white font-semibold tracking-tight">
                      {testimonial.author}
                    </div>
                    <div className="text-white/60 text-sm">
                      {testimonial.role}
                    </div>
                    <div className="text-white/40 text-xs mt-0.5">
                      {testimonial.company}
                    </div>
                  </div>
                </div>

                {/* Hover gradient overlay */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/5 via-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Company Logos Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center"
        >
          <p className="text-sm text-white/40 mb-12 uppercase tracking-wider font-medium">
            Join AI companies building with Tracebase
          </p>
          <div className="flex flex-wrap items-center justify-center gap-16 opacity-40">
            {/* Placeholder for actual company logos */}
            <div className="text-white/60 text-2xl font-bold tracking-tight">Company A</div>
            <div className="text-white/60 text-2xl font-bold tracking-tight">Company B</div>
            <div className="text-white/60 text-2xl font-bold tracking-tight">Company C</div>
            <div className="text-white/60 text-2xl font-bold tracking-tight">Company D</div>
            <div className="text-white/60 text-2xl font-bold tracking-tight">Company E</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SocialProof;

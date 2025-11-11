import { motion } from 'framer-motion';
import { Activity, Zap, Shield, Clock } from 'lucide-react';

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
  delay: number;
}

const MetricCard = ({ icon, label, value, detail, delay }: MetricCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ 
        duration: 0.7, 
        delay,
        ease: [0.25, 0.1, 0.25, 1]
      }}
      className="group"
    >
      <motion.div
        animate={{
          y: [0, -8, 0]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: delay * 0.5
        }}
        className="relative p-6 rounded-2xl backdrop-blur-xl border overflow-hidden"
        style={{
          background: 'rgba(15, 15, 20, 0.7)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
        }}
      >
        {/* Stippled background texture */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 30%, rgba(139, 92, 246, 0.05) 1px, transparent 1px),
              radial-gradient(circle at 80% 70%, rgba(139, 92, 246, 0.05) 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px, 30px 30px'
          }}
        />

        {/* Icon */}
        <div className="relative mb-4">
          <div className="inline-flex p-3 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/30">
            {icon}
          </div>
        </div>

        {/* Label */}
        <div className="relative text-gray-400 text-sm font-medium mb-2 tracking-wide uppercase">
          {label}
        </div>

        {/* Value */}
        <div className="relative text-4xl font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent mb-1">
          {value}
        </div>

        {/* Detail */}
        <div className="relative text-gray-500 text-sm">
          {detail}
        </div>

        {/* Hover glow effect */}
        <motion.div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: 'radial-gradient(circle at center, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />

        {/* Pulse animation on hover */}
        <motion.div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100"
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0, 0.3, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          style={{
            background: 'rgba(139, 92, 246, 0.2)',
            pointerEvents: 'none'
          }}
        />
      </motion.div>
    </motion.div>
  );
};

const FloatingMetrics = () => {
  const metrics = [
    {
      icon: <Activity className="w-6 h-6 text-violet-400" />,
      label: 'Consent Rate',
      value: '3.2K/sec',
      detail: 'Real-time processing'
    },
    {
      icon: <Zap className="w-6 h-6 text-violet-400" />,
      label: 'API Latency',
      value: '178ms',
      detail: 'p95 globally'
    },
    {
      icon: <Shield className="w-6 h-6 text-violet-400" />,
      label: 'Success Rate',
      value: '99.99%',
      detail: 'Verification accuracy'
    },
    {
      icon: <Clock className="w-6 h-6 text-violet-400" />,
      label: 'Blockchain Time',
      value: '<15min',
      detail: 'Batch anchoring'
    }
  ];

  return (
    <section className="relative py-32 overflow-hidden bg-gradient-to-b from-[#0a0a0f] via-[#1a1a2e] to-[#0a0a0f]">
      <div className="max-w-[1920px] mx-auto px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20">
              <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              <span className="text-violet-300 text-sm font-medium tracking-wider uppercase">
                Live Metrics
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-white via-violet-200 to-white bg-clip-text text-transparent">
              Performance at a Glance
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Real-time insights into system performance, blockchain anchoring,
            and verification accuracy
          </p>
        </motion.div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {metrics.map((metric, i) => (
            <MetricCard
              key={metric.label}
              icon={metric.icon}
              label={metric.label}
              value={metric.value}
              detail={metric.detail}
              delay={i * 0.15}
            />
          ))}
        </div>

        {/* Additional Context */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ delay: 0.8, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full backdrop-blur-xl border"
            style={{
              background: 'rgba(15, 15, 20, 0.7)',
              borderColor: 'rgba(139, 92, 246, 0.3)'
            }}
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-sm font-medium">All Systems Operational</span>
            </div>
            <div className="w-px h-4 bg-gray-700" />
            <span className="text-gray-400 text-sm">
              Last updated: <span className="text-white">Just now</span>
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FloatingMetrics;

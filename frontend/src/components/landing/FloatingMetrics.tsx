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
        className="relative p-5 rounded-xl backdrop-blur-xl border overflow-hidden"
        style={{
          background: 'rgba(15, 15, 20, 0.5)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)'
        }}
      >
        {/* Stippled background texture */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.03) 1px, transparent 1px),
              radial-gradient(circle at 80% 70%, rgba(99, 102, 241, 0.03) 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px, 30px 30px'
          }}
        />

        {/* Icon */}
        <div className="relative mb-3">
          <div className="inline-flex p-2.5 rounded-lg bg-white/5 border border-white/10">
            {icon}
          </div>
        </div>

        {/* Label */}
        <div className="relative text-gray-500 text-xs mb-2">
          {label}
        </div>

        {/* Value */}
        <div className="relative text-3xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent mb-1">
          {value}
        </div>

        {/* Detail */}
        <div className="relative text-gray-500 text-xs">
          {detail}
        </div>

        {/* Hover glow effect */}
        <motion.div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: 'radial-gradient(circle at center, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />

        {/* Pulse animation on hover - reduced */}
        <motion.div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100"
          animate={{
            scale: [1, 1.02, 1],
            opacity: [0, 0.15, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          style={{
            background: 'rgba(99, 102, 241, 0.1)',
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
      icon: <Activity className="w-5 h-5 text-violet-400" />,
      label: 'consent rate',
      value: '3.2k/sec',
      detail: 'real-time processing'
    },
    {
      icon: <Zap className="w-5 h-5 text-violet-400" />,
      label: 'api latency',
      value: '178ms',
      detail: 'p95 globally'
    },
    {
      icon: <Shield className="w-5 h-5 text-violet-400" />,
      label: 'success rate',
      value: '99.99%',
      detail: 'verification accuracy'
    },
    {
      icon: <Clock className="w-5 h-5 text-violet-400" />,
      label: 'blockchain time',
      value: '<15min',
      detail: 'batch anchoring'
    }
  ];

  return (
    <section className="relative py-16 overflow-hidden bg-gradient-to-b from-[#0a0a0f] via-[#0f0f14] to-[#0a0a0f]">
      <div className="max-w-[1400px] mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-8"
        >
          <div className="inline-block mb-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
              <span className="text-gray-400 text-sm">
                live metrics
              </span>
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-white via-gray-200 to-white bg-clip-text text-transparent">
              performance at a glance
            </span>
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            real-time insights into system performance, blockchain anchoring, and verification accuracy
          </p>
        </motion.div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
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
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full backdrop-blur-xl border"
            style={{
              background: 'rgba(15, 15, 20, 0.5)',
              borderColor: 'rgba(255, 255, 255, 0.1)'
            }}
          >
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-emerald-400 text-sm">all systems operational</span>
            </div>
            <div className="w-px h-4 bg-gray-700" />
            <span className="text-gray-500 text-sm">
              last updated: <span className="text-white">just now</span>
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FloatingMetrics;

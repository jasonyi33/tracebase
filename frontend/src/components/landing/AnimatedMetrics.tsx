import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useSpring, useTransform } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
}

const AnimatedNumber = ({ value, duration = 2, suffix = '', prefix = '' }: AnimatedNumberProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const springValue = useSpring(0, { duration: duration * 1000 });
  const display = useTransform(springValue, (latest) => {
    return prefix + Math.floor(latest).toLocaleString() + suffix;
  });

  useEffect(() => {
    if (isInView) {
      springValue.set(value);
    }
  }, [isInView, springValue, value]);

  return <motion.span ref={ref}>{display}</motion.span>;
};

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}

const CircularProgress = ({ percentage, size = 120, strokeWidth = 8, color = '#8b5cf6' }: CircularProgressProps) => {
  const ref = useRef<SVGCircleElement>(null);
  const isInView = useInView(ref, { once: true });
  const [animatedPercentage, setAnimatedPercentage] = useState(0);

  useEffect(() => {
    if (isInView) {
      const timer = setTimeout(() => {
        setAnimatedPercentage(percentage);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isInView, percentage]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPercentage / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      {/* Background circle */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="rgba(255, 255, 255, 0.1)"
        strokeWidth={strokeWidth}
      />
      {/* Progress circle */}
      <circle
        ref={ref}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{
          transition: 'stroke-dashoffset 2s cubic-bezier(0.4, 0, 0.2, 1)',
          filter: `drop-shadow(0 0 8px ${color}80)`
        }}
      />
    </svg>
  );
};

// Generate mock historical data for sparklines
const generateSparklineData = (baseValue: number, variance: number = 0.15, days: number = 30) => {
  return Array.from({ length: days }, (_, i) => ({
    day: i,
    value: Math.floor(baseValue * (1 - variance / 2 + Math.random() * variance))
  }));
};

interface SparklineProps {
  data: Array<{ day: number; value: number }>;
  color: string;
}

const Sparkline = ({ data, color }: SparklineProps) => {
  return (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.4} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#gradient-${color})`}
          isAnimationActive={true}
          animationDuration={1500}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

const AnimatedMetrics = () => {
  // Generate historical data for sparklines
  const consentData = generateSparklineData(10543821, 0.12);
  const latencyData = generateSparklineData(178, 0.08);
  const uptimeData = generateSparklineData(99.99, 0.001);
  const verificationData = generateSparklineData(3247891, 0.20);

  return (
    <section className="relative py-32 overflow-hidden bg-gradient-to-b from-[#1a1a2e] to-[#0a0a0f]">
      <div className="max-w-[1920px] mx-auto px-8">{/* Section header */}
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-20"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-emerald-300 text-sm font-medium tracking-wider uppercase">
                Live Metrics
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            letterSpacing: '-0.03em'
          }}>
            Built for scale, proven in
            <br />
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              production
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
            Trusted by AI companies to manage millions of consent records with enterprise-grade reliability.
          </p>
        </motion.div>

        {/* Main metrics grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Metric 1: Total Consents */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity"></div>
            <div className="relative p-8 rounded-2xl bg-gradient-to-br from-[#1a1a2e]/90 to-[#0d0d12]/90 backdrop-blur-xl border border-white/10 hover:border-violet-500/30 transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center text-2xl">
                  📊
                </div>
                <div className="px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-medium">
                  +12.5%
                </div>
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                <AnimatedNumber value={10543821} suffix="+" />
              </div>
              <div className="text-white/60 text-sm mb-4">Total Consent Records</div>
              {/* Sparkline */}
              <div className="mt-4 -mx-2">
                <Sparkline data={consentData} color="#8b5cf6" />
              </div>
            </div>
          </motion.div>

          {/* Metric 2: API Latency */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity"></div>
            <div className="relative p-8 rounded-2xl bg-gradient-to-br from-[#1a1a2e]/90 to-[#0d0d12]/90 backdrop-blur-xl border border-white/10 hover:border-blue-500/30 transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-2xl">
                  ⚡
                </div>
                <div className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-400 text-xs font-medium">
                  Excellent
                </div>
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                <AnimatedNumber value={178} suffix="ms" />
              </div>
              <div className="text-white/60 text-sm mb-4">Average API Response</div>
              <div className="mt-4 -mx-2">
                <Sparkline data={latencyData} color="#3b82f6" />
              </div>
            </div>
          </motion.div>

          {/* Metric 3: Uptime */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity"></div>
            <div className="relative p-8 rounded-2xl bg-gradient-to-br from-[#1a1a2e]/90 to-[#0d0d12]/90 backdrop-blur-xl border border-white/10 hover:border-emerald-500/30 transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-2xl">
                  ✅
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                  99.99%
                </div>
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                <AnimatedNumber value={99.99} suffix="%" />
              </div>
              <div className="text-white/60 text-sm mb-4">Service Uptime (SLA)</div>
              <div className="mt-4 -mx-2">
                <Sparkline data={uptimeData} color="#10b981" />
              </div>
            </div>
          </motion.div>

          {/* Metric 4: Verifications */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity"></div>
            <div className="relative p-8 rounded-2xl bg-gradient-to-br from-[#1a1a2e]/90 to-[#0d0d12]/90 backdrop-blur-xl border border-white/10 hover:border-purple-500/30 transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-2xl">
                  🔍
                </div>
                <div className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-400 text-xs font-medium">
                  +24.3%
                </div>
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                <AnimatedNumber value={3247891} suffix="+" />
              </div>
              <div className="text-white/60 text-sm mb-4">Public Verifications</div>
              <div className="mt-4 -mx-2">
                <Sparkline data={verificationData} color="#a855f7" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Circular progress metrics */}
        <div className="grid md:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="p-8 rounded-2xl bg-gradient-to-br from-[#1a1a2e]/60 to-[#0d0d12]/60 backdrop-blur-xl border border-white/10"
          >
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <CircularProgress percentage={100} color="#8b5cf6" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div>
                    <div className="text-3xl font-bold text-white">100%</div>
                    <div className="text-xs text-white/50">CCPA</div>
                  </div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">CCPA Compliant</h3>
              <p className="text-white/60 text-sm">Full compliance with California Consumer Privacy Act</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            className="p-8 rounded-2xl bg-gradient-to-br from-[#1a1a2e]/60 to-[#0d0d12]/60 backdrop-blur-xl border border-white/10"
          >
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <CircularProgress percentage={100} color="#3b82f6" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div>
                    <div className="text-3xl font-bold text-white">100%</div>
                    <div className="text-xs text-white/50">GDPR</div>
                  </div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">GDPR Ready</h3>
              <p className="text-white/60 text-sm">Built-in support for European data protection rules</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            className="p-8 rounded-2xl bg-gradient-to-br from-[#1a1a2e]/60 to-[#0d0d12]/60 backdrop-blur-xl border border-white/10"
          >
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <CircularProgress percentage={100} color="#06b6d4" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div>
                    <div className="text-3xl font-bold text-white">100%</div>
                    <div className="text-xs text-white/50">Verified</div>
                  </div>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Blockchain Anchored</h3>
              <p className="text-white/60 text-sm">Every consent cryptographically verified on-chain</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AnimatedMetrics;

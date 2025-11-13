import { motion, useAnimate } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Server, Database, Cloud, Cpu, HardDrive, Activity,
  Zap, Globe, BarChart3, TrendingUp, CheckCircle, AlertTriangle
} from 'lucide-react';

interface ServiceMetrics {
  name: string;
  replicas: number;
  cpu: number;
  memory: number;
  requests: number;
  latency: number;
  status: 'healthy' | 'warning' | 'critical';
  region: string;
}

interface RegionData {
  name: string;
  location: string;
  x: number;
  y: number;
  services: ServiceMetrics[];
  totalRequests: number;
  avgLatency: number;
}

const InfrastructureVisualization = () => {
  const [liveMetrics, setLiveMetrics] = useState<Record<string, any>>({});
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [globalStats, setGlobalStats] = useState({
    totalRequests: 0,
    totalReplicas: 0,
    avgCpu: 0,
    avgLatency: 0
  });

  // Simulate live metrics updates
  useEffect(() => {
    const updateMetrics = () => {
      const newMetrics = {
        'us-east': {
          requests: Math.floor(Math.random() * 3000) + 15000,
          latency: Math.floor(Math.random() * 30) + 140,
          cpu: Math.floor(Math.random() * 20) + 50,
        },
        'eu-west': {
          requests: Math.floor(Math.random() * 2500) + 12000,
          latency: Math.floor(Math.random() * 35) + 160,
          cpu: Math.floor(Math.random() * 20) + 45,
        },
        'asia-pacific': {
          requests: Math.floor(Math.random() * 2000) + 10000,
          latency: Math.floor(Math.random() * 40) + 180,
          cpu: Math.floor(Math.random() * 25) + 40,
        }
      };
      setLiveMetrics(newMetrics);

      // Calculate global stats
      const totalReqs = Object.values(newMetrics).reduce((sum: number, m: any) => sum + m.requests, 0);
      const avgLat = Math.floor(Object.values(newMetrics).reduce((sum: number, m: any) => sum + m.latency, 0) / 3);
      const avgCpu = Math.floor(Object.values(newMetrics).reduce((sum: number, m: any) => sum + m.cpu, 0) / 3);

      setGlobalStats({
        totalRequests: totalReqs,
        totalReplicas: 24,
        avgCpu,
        avgLatency: avgLat
      });
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 2500);
    return () => clearInterval(interval);
  }, []);

  const regions: RegionData[] = [
    {
      name: 'us east',
      location: 'us-east-1 (virginia)',
      x: 200,
      y: 200,
      totalRequests: liveMetrics['us-east']?.requests || 17234,
      avgLatency: liveMetrics['us-east']?.latency || 156,
      services: [
        { name: 'api gateway', replicas: 8, cpu: 67, memory: 72, requests: 18234, latency: 142, status: 'healthy', region: 'us-east' },
        { name: 'hash service', replicas: 6, cpu: 73, memory: 68, requests: 15432, latency: 38, status: 'healthy', region: 'us-east' },
        { name: 'merkle service', replicas: 5, cpu: 81, memory: 75, requests: 12156, latency: 124, status: 'warning', region: 'us-east' },
        { name: 'blockchain node', replicas: 3, cpu: 58, memory: 82, requests: 2843, latency: 187, status: 'healthy', region: 'us-east' },
      ]
    },
    {
      name: 'eu west',
      location: 'eu-west-1 (ireland)',
      x: 520,
      y: 180,
      totalRequests: liveMetrics['eu-west']?.requests || 13892,
      avgLatency: liveMetrics['eu-west']?.latency || 178,
      services: [
        { name: 'api gateway', replicas: 6, cpu: 62, memory: 69, requests: 14672, latency: 168, status: 'healthy', region: 'eu-west' },
        { name: 'hash service', replicas: 5, cpu: 69, memory: 65, requests: 12341, latency: 42, status: 'healthy', region: 'eu-west' },
        { name: 'merkle service', replicas: 4, cpu: 74, memory: 71, requests: 9834, latency: 138, status: 'healthy', region: 'eu-west' },
        { name: 'blockchain node', replicas: 2, cpu: 54, memory: 79, requests: 2145, latency: 192, status: 'healthy', region: 'eu-west' },
      ]
    },
    {
      name: 'asia pacific',
      location: 'ap-southeast-1 (singapore)',
      x: 850,
      y: 240,
      totalRequests: liveMetrics['asia-pacific']?.requests || 11456,
      avgLatency: liveMetrics['asia-pacific']?.latency || 198,
      services: [
        { name: 'api gateway', replicas: 5, cpu: 58, memory: 64, requests: 11892, latency: 184, status: 'healthy', region: 'asia' },
        { name: 'hash service', replicas: 4, cpu: 64, memory: 61, requests: 9823, latency: 45, status: 'healthy', region: 'asia' },
        { name: 'merkle service', replicas: 3, cpu: 68, memory: 67, requests: 7645, latency: 152, status: 'healthy', region: 'asia' },
        { name: 'blockchain node', replicas: 2, cpu: 51, memory: 76, requests: 1734, latency: 203, status: 'healthy', region: 'asia' },
      ]
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'critical': return '#ef4444';
      default: return '#6366f1';
    }
  };

  return (
    <section className="relative py-20 overflow-hidden">
      <div className="max-w-[1920px] mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-emerald-300 text-sm font-medium tracking-wider">
                live infrastructure metrics
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            fontWeight: 700,
            letterSpacing: '-0.04em'
          }}>
            <span className="text-white">global infrastructure</span>
            <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
              at scale
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed" style={{
            fontFamily: 'DM Sans, -apple-system, BlinkMacSystemFont, sans-serif'
          }}>
            real-time view of our distributed infrastructure across 3 regions, processing over
            40,000 requests per second with automatic scaling and failover.
          </p>
        </motion.div>

        {/* Split Screen Layout: Stats Grid + Map */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-12">
          {/* Left: Stats Grid (2/5 width) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-2 space-y-4"
          >
          {[
            { label: 'total requests/sec', value: globalStats.totalRequests.toLocaleString(), icon: Zap, color: '#6366f1' },
            { label: 'active replicas', value: globalStats.totalReplicas, icon: Server, color: '#10b981' },
            { label: 'avg cpu usage', value: `${globalStats.avgCpu}%`, icon: Cpu, color: '#f59e0b' },
            { label: 'global latency', value: `${globalStats.avgLatency}ms`, icon: Activity, color: '#8b5cf6' },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="relative p-5 rounded-xl bg-gradient-to-br from-white/[0.06] to-white/[0.03] border border-white/10 backdrop-blur-xl"
              >
                <div className="flex items-center justify-between mb-3">
                  <Icon className="w-6 h-6" style={{ color: stat.color }} />
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="text-3xl font-bold text-white mb-1" style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
                }}>
                  {stat.value}
                </div>
                <div className="text-sm text-white/60">{stat.label}</div>
              </motion.div>
            );
          })}
          </motion.div>

          {/* Right: Regional Infrastructure Map (3/5 width) */}
          <div className="lg:col-span-3">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="relative mb-12 p-8 rounded-3xl bg-gradient-to-br from-[#0a0a0f]/90 to-[#1a1a2e]/70 backdrop-blur-xl border border-white/10"
        >
          {/* World Map Background (simplified) */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `
              radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 55% 25%, rgba(16, 185, 129, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 85% 35%, rgba(59, 130, 246, 0.3) 0%, transparent 50%)
            `
          }} />

          <svg viewBox="0 0 1100 500" className="w-full h-auto" style={{ minHeight: '500px' }}>
            <defs>
              <linearGradient id="linkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(99, 102, 241, 0)" />
                <stop offset="50%" stopColor="rgba(99, 102, 241, 0.6)" />
                <stop offset="100%" stopColor="rgba(99, 102, 241, 0)" />
              </linearGradient>

              <filter id="regionGlow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Connection lines between regions */}
            <g className="region-links">
              {[[0, 1], [1, 2], [0, 2]].map(([from, to], i) => {
                const fromRegion = regions[from];
                const toRegion = regions[to];

                return (
                  <g key={`link-${i}`}>
                    <motion.line
                      x1={fromRegion.x}
                      y1={fromRegion.y}
                      x2={toRegion.x}
                      y2={toRegion.y}
                      stroke="rgba(99, 102, 241, 0.2)"
                      strokeWidth="2"
                      strokeDasharray="8 4"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: i * 0.2 }}
                    />
                    {/* Animated data flow */}
                    <motion.circle
                      r="4"
                      fill="#6366f1"
                      filter="url(#regionGlow)"
                      initial={{
                        x: fromRegion.x,
                        y: fromRegion.y,
                        opacity: 0
                      }}
                      animate={{
                        x: [fromRegion.x, toRegion.x, fromRegion.x],
                        y: [fromRegion.y, toRegion.y, fromRegion.y],
                        opacity: [0, 1, 1, 0]
                      }}
                      transition={{
                        duration: 4,
                        delay: i * 0.5,
                        repeat: Infinity,
                        ease: 'linear'
                      }}
                    />
                  </g>
                );
              })}
            </g>

            {/* Region nodes */}
            {regions.map((region, i) => {
              const isSelected = selectedRegion === region.name;

              return (
                <motion.g
                  key={region.name}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.2, type: 'spring' }}
                  onMouseEnter={() => setSelectedRegion(region.name)}
                  onMouseLeave={() => setSelectedRegion(null)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Pulsing glow */}
                  <motion.circle
                    cx={region.x}
                    cy={region.y}
                    r={isSelected ? 110 : 95}
                    fill="rgba(99, 102, 241, 0.1)"
                    filter="url(#regionGlow)"
                    animate={{
                      r: isSelected ? [110, 120, 110] : [95, 105, 95],
                      opacity: [0.3, 0.5, 0.3]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut'
                    }}
                  />

                  {/* Main region circle */}
                  <motion.circle
                    cx={region.x}
                    cy={region.y}
                    r={85}
                    fill="rgba(10, 10, 15, 0.9)"
                    stroke={isSelected ? '#6366f1' : 'rgba(99, 102, 241, 0.5)'}
                    strokeWidth={isSelected ? 3 : 2}
                    filter={isSelected ? 'url(#regionGlow)' : undefined}
                  />

                  {/* Region name */}
                  <text
                    x={region.x}
                    y={region.y - 15}
                    textAnchor="middle"
                    fill="white"
                    fontSize="18"
                    fontWeight="700"
                  >
                    {region.name}
                  </text>

                  {/* Location */}
                  <text
                    x={region.x}
                    y={region.y + 5}
                    textAnchor="middle"
                    fill="rgba(255, 255, 255, 0.6)"
                    fontSize="12"
                    fontWeight="500"
                  >
                    {region.location}
                  </text>

                  {/* Requests metric */}
                  <text
                    x={region.x}
                    y={region.y + 28}
                    textAnchor="middle"
                    fill="#10b981"
                    fontSize="16"
                    fontWeight="700"
                  >
                    {region.totalRequests.toLocaleString()} req/s
                  </text>

                  {/* Latency metric */}
                  <text
                    x={region.x}
                    y={region.y + 48}
                    textAnchor="middle"
                    fill="#f59e0b"
                    fontSize="13"
                    fontWeight="600"
                  >
                    {region.avgLatency}ms avg
                  </text>

                  {/* Status indicator */}
                  <circle
                    cx={region.x + 45}
                    cy={region.y - 45}
                    r="6"
                    fill="#10b981"
                  >
                    <animate
                      attributeName="opacity"
                      values="1;0.3;1"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </motion.g>
              );
            })}
          </svg>
        </motion.div>
          </div>
        </div>

        {/* Service Breakdown Tables - Full Width Below */}
        <div className="grid md:grid-cols-3 gap-6">
          {regions.map((region, regionIdx) => (
            <motion.div
              key={region.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: regionIdx * 0.1 }}
              className="relative p-6 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{region.name}</h3>
                  <p className="text-sm text-white/60">{region.location}</p>
                </div>
                <Globe className="w-6 h-6 text-indigo-400" />
              </div>

              {/* Services list */}
              <div className="space-y-4">
                {region.services.map((service, serviceIdx) => (
                  <motion.div
                    key={service.name}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: regionIdx * 0.1 + serviceIdx * 0.05 }}
                    className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: getStatusColor(service.status) }}
                        />
                        <span className="text-sm font-semibold text-white">{service.name}</span>
                      </div>
                      <span className="text-xs font-mono text-white/60">
                        {service.replicas} replicas
                      </span>
                    </div>

                    {/* Metrics grid */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-white/50">CPU:</span>
                        <span className="ml-2 text-white font-medium">{service.cpu}%</span>
                      </div>
                      <div>
                        <span className="text-white/50">Mem:</span>
                        <span className="ml-2 text-white font-medium">{service.memory}%</span>
                      </div>
                      <div>
                        <span className="text-white/50">Req/s:</span>
                        <span className="ml-2 text-white font-medium">{(service.requests / 1000).toFixed(1)}k</span>
                      </div>
                      <div>
                        <span className="text-white/50">Latency:</span>
                        <span className="ml-2 text-white font-medium">{service.latency}ms</span>
                      </div>
                    </div>

                    {/* Resource bars */}
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-3 h-3 text-white/40" />
                        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${service.cpu}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: regionIdx * 0.1 + serviceIdx * 0.05 + 0.3 }}
                          />
                        </div>
                        <span className="text-xs text-white/60 w-10 text-right">{service.cpu}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <HardDrive className="w-3 h-3 text-white/40" />
                        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${service.memory}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: regionIdx * 0.1 + serviceIdx * 0.05 + 0.4 }}
                          />
                        </div>
                        <span className="text-xs text-white/60 w-10 text-right">{service.memory}%</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Region summary - NO BORDER DIVIDER */}
              <div className="mt-6 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/60">total services</span>
                  <span className="text-white font-semibold">{region.services.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-white/60">total replicas</span>
                  <span className="text-white font-semibold">
                    {region.services.reduce((sum, s) => sum + s.replicas, 0)}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Infrastructure Capabilities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 grid md:grid-cols-3 gap-6"
        >
          {[
            {
              title: 'auto-scaling',
              desc: 'horizontal pod autoscaling based on cpu, memory, and request metrics',
              metrics: ['min: 2 replicas', 'max: 15 replicas', 'target: 70% cpu']
            },
            {
              title: 'multi-region failover',
              desc: 'automatic traffic routing to healthy regions with dns-based load balancing',
              metrics: ['3 active regions', '<30s failover', '99.99% uptime']
            },
            {
              title: 'real-time monitoring',
              desc: 'prometheus metrics, grafana dashboards, and pagerduty alerting',
              metrics: ['200+ metrics', '1s resolution', '24/7 monitoring']
            }
          ].map((capability, i) => (
            <motion.div
              key={capability.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 backdrop-blur-xl"
            >
              <h3 className="text-lg font-bold text-white mb-3">{capability.title}</h3>
              <p className="text-sm text-white/70 mb-4 leading-relaxed">{capability.desc}</p>
              <div className="flex flex-wrap gap-2">
                {capability.metrics.map((metric, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-medium"
                  >
                    {metric}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default InfrastructureVisualization;

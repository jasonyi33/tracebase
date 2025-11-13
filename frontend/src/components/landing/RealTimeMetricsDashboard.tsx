import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Activity, TrendingUp, TrendingDown, Zap, Database, Shield,
  Clock, CheckCircle, AlertCircle, Server, Globe, BarChart3
} from 'lucide-react';

interface MetricData {
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  status: 'healthy' | 'warning' | 'critical';
  unit?: string;
  icon: any;
  color: string;
}

interface ChartDataPoint {
  time: number;
  value: number;
}

const RealTimeMetricsDashboard = () => {
  const [metrics, setMetrics] = useState<MetricData[]>([]);
  const [chartData, setChartData] = useState<Record<string, ChartDataPoint[]>>({
    requests: [],
    latency: [],
    anchoring: [],
    verification: []
  });
  const [systemHealth, setSystemHealth] = useState({
    overall: 99.99,
    api: 100,
    blockchain: 99.98,
    database: 100,
    cache: 99.97
  });

  // Generate realistic metrics with smooth transitions
  useEffect(() => {
    const updateMetrics = () => {
      const now = Date.now();

      setMetrics([
        {
          label: 'Requests/Second',
          value: Math.floor(Math.random() * 5000) + 35000,
          change: (Math.random() - 0.5) * 20,
          trend: Math.random() > 0.5 ? 'up' : 'down',
          status: 'healthy',
          icon: Zap,
          color: '#6366f1'
        },
        {
          label: 'API Latency (P95)',
          value: Math.floor(Math.random() * 30) + 150,
          change: (Math.random() - 0.5) * 10,
          trend: Math.random() > 0.4 ? 'down' : 'up',
          status: 'healthy',
          unit: 'ms',
          icon: Clock,
          color: '#8b5cf6'
        },
        {
          label: 'Active Consents',
          value: `${(Math.random() * 2 + 10).toFixed(1)}M`,
          change: Math.random() * 5 + 2,
          trend: 'up',
          status: 'healthy',
          icon: Shield,
          color: '#10b981'
        },
        {
          label: 'Blockchain TPS',
          value: Math.floor(Math.random() * 300) + 1200,
          change: (Math.random() - 0.5) * 15,
          trend: Math.random() > 0.5 ? 'up' : 'down',
          status: 'healthy',
          icon: Database,
          color: '#a855f7'
        },
        {
          label: 'Verifications/Min',
          value: Math.floor(Math.random() * 2000) + 8000,
          change: Math.random() * 10 + 5,
          trend: 'up',
          status: 'healthy',
          icon: CheckCircle,
          color: '#22c55e'
        },
        {
          label: 'Cache Hit Rate',
          value: (Math.random() * 2 + 93).toFixed(2),
          change: Math.random() * 2,
          trend: 'up',
          status: 'healthy',
          unit: '%',
          icon: Activity,
          color: '#06b6d4'
        },
        {
          label: 'Error Rate',
          value: (Math.random() * 0.05).toFixed(3),
          change: -(Math.random() * 0.02),
          trend: 'down',
          status: 'healthy',
          unit: '%',
          icon: AlertCircle,
          color: '#ef4444'
        },
        {
          label: 'Active Replicas',
          value: 24,
          change: 0,
          trend: 'stable',
          status: 'healthy',
          icon: Server,
          color: '#f59e0b'
        }
      ]);

      // Update chart data
      setChartData(prev => ({
        requests: [...prev.requests.slice(-19), { time: now, value: Math.random() * 5000 + 35000 }],
        latency: [...prev.latency.slice(-19), { time: now, value: Math.random() * 30 + 150 }],
        anchoring: [...prev.anchoring.slice(-19), { time: now, value: Math.random() * 300 + 1200 }],
        verification: [...prev.verification.slice(-19), { time: now, value: Math.random() * 2000 + 8000 }]
      }));

      // Update system health
      setSystemHealth({
        overall: 99.99 - Math.random() * 0.01,
        api: 100 - Math.random() * 0.05,
        blockchain: 99.98 - Math.random() * 0.02,
        database: 100 - Math.random() * 0.03,
        cache: 99.97 - Math.random() * 0.05
      });
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 2000);
    return () => clearInterval(interval);
  }, []);

  const MiniSparkline = ({ data, color }: { data: ChartDataPoint[], color: string }) => {
    if (data.length < 2) return null;

    const maxValue = Math.max(...data.map(d => d.value));
    const minValue = Math.min(...data.map(d => d.value));
    const range = maxValue - minValue;

    const points = data.map((point, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = range > 0 ? 100 - ((point.value - minValue) / range) * 100 : 50;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline
          points={`0,100 ${points} 100,100`}
          fill={`url(#gradient-${color})`}
          opacity="0.3"
        />
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  return (
    <section className="relative py-24 overflow-hidden">
      <div className="max-w-[1920px] mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-cyan-500/10 border border-cyan-500/20">
              <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="text-cyan-300 text-sm font-medium tracking-wider uppercase">
                Real-Time System Metrics
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            letterSpacing: '-0.03em'
          }}>
            <span className="text-white">Live Performance</span>
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Dashboard
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
            Monitor system health, performance metrics, and blockchain activity in real-time
            across all regions and services.
          </p>
        </motion.div>

        {/* System Health Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 p-8 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-transparent to-cyan-500/10 border border-emerald-500/20 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">System Health</h3>
              <p className="text-white/60">All services operational</p>
            </div>
            <div className="text-right">
              <div className="text-5xl font-bold text-emerald-400 mb-1" style={{
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
              }}>
                {systemHealth.overall.toFixed(2)}%
              </div>
              <div className="text-sm text-white/60">Overall Uptime</div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'API Gateway', value: systemHealth.api, icon: Globe },
              { name: 'Blockchain', value: systemHealth.blockchain, icon: Database },
              { name: 'Database', value: systemHealth.database, icon: Server },
              { name: 'Cache', value: systemHealth.cache, icon: Zap }
            ].map((service, i) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-xl bg-white/[0.03] border border-white/10"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Icon className="w-5 h-5 text-emerald-400" />
                    <span className="text-sm text-white/80">{service.name}</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {service.value.toFixed(2)}%
                  </div>
                  <div className="mt-2 h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${service.value}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: i * 0.05 }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Main Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {metrics.map((metric, i) => {
            const Icon = metric.icon;
            const TrendIcon = metric.trend === 'up' ? TrendingUp : metric.trend === 'down' ? TrendingDown : Activity;
            const trendColor = metric.trend === 'up' ? '#10b981' : metric.trend === 'down' ? '#ef4444' : '#6b7280';

            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="relative group"
              >
                <div className="absolute -inset-1 bg-gradient-to-r opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-500 rounded-2xl"
                  style={{ background: `radial-gradient(circle, ${metric.color} 0%, transparent 70%)` }}
                />
                <div className="relative p-6 rounded-2xl bg-gradient-to-br from-white/[0.06] to-white/[0.03] border border-white/10 backdrop-blur-xl hover:border-white/20 transition-all">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <Icon className="w-6 h-6" style={{ color: metric.color }} />
                    <div className="flex items-center gap-1 text-xs font-medium" style={{ color: trendColor }}>
                      <TrendIcon className="w-3 h-3" />
                      <span>{Math.abs(metric.change).toFixed(1)}%</span>
                    </div>
                  </div>

                  {/* Value */}
                  <div className="mb-2">
                    <div className="text-3xl font-bold text-white mb-1" style={{
                      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
                    }}>
                      {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
                      {metric.unit && <span className="text-xl text-white/60 ml-1">{metric.unit}</span>}
                    </div>
                    <div className="text-sm text-white/60">{metric.label}</div>
                  </div>

                  {/* Mini chart */}
                  <div className="h-12 mt-4">
                    {chartData.requests && chartData.requests.length > 0 && (
                      <MiniSparkline data={chartData.requests} color={metric.color} />
                    )}
                  </div>

                  {/* Status indicator */}
                  <div className="absolute top-4 right-4">
                    <div className={`w-2 h-2 rounded-full ${
                      metric.status === 'healthy' ? 'bg-emerald-400' :
                      metric.status === 'warning' ? 'bg-yellow-400' :
                      'bg-red-400'
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${
                        metric.status === 'healthy' ? 'bg-emerald-400' :
                        metric.status === 'warning' ? 'bg-yellow-400' :
                        'bg-red-400'
                      } animate-ping absolute`} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Detailed Charts Section */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {[
            { title: 'Request Throughput', data: chartData.requests, color: '#6366f1', unit: 'req/s', icon: Zap },
            { title: 'API Latency', data: chartData.latency, color: '#8b5cf6', unit: 'ms', icon: Clock },
            { title: 'Blockchain TPS', data: chartData.anchoring, color: '#a855f7', unit: 'tx/s', icon: Database },
            { title: 'Verifications', data: chartData.verification, color: '#22c55e', unit: 'ver/min', icon: CheckCircle }
          ].map((chart, i) => {
            const Icon = chart.icon;
            const currentValue = chart.data[chart.data.length - 1]?.value || 0;

            return (
              <motion.div
                key={chart.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 backdrop-blur-xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <Icon className="w-5 h-5" style={{ color: chart.color }} />
                      <h3 className="text-lg font-bold text-white">{chart.title}</h3>
                    </div>
                    <div className="text-3xl font-bold text-white" style={{
                      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
                    }}>
                      {currentValue.toFixed(0)} <span className="text-lg text-white/60">{chart.unit}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-emerald-400 font-medium">+8.3%</div>
                    <div className="text-xs text-white/50">vs last hour</div>
                  </div>
                </div>

                {/* Chart */}
                <div className="h-32">
                  {chart.data && chart.data.length > 0 && (
                    <MiniSparkline data={chart.data} color={chart.color} />
                  )}
                </div>

                {/* Stats */}
                <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-white/50 mb-1">Min</div>
                    <div className="text-sm font-bold text-white">
                      {chart.data.length > 0 ? Math.min(...chart.data.map(d => d.value)).toFixed(0) : '0'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-white/50 mb-1">Avg</div>
                    <div className="text-sm font-bold text-white">
                      {chart.data.length > 0
                        ? (chart.data.reduce((sum, d) => sum + d.value, 0) / chart.data.length).toFixed(0)
                        : '0'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-white/50 mb-1">Max</div>
                    <div className="text-sm font-bold text-white">
                      {chart.data.length > 0 ? Math.max(...chart.data.map(d => d.value)).toFixed(0) : '0'}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Activity Feed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="p-6 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Recent Activity</h3>
            <div className="flex items-center gap-2 text-sm text-white/60">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live</span>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { time: '2s ago', event: 'Batch anchored to Midnight blockchain', type: 'blockchain', icon: Database },
              { time: '5s ago', event: '1,247 consent records verified', type: 'verification', icon: CheckCircle },
              { time: '8s ago', event: 'New replica scaled up in US-East region', type: 'scaling', icon: Server },
              { time: '12s ago', event: 'Cache invalidation completed successfully', type: 'cache', icon: Zap },
              { time: '18s ago', event: 'Health check passed for all services', type: 'health', icon: Activity }
            ].map((activity, i) => {
              const Icon = activity.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all"
                >
                  <Icon className="w-5 h-5 text-cyan-400" />
                  <div className="flex-1">
                    <div className="text-sm text-white">{activity.event}</div>
                    <div className="text-xs text-white/50 mt-0.5">{activity.time}</div>
                  </div>
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default RealTimeMetricsDashboard;

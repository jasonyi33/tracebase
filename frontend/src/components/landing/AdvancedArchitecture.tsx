import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Server, Database, Shield, Lock, GitBranch, Zap,
  Cloud, Globe, Cpu, HardDrive, Network, Activity,
  CheckCircle, AlertCircle, TrendingUp, BarChart3
} from 'lucide-react';

interface ArchNode {
  id: string;
  label: string;
  x: number;
  y: number;
  layer: number;
  type: 'compute' | 'storage' | 'blockchain' | 'gateway' | 'security' | 'monitoring';
  icon: any;
  metrics?: {
    cpu?: number;
    memory?: number;
    requests?: number;
    replicas?: number;
    latency?: number;
    tps?: number;
  };
  status: 'healthy' | 'warning' | 'active';
}

const AdvancedArchitecture = () => {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [liveMetrics, setLiveMetrics] = useState<Record<string, any>>({});

  // Simulate live metrics updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveMetrics({
        apiGateway: { requests: Math.floor(Math.random() * 5000) + 15000, replicas: 8 },
        hashService: { cpu: Math.floor(Math.random() * 30) + 45, tps: Math.floor(Math.random() * 2000) + 3000 },
        merkleService: { cpu: Math.floor(Math.random() * 25) + 55, tps: Math.floor(Math.random() * 1500) + 2500 },
        blockchain: { tps: Math.floor(Math.random() * 500) + 800, latency: Math.floor(Math.random() * 50) + 150 },
        verification: { requests: Math.floor(Math.random() * 3000) + 8000, latency: Math.floor(Math.random() * 30) + 120 },
        database: { cpu: Math.floor(Math.random() * 20) + 30, memory: Math.floor(Math.random() * 15) + 65 },
        cache: { memory: Math.floor(Math.random() * 20) + 40, requests: Math.floor(Math.random() * 10000) + 25000 },
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const nodes: ArchNode[] = [
    // Layer 1: Client Layer
    { id: 'sdk-web', label: 'Web SDK', x: 100, y: 100, layer: 1, type: 'gateway', icon: Globe, status: 'healthy' },
    { id: 'sdk-mobile', label: 'Mobile SDK', x: 200, y: 100, layer: 1, type: 'gateway', icon: Globe, status: 'healthy' },
    { id: 'sdk-server', label: 'Server SDK', x: 300, y: 100, layer: 1, type: 'gateway', icon: Server, status: 'healthy' },

    // Layer 2: Edge & Gateway Layer
    { id: 'edge-us', label: 'Edge US-East', x: 150, y: 220, layer: 2, type: 'gateway', icon: Zap, metrics: { replicas: 5, latency: 28 }, status: 'active' },
    { id: 'edge-eu', label: 'Edge EU-West', x: 250, y: 220, layer: 2, type: 'gateway', icon: Zap, metrics: { replicas: 4, latency: 32 }, status: 'healthy' },
    { id: 'api-gateway', label: 'API Gateway', x: 350, y: 220, layer: 2, type: 'gateway', icon: Network, metrics: { requests: 18234, replicas: 8 }, status: 'active' },
    { id: 'load-balancer', label: 'Load Balancer', x: 200, y: 300, layer: 2, type: 'gateway', icon: Activity, metrics: { requests: 22456 }, status: 'healthy' },

    // Layer 3: Security & Auth Layer
    { id: 'auth', label: 'Auth Service', x: 100, y: 380, layer: 3, type: 'security', icon: Lock, metrics: { cpu: 42, replicas: 3 }, status: 'healthy' },
    { id: 'rate-limiter', label: 'Rate Limiter', x: 220, y: 380, layer: 3, type: 'security', icon: Shield, metrics: { requests: 19432 }, status: 'healthy' },
    { id: 'api-key', label: 'API Key Validator', x: 340, y: 380, layer: 3, type: 'security', icon: Shield, metrics: { latency: 12 }, status: 'healthy' },

    // Layer 4: Core Processing Layer
    { id: 'hash-service', label: 'Hash Service', x: 120, y: 500, layer: 4, type: 'compute', icon: Cpu, metrics: { cpu: 67, tps: 4521 }, status: 'active' },
    { id: 'merkle-service', label: 'Merkle Tree', x: 260, y: 500, layer: 4, type: 'compute', icon: GitBranch, metrics: { cpu: 73, tps: 3842 }, status: 'active' },
    { id: 'batch-processor', label: 'Batch Processor', x: 400, y: 500, layer: 4, type: 'compute', icon: Server, metrics: { cpu: 58, replicas: 6 }, status: 'active' },
    { id: 'queue', label: 'Message Queue', x: 540, y: 500, layer: 4, type: 'compute', icon: Database, metrics: { memory: 45 }, status: 'healthy' },

    // Layer 5: Blockchain Layer
    { id: 'blockchain-node-1', label: 'Midnight Node 1', x: 180, y: 640, layer: 5, type: 'blockchain', icon: Cloud, metrics: { tps: 1247, latency: 187 }, status: 'active' },
    { id: 'blockchain-node-2', label: 'Midnight Node 2', x: 340, y: 640, layer: 5, type: 'blockchain', icon: Cloud, metrics: { tps: 1189, latency: 192 }, status: 'active' },
    { id: 'blockchain-node-3', label: 'Midnight Node 3', x: 500, y: 640, layer: 5, type: 'blockchain', icon: Cloud, metrics: { tps: 1203, latency: 184 }, status: 'healthy' },

    // Layer 6: Verification & Storage Layer
    { id: 'verification', label: 'Verification API', x: 140, y: 760, layer: 6, type: 'compute', icon: CheckCircle, metrics: { requests: 9834, latency: 143 }, status: 'active' },
    { id: 'ipfs', label: 'IPFS Gateway', x: 280, y: 760, layer: 6, type: 'storage', icon: HardDrive, metrics: { memory: 72 }, status: 'healthy' },
    { id: 'database-primary', label: 'Database Primary', x: 420, y: 760, layer: 6, type: 'storage', icon: Database, metrics: { cpu: 48, memory: 76 }, status: 'active' },
    { id: 'database-replica', label: 'Database Replica', x: 560, y: 760, layer: 6, type: 'storage', icon: Database, metrics: { cpu: 34, memory: 68 }, status: 'healthy' },

    // Layer 7: Cache & Monitoring Layer
    { id: 'redis-cache', label: 'Redis Cache', x: 200, y: 880, layer: 7, type: 'storage', icon: Zap, metrics: { memory: 58, requests: 31245 }, status: 'active' },
    { id: 'monitoring', label: 'Monitoring', x: 360, y: 880, layer: 7, type: 'monitoring', icon: BarChart3, metrics: { cpu: 23 }, status: 'healthy' },
    { id: 'analytics', label: 'Analytics Engine', x: 520, y: 880, layer: 7, type: 'monitoring', icon: TrendingUp, metrics: { cpu: 41 }, status: 'healthy' },
  ];

  // Define complex connections
  const connections = [
    // Client to Edge
    { from: 'sdk-web', to: 'edge-us', type: 'primary' },
    { from: 'sdk-mobile', to: 'edge-us', type: 'primary' },
    { from: 'sdk-mobile', to: 'edge-eu', type: 'primary' },
    { from: 'sdk-server', to: 'edge-eu', type: 'primary' },
    { from: 'sdk-server', to: 'api-gateway', type: 'primary' },

    // Edge to Gateway
    { from: 'edge-us', to: 'load-balancer', type: 'primary' },
    { from: 'edge-eu', to: 'load-balancer', type: 'primary' },
    { from: 'api-gateway', to: 'load-balancer', type: 'primary' },

    // Gateway to Security
    { from: 'load-balancer', to: 'auth', type: 'primary' },
    { from: 'load-balancer', to: 'rate-limiter', type: 'primary' },
    { from: 'load-balancer', to: 'api-key', type: 'primary' },

    // Security to Processing
    { from: 'auth', to: 'hash-service', type: 'primary' },
    { from: 'rate-limiter', to: 'hash-service', type: 'primary' },
    { from: 'api-key', to: 'hash-service', type: 'primary' },
    { from: 'hash-service', to: 'merkle-service', type: 'data' },
    { from: 'merkle-service', to: 'batch-processor', type: 'data' },
    { from: 'batch-processor', to: 'queue', type: 'data' },

    // Processing to Blockchain
    { from: 'queue', to: 'blockchain-node-1', type: 'blockchain' },
    { from: 'queue', to: 'blockchain-node-2', type: 'blockchain' },
    { from: 'queue', to: 'blockchain-node-3', type: 'blockchain' },

    // Blockchain to Storage
    { from: 'blockchain-node-1', to: 'verification', type: 'blockchain' },
    { from: 'blockchain-node-2', to: 'verification', type: 'blockchain' },
    { from: 'blockchain-node-3', to: 'verification', type: 'blockchain' },
    { from: 'verification', to: 'ipfs', type: 'data' },
    { from: 'verification', to: 'database-primary', type: 'data' },
    { from: 'database-primary', to: 'database-replica', type: 'replication' },

    // Storage to Cache
    { from: 'ipfs', to: 'redis-cache', type: 'secondary' },
    { from: 'database-primary', to: 'redis-cache', type: 'secondary' },
    { from: 'database-replica', to: 'analytics', type: 'secondary' },

    // Monitoring connections
    { from: 'api-gateway', to: 'monitoring', type: 'monitoring' },
    { from: 'hash-service', to: 'monitoring', type: 'monitoring' },
    { from: 'blockchain-node-1', to: 'monitoring', type: 'monitoring' },
    { from: 'verification', to: 'analytics', type: 'monitoring' },
  ];

  const getNodeColor = (type: ArchNode['type']) => {
    switch (type) {
      case 'gateway': return { bg: 'rgba(99, 102, 241, 0.1)', border: 'rgba(99, 102, 241, 0.5)', glow: '#6366f1' };
      case 'security': return { bg: 'rgba(168, 85, 247, 0.1)', border: 'rgba(168, 85, 247, 0.5)', glow: '#a855f7' };
      case 'compute': return { bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.5)', glow: '#3b82f6' };
      case 'blockchain': return { bg: 'rgba(139, 92, 246, 0.15)', border: 'rgba(139, 92, 246, 0.6)', glow: '#8b5cf6' };
      case 'storage': return { bg: 'rgba(6, 182, 212, 0.1)', border: 'rgba(6, 182, 212, 0.5)', glow: '#06b6d4' };
      case 'monitoring': return { bg: 'rgba(34, 197, 94, 0.1)', border: 'rgba(34, 197, 94, 0.5)', glow: '#22c55e' };
    }
  };

  const getConnectionColor = (type: string) => {
    switch (type) {
      case 'primary': return 'rgba(99, 102, 241, 0.4)';
      case 'data': return 'rgba(59, 130, 246, 0.4)';
      case 'blockchain': return 'rgba(139, 92, 246, 0.5)';
      case 'replication': return 'rgba(6, 182, 212, 0.4)';
      case 'monitoring': return 'rgba(34, 197, 94, 0.3)';
      default: return 'rgba(255, 255, 255, 0.1)';
    }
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
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">
              <Activity className="w-4 h-4 text-indigo-400 animate-pulse" />
              <span className="text-indigo-300 text-sm font-medium tracking-wider uppercase">
                Live Production Architecture
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            letterSpacing: '-0.03em'
          }}>
            <span className="text-white">Enterprise-Grade</span>
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Multi-Region Infrastructure
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
            Distributed architecture spanning 3 regions with 24 microservices, processing millions of consent
            records daily with 99.99% uptime and sub-200ms latency
          </p>
        </motion.div>

        {/* Main Architecture Diagram */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative mb-16"
        >
          {/* Background Grid */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }} />

          <div className="relative p-8 rounded-3xl bg-gradient-to-br from-[#0a0a0f]/80 to-[#1a1a2e]/60 backdrop-blur-xl border border-white/10">
            <svg
              viewBox="0 0 700 1000"
              className="w-full h-auto"
              style={{ minHeight: '1000px' }}
            >
              <defs>
                {/* Gradients for different connection types */}
                <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(99, 102, 241, 0)" />
                  <stop offset="50%" stopColor="rgba(99, 102, 241, 0.6)" />
                  <stop offset="100%" stopColor="rgba(99, 102, 241, 0)" />
                </linearGradient>
                <linearGradient id="dataGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(59, 130, 246, 0)" />
                  <stop offset="50%" stopColor="rgba(59, 130, 246, 0.6)" />
                  <stop offset="100%" stopColor="rgba(59, 130, 246, 0)" />
                </linearGradient>
                <linearGradient id="blockchainGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(139, 92, 246, 0)" />
                  <stop offset="50%" stopColor="rgba(139, 92, 246, 0.8)" />
                  <stop offset="100%" stopColor="rgba(139, 92, 246, 0)" />
                </linearGradient>

                {/* Glow filters */}
                <filter id="nodeGlow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="strongGlow">
                  <feGaussianBlur stdDeviation="5" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Layer Background Bands */}
              <g className="layer-bands" opacity="0.05">
                <rect x="0" y="50" width="700" height="180" fill="rgba(99, 102, 241, 0.1)" />
                <rect x="0" y="340" width="700" height="120" fill="rgba(168, 85, 247, 0.1)" />
                <rect x="0" y="470" width="700" height="150" fill="rgba(59, 130, 246, 0.1)" />
                <rect x="0" y="620" width="700" height="120" fill="rgba(139, 92, 246, 0.15)" />
              </g>

              {/* Connection Lines */}
              <g className="connections">
                {connections.map((conn, i) => {
                  const fromNode = nodes.find(n => n.id === conn.from);
                  const toNode = nodes.find(n => n.id === conn.to);
                  if (!fromNode || !toNode) return null;

                  const color = getConnectionColor(conn.type);
                  const gradientId = conn.type === 'blockchain' ? 'blockchainGrad'
                    : conn.type === 'data' ? 'dataGrad'
                    : 'primaryGrad';

                  return (
                    <g key={`conn-${i}`}>
                      {/* Base connection line */}
                      <motion.line
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={color}
                        strokeWidth={conn.type === 'blockchain' ? 2.5 : conn.type === 'monitoring' ? 1 : 1.5}
                        strokeDasharray={conn.type === 'monitoring' ? '4 4' : 'none'}
                        initial={{ pathLength: 0, opacity: 0 }}
                        whileInView={{ pathLength: 1, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: i * 0.02 }}
                      />
                      {/* Animated gradient overlay */}
                      {conn.type !== 'monitoring' && (
                        <motion.line
                          x1={fromNode.x}
                          y1={fromNode.y}
                          x2={toNode.x}
                          y2={toNode.y}
                          stroke={`url(#${gradientId})`}
                          strokeWidth={conn.type === 'blockchain' ? 3 : 2}
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{
                            pathLength: [0, 1, 0],
                          }}
                          transition={{
                            duration: conn.type === 'blockchain' ? 3 : 4,
                            delay: i * 0.1,
                            repeat: Infinity,
                            ease: 'linear'
                          }}
                        />
                      )}
                    </g>
                  );
                })}
              </g>

              {/* Nodes */}
              <g className="nodes">
                {nodes.map((node, i) => {
                  const colors = getNodeColor(node.type);
                  const Icon = node.icon;
                  const isHovered = hoveredNode === node.id;
                  const isActive = node.status === 'active';
                  const size = node.type === 'blockchain' ? 70 : 65;

                  return (
                    <motion.g
                      key={node.id}
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: i * 0.03, type: 'spring' }}
                      onMouseEnter={() => setHoveredNode(node.id)}
                      onMouseLeave={() => setHoveredNode(null)}
                      style={{ cursor: 'pointer' }}
                    >
                      {/* Node glow (active nodes) */}
                      {isActive && (
                        <motion.circle
                          cx={node.x}
                          cy={node.y}
                          r={size / 2 + 8}
                          fill={colors.glow}
                          opacity={0.15}
                          filter="url(#strongGlow)"
                          animate={{
                            r: [size / 2 + 8, size / 2 + 12, size / 2 + 8],
                            opacity: [0.15, 0.25, 0.15]
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut'
                          }}
                        />
                      )}

                      {/* Main node circle */}
                      <motion.circle
                        cx={node.x}
                        cy={node.y}
                        r={size / 2}
                        fill={colors.bg}
                        stroke={isHovered ? colors.glow : colors.border}
                        strokeWidth={isHovered ? 2.5 : 1.5}
                        filter={isHovered ? 'url(#nodeGlow)' : undefined}
                        animate={{
                          strokeWidth: isHovered ? 2.5 : 1.5
                        }}
                        transition={{ duration: 0.2 }}
                      />

                      {/* Status indicator */}
                      <circle
                        cx={node.x + size / 2 - 12}
                        cy={node.y - size / 2 + 12}
                        r={4}
                        fill={node.status === 'active' ? '#10b981' : node.status === 'warning' ? '#f59e0b' : '#6366f1'}
                      >
                        <animate
                          attributeName="opacity"
                          values="1;0.3;1"
                          dur="2s"
                          repeatCount="indefinite"
                        />
                      </circle>

                      {/* Node label */}
                      <text
                        x={node.x}
                        y={node.y + size / 2 + 20}
                        textAnchor="middle"
                        fill="white"
                        fontSize="11"
                        fontWeight="600"
                        style={{ userSelect: 'none' }}
                      >
                        {node.label}
                      </text>

                      {/* Metrics overlay (shown on hover or for active nodes) */}
                      {(isHovered || isActive) && node.metrics && (
                        <motion.g
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <rect
                            x={node.x - 45}
                            y={node.y - size / 2 - 50}
                            width="90"
                            height="38"
                            fill="rgba(0, 0, 0, 0.9)"
                            stroke={colors.border}
                            strokeWidth="1"
                            rx="6"
                            filter="url(#nodeGlow)"
                          />
                          {/* Render metrics dynamically */}
                          {Object.entries(node.metrics).slice(0, 2).map(([ key, value], idx) => (
                            <text
                              key={key}
                              x={node.x}
                              y={node.y - size / 2 - 35 + (idx * 15)}
                              textAnchor="middle"
                              fill="#fff"
                              fontSize="9"
                              fontWeight="500"
                            >
                              {key}: {typeof value === 'number' && value > 1000 ? `${(value/1000).toFixed(1)}k` : value}
                              {key === 'cpu' || key === 'memory' ? '%' : ''}
                              {key === 'latency' ? 'ms' : ''}
                            </text>
                          ))}
                        </motion.g>
                      )}
                    </motion.g>
                  );
                })}
              </g>

              {/* Layer Labels */}
              <g className="layer-labels" opacity="0.5">
                <text x="20" y="85" fill="white" fontSize="12" fontWeight="600">CLIENT LAYER</text>
                <text x="20" y="235" fill="white" fontSize="12" fontWeight="600">EDGE & GATEWAY</text>
                <text x="20" y="395" fill="white" fontSize="12" fontWeight="600">SECURITY</text>
                <text x="20" y="515" fill="white" fontSize="12" fontWeight="600">CORE PROCESSING</text>
                <text x="20" y="655" fill="white" fontSize="12" fontWeight="600">BLOCKCHAIN</text>
                <text x="20" y="775" fill="white" fontSize="12" fontWeight="600">STORAGE & VERIFICATION</text>
                <text x="20" y="895" fill="white" fontSize="12" fontWeight="600">CACHE & ANALYTICS</text>
              </g>
            </svg>
          </div>
        </motion.div>

        {/* Real-time System Metrics Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4"
        >
          {[
            { label: 'Total Nodes', value: '24', change: '+2', icon: Server },
            { label: 'Active Regions', value: '3', change: 'stable', icon: Globe },
            { label: 'Req/sec', value: liveMetrics.apiGateway?.requests?.toLocaleString() || '18.2k', change: '+12%', icon: Zap },
            { label: 'Avg Latency', value: '178ms', change: '-5%', icon: Activity },
            { label: 'Blockchain TPS', value: liveMetrics.blockchain?.tps || '1.2k', change: '+8%', icon: TrendingUp },
            { label: 'Cache Hit Rate', value: '94.3%', change: '+2%', icon: CheckCircle },
          ].map((metric, i) => {
            const Icon = metric.icon;
            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="relative p-5 rounded-xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 backdrop-blur-xl hover:border-indigo-500/40 transition-all group"
              >
                <div className="flex items-center justify-between mb-3">
                  <Icon className="w-5 h-5 text-indigo-400" />
                  <span className="text-xs text-emerald-400 font-medium">{metric.change}</span>
                </div>
                <div className="text-3xl font-bold text-white mb-1" style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
                }}>
                  {metric.value}
                </div>
                <div className="text-sm text-white/60">{metric.label}</div>

                {/* Hover gradient */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </motion.div>
            );
          })}
        </motion.div>

        {/* Infrastructure Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 grid md:grid-cols-3 gap-6"
        >
          {[
            {
              title: 'Multi-Region Deployment',
              desc: 'Load balanced across US-East, EU-West, and Asia-Pacific with automatic failover',
              metrics: ['8 edge nodes', '3 regions', '<50ms routing']
            },
            {
              title: 'Zero-Knowledge Blockchain',
              desc: 'Triple-redundant Midnight nodes with cryptographic proof verification',
              metrics: ['3 validator nodes', '1.2k TPS', '99.99% uptime']
            },
            {
              title: 'Distributed Storage',
              desc: 'Hot-standby replicas with Redis caching and IPFS for immutable records',
              metrics: ['2 DB replicas', '94% cache hit', '10M+ records']
            }
          ].map((detail, i) => (
            <motion.div
              key={detail.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 backdrop-blur-xl"
            >
              <h3 className="text-xl font-bold text-white mb-3">{detail.title}</h3>
              <p className="text-white/70 text-sm mb-4 leading-relaxed">{detail.desc}</p>
              <div className="flex flex-wrap gap-2">
                {detail.metrics.map((metric, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium"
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

export default AdvancedArchitecture;

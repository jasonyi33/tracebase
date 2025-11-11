import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  User, Lock, Hash, GitBranch, Database, Shield,
  CheckCircle, FileText, Globe, Zap, ArrowRight, Clock
} from 'lucide-react';

interface FlowStep {
  id: number;
  title: string;
  description: string;
  details: string[];
  icon: any;
  x: number;
  y: number;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
  duration: string;
}

// Convert 2D to isometric coordinates
const toIsometric = (x: number, y: number, z: number = 0) => {
  return {
    x: (x - y) * Math.cos(Math.PI / 6),
    y: (x + y) * Math.sin(Math.PI / 6) - z * 0.5
  };
};

const DetailedHowItWorks = () => {
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const steps: FlowStep[] = [
    {
      id: 1,
      title: 'User Grants Consent',
      description: 'User interacts with consent modal via SDK',
      details: [
        'SDK renders compliant consent UI',
        'User selects purposes & data types',
        'Client-side validation',
        'Offline queue if network unavailable'
      ],
      icon: User,
      x: 100,
      y: 100,
      color: '#6366f1',
      bgColor: 'rgba(99, 102, 241, 0.1)',
      borderColor: 'rgba(99, 102, 241, 0.5)',
      glowColor: '#6366f1',
      duration: '<100ms'
    },
    {
      id: 2,
      title: 'SDK Captures Event',
      description: 'Consent event captured and prepared for transmission',
      details: [
        'Timestamp generation',
        'Policy ID attachment',
        'Metadata collection',
        'Request payload construction'
      ],
      icon: FileText,
      x: 300,
      y: 100,
      color: '#8b5cf6',
      bgColor: 'rgba(139, 92, 246, 0.1)',
      borderColor: 'rgba(139, 92, 246, 0.5)',
      glowColor: '#8b5cf6',
      duration: '<10ms'
    },
    {
      id: 3,
      title: 'API Authentication',
      description: 'Request authenticated via API key',
      details: [
        'API key validation',
        'Rate limit checking',
        'Company ID extraction',
        'Request authorization'
      ],
      icon: Lock,
      x: 500,
      y: 100,
      color: '#a855f7',
      bgColor: 'rgba(168, 85, 247, 0.1)',
      borderColor: 'rgba(168, 85, 247, 0.5)',
      glowColor: '#a855f7',
      duration: '<50ms'
    },
    {
      id: 4,
      title: 'User ID Hashing',
      description: 'Privacy-preserving hash of user identifier',
      details: [
        'SHA-256 hash computation',
        'Company-scoped salting',
        'Original ID discarded',
        'Hash stored for lookups'
      ],
      icon: Hash,
      x: 200,
      y: 280,
      color: '#3b82f6',
      bgColor: 'rgba(59, 130, 246, 0.1)',
      borderColor: 'rgba(59, 130, 246, 0.5)',
      glowColor: '#3b82f6',
      duration: '<5ms'
    },
    {
      id: 5,
      title: 'Consent Record Created',
      description: 'Database record with pending anchor status',
      details: [
        'UUID generation',
        'Status: pending_anchor',
        'Policy version snapshot',
        'Timestamp recording'
      ],
      icon: Database,
      x: 400,
      y: 280,
      color: '#06b6d4',
      bgColor: 'rgba(6, 182, 212, 0.1)',
      borderColor: 'rgba(6, 182, 212, 0.5)',
      glowColor: '#06b6d4',
      duration: '<20ms'
    },
    {
      id: 6,
      title: 'Proof Hash Generation',
      description: 'Cryptographic hash for blockchain anchoring',
      details: [
        'Consent data serialization',
        'SHA-256 proof hash',
        'Deterministic output',
        'Ready for Merkle tree'
      ],
      icon: Shield,
      x: 600,
      y: 280,
      color: '#8b5cf6',
      bgColor: 'rgba(139, 92, 246, 0.1)',
      borderColor: 'rgba(139, 92, 246, 0.5)',
      glowColor: '#8b5cf6',
      duration: '<10ms'
    },
    {
      id: 7,
      title: 'Batch Collection',
      description: '15-minute batching window for efficiency',
      details: [
        'Multiple consents aggregated',
        'Typical batch: 500-2000 events',
        'Cost optimization',
        'Cron job triggered'
      ],
      icon: Clock,
      x: 150,
      y: 460,
      color: '#f59e0b',
      bgColor: 'rgba(245, 158, 11, 0.1)',
      borderColor: 'rgba(245, 158, 11, 0.5)',
      glowColor: '#f59e0b',
      duration: '~15min'
    },
    {
      id: 8,
      title: 'Merkle Tree Construction',
      description: 'Efficient cryptographic accumulator built',
      details: [
        'Proof hashes as leaf nodes',
        'Binary tree construction',
        'Root hash computed',
        'Proof paths generated'
      ],
      icon: GitBranch,
      x: 350,
      y: 460,
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.1)',
      borderColor: 'rgba(16, 185, 129, 0.5)',
      glowColor: '#10b981',
      duration: '<2sec'
    },
    {
      id: 9,
      title: 'Blockchain Anchoring',
      description: 'Merkle root anchored to Midnight',
      details: [
        'Transaction submitted',
        'Zero-knowledge proof generated',
        'Blockchain confirmation',
        'TX ID recorded'
      ],
      icon: Globe,
      x: 550,
      y: 460,
      color: '#8b5cf6',
      bgColor: 'rgba(139, 92, 246, 0.15)',
      borderColor: 'rgba(139, 92, 246, 0.6)',
      glowColor: '#8b5cf6',
      duration: '~3-5min'
    },
    {
      id: 10,
      title: 'Consent Verification Ready',
      description: 'Public proof URL generated',
      details: [
        'Status updated to "anchored"',
        'Merkle proof stored',
        'Public verification URL',
        'Shareable with auditors'
      ],
      icon: CheckCircle,
      x: 350,
      y: 640,
      color: '#22c55e',
      bgColor: 'rgba(34, 197, 94, 0.1)',
      borderColor: 'rgba(34, 197, 94, 0.5)',
      glowColor: '#22c55e',
      duration: 'instant'
    }
  ];

  // Define connections between steps
  const connections = [
    { from: 1, to: 2 },
    { from: 2, to: 3 },
    { from: 3, to: 4 },
    { from: 4, to: 5 },
    { from: 5, to: 6 },
    { from: 6, to: 7 },
    { from: 7, to: 8 },
    { from: 8, to: 9 },
    { from: 9, to: 10 }
  ];

  const getStepPath = (fromId: number, toId: number) => {
    const from = steps.find(s => s.id === fromId);
    const to = steps.find(s => s.id === toId);
    if (!from || !to) return '';

    const fromPos = toIsometric(from.x, from.y);
    const toPos = toIsometric(to.x, to.y);

    // Add slight curve for more organic feel
    const midX = (fromPos.x + toPos.x) / 2;
    const midY = (fromPos.y + toPos.y) / 2 - 20;

    return `M ${fromPos.x} ${fromPos.y} Q ${midX} ${midY} ${toPos.x} ${toPos.y}`;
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
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-blue-500/10 border border-blue-500/20">
              <Zap className="w-4 h-4 text-blue-400 animate-pulse" />
              <span className="text-blue-300 text-sm font-medium tracking-wider uppercase">
                Complete Technical Flow
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            letterSpacing: '-0.03em'
          }}>
            <span className="text-white">How Consent Flows</span>
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
              Through The System
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
            From user interaction to blockchain-verified proof in under 20 minutes. Each step is
            optimized for privacy, security, and auditability.
          </p>
        </motion.div>

        {/* Main Isometric Flow Diagram */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative mb-16"
        >
          {/* Background with subtle grid */}
          <div className="absolute inset-0 opacity-[0.02]" style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '30px 30px'
          }} />

          <div className="relative p-8 rounded-3xl bg-gradient-to-br from-[#0a0a0f]/80 to-[#1a1a2e]/60 backdrop-blur-xl border border-white/10">
            <svg
              viewBox="0 0 800 750"
              className="w-full h-auto"
              style={{ minHeight: '750px' }}
            >
              <defs>
                {/* Animated gradient for connections */}
                <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(59, 130, 246, 0)">
                    <animate attributeName="stop-color" values="rgba(59, 130, 246, 0); rgba(59, 130, 246, 0.8); rgba(59, 130, 246, 0)" dur="3s" repeatCount="indefinite" />
                  </stop>
                  <stop offset="50%" stopColor="rgba(59, 130, 246, 0.8)">
                    <animate attributeName="offset" values="0; 0.5; 1" dur="3s" repeatCount="indefinite" />
                  </stop>
                  <stop offset="100%" stopColor="rgba(59, 130, 246, 0)">
                    <animate attributeName="stop-color" values="rgba(59, 130, 246, 0); rgba(59, 130, 246, 0.8); rgba(59, 130, 246, 0)" dur="3s" repeatCount="indefinite" />
                  </stop>
                </linearGradient>

                {/* Glow filter */}
                <filter id="flowGlow">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Strong glow for active elements */}
                <filter id="activeGlow">
                  <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Stage background bands */}
              <g className="stage-bands" opacity="0.04">
                <rect x="0" y="40" width="800" height="160" fill="rgba(99, 102, 241, 0.2)" />
                <rect x="0" y="220" width="800" height="160" fill="rgba(59, 130, 246, 0.2)" />
                <rect x="0" y="400" width="800" height="160" fill="rgba(139, 92, 246, 0.2)" />
                <rect x="0" y="580" width="800" height="120" fill="rgba(34, 197, 94, 0.2)" />
              </g>

              {/* Connection paths */}
              <g className="connections">
                {connections.map((conn, i) => {
                  const path = getStepPath(conn.from, conn.to);
                  const fromStep = steps.find(s => s.id === conn.from);

                  return (
                    <g key={`conn-${i}`}>
                      {/* Base path */}
                      <motion.path
                        d={path}
                        fill="none"
                        stroke="rgba(59, 130, 246, 0.3)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        whileInView={{ pathLength: 1, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: i * 0.15 }}
                      />

                      {/* Animated flow overlay */}
                      <motion.path
                        d={path}
                        fill="none"
                        stroke={fromStep?.color || 'rgba(59, 130, 246, 0.8)'}
                        strokeWidth="4"
                        strokeLinecap="round"
                        filter="url(#flowGlow)"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{
                          pathLength: [0, 1],
                          opacity: [0, 1, 1, 0]
                        }}
                        transition={{
                          pathLength: { duration: 2, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' },
                          opacity: { duration: 2, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' }
                        }}
                      />

                      {/* Animated data packet */}
                      <motion.circle
                        r="6"
                        fill={fromStep?.color || '#3b82f6'}
                        filter="url(#flowGlow)"
                        initial={{ offsetDistance: '0%', opacity: 0 }}
                        animate={{
                          offsetDistance: ['0%', '100%'],
                          opacity: [0, 1, 1, 0]
                        }}
                        transition={{
                          duration: 2,
                          delay: i * 0.3 + 0.2,
                          repeat: Infinity,
                          ease: 'easeInOut'
                        }}
                        style={{ offsetPath: `path("${path}")` } as any}
                      />
                    </g>
                  );
                })}
              </g>

              {/* Step nodes */}
              <g className="step-nodes">
                {steps.map((step, i) => {
                  const isoPos = toIsometric(step.x, step.y);
                  const isHovered = hoveredStep === step.id;
                  const isActive = activeStep === step.id;
                  const Icon = step.icon;
                  const size = 80;

                  return (
                    <motion.g
                      key={step.id}
                      initial={{ opacity: 0, scale: 0, y: -50 }}
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: i * 0.1, type: 'spring', bounce: 0.4 }}
                      onMouseEnter={() => setHoveredStep(step.id)}
                      onMouseLeave={() => setHoveredStep(null)}
                      onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      {/* Pulsing glow for active/hovered */}
                      {(isHovered || isActive) && (
                        <motion.circle
                          cx={isoPos.x}
                          cy={isoPos.y}
                          r={size / 2 + 15}
                          fill={step.glowColor}
                          opacity={0.15}
                          filter="url(#activeGlow)"
                          animate={{
                            r: [size / 2 + 15, size / 2 + 20, size / 2 + 15],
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
                        cx={isoPos.x}
                        cy={isoPos.y}
                        r={size / 2}
                        fill={step.bgColor}
                        stroke={isHovered || isActive ? step.glowColor : step.borderColor}
                        strokeWidth={isHovered || isActive ? 3 : 2}
                        filter={isHovered || isActive ? 'url(#flowGlow)' : undefined}
                        animate={{
                          strokeWidth: isHovered || isActive ? 3 : 2
                        }}
                        transition={{ duration: 0.2 }}
                      />

                      {/* Step number badge */}
                      <circle
                        cx={isoPos.x - size / 2 + 15}
                        cy={isoPos.y - size / 2 + 15}
                        r="14"
                        fill={step.color}
                        filter="url(#flowGlow)"
                      />
                      <text
                        x={isoPos.x - size / 2 + 15}
                        y={isoPos.y - size / 2 + 20}
                        textAnchor="middle"
                        fill="white"
                        fontSize="11"
                        fontWeight="700"
                      >
                        {step.id}
                      </text>

                      {/* Duration badge */}
                      <rect
                        x={isoPos.x + size / 2 - 38}
                        y={isoPos.y - size / 2 + 8}
                        width="46"
                        height="18"
                        fill="rgba(0, 0, 0, 0.8)"
                        stroke={step.borderColor}
                        strokeWidth="1"
                        rx="4"
                      />
                      <text
                        x={isoPos.x + size / 2 - 15}
                        y={isoPos.y - size / 2 + 20}
                        textAnchor="middle"
                        fill="white"
                        fontSize="9"
                        fontWeight="600"
                      >
                        {step.duration}
                      </text>

                      {/* Title below node */}
                      <text
                        x={isoPos.x}
                        y={isoPos.y + size / 2 + 25}
                        textAnchor="middle"
                        fill="white"
                        fontSize="13"
                        fontWeight="700"
                        style={{ userSelect: 'none' }}
                      >
                        {step.title}
                      </text>
                      <text
                        x={isoPos.x}
                        y={isoPos.y + size / 2 + 42}
                        textAnchor="middle"
                        fill="rgba(255, 255, 255, 0.6)"
                        fontSize="10"
                        fontWeight="500"
                        style={{ userSelect: 'none' }}
                      >
                        {step.description}
                      </text>

                      {/* Expanded details panel (shown when active) */}
                      {isActive && (
                        <motion.g
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <rect
                            x={isoPos.x - 90}
                            y={isoPos.y + size / 2 + 55}
                            width="180"
                            height={step.details.length * 18 + 20}
                            fill="rgba(0, 0, 0, 0.95)"
                            stroke={step.borderColor}
                            strokeWidth="1.5"
                            rx="8"
                            filter="url(#flowGlow)"
                          />
                          {step.details.map((detail, idx) => (
                            <text
                              key={idx}
                              x={isoPos.x}
                              y={isoPos.y + size / 2 + 75 + (idx * 18)}
                              textAnchor="middle"
                              fill="rgba(255, 255, 255, 0.9)"
                              fontSize="10"
                              fontWeight="500"
                            >
                              • {detail}
                            </text>
                          ))}
                        </motion.g>
                      )}
                    </motion.g>
                  );
                })}
              </g>

              {/* Stage labels */}
              <g className="stage-labels" opacity="0.6">
                <text x="30" y="75" fill="white" fontSize="11" fontWeight="700">CAPTURE</text>
                <text x="30" y="255" fill="white" fontSize="11" fontWeight="700">PROCESS</text>
                <text x="30" y="435" fill="white" fontSize="11" fontWeight="700">ANCHOR</text>
                <text x="30" y="615" fill="white" fontSize="11" fontWeight="700">VERIFY</text>
              </g>
            </svg>
          </div>
        </motion.div>

        {/* Process Summary Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid md:grid-cols-4 gap-6"
        >
          {[
            {
              title: 'Real-time Capture',
              value: '<100ms',
              desc: 'From user interaction to API response',
              icon: Zap,
              color: '#6366f1'
            },
            {
              title: 'Privacy-First',
              value: 'SHA-256',
              desc: 'User IDs hashed before any storage',
              icon: Lock,
              color: '#a855f7'
            },
            {
              title: 'Batch Efficiency',
              value: '500-2k',
              desc: 'Consents per Merkle tree batch',
              icon: GitBranch,
              color: '#10b981'
            },
            {
              title: 'Total Time',
              value: '<20min',
              desc: 'End-to-end blockchain verification',
              icon: Clock,
              color: '#f59e0b'
            }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative p-6 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 backdrop-blur-xl group hover:border-blue-500/40 transition-all"
              >
                <Icon className="w-8 h-8 mb-4" style={{ color: stat.color }} />
                <div className="text-4xl font-bold text-white mb-2" style={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif'
                }}>
                  {stat.value}
                </div>
                <div className="text-sm font-semibold text-white mb-1">{stat.title}</div>
                <div className="text-xs text-white/60">{stat.desc}</div>

                {/* Hover gradient */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/10 via-transparent to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </motion.div>
            );
          })}
        </motion.div>

        {/* Interactive hint */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1 }}
          className="mt-8 text-center"
        >
          <p className="text-sm text-white/50 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            Click any step to view technical details
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default DetailedHowItWorks;

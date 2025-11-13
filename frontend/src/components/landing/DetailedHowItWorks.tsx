import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  User, Lock, Hash, GitBranch, Database, Shield,
  CheckCircle, FileText, Globe, Clock, Zap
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

const DetailedHowItWorks = () => {
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const steps: FlowStep[] = [
    {
      id: 1,
      title: 'user grants consent',
      description: 'user interacts with consent modal via sdk',
      details: [
        'sdk renders compliant consent ui',
        'user selects purposes & data types',
        'client-side validation',
        'offline queue if network unavailable'
      ],
      icon: User,
      x: 120,
      y: 80,
      color: '#6366f1',
      bgColor: 'rgba(99, 102, 241, 0.1)',
      borderColor: 'rgba(99, 102, 241, 0.5)',
      glowColor: '#6366f1',
      duration: '<100ms'
    },
    {
      id: 2,
      title: 'sdk captures event',
      description: 'consent event captured and prepared for transmission',
      details: [
        'timestamp generation',
        'policy id attachment',
        'metadata collection',
        'request payload construction'
      ],
      icon: FileText,
      x: 380,
      y: 50,
      color: '#8b5cf6',
      bgColor: 'rgba(139, 92, 246, 0.1)',
      borderColor: 'rgba(139, 92, 246, 0.5)',
      glowColor: '#8b5cf6',
      duration: '<10ms'
    },
    {
      id: 3,
      title: 'api authentication',
      description: 'request authenticated via api key',
      details: [
        'api key validation',
        'rate limit checking',
        'company id extraction',
        'request authorization'
      ],
      icon: Lock,
      x: 680,
      y: 90,
      color: '#a855f7',
      bgColor: 'rgba(168, 85, 247, 0.1)',
      borderColor: 'rgba(168, 85, 247, 0.5)',
      glowColor: '#a855f7',
      duration: '<50ms'
    },
    {
      id: 4,
      title: 'user id hashing',
      description: 'privacy-preserving hash of user identifier',
      details: [
        'sha-256 hash computation',
        'company-scoped salting',
        'original id discarded',
        'hash stored for lookups'
      ],
      icon: Hash,
      x: 180,
      y: 220,
      color: '#3b82f6',
      bgColor: 'rgba(59, 130, 246, 0.1)',
      borderColor: 'rgba(59, 130, 246, 0.5)',
      glowColor: '#3b82f6',
      duration: '<5ms'
    },
    {
      id: 5,
      title: 'consent record created',
      description: 'database record with pending anchor status',
      details: [
        'uuid generation',
        'status: pending_anchor',
        'policy version snapshot',
        'timestamp recording'
      ],
      icon: Database,
      x: 500,
      y: 190,
      color: '#06b6d4',
      bgColor: 'rgba(6, 182, 212, 0.1)',
      borderColor: 'rgba(6, 182, 212, 0.5)',
      glowColor: '#06b6d4',
      duration: '<20ms'
    },
    {
      id: 6,
      title: 'proof hash generation',
      description: 'cryptographic hash for blockchain anchoring',
      details: [
        'consent data serialization',
        'sha-256 proof hash',
        'deterministic output',
        'ready for merkle tree'
      ],
      icon: Shield,
      x: 760,
      y: 240,
      color: '#8b5cf6',
      bgColor: 'rgba(139, 92, 246, 0.1)',
      borderColor: 'rgba(139, 92, 246, 0.5)',
      glowColor: '#8b5cf6',
      duration: '<10ms'
    },
    {
      id: 7,
      title: 'batch collection',
      description: '15-minute batching window for efficiency',
      details: [
        'multiple consents aggregated',
        'typical batch: 500-2000 events',
        'cost optimization',
        'cron job triggered'
      ],
      icon: Clock,
      x: 220,
      y: 370,
      color: '#f59e0b',
      bgColor: 'rgba(245, 158, 11, 0.1)',
      borderColor: 'rgba(245, 158, 11, 0.5)',
      glowColor: '#f59e0b',
      duration: '~15min'
    },
    {
      id: 8,
      title: 'merkle tree construction',
      description: 'efficient cryptographic accumulator built',
      details: [
        'proof hashes as leaf nodes',
        'binary tree construction',
        'root hash computed',
        'proof paths generated'
      ],
      icon: GitBranch,
      x: 540,
      y: 350,
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.1)',
      borderColor: 'rgba(16, 185, 129, 0.5)',
      glowColor: '#10b981',
      duration: '<2sec'
    },
    {
      id: 9,
      title: 'blockchain anchoring',
      description: 'merkle root anchored to midnight',
      details: [
        'transaction submitted',
        'zero-knowledge proof generated',
        'blockchain confirmation',
        'tx id recorded'
      ],
      icon: Globe,
      x: 720,
      y: 390,
      color: '#8b5cf6',
      bgColor: 'rgba(139, 92, 246, 0.15)',
      borderColor: 'rgba(139, 92, 246, 0.6)',
      glowColor: '#8b5cf6',
      duration: '~3-5min'
    },
    {
      id: 10,
      title: 'consent verification ready',
      description: 'public proof url generated',
      details: [
        'status updated to "anchored"',
        'merkle proof stored',
        'public verification url',
        'shareable with auditors'
      ],
      icon: CheckCircle,
      x: 420,
      y: 500,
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

    const fromPos = { x: from.x, y: from.y };
    const toPos = { x: to.x, y: to.y };

    // Add slight curve for more organic feel
    const midX = (fromPos.x + toPos.x) / 2;
    const midY = (fromPos.y + toPos.y) / 2 - 20;

    return `M ${fromPos.x} ${fromPos.y} Q ${midX} ${midY} ${toPos.x} ${toPos.y}`;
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
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-blue-500/10 border border-blue-500/20">
              <Zap className="w-4 h-4 text-blue-400 animate-pulse" />
              <span className="text-blue-300 text-sm font-medium tracking-wider">
                complete technical flow
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            fontWeight: 700,
            letterSpacing: '-0.04em'
          }}>
            <span className="text-white">how consent flows</span>
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
              through the system
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed" style={{
            fontFamily: 'DM Sans, -apple-system, BlinkMacSystemFont, sans-serif'
          }}>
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
              viewBox="0 0 900 600"
              className="w-full h-auto"
              preserveAspectRatio="xMidYMid meet"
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

                {/* Gradient definitions for stages */}
                <linearGradient id="captureGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(99, 102, 241, 0.3)" />
                  <stop offset="50%" stopColor="rgba(139, 92, 246, 0.3)" />
                  <stop offset="100%" stopColor="rgba(168, 85, 247, 0.3)" />
                </linearGradient>
                
                <linearGradient id="processGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(59, 130, 246, 0.3)" />
                  <stop offset="50%" stopColor="rgba(6, 182, 212, 0.3)" />
                  <stop offset="100%" stopColor="rgba(139, 92, 246, 0.3)" />
                </linearGradient>
                
                <linearGradient id="anchorGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(245, 158, 11, 0.3)" />
                  <stop offset="50%" stopColor="rgba(16, 185, 129, 0.3)" />
                  <stop offset="100%" stopColor="rgba(139, 92, 246, 0.3)" />
                </linearGradient>
                
                <linearGradient id="verifyGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(16, 185, 129, 0.4)" />
                  <stop offset="100%" stopColor="rgba(34, 197, 94, 0.4)" />
                </linearGradient>

                {/* Glow filter - expand filter region so blur isn't clipped to a rectangular bbox
                    The default filter region can clip the blurred output to the element's box, which
                    produces a square/rectangular artifact. Setting x/y/width/height to cover more
                    area (percent values) lets the Gaussian blur render properly as a soft circular glow. */}
                <filter id="flowGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Strong glow for active elements - expand region similarly */}
                <filter id="activeGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Organic flowing connections - replacing rigid stage bands */}
              <g className="flowing-connections" opacity="0.3">
                {/* Smooth curved paths connecting steps in a flowing manner */}
                <path
                  d="M 220 110 Q 300 80 380 80"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.6"
                />
                <path
                  d="M 480 80 Q 580 85 680 120"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.6"
                />
                <path
                  d="M 240 130 Q 220 180 220 220"
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.6"
                />
                <path
                  d="M 280 250 Q 390 220 500 220"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.6"
                />
                <path
                  d="M 600 220 Q 680 230 760 270"
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.6"
                />
                <path
                  d="M 240 280 Q 230 330 240 370"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.6"
                />
                <path
                  d="M 320 390 Q 430 370 540 380"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.6"
                />
                <path
                  d="M 640 380 Q 680 385 720 420"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.6"
                />
                <path
                  d="M 680 440 Q 550 470 420 530"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.6"
                />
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
                  const isoPos = { x: step.x, y: step.y };
                  const isHovered = hoveredStep === step.id;
                  const isActive = activeStep === step.id;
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
                        fontFamily="DM Sans, -apple-system, BlinkMacSystemFont, sans-serif"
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
                        fontFamily="DM Sans, -apple-system, BlinkMacSystemFont, sans-serif"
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
                        fontFamily="DM Sans, -apple-system, BlinkMacSystemFont, sans-serif"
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
                        fontFamily="DM Sans, -apple-system, BlinkMacSystemFont, sans-serif"
                        style={{ userSelect: 'none' }}
                      >
                        {step.description}
                      </text>
                    </motion.g>
                  );
                })}
              </g>

              {/* Popups layer - rendered on top of all nodes */}
              <g className="popups-layer">
                {steps.map((step) => {
                  const isoPos = { x: step.x, y: step.y };
                  const isActive = activeStep === step.id;
                  const size = 80;

                  if (!isActive) return null;

                  const panelHeight = step.details.length * 18 + 20;
                  const panelWidth = 180;
                  // Check if node is in bottom half (y > 300) - show panel above
                  const showAbove = isoPos.y > 300;
                  const panelY = showAbove 
                    ? isoPos.y - size / 2 - panelHeight - 15 
                    : isoPos.y + size / 2 + 55;

                  return (
                    <motion.g
                      key={`popup-${step.id}`}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <rect
                        x={isoPos.x - 90}
                        y={panelY}
                        width={panelWidth}
                        height={panelHeight}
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
                          y={panelY + 20 + (idx * 18)}
                          textAnchor="middle"
                          fill="rgba(255, 255, 255, 0.9)"
                          fontSize="10"
                          fontWeight="500"
                          fontFamily="DM Sans, -apple-system, BlinkMacSystemFont, sans-serif"
                        >
                          • {detail}
                        </text>
                      ))}
                    </motion.g>
                  );
                })}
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
              title: 'real-time capture',
              value: '<100ms',
              desc: 'from user click to api response',
              icon: Zap,
              color: '#6366f1'
            },
            {
              title: 'privacy-first',
              value: 'sha-256',
              desc: 'user ids hashed before storage',
              icon: Lock,
              color: '#a855f7'
            },
            {
              title: 'batch efficiency',
              value: '500-2k',
              desc: 'consents per merkle tree batch',
              icon: GitBranch,
              color: '#10b981'
            },
            {
              title: 'total time',
              value: '<20min',
              desc: 'end-to-end blockchain verification',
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
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  fontWeight: 700,
                  letterSpacing: '-0.02em'
                }}>
                  {stat.value}
                </div>
                <div className="text-sm font-semibold text-white mb-1" style={{
                  fontFamily: 'DM Sans, -apple-system, BlinkMacSystemFont, sans-serif'
                }}>{stat.title}</div>
                <div className="text-xs text-white/60" style={{
                  fontFamily: 'DM Sans, -apple-system, BlinkMacSystemFont, sans-serif'
                }}>{stat.desc}</div>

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
            click any step to view technical details
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default DetailedHowItWorks;

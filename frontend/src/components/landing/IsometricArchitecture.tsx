import { motion } from 'framer-motion';
import { useState } from 'react';

interface ArchitectureNode {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  annotation?: string;
}

// Convert 2D coordinates to isometric perspective
const toIsometric = (x: number, y: number) => {
  return {
    x: (x - y) * Math.cos(Math.PI / 6),
    y: (x + y) * Math.sin(Math.PI / 6)
  };
};

const IsometricArchitecture = () => {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // Define architecture nodes in 2D space
  const nodes: ArchitectureNode[] = [
    { id: 'sdk', label: 'SDK', x: 100, y: 300, width: 120, height: 80, annotation: 'Client Integration' },
    { id: 'gateway', label: 'API Gateway', x: 300, y: 300, width: 140, height: 80, annotation: 'Rate Limiting' },
    { id: 'hash', label: 'Hash Service', x: 500, y: 300, width: 140, height: 80, annotation: 'SHA-256' },
    { id: 'merkle', label: 'Merkle Tree', x: 700, y: 300, width: 140, height: 80, annotation: '15min Batching' },
    { id: 'blockchain', label: 'Midnight', x: 500, y: 150, width: 140, height: 80, annotation: 'Zero-Knowledge' },
    { id: 'verify', label: 'Verification', x: 700, y: 150, width: 140, height: 80, annotation: 'Proof Check' }
  ];

  // Define connections between nodes
  const connections = [
    { from: 'sdk', to: 'gateway' },
    { from: 'gateway', to: 'hash' },
    { from: 'hash', to: 'merkle' },
    { from: 'merkle', to: 'blockchain' },
    { from: 'blockchain', to: 'verify' }
  ];

  // Calculate path between two nodes
  const getConnectionPath = (fromId: string, toId: string) => {
    const from = nodes.find(n => n.id === fromId);
    const to = nodes.find(n => n.id === toId);
    if (!from || !to) return '';

    const fromPos = toIsometric(from.x + from.width, from.y + from.height / 2);
    const toPos = toIsometric(to.x, to.y + to.height / 2);

    return `M ${fromPos.x} ${fromPos.y} L ${toPos.x} ${toPos.y}`;
  };

  return (
    <section className="relative py-32 overflow-hidden bg-[#0a0a0f]">
      <div className="max-w-[1920px] mx-auto px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20">
              <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              <span className="text-violet-300 text-sm font-medium tracking-wider uppercase">
                System Architecture
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-white via-violet-200 to-white bg-clip-text text-transparent">
              Built for Scale
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Enterprise-grade infrastructure designed for high-throughput consent processing
            with blockchain-verified immutability
          </p>
        </motion.div>

        {/* Isometric Diagram */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative"
        >
          <svg
            viewBox="0 0 1000 500"
            className="w-full h-auto"
            style={{ filter: 'drop-shadow(0 0 40px rgba(139, 92, 246, 0.2))' }}
          >
            <defs>
              {/* Gradient for connection lines */}
              <linearGradient id="connectionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(139, 92, 246, 0.2)" />
                <stop offset="50%" stopColor="rgba(139, 92, 246, 0.8)" />
                <stop offset="100%" stopColor="rgba(139, 92, 246, 0.2)" />
              </linearGradient>

              {/* Glow filter */}
              <filter id="glow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Connection Lines */}
            <g className="connections">
              {connections.map((conn, i) => {
                const path = getConnectionPath(conn.from, conn.to);
                const packetSpeed = i % 2 === 0 ? 2.5 : 1.8; // Varying speeds
                
                return (
                  <g key={`${conn.from}-${conn.to}`}>
                    {/* Background line */}
                    <motion.path
                      d={path}
                      stroke="rgba(139, 92, 246, 0.2)"
                      strokeWidth="2"
                      fill="none"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: i * 0.2 }}
                    />
                    
                    {/* Animated dashed line */}
                    <motion.path
                      d={path}
                      stroke="url(#connectionGradient)"
                      strokeWidth="2"
                      strokeDasharray="8 8"
                      fill="none"
                      initial={{ pathLength: 0, strokeDashoffset: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      animate={{ strokeDashoffset: -16 }}
                      transition={{
                        pathLength: { duration: 1, delay: i * 0.2 },
                        strokeDashoffset: { duration: 2, repeat: Infinity, ease: 'linear' }
                      }}
                    />
                    
                    {/* Primary data packet cluster (3 packets) */}
                    {[0, 0.15, 0.3].map((offset, packetIndex) => (
                      <motion.g key={`packet-${i}-${packetIndex}`}>
                        {/* Glow trail */}
                        <motion.circle
                          r="6"
                          fill="rgba(168, 85, 247, 0.3)"
                          filter="url(#glow)"
                          initial={{ offsetDistance: '0%', opacity: 0 }}
                          animate={{ 
                            offsetDistance: ['0%', '100%'],
                            opacity: [0, 0.4, 0.4, 0]
                          }}
                          transition={{
                            duration: packetSpeed,
                            delay: i * 0.3 + offset,
                            repeat: Infinity,
                            ease: 'linear'
                          }}
                          style={{ offsetPath: `path("${path}")` } as any}
                        />
                        {/* Main packet */}
                        <motion.circle
                          r="3"
                          fill={packetIndex === 0 ? '#a855f7' : '#8b5cf6'}
                          filter="url(#glow)"
                          initial={{ offsetDistance: '0%', opacity: 0 }}
                          animate={{ 
                            offsetDistance: ['0%', '100%'],
                            opacity: [0, 1, 1, 0]
                          }}
                          transition={{
                            duration: packetSpeed,
                            delay: i * 0.3 + offset,
                            repeat: Infinity,
                            ease: 'linear'
                          }}
                          style={{ offsetPath: `path("${path}")` } as any}
                        />
                      </motion.g>
                    ))}
                    
                    {/* Bidirectional return packet (slower, green for verification) */}
                    <motion.g>
                      <motion.circle
                        r="4"
                        fill="rgba(34, 197, 94, 0.3)"
                        filter="url(#glow)"
                        initial={{ offsetDistance: '100%', opacity: 0 }}
                        animate={{ 
                          offsetDistance: ['100%', '0%'],
                          opacity: [0, 0.5, 0.5, 0]
                        }}
                        transition={{
                          duration: packetSpeed * 1.5,
                          delay: i * 0.4 + 1,
                          repeat: Infinity,
                          ease: 'linear'
                        }}
                        style={{ offsetPath: `path("${path}")` } as any}
                      />
                      <motion.circle
                        r="2.5"
                        fill="#22c55e"
                        filter="url(#glow)"
                        initial={{ offsetDistance: '100%', opacity: 0 }}
                        animate={{ 
                          offsetDistance: ['100%', '0%'],
                          opacity: [0, 1, 1, 0]
                        }}
                        transition={{
                          duration: packetSpeed * 1.5,
                          delay: i * 0.4 + 1,
                          repeat: Infinity,
                          ease: 'linear'
                        }}
                        style={{ offsetPath: `path("${path}")` } as any}
                      />
                    </motion.g>
                  </g>
                );
              })}
            </g>

            {/* Architecture Nodes */}
            <g className="nodes">
              {nodes.map((node, i) => {
                const isoPos = toIsometric(node.x, node.y);
                const isoWidth = node.width * Math.cos(Math.PI / 6);
                const isoHeight = node.height * Math.sin(Math.PI / 6);
                const isHovered = hoveredNode === node.id;

                return (
                  <motion.g
                    key={node.id}
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.15 }}
                    onMouseEnter={() => setHoveredNode(node.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Node Box */}
                    <motion.rect
                      x={isoPos.x - isoWidth / 2}
                      y={isoPos.y - isoHeight}
                      width={isoWidth}
                      height={isoHeight * 2}
                      fill={isHovered ? 'rgba(139, 92, 246, 0.15)' : 'rgba(15, 15, 20, 0.8)'}
                      stroke={isHovered ? 'rgba(168, 85, 247, 1)' : 'rgba(255, 255, 255, 0.3)'}
                      strokeWidth={isHovered ? 2.5 : 1.5}
                      rx="8"
                      filter={isHovered ? 'url(#glow)' : undefined}
                      animate={{
                        fill: isHovered ? 'rgba(139, 92, 246, 0.15)' : 'rgba(15, 15, 20, 0.8)',
                        strokeWidth: isHovered ? 2.5 : 1.5
                      }}
                      transition={{ duration: 0.2 }}
                    />

                    {/* Node Label */}
                    <text
                      x={isoPos.x}
                      y={isoPos.y + 5}
                      textAnchor="middle"
                      fill="white"
                      fontSize="14"
                      fontWeight="600"
                      style={{ userSelect: 'none' }}
                    >
                      {node.label}
                    </text>

                    {/* Annotation (shown on hover) */}
                    {isHovered && node.annotation && (
                      <motion.g
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <rect
                          x={isoPos.x - 50}
                          y={isoPos.y - isoHeight - 35}
                          width="100"
                          height="25"
                          fill="rgba(139, 92, 246, 0.9)"
                          rx="6"
                          filter="url(#glow)"
                        />
                        <text
                          x={isoPos.x}
                          y={isoPos.y - isoHeight - 18}
                          textAnchor="middle"
                          fill="white"
                          fontSize="11"
                          fontWeight="500"
                        >
                          {node.annotation}
                        </text>
                      </motion.g>
                    )}
                  </motion.g>
                );
              })}
            </g>
          </svg>
        </motion.div>

        {/* Technical Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[
            { label: 'Request Latency', value: '178ms', detail: 'p95 globally' },
            { label: 'Throughput', value: '3.2K/sec', detail: 'concurrent requests' },
            { label: 'Batch Anchoring', value: '<15min', detail: 'to blockchain' }
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center p-6 rounded-2xl bg-gradient-to-br from-violet-500/5 to-transparent border border-violet-500/10"
            >
              <div className="text-4xl font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent mb-2">
                {stat.value}
              </div>
              <div className="text-lg text-white mb-1">{stat.label}</div>
              <div className="text-sm text-gray-500">{stat.detail}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default IsometricArchitecture;

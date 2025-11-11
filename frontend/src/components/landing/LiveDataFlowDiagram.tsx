import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Database, Lock, GitBranch, Shield, Check, Zap } from 'lucide-react';

interface DataPacket {
  id: number;
  fromNode: number;
  toNode: number;
  progress: number;
}

const LiveDataFlowDiagram = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [packets, setPackets] = useState<DataPacket[]>([]);
  const [activeNode, setActiveNode] = useState(0);

  // Node definitions with percentage-based positioning for responsive layout
  const nodes = [
    { id: 0, label: 'user sdk', x: 8, y: 50, icon: Lock, color: '#8b5cf6' },
    { id: 1, label: 'api gateway', x: 24, y: 50, icon: Zap, color: '#6366f1' },
    { id: 2, label: 'hash service', x: 48, y: 30, icon: Shield, color: '#3b82f6' },
    { id: 3, label: 'merkle tree', x: 48, y: 70, icon: GitBranch, color: '#06b6d4' },
    { id: 4, label: 'blockchain', x: 72, y: 50, icon: Database, color: '#a855f7' },
    { id: 5, label: 'verified', x: 92, y: 50, icon: Check, color: '#10b981' },
  ];

  // Connection paths
  const connections = [
    { from: 0, to: 1 },
    { from: 1, to: 2 },
    { from: 1, to: 3 },
    { from: 2, to: 4 },
    { from: 3, to: 4 },
    { from: 4, to: 5 },
  ];

  // Animate data flow
  useEffect(() => {
    const interval = setInterval(() => {
      // Add new packet
      const newPacket: DataPacket = {
        id: Date.now(),
        fromNode: 0,
        toNode: 1,
        progress: 0,
      };

      setPackets((prev) => [...prev, newPacket]);

      // Progress through the system
      const progressInterval = setInterval(() => {
        setPackets((prev) =>
          prev
            .map((packet) => {
              const newProgress = packet.progress + 0.02;

              if (newProgress >= 1) {
                // Move to next node
                const nextConnection = connections.find((c) => c.from === packet.toNode);
                if (nextConnection) {
                  return {
                    ...packet,
                    fromNode: nextConnection.from,
                    toNode: nextConnection.to,
                    progress: 0,
                  };
                }
                return null; // Remove packet at end
              }

              return { ...packet, progress: newProgress };
            })
            .filter((p) => p !== null) as DataPacket[]
        );
      }, 50);

      return () => clearInterval(progressInterval);
    }, 2000);

    // Animate active node indicator
    const nodeInterval = setInterval(() => {
      setActiveNode((prev) => (prev + 1) % nodes.length);
    }, 800);

    return () => {
      clearInterval(interval);
      clearInterval(nodeInterval);
    };
  }, []);

  // Draw animated connections and packets
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Update canvas size to match container
    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    const animate = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Draw connection lines with glow
      connections.forEach(({ from, to }) => {
        const fromNode = nodes[from];
        const toNode = nodes[to];

        const fromX = (fromNode.x / 100) * rect.width;
        const fromY = (fromNode.y / 100) * rect.height;
        const toX = (toNode.x / 100) * rect.width;
        const toY = (toNode.y / 100) * rect.height;

        ctx.strokeStyle = '#8b5cf6';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#8b5cf6';

        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.stroke();

        ctx.shadowBlur = 0;
      });

      // Draw packets
      packets.forEach((packet) => {
        const fromNode = nodes[packet.fromNode];
        const toNode = nodes[packet.toNode];

        const fromX = (fromNode.x / 100) * rect.width;
        const fromY = (fromNode.y / 100) * rect.height;
        const toX = (toNode.x / 100) * rect.width;
        const toY = (toNode.y / 100) * rect.height;

        const x = fromX + (toX - fromX) * packet.progress;
        const y = fromY + (toY - fromY) * packet.progress;

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#a855f7';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#a855f7';
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [packets]);

  return (
    <section className="relative py-16 bg-[#0a0a0f] overflow-hidden">
      <div className="relative w-full max-w-[1400px] mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-4">
            <Zap className="w-3.5 h-3.5 text-violet-400" />
            <span className="text-sm text-gray-400">real-time data flow</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            watch consent flow through the system
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            every consent is hashed, batched into merkle trees, and anchored to the blockchain in under 15 minutes
          </p>
        </motion.div>

        {/* Diagram Container */}
        <div className="relative w-full h-[600px] rounded-2xl bg-gradient-to-br from-violet-900/5 via-purple-900/5 to-indigo-900/5 backdrop-blur-xl border border-white/10 overflow-hidden">
          {/* Canvas for animated connections */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
          />

          {/* Nodes */}
          {nodes.map((node, index) => {
            const Icon = node.icon;
            const isActive = activeNode === index;

            return (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="absolute z-10"
                style={{ 
                  left: `calc(${node.x}% - 56px)`, 
                  top: `calc(${node.y}% - 56px)` 
                }}
              >
                <div
                  className={`relative w-28 h-28 rounded-2xl ${
                    isActive
                      ? 'bg-gradient-to-br from-violet-500 to-purple-600 shadow-2xl shadow-violet-500/50'
                      : 'bg-[#1a1a2e]/80 border border-white/10'
                  } backdrop-blur-xl flex flex-col items-center justify-center transition-all duration-300`}
                >
                  <Icon
                    className={`w-10 h-10 mb-2 ${isActive ? 'text-white' : 'text-violet-400'}`}
                  />
                  <span
                    className={`text-xs ${
                      isActive ? 'text-white' : 'text-gray-400'
                    } text-center px-2`}
                  >
                    {node.label}
                  </span>

                  {isActive && (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -inset-2 border border-violet-400 rounded-2xl"
                    ></motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}

          {/* Stats Overlay */}
          <div className="absolute bottom-6 left-6 right-6 grid grid-cols-3 gap-4 z-20">
            <div className="p-4 rounded-xl bg-black/60 backdrop-blur-xl border border-white/10">
              <div className="text-xs text-gray-400 mb-1">throughput</div>
              <div className="text-2xl font-bold text-white">3.2k/sec</div>
            </div>
            <div className="p-4 rounded-xl bg-black/60 backdrop-blur-xl border border-white/10">
              <div className="text-xs text-gray-400 mb-1">avg latency</div>
              <div className="text-2xl font-bold text-white">178ms</div>
            </div>
            <div className="p-4 rounded-xl bg-black/60 backdrop-blur-xl border border-white/10">
              <div className="text-xs text-gray-400 mb-1">success rate</div>
              <div className="text-2xl font-bold text-white">99.99%</div>
            </div>
          </div>
        </div>

        {/* Technical Specs */}
        <div className="mt-10 grid md:grid-cols-3 gap-4">
          {[
            {
              title: 'sha-256 hashing',
              desc: 'user ids are hashed for privacy before storage',
            },
            {
              title: 'merkle tree batching',
              desc: 'consents are batched every 15 minutes for efficiency',
            },
            {
              title: 'blockchain anchoring',
              desc: 'merkle roots anchored to midnight for immutability',
            },
          ].map((spec, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: i * 0.1, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
              className="p-5 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
            >
              <h3 className="text-base font-semibold text-white mb-1.5">{spec.title}</h3>
              <p className="text-sm text-gray-400">{spec.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LiveDataFlowDiagram;

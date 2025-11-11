import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { User, Package, Zap, Hash, GitBranch, Link2, CheckCircle2 } from 'lucide-react';

interface Node {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  icon: React.ReactNode;
}

interface Connection {
  from: string;
  to: string;
  animated: boolean;
}

const ArchitectureDiagram = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.8, 1, 1, 0.8]);

  // Define nodes in isometric layout
  const nodes: Node[] = [
    {
      id: 'user',
      label: 'User Device',
      x: 100,
      y: 400,
      width: 120,
      height: 100,
      color: '#8b5cf6',
      icon: <User className="w-8 h-8" />
    },
    {
      id: 'sdk',
      label: 'Tracebase SDK',
      x: 300,
      y: 350,
      width: 140,
      height: 110,
      color: '#6366f1',
      icon: <Package className="w-8 h-8" />
    },
    {
      id: 'api',
      label: 'API Layer',
      x: 500,
      y: 300,
      width: 130,
      height: 105,
      color: '#3b82f6',
      icon: <Zap className="w-8 h-8" />
    },
    {
      id: 'hash',
      label: 'ID Hashing',
      x: 700,
      y: 250,
      width: 120,
      height: 100,
      color: '#0ea5e9',
      icon: <Hash className="w-8 h-8" />
    },
    {
      id: 'merkle',
      label: 'Merkle Tree',
      x: 550,
      y: 450,
      width: 140,
      height: 110,
      color: '#06b6d4',
      icon: <GitBranch className="w-8 h-8" />
    },
    {
      id: 'blockchain',
      label: 'Midnight Chain',
      x: 750,
      y: 500,
      width: 150,
      height: 120,
      color: '#8b5cf6',
      icon: <Link2 className="w-8 h-8" />
    },
    {
      id: 'verify',
      label: 'Verification',
      x: 950,
      y: 350,
      width: 130,
      height: 100,
      color: '#a855f7',
      icon: <CheckCircle2 className="w-8 h-8" />
    }
  ];

  const connections: Connection[] = [
    { from: 'user', to: 'sdk', animated: true },
    { from: 'sdk', to: 'api', animated: true },
    { from: 'api', to: 'hash', animated: true },
    { from: 'hash', to: 'merkle', animated: true },
    { from: 'merkle', to: 'blockchain', animated: true },
    { from: 'blockchain', to: 'verify', animated: true }
  ];

  // Draw isometric connections with animated particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrame: number;
    let particles: Array<{ x: number; y: number; progress: number; fromNode: string; toNode: string }> = [];

    // Initialize particles for each connection
    connections.forEach(conn => {
      for (let i = 0; i < 3; i++) {
        particles.push({
          x: 0,
          y: 0,
          progress: i * 0.33,
          fromNode: conn.from,
          toNode: conn.to
        });
      }
    });

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw connections
      connections.forEach(conn => {
        const fromNode = nodes.find(n => n.id === conn.from);
        const toNode = nodes.find(n => n.id === conn.to);
        
        if (fromNode && toNode) {
          const fromX = fromNode.x + fromNode.width / 2;
          const fromY = fromNode.y + fromNode.height / 2;
          const toX = toNode.x + toNode.width / 2;
          const toY = toNode.y + toNode.height / 2;

          // Draw connection line
          ctx.strokeStyle = hoveredNode === conn.from || hoveredNode === conn.to ? 
            'rgba(139, 92, 246, 0.6)' : 'rgba(139, 92, 246, 0.2)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(fromX, fromY);
          ctx.lineTo(toX, toY);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      // Update and draw particles
      particles.forEach(particle => {
        const fromNode = nodes.find(n => n.id === particle.fromNode);
        const toNode = nodes.find(n => n.id === particle.toNode);
        
        if (fromNode && toNode) {
          const fromX = fromNode.x + fromNode.width / 2;
          const fromY = fromNode.y + fromNode.height / 2;
          const toX = toNode.x + toNode.width / 2;
          const toY = toNode.y + toNode.height / 2;

          particle.x = fromX + (toX - fromX) * particle.progress;
          particle.y = fromY + (toY - fromY) * particle.progress;

          // Draw particle
          ctx.fillStyle = 'rgba(139, 92, 246, 0.8)';
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, 4, 0, Math.PI * 2);
          ctx.fill();

          // Draw glow
          const gradient = ctx.createRadialGradient(
            particle.x, particle.y, 0,
            particle.x, particle.y, 12
          );
          gradient.addColorStop(0, 'rgba(139, 92, 246, 0.4)');
          gradient.addColorStop(1, 'rgba(139, 92, 246, 0)');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, 12, 0, Math.PI * 2);
          ctx.fill();

          // Update progress
          particle.progress += 0.005;
          if (particle.progress > 1) {
            particle.progress = 0;
          }
        }
      });

      animationFrame = requestAnimationFrame(animate);
    };

    // Set canvas size
    canvas.width = containerRef.current?.offsetWidth || 1200;
    canvas.height = containerRef.current?.offsetHeight || 700;

    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [hoveredNode]);

  return (
    <section ref={containerRef} className="relative py-32 px-6 overflow-hidden">
      {/* Section header */}
      <motion.div
        style={{ opacity, scale }}
        className="text-center mb-20"
      >
        <div className="inline-block mb-6">
          <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-blue-500/10 border border-blue-500/20">
            <span className="text-blue-300 text-sm font-medium tracking-wider uppercase">
              Architecture
            </span>
          </div>
        </div>
        <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight" style={{
          fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
          letterSpacing: '-0.03em'
        }}>
          How data flows through
          <br />
          <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
            the consent pipeline
          </span>
        </h2>
        <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
          From collection to blockchain anchoring to verification—every step is secure, private, and verifiable.
        </p>
      </motion.div>

      {/* Diagram container */}
      <motion.div style={{ opacity, scale }} className="relative max-w-7xl mx-auto">
        <div className="relative bg-[#0d0d12]/60 backdrop-blur-xl rounded-3xl border border-white/[0.08] p-12 overflow-hidden">
          {/* Canvas for connections and particles */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 pointer-events-none"
            style={{ mixBlendMode: 'screen' }}
          />

          {/* Isometric nodes */}
          <div className="relative" style={{ height: '700px' }}>
            {nodes.map((node, index) => (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                className="absolute group cursor-pointer"
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  height: node.height,
                  transform: hoveredNode === node.id ? 'scale(1.1) translateY(-10px)' : 'scale(1)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  zIndex: hoveredNode === node.id ? 20 : 10
                }}
              >
                {/* Isometric box */}
                <div className="relative w-full h-full">
                  {/* Top face */}
                  <div 
                    className="absolute w-full h-8 rounded-t-xl"
                    style={{
                      background: `linear-gradient(135deg, ${node.color}80, ${node.color}60)`,
                      clipPath: 'polygon(10% 0%, 90% 0%, 100% 50%, 50% 100%, 0% 50%)',
                      filter: hoveredNode === node.id ? 'brightness(1.3)' : 'brightness(1)'
                    }}
                  />
                  
                  {/* Front face */}
                  <div 
                    className="absolute w-full rounded-xl border border-white/10 backdrop-blur-sm"
                    style={{
                      top: '8px',
                      height: 'calc(100% - 8px)',
                      background: `linear-gradient(180deg, ${node.color}40, ${node.color}20)`,
                      boxShadow: hoveredNode === node.id ? 
                        `0 20px 40px ${node.color}60, 0 0 20px ${node.color}40` :
                        `0 10px 20px ${node.color}30`
                    }}
                  >
                    {/* Content */}
                    <div className="flex flex-col items-center justify-center h-full p-4">
                      <div className="mb-3 group-hover:scale-110 transition-transform text-white">
                        {node.icon}
                      </div>
                      <div className="text-white font-semibold text-center text-sm leading-tight">
                        {node.label}
                      </div>
                    </div>
                  </div>

                  {/* Glow effect on hover */}
                  {hoveredNode === node.id && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 rounded-xl blur-xl"
                      style={{
                        background: `radial-gradient(circle, ${node.color}60 0%, transparent 70%)`,
                        transform: 'scale(1.5)',
                        zIndex: -1
                      }}
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-white/60">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-violet-500 animate-pulse"></div>
              <span>Data Flow</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>Processing</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500"></div>
              <span>Blockchain</span>
            </div>
          </div>
        </div>

        {/* Stats overlay */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.8 }}
            className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl"
          >
            <div className="text-3xl font-bold text-violet-400 mb-2">{"<200ms"}</div>
            <div className="text-white/60 text-sm">End-to-end latency</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.9 }}
            className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl"
          >
            <div className="text-3xl font-bold text-blue-400 mb-2">{"<15min"}</div>
            <div className="text-white/60 text-sm">Blockchain anchoring</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 1.0 }}
            className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-xl"
          >
            <div className="text-3xl font-bold text-purple-400 mb-2">100%</div>
            <div className="text-white/60 text-sm">Cryptographically verified</div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default ArchitectureDiagram;

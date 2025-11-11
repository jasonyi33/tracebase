import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Zap, Lock, Link2, BarChart3, Rocket, Search } from 'lucide-react';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  delay: number;
}

const FeatureCard3D = ({ icon, title, description, color, delay }: FeatureCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7.5deg", "-7.5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7.5deg", "7.5deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.1, 0.25, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className="relative group cursor-pointer"
    >
      <div className="absolute -inset-1 bg-gradient-to-r rounded-xl blur-lg opacity-0 group-hover:opacity-20 transition-opacity"
        style={{ backgroundImage: `linear-gradient(to right, ${color}, ${color}80)` }}
      />
      
      <div className="relative p-6 rounded-xl bg-gradient-to-br from-[#1a1a2e]/80 to-[#0d0d12]/80 backdrop-blur-xl border border-white/10 group-hover:border-opacity-30 transition-all h-full"
        style={{
          transform: "translateZ(50px)",
          transformStyle: "preserve-3d",
          borderColor: color + "20",
        }}
      >
        {/* Icon */}
        <motion.div
          className="w-12 h-12 rounded-lg flex items-center justify-center mb-5 text-white"
          style={{
            backgroundColor: color + "15",
            transform: "translateZ(25px)",
          }}
        >
          {icon}
        </motion.div>

        {/* Content */}
        <motion.div style={{ transform: "translateZ(20px)" }}>
          <h3 className="text-xl font-bold text-white mb-3 leading-tight">
            {title}
          </h3>
          <p className="text-gray-400 leading-relaxed text-sm">
            {description}
          </p>
        </motion.div>

        {/* Floating particles in card */}
        <div className="absolute top-4 right-4 w-1.5 h-1.5 rounded-full opacity-40"
          style={{ 
            backgroundColor: color,
            transform: "translateZ(75px)",
            animation: "float 3s ease-in-out infinite"
          }}
        />
        <div className="absolute bottom-8 left-6 w-1.5 h-1.5 rounded-full opacity-40"
          style={{ 
            backgroundColor: color,
            transform: "translateZ(60px)",
            animation: "float 4s ease-in-out infinite 1s"
          }}
        />
      </div>
    </motion.div>
  );
};

const ThreeDFeatureCards = () => {
  const features = [
    {
      icon: <Zap className="w-7 h-7" />,
      title: 'lightning fast sdk',
      description: 'drop-in sdk for react, node.js, python, and more. start recording consents in under 5 minutes with sub-200ms api latency.',
      color: '#6366f1',
      delay: 0
    },
    {
      icon: <Lock className="w-7 h-7" />,
      title: 'privacy by design',
      description: 'user ids are cryptographically hashed before storage. zero pii exposure. full ccpa and gdpr compliance out of the box.',
      color: '#8b5cf6',
      delay: 0.1
    },
    {
      icon: <Link2 className="w-7 h-7" />,
      title: 'blockchain anchored',
      description: 'every consent is anchored to midnight blockchain via merkle trees. immutable, verifiable, and cryptographically secure.',
      color: '#7c3aed',
      delay: 0.2
    },
    {
      icon: <BarChart3 className="w-7 h-7" />,
      title: 'real-time analytics',
      description: 'track consent rates, revocations, and verifications in real-time. beautiful dashboards with actionable insights.',
      color: '#6366f1',
      delay: 0.3
    },
    {
      icon: <Rocket className="w-7 h-7" />,
      title: 'enterprise scale',
      description: 'built to handle millions of consent records. 99.99% uptime sla. distributed architecture for global low latency.',
      color: '#8b5cf6',
      delay: 0.4
    },
    {
      icon: <Search className="w-7 h-7" />,
      title: 'public verification',
      description: 'users can independently verify their consents via blockchain proofs. full transparency without compromising privacy.',
      color: '#7c3aed',
      delay: 0.5
    }
  ];

  return (
    <section className="relative py-16 overflow-hidden bg-gradient-to-b from-[#0f0f14] to-[#0a0a0f]">
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateZ(75px) translateY(0px); }
          50% { transform: translateZ(75px) translateY(-10px); }
        }
      `}</style>

      <div className="max-w-[1400px] mx-auto px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-8"
        >
          <div className="inline-block mb-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
              <span className="text-gray-400 text-sm">
                features
              </span>
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            letterSpacing: '-0.03em'
          }}>
            everything you need for
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
              consent management
            </span>
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            from sdk integration to blockchain anchoring to public verification—all in one platform.
          </p>
        </motion.div>

        {/* Feature cards grid */}
        <div 
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          style={{ perspective: "1000px" }}
        >
          {features.map((feature, index) => (
            <FeatureCard3D key={index} {...feature} />
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-center"
        >
          <button className="group relative inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold hover:shadow-xl hover:shadow-violet-500/30 transition-all">
            <span>explore all features</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default ThreeDFeatureCards;

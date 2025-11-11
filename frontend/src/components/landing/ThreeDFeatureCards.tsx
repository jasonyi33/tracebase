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
      <div className="absolute -inset-1 bg-gradient-to-r rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity"
        style={{ backgroundImage: `linear-gradient(to right, ${color}, ${color}80)` }}
      />
      
      <div className="relative p-8 rounded-2xl bg-gradient-to-br from-[#1a1a2e]/90 to-[#0d0d12]/90 backdrop-blur-xl border border-white/10 group-hover:border-opacity-30 transition-all h-full"
        style={{
          transform: "translateZ(50px)",
          transformStyle: "preserve-3d",
          borderColor: color + "30",
        }}
      >
        {/* Icon */}
        <motion.div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-white"
          style={{
            backgroundColor: color + "20",
            transform: "translateZ(25px)",
          }}
        >
          {icon}
        </motion.div>

        {/* Content */}
        <motion.div style={{ transform: "translateZ(20px)" }}>
          <h3 className="text-2xl font-bold text-white mb-4 leading-tight tracking-tight">
            {title}
          </h3>
          <p className="text-white/70 leading-relaxed">
            {description}
          </p>
        </motion.div>

        {/* Floating particles in card */}
        <div className="absolute top-4 right-4 w-2 h-2 rounded-full opacity-50"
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
      icon: <Zap className="w-8 h-8" />,
      title: 'Lightning Fast SDK',
      description: 'Drop-in SDK for React, Node.js, Python, and more. Start recording consents in under 5 minutes with sub-200ms API latency.',
      color: '#8b5cf6',
      delay: 0
    },
    {
      icon: <Lock className="w-8 h-8" />,
      title: 'Privacy by Design',
      description: 'User IDs are cryptographically hashed before storage. Zero PII exposure. Full CCPA and GDPR compliance out of the box.',
      color: '#3b82f6',
      delay: 0.1
    },
    {
      icon: <Link2 className="w-8 h-8" />,
      title: 'Blockchain Anchored',
      description: 'Every consent is anchored to Midnight blockchain via Merkle trees. Immutable, verifiable, and cryptographically secure.',
      color: '#06b6d4',
      delay: 0.2
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: 'Real-time Analytics',
      description: 'Track consent rates, revocations, and verifications in real-time. Beautiful dashboards with actionable insights.',
      color: '#8b5cf6',
      delay: 0.3
    },
    {
      icon: <Rocket className="w-8 h-8" />,
      title: 'Enterprise Scale',
      description: 'Built to handle millions of consent records. 99.99% uptime SLA. Distributed architecture for global low latency.',
      color: '#3b82f6',
      delay: 0.4
    },
    {
      icon: <Search className="w-8 h-8" />,
      title: 'Public Verification',
      description: 'Users can independently verify their consents via blockchain proofs. Full transparency without compromising privacy.',
      color: '#06b6d4',
      delay: 0.5
    }
  ];

  return (
    <section className="relative py-32 overflow-hidden bg-gradient-to-b from-[#1a1a2e] to-[#0a0a0f]">
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateZ(75px) translateY(0px); }
          50% { transform: translateZ(75px) translateY(-10px); }
        }
      `}</style>

      <div className="max-w-[1920px] mx-auto px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-20"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20">
              <span className="text-violet-300 text-sm font-medium tracking-wider uppercase">
                Features
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight" style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            letterSpacing: '-0.03em'
          }}>
            Everything you need for
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              consent management
            </span>
          </h2>
          <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
            From SDK integration to blockchain anchoring to public verification—all in one platform.
          </p>
        </motion.div>

        {/* Feature cards grid */}
        <div 
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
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
          className="mt-16 text-center"
        >
          <button className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold text-lg hover:shadow-2xl hover:shadow-violet-500/50 transition-all">
            <span>Explore all features</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default ThreeDFeatureCards;

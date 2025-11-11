import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Zap, Lock, Link2, CheckCircle } from 'lucide-react';

const AdvancedHero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const scale = useTransform(scrollY, [0, 300], [1, 0.8]);

  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) / 50,
        y: (e.clientY - window.innerHeight / 2) / 50,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Animated background grid
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrame: number;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let time = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw animated grid
      const gridSize = 40;
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      for (let x = 0; x < canvas.width; x += gridSize) {
        for (let y = 0; y < canvas.height; y += gridSize) {
          const dx = x - centerX;
          const dy = y - centerY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const wave = Math.sin(distance * 0.01 - time * 0.5) * 10;

          ctx.strokeStyle = `rgba(139, 92, 246, ${0.1 + wave * 0.01})`;
          ctx.lineWidth = 1;
          
          // Vertical lines
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + gridSize);
          ctx.stroke();

          // Horizontal lines
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + gridSize, y);
          ctx.stroke();
        }
      }

      time += 0.05;
      animationFrame = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated background grid */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ opacity: 0.3 }}
      />

      {/* Gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          style={{
            x: mousePosition.x * 2,
            y: mousePosition.y * 2,
          }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/30 rounded-full blur-[120px]"
        />
        <motion.div
          style={{
            x: mousePosition.x * -1.5,
            y: mousePosition.y * -1.5,
          }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/30 rounded-full blur-[120px]"
        />
        <motion.div
          style={{
            x: mousePosition.x * 1,
            y: mousePosition.y * 1,
          }}
          className="absolute top-1/2 right-1/3 w-72 h-72 bg-purple-600/20 rounded-full blur-[100px]"
        />
      </div>

      {/* Content */}
      <motion.div 
        style={{ opacity, scale }}
        className="relative z-10 max-w-7xl mx-auto px-6 text-center"
      >
        {/* Navigation */}
        <motion.nav
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute top-8 left-6 right-6 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
              T
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">Tracebase</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-white/70 hover:text-white transition-colors">Features</a>
            <a href="#docs" className="text-white/70 hover:text-white transition-colors">Docs</a>
            <a href="#pricing" className="text-white/70 hover:text-white transition-colors">Pricing</a>
            <Link
              to="/login"
              className="px-6 py-2.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white hover:bg-white/20 transition-all"
            >
              Sign In
            </Link>
          </div>
        </motion.nav>

        {/* Hero content */}
        <div className="pt-32 pb-20">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="inline-block mb-8"
          >
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-white/90 text-sm font-medium">Blockchain-verified consent for AI</span>
            </div>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-6xl md:text-7xl lg:text-8xl font-bold text-white mb-8 leading-[1.1] tracking-tight"
            style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
              letterSpacing: '-0.04em'
            }}
          >
            Consent management
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              built for the AI era
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl md:text-2xl text-white/70 mb-12 max-w-3xl mx-auto leading-relaxed"
          >
            Privacy-first SDK that lets you collect, anchor, and verify user consents
            on the blockchain in under 5 minutes.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/register"
              className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold text-lg hover:shadow-2xl hover:shadow-violet-500/50 transition-all"
            >
              <span>Start building for free</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <button className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white font-semibold text-lg hover:bg-white/20 transition-all">
              <span>View documentation</span>
              <BookOpen className="w-5 h-5" />
            </button>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-16 flex flex-wrap items-center justify-center gap-8 text-white/50"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-violet-400" />
              <span className="text-sm">Sub-200ms latency</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-violet-400" />
              <span className="text-sm">CCPA & GDPR ready</span>
            </div>
            <div className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-violet-400" />
              <span className="text-sm">Midnight blockchain</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-violet-400" />
              <span className="text-sm">10M+ consents</span>
            </div>
          </motion.div>

          {/* Floating code preview */}
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.8, type: "spring" }}
            style={{
              x: mousePosition.x * -0.5,
              y: mousePosition.y * -0.5,
            }}
            className="mt-20 max-w-4xl mx-auto"
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 rounded-2xl blur-2xl opacity-30"></div>
              <div className="relative bg-[#1a1a2e]/90 backdrop-blur-2xl rounded-2xl border border-white/10 p-8 text-left overflow-hidden">
                {/* Terminal header */}
                <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/10">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <span className="ml-4 text-white/50 text-sm">quick-start.ts</span>
                </div>

                {/* Code */}
                <pre className="text-sm leading-relaxed font-mono">
                  <code>
                    <span className="text-purple-400">import</span> <span className="text-white">Tracebase</span> <span className="text-purple-400">from</span> <span className="text-green-400">'@tracebase/sdk'</span><span className="text-white">;</span>
                    {'\n\n'}
                    <span className="text-purple-400">const</span> <span className="text-white">tracebase</span> <span className="text-purple-400">=</span> <span className="text-purple-400">new</span> <span className="text-blue-400">Tracebase</span><span className="text-white">(</span><span className="text-yellow-400">{'{'}</span>
                    {'\n  '}
                    <span className="text-white">publishableKey</span><span className="text-white">:</span> <span className="text-green-400">'tb_live_pk_...'</span>
                    {'\n'}
                    <span className="text-yellow-400">{'}'}</span><span className="text-white">);</span>
                    {'\n\n'}
                    <span className="text-gray-500">// Record user consent</span>
                    {'\n'}
                    <span className="text-purple-400">const</span> <span className="text-white">consent</span> <span className="text-purple-400">=</span> <span className="text-purple-400">await</span> <span className="text-white">tracebase</span><span className="text-white">.</span><span className="text-blue-400">recordConsent</span><span className="text-white">(</span><span className="text-yellow-400">{'{'}</span>
                    {'\n  '}
                    <span className="text-white">userId</span><span className="text-white">:</span> <span className="text-green-400">'user-123'</span><span className="text-white">,</span>
                    {'\n  '}
                    <span className="text-white">purposes</span><span className="text-white">:</span> <span className="text-white">[</span><span className="text-green-400">'ml_training'</span><span className="text-white">],</span>
                    {'\n  '}
                    <span className="text-white">dataTypes</span><span className="text-white">:</span> <span className="text-white">[</span><span className="text-green-400">'chat_messages'</span><span className="text-white">]</span>
                    {'\n'}
                    <span className="text-yellow-400">{'}'}</span><span className="text-white">);</span>
                    {'\n\n'}
                    <span className="text-blue-400">console</span><span className="text-white">.</span><span className="text-blue-400">log</span><span className="text-white">(</span><span className="text-green-400">'✅ Anchored to blockchain!'</span><span className="text-white">);</span>
                  </code>
                </pre>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
      >
        <div className="flex flex-col items-center gap-2 text-white/40">
          <span className="text-xs uppercase tracking-wider">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2"
          >
            <div className="w-1 h-2 rounded-full bg-white/40"></div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default AdvancedHero;

import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useEffect, useState, Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { Play, Sparkles, Shield, Zap, ArrowRight, Check } from 'lucide-react';

const BlockchainVisualization3D = lazy(() => import('./BlockchainVisualization3D'));

const ProductHero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);
  const y = useTransform(scrollY, [0, 400], [0, 100]);
  
  // Different parallax speeds for depth layers
  const orbParallaxSlow = useTransform(scrollY, [0, 1000], [0, -150]); // 0.5x speed
  const orbParallaxMid = useTransform(scrollY, [0, 1000], [0, -250]); // 0.7x speed
  const orbParallaxFast = useTransform(scrollY, [0, 1000], [0, -400]); // 0.9x speed

  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) / 30,
        y: (e.clientY - window.innerHeight / 2) / 30,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0a0a0f]">
      {/* Gradient Mesh Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%]"
          style={{
            x: mousePosition.x,
            y: mousePosition.y,
          }}
        >
          {/* Large gradient orbs with different parallax speeds for depth */}
          <motion.div 
            className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-violet-600/30 blur-[120px]"
            style={{ y: orbParallaxSlow }}
          />
          <motion.div 
            className="absolute top-1/2 right-1/4 w-[800px] h-[800px] rounded-full bg-purple-600/20 blur-[140px]"
            style={{ y: orbParallaxMid }}
          />
          <motion.div 
            className="absolute bottom-1/4 left-1/3 w-[700px] h-[700px] rounded-full bg-blue-600/25 blur-[130px]"
            style={{ y: orbParallaxFast }}
          />
        </motion.div>

        {/* Animated grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
      </div>

      {/* Navigation */}
      <motion.nav
        style={{ opacity }}
        className="absolute top-0 left-0 right-0 z-20 px-8 py-6"
      >
        <div className="max-w-[1920px] mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">Tracebase</span>
          </Link>

          <div className="flex items-center gap-6">
            <a href="#features" className="text-white/70 hover:text-white transition-colors text-sm font-medium">
              Features
            </a>
            <a href="#architecture" className="text-white/70 hover:text-white transition-colors text-sm font-medium">
              Architecture
            </a>
            <a href="#docs" className="text-white/70 hover:text-white transition-colors text-sm font-medium">
              Docs
            </a>
            <a href="#pricing" className="text-white/70 hover:text-white transition-colors text-sm font-medium">
              Pricing
            </a>
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-violet-500/50 transition-all"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero Content - Split Layout */}
      <motion.div
        style={{ opacity, y }}
        className="relative z-10 w-full max-w-[1920px] mx-auto px-8 grid lg:grid-cols-2 gap-16 items-center"
      >
        {/* Left: Copy */}
        <div className="space-y-8">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 backdrop-blur-xl border border-violet-500/20"
          >
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm font-medium text-violet-400">
              Blockchain-Verified Consent Management
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-xs font-semibold text-violet-300">
              v1.0
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-6xl xl:text-7xl 2xl:text-8xl font-bold text-white leading-[1.1] tracking-tight"
          >
            Turn user consent into
            <span className="block mt-2 bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              verifiable proof
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl xl:text-2xl text-white/70 leading-relaxed max-w-2xl"
          >
            Privacy-first SDK that lets AI companies collect, anchor, and verify user consents on the blockchain. 
            <span className="text-white font-semibold"> Integrate in under 5 minutes.</span>
          </motion.p>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center gap-6"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-sm text-white/60">Sub-200ms latency</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-400" />
              <span className="text-sm text-white/60">CCPA & GDPR compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-sm text-white/60">10M+ consents verified</span>
            </div>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap items-center gap-4"
          >
            <Link
              to="/signup"
              className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold text-lg hover:shadow-2xl hover:shadow-violet-500/50 transition-all"
            >
              <span>Start Building Free</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-white font-semibold text-lg hover:bg-white/10 transition-all">
              <Play className="w-5 h-5" />
              <span>Watch Demo</span>
            </button>
          </motion.div>

          {/* Code Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-12 p-6 rounded-2xl bg-[#1a1a2e]/80 backdrop-blur-xl border border-white/10"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              </div>
              <span className="text-xs text-white/40 ml-2">Quick Start</span>
            </div>
            <pre className="text-sm leading-relaxed">
              <code>
                <span className="text-purple-400">import</span> <span className="text-white">{'{'}</span> <span className="text-blue-400">Tracebase</span> <span className="text-white">{'}'}</span> <span className="text-purple-400">from</span> <span className="text-green-400">'@tracebase/sdk'</span><span className="text-white">;</span>
                {'\n\n'}
                <span className="text-blue-400">Tracebase</span><span className="text-white">.</span><span className="text-yellow-400">init</span><span className="text-white">(</span><span className="text-green-400">'tb_live_...'</span><span className="text-white">);</span>
                {'\n'}
                <span className="text-purple-400">const</span> <span className="text-blue-400">consent</span> <span className="text-purple-400">=</span> <span className="text-purple-400">await</span> <span className="text-blue-400">Tracebase</span><span className="text-white">.</span><span className="text-yellow-400">recordConsent</span><span className="text-white">(</span><span className="text-green-400">'user-123'</span><span className="text-white">);</span>
              </code>
            </pre>
          </motion.div>
        </div>

        {/* Right: 3D Visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative h-[600px] rounded-3xl overflow-hidden"
        >
          <Suspense
            fallback={
              <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 via-purple-900/20 to-pink-900/20 backdrop-blur-xl border border-white/10 rounded-3xl flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="w-32 h-32 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center animate-pulse">
                    <Shield className="w-16 h-16 text-white" />
                  </div>
                  <p className="text-white/50 text-sm">Loading 3D visualization...</p>
                </div>
              </div>
            }
          >
            <BlockchainVisualization3D />
          </Suspense>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        style={{ opacity }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 z-10"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-xs text-white/40">Scroll to explore</span>
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="w-1.5 h-1.5 rounded-full bg-white/40"
            ></motion.div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default ProductHero;

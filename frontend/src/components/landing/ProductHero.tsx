import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useEffect, useState, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Play, Sparkles, Shield, Zap, ArrowRight, Check } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { useSpring, animated } from '@react-spring/three';
import type { Mesh } from 'three';

// Layer data for 3D visualization
const layers = [
  {
    id: 'blockchain',
    label: 'midnight blockchain',
    color: '#7c3aed',
    position: [0, -2.5, 0] as [number, number, number],
    metrics: { primary: '1.2k anchors/day', secondary: '99.99% uptime' }
  },
  {
    id: 'anchoring',
    label: 'merkle batching',
    color: '#8b5cf6',
    position: [0, -0.8, 0] as [number, number, number],
    metrics: { primary: '15min batching', secondary: '256 consents/batch' }
  },
  {
    id: 'api',
    label: 'core api',
    color: '#a855f7',
    position: [0, 0.8, 0] as [number, number, number],
    metrics: { primary: '3.2k req/sec', secondary: '178ms p95 latency' }
  },
  {
    id: 'sdk',
    label: 'client sdk',
    color: '#c084fc',
    position: [0, 2.5, 0] as [number, number, number],
    metrics: { primary: '150+ integrations', secondary: '5ms overhead' }
  }
];

// Layer cylinder component
const LayerCylinder = ({ layer, index }: { layer: typeof layers[0], index: number }) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<Mesh>(null);

  const { scale, emissiveIntensity } = useSpring({
    scale: hovered ? 1.1 : 1,
    emissiveIntensity: hovered ? 0.4 : 0.1,
    config: { mass: 1, tension: 180, friction: 12 }
  });

  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      const offset = index * 0.5;
      meshRef.current.position.y = layer.position[1] + Math.sin(time + offset) * 0.05;
      meshRef.current.rotation.y = Math.sin(time * 0.3 + offset) * 0.02;
    }
  });

  return (
    <group>
      <animated.mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={scale}
        position={layer.position}
      >
        <cylinderGeometry args={[2, 2, 0.4, 32]} />
        <animated.meshStandardMaterial
          color={layer.color}
          metalness={0.8}
          roughness={0.2}
          emissive={layer.color}
          emissiveIntensity={emissiveIntensity}
          transparent
          opacity={0.9}
        />
      </animated.mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={layer.position}>
        <torusGeometry args={[2, 0.02, 16, 100]} />
        <meshBasicMaterial color={layer.color} transparent opacity={0.6} />
      </mesh>

      <Html
        position={[layer.position[0] + 3, layer.position[1], layer.position[2]]}
        distanceFactor={8}
        style={{
          transition: 'all 0.3s',
          opacity: hovered ? 1 : 0.8,
          pointerEvents: 'none'
        }}
      >
        <div
          className="px-3 py-2 rounded-lg backdrop-blur-xl border"
          style={{
            background: 'rgba(15, 15, 20, 0.8)',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            minWidth: '160px'
          }}
        >
          <div className="text-violet-300 text-xs mb-1">
            {layer.label}
          </div>
          <div className="text-white text-xs font-semibold">
            {layer.metrics.primary}
          </div>
        </div>
      </Html>
    </group>
  );
};

// 3D Scene
const LayeredScene = () => {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#a855f7" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#7c3aed" />
      <spotLight
        position={[0, 10, 0]}
        angle={0.5}
        penumbra={1}
        intensity={1}
        color="#8b5cf6"
      />
      {layers.map((layer, index) => (
        <LayerCylinder key={layer.id} layer={layer} index={index} />
      ))}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.5}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2}
      />
    </>
  );
};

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
    <section ref={containerRef} className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-[#0a0a0f] py-16">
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
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold text-white">tracebase</span>
          </Link>

          <div className="flex items-center gap-8">
            <a href="#features" className="text-gray-400 hover:text-white transition-colors text-sm">
              features
            </a>
            <a href="#docs" className="text-gray-400 hover:text-white transition-colors text-sm">
              docs
            </a>
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg text-gray-300 text-sm hover:text-white transition-colors"
            >
              login
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors"
            >
              get started
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero Content - Split Layout */}
      <motion.div
        style={{ opacity, y }}
        className="relative z-10 w-full max-w-[1400px] mx-auto px-6 grid lg:grid-cols-2 gap-10 items-center"
      >
        {/* Left: Copy */}
        <div className="space-y-5">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10"
          >
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm text-gray-400">
              blockchain-verified compliance
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl xl:text-6xl font-bold text-white leading-tight tracking-tight"
          >
            blockchain-verified consent
            <span className="block mt-2 bg-gradient-to-r from-violet-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              for ai companies
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-400 leading-relaxed max-w-xl"
          >
            privacy-first sdk for collecting, anchoring, and verifying user consents on-chain. 
            <span className="text-white"> integrate in 5 minutes.</span>
          </motion.p>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center gap-6"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
              <span className="text-sm text-gray-500">sub-200ms latency</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-sm text-gray-500">ccpa & gdpr compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-violet-400" />
              <span className="text-sm text-gray-500">10m+ consents verified</span>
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
              to="/login"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
            >
              <span>start building</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <button className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors">
              <Play className="w-4 h-4" />
              <span>watch demo</span>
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
          className="relative h-[500px] rounded-2xl overflow-hidden"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(99, 102, 241, 0.05) 0%, rgba(10, 10, 15, 0.95) 70%)'
          }}
        >
          <Canvas
            camera={{ position: [6, 2, 6], fov: 50 }}
            gl={{ antialias: true, alpha: true }}
            dpr={[1, 2]}
          >
            <Suspense fallback={null}>
              <LayeredScene />
            </Suspense>
          </Canvas>

          {/* Stats overlay */}
          <div className="absolute bottom-4 left-4 right-4 grid grid-cols-3 gap-2">
            <div className="p-2 rounded-lg bg-black/40 backdrop-blur-xl border border-white/10">
              <div className="text-xs text-gray-500">anchored</div>
              <div className="text-lg font-bold text-white">10m+</div>
            </div>
            <div className="p-2 rounded-lg bg-black/40 backdrop-blur-xl border border-white/10">
              <div className="text-xs text-gray-500">latency</div>
              <div className="text-lg font-bold text-white">&lt;15min</div>
            </div>
            <div className="p-2 rounded-lg bg-black/40 backdrop-blur-xl border border-white/10">
              <div className="text-xs text-gray-500">verified</div>
              <div className="text-lg font-bold text-white">100%</div>
            </div>
          </div>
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

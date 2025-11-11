import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { motion } from 'framer-motion';
import { Suspense, useState, useRef } from 'react';
import { useSpring, animated } from '@react-spring/three';
import type { Mesh } from 'three';

interface LayerData {
  id: string;
  label: string;
  color: string;
  position: [number, number, number];
  metrics: {
    primary: string;
    secondary: string;
  };
}

const layers: LayerData[] = [
  {
    id: 'blockchain',
    label: 'Midnight Blockchain',
    color: '#7c3aed',
    position: [0, -3, 0],
    metrics: { primary: '1.2K anchors/day', secondary: '99.99% uptime' }
  },
  {
    id: 'anchoring',
    label: 'Merkle Batching',
    color: '#8b5cf6',
    position: [0, -1, 0],
    metrics: { primary: '15min batching', secondary: '256 consents/batch' }
  },
  {
    id: 'api',
    label: 'Core API',
    color: '#a855f7',
    position: [0, 1, 0],
    metrics: { primary: '3.2K req/sec', secondary: '178ms p95 latency' }
  },
  {
    id: 'sdk',
    label: 'Client SDK',
    color: '#c084fc',
    position: [0, 3, 0],
    metrics: { primary: '150+ integrations', secondary: '5ms overhead' }
  }
];

interface LayerCylinderProps {
  layer: LayerData;
  index: number;
}

const LayerCylinder = ({ layer, index }: LayerCylinderProps) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<Mesh>(null);

  // Spring-based hover scale animation
  const { scale, emissiveIntensity } = useSpring({
    scale: hovered ? 1.1 : 1,
    emissiveIntensity: hovered ? 0.4 : 0.1,
    config: { mass: 1, tension: 180, friction: 12 }
  });

  // Gentle floating oscillation
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      const offset = index * 0.5; // Phase offset for each layer
      meshRef.current.position.y = layer.position[1] + Math.sin(time + offset) * 0.05;
      meshRef.current.rotation.y = Math.sin(time * 0.3 + offset) * 0.02;
    }
  });

  return (
    <group>
      {/* Cylinder mesh with spring physics */}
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

      {/* Glowing ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={layer.position}>
        <torusGeometry args={[2, 0.02, 16, 100]} />
        <meshBasicMaterial color={layer.color} transparent opacity={0.6} />
      </mesh>

      {/* Floating metric card */}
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
          className="px-4 py-3 rounded-xl backdrop-blur-xl border"
          style={{
            background: 'rgba(15, 15, 20, 0.8)',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            minWidth: '180px',
            boxShadow: hovered ? '0 8px 32px rgba(139, 92, 246, 0.4)' : '0 4px 16px rgba(0, 0, 0, 0.4)'
          }}
        >
          <div className="text-violet-300 text-xs font-medium mb-2 uppercase tracking-wider">
            {layer.label}
          </div>
          <div className="text-white text-sm font-semibold mb-1">
            {layer.metrics.primary}
          </div>
          <div className="text-gray-400 text-xs">
            {layer.metrics.secondary}
          </div>
        </div>
      </Html>

      {/* Connecting particles (only if not the top layer) */}
      {index < layers.length - 1 && (
        <Particles fromY={layer.position[1] + 0.2} toY={layers[index + 1].position[1] - 0.2} />
      )}
    </group>
  );
};

interface ParticlesProps {
  fromY: number;
  toY: number;
}

const Particles = ({ fromY, toY }: ParticlesProps) => {
  const particleCount = 20;
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const progress = i / particleCount;
    const angle = progress * Math.PI * 2 + Math.random() * 0.5;
    const radius = 1.5 + Math.random() * 0.5;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = fromY + (toY - fromY) * progress + Math.random() * 0.3;
    
    return { x, y, z, delay: i * 0.05 };
  });

  return (
    <group>
      {particles.map((particle, i) => (
        <mesh key={i} position={[particle.x, particle.y, particle.z]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
};

const Scene = () => {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#a855f7" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#7c3aed" />
      <spotLight
        position={[0, 10, 0]}
        angle={0.5}
        penumbra={1}
        intensity={1}
        castShadow
        color="#8b5cf6"
      />

      {/* Layer cylinders */}
      {layers.map((layer, index) => (
        <LayerCylinder key={layer.id} layer={layer} index={index} />
      ))}

      {/* Camera controls */}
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

const LayeredInfrastructure = () => {
  return (
    <section className="relative py-32 overflow-hidden bg-[#0a0a0f]">
      <div className="max-w-[1920px] mx-auto px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block mb-6">
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-violet-500/10 border border-violet-500/20">
              <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              <span className="text-violet-300 text-sm font-medium tracking-wider uppercase">
                Infrastructure Stack
              </span>
            </div>
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-white via-violet-200 to-white bg-clip-text text-transparent">
              Layered for Reliability
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Multi-tier architecture ensuring high availability, fault tolerance,
            and seamless blockchain integration
          </p>
        </motion.div>

        {/* 3D Visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative h-[400px] md:h-[500px] lg:h-[600px] rounded-3xl overflow-hidden"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(139, 92, 246, 0.1) 0%, rgba(10, 10, 15, 0.95) 70%)'
          }}
        >
          <Canvas
            camera={{ position: [6, 2, 6], fov: 50 }}
            gl={{ antialias: true, alpha: true }}
            dpr={[1, 2]}
          >
            <Suspense fallback={null}>
              <Scene />
            </Suspense>
```
          </Canvas>

          {/* Interaction hint */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <svg className="w-4 h-4 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
              </svg>
              <span>Hover over layers to explore | Auto-rotating</span>
            </div>
          </div>
        </motion.div>

        {/* Feature highlights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {[
            {
              title: 'Zero Downtime',
              description: 'Multi-region deployment with automatic failover',
              metric: '99.99%'
            },
            {
              title: 'Auto-Scaling',
              description: 'Dynamic resource allocation based on traffic',
              metric: '10-1000x'
            },
            {
              title: 'Data Redundancy',
              description: 'Replicated across multiple availability zones',
              metric: '3x backup'
            },
            {
              title: 'Real-time Sync',
              description: 'Sub-second propagation across all layers',
              metric: '<500ms'
            }
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-gradient-to-br from-violet-500/5 to-transparent border border-violet-500/10 hover:border-violet-500/30 transition-colors duration-300"
            >
              <div className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent mb-2">
                {feature.metric}
              </div>
              <div className="text-white font-semibold mb-2">{feature.title}</div>
              <div className="text-sm text-gray-500">{feature.description}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default LayeredInfrastructure;

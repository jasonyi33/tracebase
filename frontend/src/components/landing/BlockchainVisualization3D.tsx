import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, MeshDistortMaterial, Sphere, Box, Line } from '@react-three/drei';
import { useRef, useState } from 'react';
import * as THREE from 'three';

// Blockchain node component
function BlockNode({ position, active = false }: { position: [number, number, number]; active?: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      
      if (active) {
        meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.1);
      }
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Box
        ref={meshRef}
        position={position}
        args={[1, 1, 1]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={active ? '#a855f7' : hovered ? '#8b5cf6' : '#6366f1'}
          emissive={active ? '#a855f7' : '#3b82f6'}
          emissiveIntensity={active ? 0.8 : hovered ? 0.5 : 0.2}
          metalness={0.8}
          roughness={0.2}
        />
      </Box>
    </Float>
  );
}

// Connection line between nodes
function Connection({ start, end }: { start: [number, number, number]; end: [number, number, number] }) {
  const points = [
    new THREE.Vector3(...start),
    new THREE.Vector3(...end),
  ];

  return (
    <Line
      points={points}
      color="#8b5cf6"
      lineWidth={2}
      opacity={0.6}
      transparent
    />
  );
}

// Floating data particles
function DataParticle({ path }: { path: [number, number, number][] }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ref.current && path.length > 1) {
      const t = (state.clock.elapsedTime * 0.5) % 1;
      const index = Math.floor(t * (path.length - 1));
      const nextIndex = Math.min(index + 1, path.length - 1);
      const localT = (t * (path.length - 1)) % 1;

      const current = path[index];
      const next = path[nextIndex];

      ref.current.position.x = current[0] + (next[0] - current[0]) * localT;
      ref.current.position.y = current[1] + (next[1] - current[1]) * localT;
      ref.current.position.z = current[2] + (next[2] - current[2]) * localT;
    }
  });

  return (
    <Sphere ref={ref} args={[0.1, 16, 16]}>
      <meshBasicMaterial color="#a855f7" />
    </Sphere>
  );
}

// Merkle tree visualization
function MerkleTree() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
    }
  });

  // Merkle tree structure: 4 leaf nodes -> 2 intermediate -> 1 root
  const leafPositions: [number, number, number][] = [
    [-2, -2, 0],
    [-0.7, -2, 0],
    [0.7, -2, 0],
    [2, -2, 0],
  ];

  const intermediatePositions: [number, number, number][] = [
    [-1.35, 0, 0],
    [1.35, 0, 0],
  ];

  const rootPosition: [number, number, number] = [0, 2, 0];

  return (
    <group ref={groupRef}>
      {/* Leaf nodes */}
      {leafPositions.map((pos, i) => (
        <BlockNode key={`leaf-${i}`} position={pos} active={i === 0} />
      ))}

      {/* Intermediate nodes */}
      {intermediatePositions.map((pos, i) => (
        <BlockNode key={`inter-${i}`} position={pos} />
      ))}

      {/* Root node */}
      <BlockNode position={rootPosition} active />

      {/* Connections from leaves to intermediate */}
      <Connection start={leafPositions[0]} end={intermediatePositions[0]} />
      <Connection start={leafPositions[1]} end={intermediatePositions[0]} />
      <Connection start={leafPositions[2]} end={intermediatePositions[1]} />
      <Connection start={leafPositions[3]} end={intermediatePositions[1]} />

      {/* Connections from intermediate to root */}
      <Connection start={intermediatePositions[0]} end={rootPosition} />
      <Connection start={intermediatePositions[1]} end={rootPosition} />

      {/* Animated data particles */}
      <DataParticle path={[leafPositions[0], intermediatePositions[0], rootPosition]} />
      <DataParticle path={[leafPositions[2], intermediatePositions[1], rootPosition]} />
    </group>
  );
}

// Main 3D scene component
function BlockchainScene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#a855f7" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#6366f1" />
      <spotLight position={[0, 10, 0]} angle={0.3} penumbra={1} intensity={1} color="#8b5cf6" />

      <MerkleTree />

      {/* Background sphere with distortion */}
      <Sphere args={[15, 64, 64]} position={[0, 0, -10]}>
        <MeshDistortMaterial
          color="#1a1a2e"
          attach="material"
          distort={0.3}
          speed={2}
          roughness={0.8}
        />
      </Sphere>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.5}
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={Math.PI / 2}
      />
    </>
  );
}

// Main component export
const BlockchainVisualization3D = () => {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
        <BlockchainScene />
      </Canvas>
      
      {/* Info overlay */}
      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-black/40 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-white mb-1">10M+</div>
              <div className="text-xs text-white/60">Consents Anchored</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-1">&lt;15min</div>
              <div className="text-xs text-white/60">Blockchain Latency</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-1">100%</div>
              <div className="text-xs text-white/60">Cryptographically Verified</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlockchainVisualization3D;

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

const MidnightStarsBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const updateCanvasSize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      
      ctx.scale(dpr, dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Generate stars
    const generateStars = () => {
      const stars: Star[] = [];
      const numStars = 200; // More stars for better effect

      for (let i = 0; i < numStars; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.5 + 0.5, // Size between 0.5 and 2
          opacity: Math.random() * 0.4 + 0.2, // More visible: 0.2 to 0.6
          twinkleSpeed: Math.random() * 0.003 + 0.001, // Faster twinkling
          twinkleOffset: Math.random() * Math.PI * 2,
        });
      }

      return stars;
    };

    starsRef.current = generateStars();

    // Shooting stars
    interface ShootingStar {
      x: number;
      y: number;
      length: number;
      speed: number;
      opacity: number;
      angle: number;
    }

    const shootingStars: ShootingStar[] = [];
    
    const createShootingStar = () => {
      shootingStars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.5, // Top half of screen
        length: Math.random() * 60 + 40,
        speed: Math.random() * 2.5 + 2,
        opacity: 0.6, // More visible
        angle: Math.random() * Math.PI / 6 + Math.PI / 4,
      });
    };

    // Create shooting stars more frequently - 1-2 visible at a time
    const shootingStarInterval = setInterval(() => {
      if (Math.random() > 0.7) { // 30% chance
        createShootingStar();
      }
    }, 3000);

    // Animation loop
    let time = 0;
    const animate = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      time += 1;

      // Draw stars with gentle twinkling effect
      starsRef.current.forEach((star) => {
        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
        const currentOpacity = star.opacity + twinkle * 0.12; // Gentle twinkle

        ctx.beginPath();
        ctx.arc(star.x / window.devicePixelRatio, star.y / window.devicePixelRatio, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, Math.min(1, currentOpacity))})`;
        ctx.fill();

        // Add very subtle glow for slightly larger stars
        if (star.size > 1) {
          ctx.beginPath();
          ctx.arc(star.x / window.devicePixelRatio, star.y / window.devicePixelRatio, star.size + 1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(200, 200, 255, ${currentOpacity * 0.15})`;
          ctx.fill();
        }
      });

      // Draw and update shooting stars
      shootingStars.forEach((star, index) => {
        // Draw shooting star trail
        const gradient = ctx.createLinearGradient(
          star.x / window.devicePixelRatio,
          star.y / window.devicePixelRatio,
          (star.x - Math.cos(star.angle) * star.length) / window.devicePixelRatio,
          (star.y - Math.sin(star.angle) * star.length) / window.devicePixelRatio
        );

        gradient.addColorStop(0, `rgba(255, 255, 255, ${star.opacity})`);
        gradient.addColorStop(0.5, `rgba(200, 220, 255, ${star.opacity * 0.5})`);
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.beginPath();
        ctx.moveTo(star.x / window.devicePixelRatio, star.y / window.devicePixelRatio);
        ctx.lineTo(
          (star.x - Math.cos(star.angle) * star.length) / window.devicePixelRatio,
          (star.y - Math.sin(star.angle) * star.length) / window.devicePixelRatio
        );
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Update shooting star position
        star.x += Math.cos(star.angle) * star.speed;
        star.y += Math.sin(star.angle) * star.speed;
        star.opacity -= 0.01;

        // Remove if off screen or faded
        if (star.opacity <= 0 || star.x > rect.width || star.y > rect.height) {
          shootingStars.splice(index, 1);
        }
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      clearInterval(shootingStarInterval);
    };
  }, []);

  return (
    <>
      {/* Base dark background with slight purple tint */}
      <div
        className="fixed inset-0 z-0"
        style={{
          background: 'linear-gradient(180deg, #0a0a1f 0%, #0a0a0f 50%, #050510 100%)'
        }}
      />

      {/* Animated stars canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Large vibrant gradient orbs distributed throughout the page - matching hero section */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Top area - most vibrant to match hero */}
        <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-violet-600/30 blur-[140px] rounded-full"></div>
        <div className="absolute top-1/2 right-1/4 w-[900px] h-[900px] bg-purple-600/25 blur-[160px] rounded-full"></div>
        <div className="absolute top-1/3 left-1/3 w-[700px] h-[700px] bg-blue-600/20 blur-[130px] rounded-full"></div>

        {/* Middle area - maintain purple presence */}
        <div className="absolute top-1/2 right-0 w-[600px] h-[600px] bg-violet-500/25 blur-[120px] rounded-full"></div>
        <div className="absolute top-1/2 left-0 w-[650px] h-[650px] bg-purple-500/22 blur-[130px] rounded-full"></div>

        {/* Bottom area - keep consistent gradient */}
        <div className="absolute bottom-1/4 left-1/3 w-[750px] h-[750px] bg-purple-600/28 blur-[140px] rounded-full"></div>
        <div className="absolute bottom-0 right-1/4 w-[800px] h-[800px] bg-violet-600/26 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-1/3 left-1/4 w-[650px] h-[650px] bg-indigo-600/20 blur-[120px] rounded-full"></div>
      </div>

      {/* Animated overlay for depth and movement */}
      <motion.div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 100% 100% at 50% 50%, rgba(139, 92, 246, 0.08) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.06, 1],
          opacity: [0.6, 0.8, 0.6],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: [0.4, 0.0, 0.2, 1],
        }}
      />

      {/* Additional purple wash for consistency */}
      <motion.div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 30% 40%, rgba(168, 85, 247, 0.12) 0%, transparent 50%)',
        }}
        animate={{
          opacity: [0.5, 0.7, 0.5],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </>
  );
};

export default MidnightStarsBackground;

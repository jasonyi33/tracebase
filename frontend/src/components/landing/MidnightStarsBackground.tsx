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
      {/* Base gradient - exact same as dashboard */}
      <div className="fixed inset-0 z-0 bg-gradient-to-br from-[#0a0a0f] via-[#0f0f1a] to-[#0a0a0f]" />

      {/* Animated stars canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Subtle grid pattern - same as dashboard */}
      <div 
        className="fixed inset-0 z-0 opacity-[0.02] pointer-events-none" 
        style={{
          backgroundImage: `linear-gradient(rgba(147, 51, 234, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(147, 51, 234, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}
      />

      {/* Subtle animated overlay for depth */}
      <motion.div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 100% 100% at 50% 50%, rgba(139, 92, 246, 0.03) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.05, 1],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: [0.4, 0.0, 0.2, 1],
        }}
      />
    </>
  );
};

export default MidnightStarsBackground;

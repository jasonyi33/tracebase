import { useEffect, useRef, useState } from 'react';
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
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
          size: Math.random() * 1.2 + 0.4, // Slightly smaller: 0.4 to 1.6
          opacity: Math.random() * 0.25 + 0.15, // Dimmer base: 0.15 to 0.4
          twinkleSpeed: Math.random() * 0.05 + 0.02, // Faster for visible twinkle
          twinkleOffset: Math.random() * Math.PI * 2, // Random phase offset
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

      // Draw stars with beautiful twinkling effect
      starsRef.current.forEach((star) => {
        // Create smooth twinkling using sine wave
        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
        // Add secondary slower twinkle for more complex pattern
        const slowTwinkle = Math.sin(time * star.twinkleSpeed * 0.3 + star.twinkleOffset * 1.5);
        const currentOpacity = star.opacity + (twinkle * 0.2) + (slowTwinkle * 0.15); // Noticeable twinkle range

        ctx.beginPath();
        ctx.arc(star.x / window.devicePixelRatio, star.y / window.devicePixelRatio, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.05, Math.min(0.8, currentOpacity))})`;
        ctx.fill();

        // Add subtle glow that pulses with twinkle for larger stars
        if (star.size > 0.9) {
          const glowIntensity = Math.max(0, Math.min(0.3, currentOpacity * 0.5));
          ctx.beginPath();
          ctx.arc(star.x / window.devicePixelRatio, star.y / window.devicePixelRatio, star.size + 1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(200, 210, 230, ${glowIntensity})`;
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
        animationFrameRef.current = null;
      }
      clearInterval(shootingStarInterval);
      // Clear stars on unmount
      starsRef.current = [];
    };
  }, [mounted]);

  return (
    <>
      {/* Subtle gradient background */}
      <div
        className="fixed inset-0 z-0"
        style={{
          background: 'radial-gradient(ellipse at top, rgba(99, 102, 241, 0.08) 0%, rgba(10, 10, 15, 1) 50%, rgba(10, 10, 15, 1) 100%)',
        }}
      />

      {/* Animated stars canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Subtle moving nebula effect */}
      <motion.div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 20% 30%, rgba(139, 92, 246, 0.04) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(99, 102, 241, 0.03) 0%, transparent 50%)',
        }}
        animate={{
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Additional subtle glow */}
      <motion.div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, rgba(168, 85, 247, 0.02) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.3, 0.5, 0.3],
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

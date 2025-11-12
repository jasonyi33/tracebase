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
      const numStars = 150; // Good balance of stars

      for (let i = 0; i < numStars; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1 + 0.4, // Size between 0.4 and 1.4
          opacity: Math.random() * 0.25 + 0.15, // Visible but subtle: 0.15 to 0.4
          twinkleSpeed: Math.random() * 0.0015 + 0.0008,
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

    // Create shooting stars occasionally
    const shootingStarInterval = setInterval(() => {
      if (Math.random() > 0.85) { // 15% chance - occasional
        createShootingStar();
      }
    }, 4000);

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

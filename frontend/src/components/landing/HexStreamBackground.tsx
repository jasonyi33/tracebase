import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface HexChar {
  x: number;
  y: number;
  char: string;
  speed: number;
  opacity: number;
}

const HexStreamBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress } = useScroll();
  
  // Slow parallax for deep background layer (0.3x speed)
  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrame: number;
    const hexChars = '0123456789ABCDEF';
    const streams: HexChar[] = [];
    const numberOfStreams = 40;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize streams
    for (let i = 0; i < numberOfStreams; i++) {
      streams.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        char: hexChars[Math.floor(Math.random() * hexChars.length)],
        speed: 0.5 + Math.random() * 2,
        opacity: Math.random() * 0.5,
      });
    }

    const animate = () => {
      // Fade effect instead of complete clear
      ctx.fillStyle = 'rgba(10, 10, 15, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw and update each hex character
      streams.forEach((stream) => {
        ctx.font = '14px monospace';
        ctx.fillStyle = `rgba(139, 92, 246, ${stream.opacity})`;
        ctx.fillText(stream.char, stream.x, stream.y);

        // Update position
        stream.y += stream.speed;

        // Reset if off screen
        if (stream.y > canvas.height) {
          stream.y = -20;
          stream.x = Math.random() * canvas.width;
          stream.char = hexChars[Math.floor(Math.random() * hexChars.length)];
        }

        // Occasionally change character
        if (Math.random() < 0.01) {
          stream.char = hexChars[Math.floor(Math.random() * hexChars.length)];
        }
      });

      animationFrame = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <motion.canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-30"
      style={{ mixBlendMode: 'screen', y }}
    />
  );
};

export default HexStreamBackground;

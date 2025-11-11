import { motion, useScroll, useSpring } from 'framer-motion';

const ScrollProgressIndicator = () => {
  const { scrollYProgress } = useScroll();
  
  // Add spring physics for smooth animation
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-gray-900/50">
      <motion.div
        className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500"
        style={{ scaleX, transformOrigin: '0%' }}
      />
    </div>
  );
};

export default ScrollProgressIndicator;

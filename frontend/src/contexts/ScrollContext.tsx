import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useScroll, useTransform, MotionValue } from 'framer-motion';

interface ScrollContextValue {
  scrollYProgress: MotionValue<number>;
  createParallax: (speed: number) => MotionValue<number>;
}

const ScrollContext = createContext<ScrollContextValue | null>(null);

export const useScrollParallax = () => {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScrollParallax must be used within ScrollProvider');
  }
  return context;
};

interface ScrollProviderProps {
  children: ReactNode;
}

export const ScrollProvider = ({ children }: ScrollProviderProps) => {
  const { scrollYProgress } = useScroll();

  const createParallax = (speed: number): MotionValue<number> => {
    // Transform scroll progress to Y translation
    // Speed: 0.3 = slower (background), 1.0 = normal, 1.3 = faster (foreground)
    const maxDistance = 300; // Maximum pixel movement
    return useTransform(
      scrollYProgress,
      [0, 1],
      [0, -maxDistance * speed]
    );
  };

  return (
    <ScrollContext.Provider value={{ scrollYProgress, createParallax }}>
      {children}
    </ScrollContext.Provider>
  );
};

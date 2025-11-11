import { lazy, Suspense } from 'react';
import ParticleBackground from '../components/landing/ParticleBackground';
import SocialProof from '../components/landing/SocialProof';
import FinalCTA from '../components/landing/FinalCTA';
import NewFooter from '../components/landing/NewFooter';

// Lazy load heavy components for better performance
const AdvancedHero = lazy(() => import('../components/landing/AdvancedHero'));
const ThreeDFeatureCards = lazy(() => import('../components/landing/ThreeDFeatureCards'));
const ArchitectureDiagram = lazy(() => import('../components/landing/ArchitectureDiagram'));
const InteractiveCodeEditor = lazy(() => import('../components/landing/InteractiveCodeEditor'));
const AnimatedMetrics = lazy(() => import('../components/landing/AnimatedMetrics'));

// Loading fallback component
const LoadingSection = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin"></div>
      <p className="text-white/50 text-sm">Loading...</p>
    </div>
  </div>
);

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#0a0a0f] overflow-x-hidden relative">
      <ParticleBackground />
      <div className="relative z-10">
        <Suspense fallback={<LoadingSection />}>
          <AdvancedHero />
        </Suspense>
        
        <Suspense fallback={<LoadingSection />}>
          <ThreeDFeatureCards />
        </Suspense>
        
        <Suspense fallback={<LoadingSection />}>
          <ArchitectureDiagram />
        </Suspense>
        
        <Suspense fallback={<LoadingSection />}>
          <InteractiveCodeEditor />
        </Suspense>
        
        <Suspense fallback={<LoadingSection />}>
          <AnimatedMetrics />
        </Suspense>
        
        <SocialProof />
        <FinalCTA />
        <NewFooter />
      </div>
    </div>
  );
};

export default LandingPage;

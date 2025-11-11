import { lazy, Suspense } from 'react';
import HexStreamBackground from '../components/landing/HexStreamBackground';
import SocialProof from '../components/landing/SocialProof';
import FinalCTA from '../components/landing/FinalCTA';
import NewFooter from '../components/landing/NewFooter';
import ScrollProgressIndicator from '../components/common/ScrollProgressIndicator';
import { ScrollProvider } from '../contexts/ScrollContext';

// Lazy load heavy components for better performance
const ProductHero = lazy(() => import('../components/landing/ProductHero'));
const LiveDataFlowDiagram = lazy(() => import('../components/landing/LiveDataFlowDiagram'));
const IsometricArchitecture = lazy(() => import('../components/landing/IsometricArchitecture'));
const LayeredInfrastructure = lazy(() => import('../components/landing/LayeredInfrastructure'));
const FloatingMetrics = lazy(() => import('../components/landing/FloatingMetrics'));
const ThreeDFeatureCards = lazy(() => import('../components/landing/ThreeDFeatureCards'));
const ComparisonSection = lazy(() => import('../components/landing/ComparisonSection'));
const InteractiveCodeEditor = lazy(() => import('../components/landing/InteractiveCodeEditor'));
const AnimatedMetrics = lazy(() => import('../components/landing/AnimatedMetrics'));

// Loading fallback component
const LoadingSection = () => (
  <div className="min-h-[400px] flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin"></div>
      <p className="text-white/50 text-sm">Loading...</p>
    </div>
  </div>
);

const LandingPage = () => {
  return (
    <ScrollProvider>
      <div className="min-h-screen bg-[#0a0a0f] overflow-x-hidden relative">
        {/* Scroll progress indicator */}
        <ScrollProgressIndicator />
        
        {/* Hex stream background for cryptographic signature */}
        <HexStreamBackground />
        
        <div className="relative z-10">
          {/* New product-focused hero with split layout */}
          <Suspense fallback={<LoadingSection />}>
            <ProductHero />
          </Suspense>
          
          {/* Live animated data flow diagram */}
          <Suspense fallback={<LoadingSection />}>
            <LiveDataFlowDiagram />
          </Suspense>
          
          {/* Isometric architecture diagram */}
          <Suspense fallback={<LoadingSection />}>
            <IsometricArchitecture />
          </Suspense>
          
          {/* Layered 3D infrastructure */}
        <Suspense fallback={<LoadingSection />}>
          <LayeredInfrastructure />
        </Suspense>
        
        {/* Floating metrics dashboard */}
        <Suspense fallback={<LoadingSection />}>
          <FloatingMetrics />
        </Suspense>
        
        {/* 3D feature cards */}
        <Suspense fallback={<LoadingSection />}>
          <ThreeDFeatureCards />
        </Suspense>
        
        {/* Comparison vs competitors */}
        <Suspense fallback={<LoadingSection />}>
          <ComparisonSection />
        </Suspense>
        
        {/* Interactive code editor */}
        <Suspense fallback={<LoadingSection />}>
          <InteractiveCodeEditor />
        </Suspense>
        
        {/* Animated metrics */}
        <Suspense fallback={<LoadingSection />}>
          <AnimatedMetrics />
        </Suspense>
        
        {/* Social proof/testimonials */}
        <SocialProof />
        
        {/* Final CTA */}
        <FinalCTA />
        
        {/* Footer */}
        <NewFooter />
      </div>
    </div>
    </ScrollProvider>
  );
};

export default LandingPage;

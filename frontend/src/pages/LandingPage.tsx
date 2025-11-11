import { lazy, Suspense } from 'react';
import MidnightStarsBackground from '../components/landing/MidnightStarsBackground';
import SocialProof from '../components/landing/SocialProof';
import FinalCTA from '../components/landing/FinalCTA';
import NewFooter from '../components/landing/NewFooter';
import ScrollProgressIndicator from '../components/common/ScrollProgressIndicator';
import { ScrollProvider } from '../contexts/ScrollContext';

// Lazy load heavy components for better performance
const ProductHero = lazy(() => import('../components/landing/ProductHero'));
const LiveDataFlowDiagram = lazy(() => import('../components/landing/LiveDataFlowDiagram'));
const FloatingMetrics = lazy(() => import('../components/landing/FloatingMetrics'));
const ThreeDFeatureCards = lazy(() => import('../components/landing/ThreeDFeatureCards'));
const ComparisonSection = lazy(() => import('../components/landing/ComparisonSection'));
const InteractiveCodeEditor = lazy(() => import('../components/landing/InteractiveCodeEditor'));

// New advanced components for enhanced complexity
const AdvancedArchitecture = lazy(() => import('../components/landing/AdvancedArchitecture'));
const DetailedHowItWorks = lazy(() => import('../components/landing/DetailedHowItWorks'));
const InfrastructureVisualization = lazy(() => import('../components/landing/InfrastructureVisualization'));
const RealTimeMetricsDashboard = lazy(() => import('../components/landing/RealTimeMetricsDashboard'));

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
      <div className="min-h-screen overflow-x-hidden relative">
        {/* Scroll progress indicator */}
        <ScrollProgressIndicator />

        {/* Midnight stars animated background - visible behind all content */}
        <MidnightStarsBackground />

        <div className="relative z-10">
          {/* New product-focused hero with split layout */}
          <Suspense fallback={<LoadingSection />}>
            <ProductHero />
          </Suspense>
          
          {/* Live animated data flow diagram */}
          <Suspense fallback={<LoadingSection />}>
            <LiveDataFlowDiagram />
          </Suspense>

        {/* Floating metrics dashboard */}
          <Suspense fallback={<LoadingSection />}>
            <FloatingMetrics />
          </Suspense>

          {/* NEW: Advanced multi-layer architecture diagram */}
          <Suspense fallback={<LoadingSection />}>
            <AdvancedArchitecture />
          </Suspense>

          {/* NEW: Detailed isometric flow diagram */}
          <Suspense fallback={<LoadingSection />}>
            <DetailedHowItWorks />
          </Suspense>

          {/* 3D feature cards */}
        <Suspense fallback={<LoadingSection />}>
          <ThreeDFeatureCards />
        </Suspense>

          {/* NEW: Real-time metrics dashboard */}
          <Suspense fallback={<LoadingSection />}>
            <RealTimeMetricsDashboard />
          </Suspense>

        {/* Comparison vs competitors */}
        <Suspense fallback={<LoadingSection />}>
          <ComparisonSection />
        </Suspense>

          {/* NEW: Multi-region infrastructure visualization */}
          <Suspense fallback={<LoadingSection />}>
            <InfrastructureVisualization />
          </Suspense>

        {/* Interactive code editor */}
        <Suspense fallback={<LoadingSection />}>
          <InteractiveCodeEditor />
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

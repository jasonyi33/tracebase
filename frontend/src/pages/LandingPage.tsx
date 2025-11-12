import { lazy, Suspense } from 'react';
import MidnightStarsBackground from '../components/landing/MidnightStarsBackground';
import SocialProof from '../components/landing/SocialProof';
import FinalCTA from '../components/landing/FinalCTA';
import NewFooter from '../components/landing/NewFooter';
import ScrollProgressIndicator from '../components/common/ScrollProgressIndicator';
import { ScrollProvider } from '../contexts/ScrollContext';

// Lazy load heavy components for better performance
const ProductHero = lazy(() => import('../components/landing/ProductHero'));
const ComparisonSection = lazy(() => import('../components/landing/ComparisonSection'));
const InteractiveCodeEditor = lazy(() => import('../components/landing/InteractiveCodeEditor'));

// Advanced technical components for enhanced complexity
const DetailedHowItWorks = lazy(() => import('../components/landing/DetailedHowItWorks'));
const InfrastructureVisualization = lazy(() => import('../components/landing/InfrastructureVisualization'));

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
          {/* Hero Section */}
          <Suspense fallback={<LoadingSection />}>
            <ProductHero />
          </Suspense>

          {/* How It Works Section */}
          <section className="relative py-16 md:py-20">
            <div className="container mx-auto px-3 md:px-4 max-w-[1800px]">
              <Suspense fallback={<LoadingSection />}>
                <DetailedHowItWorks />
              </Suspense>
            </div>
          </section>

          {/* Comparison Section */}
          <section className="relative py-16 md:py-20 overflow-hidden">
            <div className="relative container mx-auto px-3 md:px-4 max-w-[1800px]">
              <Suspense fallback={<LoadingSection />}>
                <ComparisonSection />
              </Suspense>
            </div>
          </section>

          {/* Infrastructure Section */}
          <section className="relative py-16 md:py-20 overflow-hidden">
            <div className="relative container mx-auto px-3 md:px-4 max-w-[1900px]">
              <Suspense fallback={<LoadingSection />}>
                <InfrastructureVisualization />
              </Suspense>
            </div>
          </section>

          {/* Interactive Code Editor Section */}
          <section className="relative py-16 md:py-20">
            <div className="container mx-auto px-3 md:px-4 max-w-[1800px]">
              <Suspense fallback={<LoadingSection />}>
                <InteractiveCodeEditor />
              </Suspense>
            </div>
          </section>

          {/* Social Proof Section */}
          <section className="relative py-16 md:py-20">
            <div className="container mx-auto px-3 md:px-4 max-w-[1800px]">
              <SocialProof />
            </div>
          </section>

          {/* Final CTA Section */}
          <section className="relative py-16 md:py-20">
            <div className="container mx-auto px-3 md:px-4 max-w-[1700px]">
              <FinalCTA />
            </div>
          </section>

          {/* Footer */}
          <NewFooter />
        </div>
      </div>
    </ScrollProvider>
  );
};

export default LandingPage;

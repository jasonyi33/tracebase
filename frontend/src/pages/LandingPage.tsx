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
          <section className="relative py-24 md:py-32 bg-gradient-to-b from-transparent via-violet-950/10 to-transparent">
            <div className="container mx-auto px-4 md:px-6 max-w-[1600px]">
              <Suspense fallback={<LoadingSection />}>
                <DetailedHowItWorks />
              </Suspense>
            </div>
          </section>

          {/* Comparison Section - Full Width with Angled Background */}
          <section className="relative py-24 md:py-32 overflow-hidden">
            {/* Angled background accent */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-950/20 via-transparent to-fuchsia-950/10 -skew-y-3"></div>

            <div className="relative container mx-auto px-4 md:px-6 max-w-[1600px]">
              <Suspense fallback={<LoadingSection />}>
                <ComparisonSection />
              </Suspense>
            </div>
          </section>

          {/* Infrastructure Section - Full Width with Dramatic Background */}
          <section className="relative py-28 md:py-36 overflow-hidden">
            {/* Dramatic gradient background with glow effect */}
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-gradient-to-b from-violet-500/10 via-violet-500/5 to-transparent"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-500/5 rounded-full blur-3xl"></div>
              <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-fuchsia-500/5 rounded-full blur-3xl"></div>
            </div>

            <div className="relative container mx-auto px-4 md:px-6 max-w-[1700px]">
              <Suspense fallback={<LoadingSection />}>
                <InfrastructureVisualization />
              </Suspense>
            </div>
          </section>

          {/* Interactive Code Editor Section */}
          <section className="relative py-24 md:py-32 bg-gradient-to-b from-transparent via-fuchsia-950/10 to-transparent">
            <div className="container mx-auto px-4 md:px-6 max-w-[1600px]">
              <Suspense fallback={<LoadingSection />}>
                <InteractiveCodeEditor />
              </Suspense>
            </div>
          </section>

          {/* Social Proof Section */}
          <section className="relative py-24 md:py-32">
            <div className="container mx-auto px-4 md:px-6 max-w-[1600px]">
              <SocialProof />
            </div>
          </section>

          {/* Final CTA Section */}
          <section className="relative py-24 md:py-32">
            <div className="container mx-auto px-4 md:px-6 max-w-[1400px]">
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

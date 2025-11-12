import { lazy, Suspense } from 'react';
import MidnightStarsBackground from '../components/landing/MidnightStarsBackground';
import SocialProof from '../components/landing/SocialProof';
import FinalCTA from '../components/landing/FinalCTA';
import NewFooter from '../components/landing/NewFooter';
import ScrollProgressIndicator from '../components/common/ScrollProgressIndicator';
import AnimatedDivider from '../components/common/AnimatedDivider';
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
          {/* Hero section - full width with asymmetric content */}
          <section className="relative">
            <Suspense fallback={<LoadingSection />}>
              <ProductHero />
            </Suspense>
          </section>

          {/* Animated gradient divider */}
          <AnimatedDivider variant="gradient" />

          {/* How it works - full width with dramatic spacing */}
          <section className="relative py-16 lg:py-32">
            <div className="container mx-auto px-6 max-w-[1400px]">
              <Suspense fallback={<LoadingSection />}>
                <DetailedHowItWorks />
              </Suspense>
            </div>
          </section>

          {/* Diagonal divider transition */}
          <AnimatedDivider variant="diagonal" />

          {/* Comparison section - asymmetric grid with overlap */}
          <section className="relative py-16 lg:py-24 -mt-12">
            <div className="container mx-auto px-6 max-w-7xl">
              {/* Asymmetric container - offset to the right */}
              <div className="lg:ml-auto lg:max-w-[85%]">
                <Suspense fallback={<LoadingSection />}>
                  <ComparisonSection />
                </Suspense>
              </div>
            </div>
          </section>

          {/* Infrastructure visualization - asymmetric reverse (offset left) */}
          <section className="relative py-16 lg:py-24 -mt-8">
            <div className="container mx-auto px-6 max-w-7xl">
              {/* Asymmetric container - offset to the left */}
              <div className="lg:mr-auto lg:max-w-[85%]">
                <Suspense fallback={<LoadingSection />}>
                  <InfrastructureVisualization />
                </Suspense>
              </div>
            </div>
          </section>

          {/* Wave divider */}
          <AnimatedDivider variant="wave" />

          {/* Interactive code editor - full bleed section with gradient bg */}
          <section className="relative py-20 lg:py-40 bg-gradient-to-b from-transparent via-violet-500/5 to-transparent overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-20 right-[10%] w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
              <div className="absolute bottom-20 left-[10%] w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
            </div>
            <div className="container mx-auto px-6 max-w-[1400px] relative">
              <Suspense fallback={<LoadingSection />}>
                <InteractiveCodeEditor />
              </Suspense>
            </div>
          </section>

          {/* Diagonal divider for social proof */}
          <AnimatedDivider variant="diagonal" className="rotate-180" />

          {/* Social proof - offset grid layout */}
          <section className="relative py-16 lg:py-28">
            <div className="container mx-auto px-6 max-w-[1300px]">
              {/* Offset to right with decorative element */}
              <div className="relative">
                <div className="absolute -left-20 top-1/2 w-px h-64 bg-gradient-to-b from-transparent via-violet-500/30 to-transparent hidden lg:block" />
                <SocialProof />
              </div>
            </div>
          </section>

          {/* Gradient divider */}
          <AnimatedDivider variant="gradient" />

          {/* Final CTA - full bleed with asymmetric content */}
          <section className="relative py-20 lg:py-32 overflow-hidden">
            {/* Background decorative gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-violet-900/5 via-purple-900/10 to-transparent" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-3xl" />
            <div className="relative">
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

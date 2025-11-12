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
          {/* 1) Hero: Full-bleed immersive product story */}
          <Suspense fallback={<LoadingSection />}>
            <ProductHero />
          </Suspense>

          {/* 2) How It Works: Diagonal accent container */}
          <section className="relative py-20 md:py-28 pb-32 md:pb-40">
            <div className="absolute inset-0 -skew-y-2 bg-gradient-to-br from-violet-950/30 via-fuchsia-950/20 to-indigo-950/20 -z-10"></div>
            <div className="relative container mx-auto px-6 md:px-8">
              <Suspense fallback={<LoadingSection />}>
                <DetailedHowItWorks />
              </Suspense>
            </div>
          </section>

          {/* 3) Floating Comparison + Sticky Infrastructure: Overlapping with depth */}
          <section className="relative -mt-24 md:-mt-32 z-20 py-16 md:py-20">
            <div className="container mx-auto px-6 md:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
                {/* Left: Comparison table (elevated card with shadow) */}
                <div className="lg:col-span-7">
                  <div className="rounded-3xl bg-gradient-to-br from-[#1a1a2e]/90 to-[#16162a]/80 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-violet-500/20 p-6 md:p-8">
                    <Suspense fallback={<LoadingSection />}>
                      <ComparisonSection />
                    </Suspense>
                  </div>
                </div>

                {/* Right: Sticky infrastructure preview */}
                <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start h-fit">
                  <div className="rounded-2xl bg-gradient-to-br from-[#1a1a2e]/60 to-[#16162a]/40 backdrop-blur-xl border border-white/10 p-6">
                    <Suspense fallback={<LoadingSection />}>
                      <InfrastructureVisualization />
                    </Suspense>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4) Interactive code: Offset with visual anchor */}
          <section className="relative py-20 md:py-28">
            <div className="absolute inset-0 bg-gradient-to-t from-violet-950/10 via-transparent to-transparent -z-10"></div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl"></div>
            <div className="max-w-7xl ml-auto mr-6 md:mr-12 px-6 md:px-8 border-l-4 border-violet-500/30 pl-8 md:pl-12">
              <Suspense fallback={<LoadingSection />}>
                <InteractiveCodeEditor />
              </Suspense>
            </div>
          </section>

          {/* 5) Social proof: Floating elevated card with overlap */}
          <section className="relative -mt-16 md:-mt-20 z-20 py-16 md:py-20">
            <div className="container mx-auto px-6 md:px-8">
              <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-[#1a1a2e]/90 to-[#16162a]/80 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-fuchsia-500/10 p-8 md:p-12 relative overflow-hidden">
                {/* Decorative gradient orb */}
                <div className="absolute -top-32 -right-32 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl"></div>
                <div className="relative z-10">
                  <SocialProof />
                </div>
              </div>
            </div>
          </section>

          {/* 6) Final CTA: Split layout with visual element */}
          <section className="relative py-24 md:py-32">
            <div className="absolute inset-0 bg-gradient-to-b from-violet-900/20 via-fuchsia-900/10 to-transparent -z-10"></div>
            <div className="container mx-auto px-6 md:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16 items-center max-w-7xl mx-auto">
                {/* Left: Animated visual element */}
                <div className="hidden lg:block relative">
                  <div className="relative w-full aspect-square max-w-md mx-auto">
                    {/* Floating gradient orbs */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 blur-2xl animate-pulse"></div>
                    <div className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full bg-violet-500/30 blur-xl"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-40 h-40 rounded-full bg-fuchsia-500/30 blur-xl"></div>
                    {/* Icon grid */}
                    <div className="absolute inset-0 grid grid-cols-3 gap-6 p-8">
                      {[...Array(9)].map((_, i) => (
                        <div
                          key={i}
                          className="rounded-xl bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 backdrop-blur-sm border border-white/10 flex items-center justify-center"
                          style={{
                            animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
                            animationDelay: `${i * 0.2}s`
                          }}
                        >
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-400 opacity-60"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: CTA content */}
                <div>
                  <FinalCTA />
                </div>
              </div>
            </div>
          </section>

          {/* 7) Footer */}
          <NewFooter />
        </div>
      </div>
    </ScrollProvider>
  );
};

export default LandingPage;

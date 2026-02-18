import { lazy, Suspense } from 'react'
import MidnightStarsBackground from '../components/landing/MidnightStarsBackground'
// HIDDEN: import SocialProof from '../components/landing/SocialProof';
import FinalCTA from '../components/landing/FinalCTA'
import NewFooter from '../components/landing/NewFooter'
import ScrollProgressIndicator from '../components/common/ScrollProgressIndicator'
import { ScrollProvider } from '../contexts/ScrollContext'

// Lazy load heavy components for better performance
const ProductHero = lazy(() => import('../components/landing/ProductHero'))
const ComparisonSection = lazy(
  () => import('../components/landing/ComparisonSection')
)
// HIDDEN: const InteractiveCodeEditor = lazy(() => import('../components/landing/InteractiveCodeEditor'));

// Advanced technical components for enhanced complexity
const DetailedHowItWorks = lazy(
  () => import('../components/landing/DetailedHowItWorks')
)
// HIDDEN: const InfrastructureVisualization = lazy(() => import('../components/landing/InfrastructureVisualization'));

// Loading fallback component
const LoadingSection = () => (
  <div className="min-h-[400px] flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin"></div>
      <p className="text-white/50 text-sm">Loading...</p>
    </div>
  </div>
)

const LandingPage = () => {
  const params = new URLSearchParams(window.location.search)
  const safeMode = params.get('safe') === '1'

  if (safeMode) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center text-center p-8">
        <h1 className="text-3xl md:text-5xl font-bold text-white">Tracebase</h1>
        <p className="mt-4 text-gray-300 max-w-xl">
          Safe mode is active. Heavy visuals are disabled to help diagnose a
          blank page.
        </p>
        <div className="mt-8 grid gap-4">
          <a href="/?safe=0" className="text-violet-300 underline">
            Return to full experience
          </a>
          <a href="/dashboard" className="text-violet-300 underline">
            Go to dashboard
          </a>
        </div>
      </div>
    )
  }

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
          <Suspense fallback={<LoadingSection />}>
            <DetailedHowItWorks />
          </Suspense>

          {/* Comparison Section */}
          <Suspense fallback={<LoadingSection />}>
            <ComparisonSection />
          </Suspense>

          {/* HIDDEN: Infrastructure Section - uncomment to restore
          <Suspense fallback={<LoadingSection />}>
            <InfrastructureVisualization />
          </Suspense>
*/}

          {/* HIDDEN: Interactive Code Editor Section - uncomment to restore
          <Suspense fallback={<LoadingSection />}>
            <InteractiveCodeEditor />
          </Suspense>
*/}

          {/* HIDDEN: Social Proof Section (includes "Trusted by leading AI companies" and "What developers are saying") - uncomment to restore
          <SocialProof />
*/}

          {/* Final CTA Section */}
          <FinalCTA />

          {/* Footer */}
          <NewFooter />
        </div>
      </div>
    </ScrollProvider>
  )
}

export default LandingPage

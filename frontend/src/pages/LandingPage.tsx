import Hero from '../components/landing/Hero';
import Stats from '../components/landing/Stats';
import Problem from '../components/landing/Problem';
import Solution from '../components/landing/Solution';
import Features from '../components/landing/Features';
import TargetAudience from '../components/landing/TargetAudience';
import CodeDemo from '../components/landing/CodeDemo';
import Trust from '../components/landing/Trust';
import CTA from '../components/landing/CTA';
import Footer from '../components/landing/Footer';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#0a0a0f] overflow-x-hidden">
      {/* Animated background - matching Login page */}
      <div className="fixed inset-0 z-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0f] via-[#0f0f1a] to-[#0a0a0f]"></div>

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: `linear-gradient(rgba(147, 51, 234, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(147, 51, 234, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}></div>

        {/* Sophisticated color accents */}
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-violet-500/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] bg-blue-500/5 blur-[100px] rounded-full"></div>
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-indigo-500/5 blur-[80px] rounded-full"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <Hero />
        <Stats />
        <Problem />
        <Solution />
        <Features />
        <TargetAudience />
        <CodeDemo />
        <Trust />
        <CTA />
        <Footer />
      </div>
    </div>
  );
};

export default LandingPage;

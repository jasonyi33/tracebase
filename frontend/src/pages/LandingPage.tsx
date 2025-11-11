import ParticleBackground from '../components/landing/ParticleBackground';
import AdvancedHero from '../components/landing/AdvancedHero';
import ThreeDFeatureCards from '../components/landing/ThreeDFeatureCards';
import ArchitectureDiagram from '../components/landing/ArchitectureDiagram';
import InteractiveCodeEditor from '../components/landing/InteractiveCodeEditor';
import AnimatedMetrics from '../components/landing/AnimatedMetrics';
import SocialProof from '../components/landing/SocialProof';
import FinalCTA from '../components/landing/FinalCTA';
import NewFooter from '../components/landing/NewFooter';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#0a0a0f] overflow-x-hidden relative">
      <ParticleBackground />
      <div className="relative z-10">
        <AdvancedHero />
        <ThreeDFeatureCards />
        <ArchitectureDiagram />
        <InteractiveCodeEditor />
        <AnimatedMetrics />
        <SocialProof />
        <FinalCTA />
        <NewFooter />
      </div>
    </div>
  );
};

export default LandingPage;

import { lazy, Suspense, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import RopeToggle from './components/RopeToggle';
import GuideCharacter from './components/GuideCharacter';
import ParticleBackground from './components/ParticleBackground';
import EasterEggs from './components/EasterEggs';
import Hero from './sections/Hero';
import Footer from './sections/Footer';

// Feature imports
import { GamificationProvider, XPBar, AchievementsPanel } from './components/GamificationSystem';
import { SoundProvider, SoundToggle } from './components/SoundEffects';
import MorphingBlobs from './components/MorphingBlobs';
import VoiceIntro from './components/VoiceIntro';

// Lazy load sections for better performance
const About = lazy(() => import('./sections/About'));
const Skills = lazy(() => import('./sections/Skills'));
const Projects = lazy(() => import('./sections/Projects'));
const Experience = lazy(() => import('./sections/Experience'));
const Contact = lazy(() => import('./sections/Contact'));

// Loading component for lazy sections
const SectionLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
      <p className="text-[var(--text-secondary)]">Loading...</p>
    </div>
  </div>
);

function AppContent() {
  const [showIntro, setShowIntro] = useState(() => {
    // Only show intro once per session
    return !sessionStorage.getItem('intro_shown');
  });
  const [showAchievements, setShowAchievements] = useState(false);

  const handleIntroComplete = () => {
    setShowIntro(false);
    sessionStorage.setItem('intro_shown', 'true');
  };

  return (
    <div className="relative min-h-screen">
      {/* Morphing Background Blobs */}
      <MorphingBlobs />

      {/* Particle Background */}
      <ParticleBackground />

      {/* Navigation */}
      <Navbar />

      {/* Top Bar with XP and Controls */}
      <div className="fixed top-20 right-4 z-40 flex items-center gap-2">
        <XPBar className="hidden sm:flex" />
        <button
          onClick={() => setShowAchievements(true)}
          className="p-2 glass rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
          title="View Achievements"
        >
          🏆
        </button>
        <SoundToggle />
      </div>

      {/* Achievements Panel */}
      <AchievementsPanel isOpen={showAchievements} onClose={() => setShowAchievements(false)} />

      {/* Rope Theme Toggle */}
      <RopeToggle />

      {/* Guide Character - follows scroll and explains sections */}
      <GuideCharacter />

      {/* Main Content */}
      <main>
        <AnimatePresence mode="wait">
          {/* Hero Section */}
          <Hero />

          {/* Lazy Loaded Sections */}
          <Suspense fallback={<SectionLoader />}>
            <About />
          </Suspense>

          <Suspense fallback={<SectionLoader />}>
            <Skills />
          </Suspense>

          <Suspense fallback={<SectionLoader />}>
            <Projects />
          </Suspense>

          <Suspense fallback={<SectionLoader />}>
            <Experience />
          </Suspense>

          <Suspense fallback={<SectionLoader />}>
            <Contact />
          </Suspense>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer />

      {/* Scroll Progress Indicator */}
      <ScrollProgress />

      {/* Easter Eggs (Konami code, etc) */}
      <EasterEggs />

      {/* Voice Introduction (first visit only) */}
      {showIntro && <VoiceIntro onComplete={handleIntroComplete} />}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <SoundProvider>
        <GamificationProvider>
          <AppContent />
        </GamificationProvider>
      </SoundProvider>
    </ThemeProvider>
  );
}

// Scroll Progress Component
const ScrollProgress = () => {
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] origin-left z-50"
      style={{ scaleX: 0 }}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 0 }}
      transition={{ duration: 0 }}
      ref={(el) => {
        if (el) {
          const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = scrollTop / docHeight;
            el.style.transform = `scaleX(${progress})`;
          };
          window.addEventListener('scroll', updateProgress);
          return () => window.removeEventListener('scroll', updateProgress);
        }
      }}
    />
  );
};

export default App;

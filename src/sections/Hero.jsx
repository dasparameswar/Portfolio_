import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Download, ArrowRight, Sparkles } from 'lucide-react';
import Avatar3D from '../components/Avatar3D';
import AnimatedButton from '../components/AnimatedButton';
import { personalInfo } from '../data/portfolioData';

// Story messages that avatar will say
const storyMessages = [
  "Hey there! I'm Parameswar's digital twin! 👋",
  "I help build amazing web & mobile apps!",
  "Scroll down to explore my journey...",
];

const Hero = () => {
  const [displayText, setDisplayText] = useState('');
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [showMessage, setShowMessage] = useState(true);
  const [isWaving, setIsWaving] = useState(true);
  const fullText = personalInfo.title;

  // Typewriter effect
  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setDisplayText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 100);
    return () => clearInterval(timer);
  }, []);

  // Story message rotation
  useEffect(() => {
    // Stop waving after first message
    const waveTimer = setTimeout(() => setIsWaving(false), 3000);

    const messageTimer = setInterval(() => {
      setShowMessage(false);
      setTimeout(() => {
        setCurrentMessageIndex((prev) => (prev + 1) % storyMessages.length);
        setShowMessage(true);
      }, 500);
    }, 5000);

    return () => {
      clearTimeout(waveTimer);
      clearInterval(messageTimer);
    };
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  };

  return (
    <section id="home" className="min-h-screen flex items-center justify-center relative overflow-hidden bg-grid">
      {/* Gradient Overlays */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-[var(--accent-primary)]/20 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[var(--accent-secondary)]/20 rounded-full blur-[120px] translate-x-1/2 translate-y-1/2" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center lg:text-left z-10"
          >
            {/* Badge */}
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
              <Sparkles size={16} className="text-[var(--accent-primary)]" />
              <span className="text-sm text-[var(--text-secondary)]">Available for opportunities</span>
            </motion.div>

            {/* Name */}
            <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
              Hi, I'm{' '}
              <span className="gradient-text">{personalInfo.name}</span>
            </motion.h1>

            {/* Title with Typewriter */}
            <motion.div variants={itemVariants} className="h-12 mb-6">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-secondary)]">
                {displayText}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="inline-block w-0.5 h-8 bg-[var(--accent-primary)] ml-1 align-middle"
                />
              </h2>
            </motion.div>

            {/* Subtitle */}
            <motion.p variants={itemVariants} className="text-lg text-[var(--text-secondary)] mb-4">
              {personalInfo.subtitle}
            </motion.p>

            {/* Bio */}
            <motion.p variants={itemVariants} className="text-[var(--text-secondary)] mb-8 max-w-xl">
              {personalInfo.bio}
            </motion.p>

            {/* Stats Row */}
            <motion.div variants={itemVariants} className="flex flex-wrap justify-center lg:justify-start gap-6 mb-8">
              <div className="text-center">
                <div className="text-3xl font-bold gradient-text">3+</div>
                <div className="text-sm text-[var(--text-secondary)]">Years Exp</div>
              </div>
              <div className="w-px bg-[var(--bg-tertiary)]" />
              <div className="text-center">
                <div className="text-3xl font-bold gradient-text">500K+</div>
                <div className="text-sm text-[var(--text-secondary)]">Downloads</div>
              </div>
              <div className="w-px bg-[var(--bg-tertiary)]" />
              <div className="text-center">
                <div className="text-3xl font-bold gradient-text">10K+</div>
                <div className="text-sm text-[var(--text-secondary)]">Users</div>
              </div>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap justify-center lg:justify-start gap-4">
              <AnimatedButton
                variant="primary"
                size="lg"
                icon={<ArrowRight size={20} />}
                iconPosition="right"
                href="#projects"
              >
                View My Work
              </AnimatedButton>
              <AnimatedButton
                variant="secondary"
                size="lg"
                icon={<Download size={20} />}
                iconPosition="left"
                href="/resume.pdf"
              >
                Download CV
              </AnimatedButton>
            </motion.div>
          </motion.div>

          {/* Right - 3D Avatar with Story */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="relative h-[450px] lg:h-[550px]"
          >
            {/* Glow ring behind avatar */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-72 h-72 lg:w-96 lg:h-96 rounded-full border border-[var(--accent-primary)]/30 animate-pulse-glow" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-80 h-80 lg:w-[420px] lg:h-[420px] rounded-full border border-[var(--accent-secondary)]/20" />
            </div>

            {/* Speech Bubble */}
            <AnimatePresence mode="wait">
              {showMessage && (
                <motion.div
                  key={currentMessageIndex}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="absolute top-4 left-1/2 -translate-x-1/2 z-20"
                >
                  <div className="glass px-6 py-4 rounded-2xl max-w-[280px] relative shadow-xl">
                    <p className="text-sm leading-relaxed text-center">
                      {storyMessages[currentMessageIndex]}
                    </p>
                    {/* Tail */}
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 glass rotate-45" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 3D Avatar */}
            <Avatar3D
              className="w-full h-full"
              waving={isWaving}
              message={storyMessages[currentMessageIndex]}
              showMessage={false}
            />

            {/* Floating badges */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute top-24 right-0 glass px-3 py-2 rounded-lg"
            >
              <span className="text-sm font-medium">React.js</span>
            </motion.div>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 3.5, repeat: Infinity }}
              className="absolute bottom-20 left-0 glass px-3 py-2 rounded-lg"
            >
              <span className="text-sm font-medium">Node.js</span>
            </motion.div>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute top-1/3 -left-4 glass px-3 py-2 rounded-lg"
            >
              <span className="text-sm font-medium">AI/ML</span>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.a
          href="#about"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex flex-col items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <span className="text-sm mb-2">Scroll to explore</span>
          <ChevronDown size={24} />
        </motion.a>
      </motion.div>
    </section>
  );
};

export default Hero;

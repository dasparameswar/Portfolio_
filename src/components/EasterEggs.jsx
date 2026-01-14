import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamification } from './GamificationSystem';
import { useSound } from './SoundEffects';

// Konami Code: ↑ ↑ ↓ ↓ ← → ← → B A
const KONAMI_CODE = [
  'ArrowUp', 'ArrowUp',
  'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight',
  'ArrowLeft', 'ArrowRight',
  'KeyB', 'KeyA'
];

const EasterEggs = () => {
  const [konamiActive, setKonamiActive] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const [matrixMode, setMatrixMode] = useState(false);
  const [confetti, setConfetti] = useState([]);

  let gamification;
  let sound;
  try {
    gamification = useGamification();
    sound = useSound();
  } catch (e) {
    gamification = { unlockAchievement: () => {} };
    sound = { sounds: {} };
  }

  // Confetti generator
  const triggerConfetti = useCallback(() => {
    const newConfetti = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: -20,
      rotation: Math.random() * 360,
      color: ['#6366F1', '#A78BFA', '#F472B6', '#34D399', '#FBBF24'][Math.floor(Math.random() * 5)],
      size: Math.random() * 10 + 5,
    }));
    setConfetti(newConfetti);
    setTimeout(() => setConfetti([]), 4000);
  }, []);

  // Konami code detector
  useEffect(() => {
    let inputSequence = [];

    const handleKeyDown = (e) => {
      inputSequence.push(e.code);

      // Keep only last 10 inputs
      if (inputSequence.length > 10) {
        inputSequence = inputSequence.slice(-10);
      }

      // Check if sequence matches
      if (inputSequence.join(',') === KONAMI_CODE.join(',')) {
        setKonamiActive(true);
        triggerConfetti();
        gamification.unlockAchievement?.('konamiMaster');
        gamification.unlockAchievement?.('secretFinder');
        sound.sounds?.achievement?.();
        inputSequence = [];
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerConfetti, gamification, sound]);

  // Logo click detector (5 clicks = Matrix mode)
  useEffect(() => {
    const logo = document.querySelector('[data-logo]');
    if (!logo) return;

    const handleLogoClick = () => {
      setLogoClicks(prev => {
        const newCount = prev + 1;
        if (newCount >= 5) {
          setMatrixMode(true);
          gamification.unlockAchievement?.('secretFinder');
          sound.sounds?.achievement?.();
          setTimeout(() => setMatrixMode(false), 5000);
          return 0;
        }
        return newCount;
      });
    };

    logo.addEventListener('click', handleLogoClick);
    return () => logo.removeEventListener('click', handleLogoClick);
  }, [gamification, sound]);

  // Reset logo clicks after 2 seconds of inactivity
  useEffect(() => {
    if (logoClicks > 0 && logoClicks < 5) {
      const timer = setTimeout(() => setLogoClicks(0), 2000);
      return () => clearTimeout(timer);
    }
  }, [logoClicks]);

  return (
    <>
      {/* Konami Code Achievement */}
      <AnimatePresence>
        {konamiActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setKonamiActive(false)}
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              className="glass p-8 rounded-2xl text-center max-w-md mx-4"
            >
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="text-6xl mb-4"
              >
                🏆
              </motion.div>
              <h2 className="text-2xl font-bold gradient-text mb-2">
                Achievement Unlocked!
              </h2>
              <p className="text-[var(--text-secondary)] mb-4">
                You discovered the Konami Code! You're officially a legend.
              </p>
              <div className="glass p-4 rounded-xl mb-4">
                <p className="text-sm font-mono text-[var(--accent-primary)]">
                  ↑ ↑ ↓ ↓ ← → ← → B A
                </p>
              </div>
              <div className="text-sm text-[var(--accent-secondary)] mb-4">
                +150 XP Earned!
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Click anywhere to close
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Matrix Mode */}
      <AnimatePresence>
        {matrixMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99] pointer-events-none overflow-hidden"
          >
            {Array.from({ length: 50 }, (_, i) => (
              <motion.div
                key={i}
                initial={{ y: -100 }}
                animate={{ y: window.innerHeight + 100 }}
                transition={{
                  duration: Math.random() * 2 + 1,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
                className="absolute text-green-500 font-mono text-sm"
                style={{
                  left: `${Math.random() * 100}%`,
                  opacity: Math.random() * 0.5 + 0.3,
                }}
              >
                {Array.from({ length: Math.floor(Math.random() * 20) + 10 }, () =>
                  String.fromCharCode(0x30A0 + Math.random() * 96)
                ).join('')}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confetti */}
      <AnimatePresence>
        {confetti.map(piece => (
          <motion.div
            key={piece.id}
            initial={{
              x: piece.x,
              y: piece.y,
              rotate: piece.rotation,
              opacity: 1,
            }}
            animate={{
              y: window.innerHeight + 100,
              rotate: piece.rotation + 720,
              opacity: 0,
            }}
            transition={{
              duration: Math.random() * 2 + 2,
              ease: 'easeIn',
            }}
            className="fixed z-[101] pointer-events-none"
            style={{
              width: piece.size,
              height: piece.size,
              backgroundColor: piece.color,
              borderRadius: Math.random() > 0.5 ? '50%' : '0',
            }}
          />
        ))}
      </AnimatePresence>

      {/* Developer Console Easter Egg - log a message */}
      <ConsoleEasterEgg />
    </>
  );
};

// Console Easter Egg
const ConsoleEasterEgg = () => {
  useEffect(() => {
    console.log(
      '%c🎮 Hey Developer! 🎮',
      'font-size: 24px; font-weight: bold; color: #6366F1;'
    );
    console.log(
      '%cYou found the console! Try the Konami Code on the page: ↑ ↑ ↓ ↓ ← → ← → B A',
      'font-size: 14px; color: #A78BFA;'
    );
    console.log(
      '%cOr click the logo 5 times for Matrix mode!',
      'font-size: 14px; color: #34D399;'
    );
    console.log(
      '%c🐍 Type "snake" in the terminal to play Snake!',
      'font-size: 14px; color: #F472B6;'
    );
    console.log(
      '%c💼 Looking to hire? Contact: pdas87683@gmail.com',
      'font-size: 12px; color: #FBBF24;'
    );
  }, []);

  return null;
};

export default EasterEggs;

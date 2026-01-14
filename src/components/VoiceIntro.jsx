import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const VoiceIntro = ({ name = "Parameswar Das", onComplete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSkip, setShowSkip] = useState(true);
  const [transcript, setTranscript] = useState('');

  const introText = `Hello! Welcome to my portfolio. I'm ${name}, a Full-Stack Developer passionate about building amazing web experiences. Feel free to explore my work and get in touch!`;

  const speak = () => {
    if ('speechSynthesis' in window) {
      setIsPlaying(true);
      setShowSkip(true);

      const utterance = new SpeechSynthesisUtterance(introText);
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 0.8;

      // Try to get a good voice
      const voices = speechSynthesis.getVoices();
      const preferredVoice = voices.find(v =>
        v.name.includes('Google') ||
        v.name.includes('Microsoft') ||
        v.name.includes('Natural')
      ) || voices.find(v => v.lang.startsWith('en'));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      // Animate transcript
      let charIndex = 0;
      const animateText = setInterval(() => {
        if (charIndex <= introText.length) {
          setTranscript(introText.slice(0, charIndex));
          charIndex++;
        } else {
          clearInterval(animateText);
        }
      }, 50);

      utterance.onend = () => {
        setIsPlaying(false);
        clearInterval(animateText);
        setTranscript(introText);
        setTimeout(() => {
          onComplete?.();
        }, 1500);
      };

      utterance.onerror = () => {
        setIsPlaying(false);
        clearInterval(animateText);
        onComplete?.();
      };

      speechSynthesis.speak(utterance);
    } else {
      onComplete?.();
    }
  };

  const skip = () => {
    speechSynthesis.cancel();
    setIsPlaying(false);
    onComplete?.();
  };

  useEffect(() => {
    // Load voices
    speechSynthesis.getVoices();

    // Auto-play after a short delay
    const timer = setTimeout(() => {
      speak();
    }, 1000);

    return () => {
      clearTimeout(timer);
      speechSynthesis.cancel();
    };
  }, []);

  return (
    <AnimatePresence>
      {showSkip && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4"
        >
          <div className="glass rounded-2xl p-4 shadow-2xl">
            {/* Sound wave animation */}
            {isPlaying && (
              <div className="flex items-center justify-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-[var(--accent-primary)] rounded-full"
                    animate={{
                      height: [8, 24, 8],
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: Infinity,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Transcript */}
            <p className="text-sm text-center text-[var(--text-secondary)] min-h-[60px]">
              {transcript}
              {isPlaying && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  |
                </motion.span>
              )}
            </p>

            {/* Skip button */}
            <motion.button
              onClick={skip}
              className="mt-3 w-full py-2 px-4 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--accent-primary)] hover:text-white transition-all text-sm"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isPlaying ? 'Skip Introduction' : 'Continue'}
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VoiceIntro;

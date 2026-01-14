import { createContext, useContext, useRef, useCallback, useEffect, useState } from 'react';

const SoundContext = createContext();

export const useSound = () => useContext(SoundContext);

// Generate sounds programmatically using Web Audio API
const createAudioContext = () => {
  if (typeof window === 'undefined') return null;
  return new (window.AudioContext || window.webkitAudioContext)();
};

export const SoundProvider = ({ children }) => {
  const audioContextRef = useRef(null);
  const [isMuted, setIsMuted] = useState(() => {
    const saved = localStorage.getItem('portfolio_sound_muted');
    return saved === 'true';
  });
  const [isEnabled, setIsEnabled] = useState(false);

  // Initialize audio context on first user interaction
  useEffect(() => {
    const enableAudio = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = createAudioContext();
        setIsEnabled(true);
      }
      document.removeEventListener('click', enableAudio);
      document.removeEventListener('keydown', enableAudio);
    };

    document.addEventListener('click', enableAudio);
    document.addEventListener('keydown', enableAudio);

    return () => {
      document.removeEventListener('click', enableAudio);
      document.removeEventListener('keydown', enableAudio);
    };
  }, []);

  // Save mute preference
  useEffect(() => {
    localStorage.setItem('portfolio_sound_muted', isMuted.toString());
  }, [isMuted]);

  const playTone = useCallback((frequency, duration, type = 'sine', volume = 0.1) => {
    if (isMuted || !audioContextRef.current) return;

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  }, [isMuted]);

  // Pre-defined sounds
  const sounds = {
    hover: useCallback(() => {
      playTone(800, 0.05, 'sine', 0.03);
    }, [playTone]),

    click: useCallback(() => {
      playTone(600, 0.1, 'sine', 0.05);
      setTimeout(() => playTone(900, 0.1, 'sine', 0.03), 50);
    }, [playTone]),

    success: useCallback(() => {
      playTone(523, 0.1, 'sine', 0.08);
      setTimeout(() => playTone(659, 0.1, 'sine', 0.08), 100);
      setTimeout(() => playTone(784, 0.15, 'sine', 0.08), 200);
    }, [playTone]),

    achievement: useCallback(() => {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => {
        setTimeout(() => playTone(freq, 0.2, 'sine', 0.1), i * 100);
      });
    }, [playTone]),

    error: useCallback(() => {
      playTone(200, 0.15, 'sawtooth', 0.05);
      setTimeout(() => playTone(150, 0.2, 'sawtooth', 0.05), 100);
    }, [playTone]),

    toggle: useCallback(() => {
      playTone(440, 0.05, 'sine', 0.05);
      setTimeout(() => playTone(550, 0.05, 'sine', 0.05), 30);
    }, [playTone]),

    type: useCallback(() => {
      const freq = 300 + Math.random() * 100;
      playTone(freq, 0.03, 'square', 0.02);
    }, [playTone]),

    whoosh: useCallback(() => {
      if (isMuted || !audioContextRef.current) return;
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(400, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.2);

      gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.2);
    }, [isMuted]),

    levelUp: useCallback(() => {
      const notes = [262, 330, 392, 523, 659, 784];
      notes.forEach((freq, i) => {
        setTimeout(() => playTone(freq, 0.15, 'sine', 0.08), i * 80);
      });
    }, [playTone]),

    notification: useCallback(() => {
      playTone(880, 0.1, 'sine', 0.06);
      setTimeout(() => playTone(1100, 0.15, 'sine', 0.06), 100);
    }, [playTone]),
  };

  const toggleMute = () => setIsMuted(prev => !prev);

  return (
    <SoundContext.Provider value={{ sounds, isMuted, toggleMute, isEnabled }}>
      {children}
    </SoundContext.Provider>
  );
};

// Sound toggle button component
export const SoundToggle = ({ className = '' }) => {
  const { isMuted, toggleMute, sounds } = useSound();

  const handleToggle = () => {
    toggleMute();
    if (!isMuted) {
      sounds.toggle();
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors ${className}`}
      title={isMuted ? 'Enable sounds' : 'Mute sounds'}
      data-magnetic
      data-magnetic-strength="0.2"
    >
      {isMuted ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        </svg>
      )}
    </button>
  );
};

export default SoundProvider;

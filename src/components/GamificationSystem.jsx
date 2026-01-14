import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// XP and Achievement Context
const GamificationContext = createContext();

export const useGamification = () => useContext(GamificationContext);

// Achievement definitions
const ACHIEVEMENTS = {
  explorer: {
    id: 'explorer',
    title: 'Explorer',
    description: 'Scrolled through the entire portfolio',
    icon: '🧭',
    xp: 50,
  },
  codeReader: {
    id: 'codeReader',
    title: 'Code Reader',
    description: 'Viewed 3 or more projects',
    icon: '👨‍💻',
    xp: 30,
  },
  nightOwl: {
    id: 'nightOwl',
    title: 'Night Owl',
    description: 'Visited between 10 PM and 5 AM',
    icon: '🦉',
    xp: 25,
  },
  earlyBird: {
    id: 'earlyBird',
    title: 'Early Bird',
    description: 'Visited between 5 AM and 8 AM',
    icon: '🐦',
    xp: 25,
  },
  terminalHacker: {
    id: 'terminalHacker',
    title: 'Terminal Hacker',
    description: 'Used the interactive terminal',
    icon: '💻',
    xp: 40,
  },
  secretFinder: {
    id: 'secretFinder',
    title: 'Secret Finder',
    description: 'Found an Easter egg',
    icon: '🥚',
    xp: 100,
  },
  socialButterfly: {
    id: 'socialButterfly',
    title: 'Social Butterfly',
    description: 'Clicked on a social link',
    icon: '🦋',
    xp: 20,
  },
  curious: {
    id: 'curious',
    title: 'Curious Mind',
    description: 'Spent over 2 minutes exploring',
    icon: '🔍',
    xp: 35,
  },
  skillMaster: {
    id: 'skillMaster',
    title: 'Skill Master',
    description: 'Viewed all skill categories',
    icon: '⚡',
    xp: 30,
  },
  contactInitiated: {
    id: 'contactInitiated',
    title: 'Let\'s Connect',
    description: 'Visited the contact section',
    icon: '🤝',
    xp: 25,
  },
  gamer: {
    id: 'gamer',
    title: 'Gamer',
    description: 'Played the hidden game',
    icon: '🎮',
    xp: 75,
  },
  konamiMaster: {
    id: 'konamiMaster',
    title: 'Konami Master',
    description: 'Entered the Konami code',
    icon: '⬆️',
    xp: 150,
  },
};

// XP thresholds for levels
const LEVELS = [
  { level: 1, minXP: 0, title: 'Visitor' },
  { level: 2, minXP: 50, title: 'Explorer' },
  { level: 3, minXP: 150, title: 'Enthusiast' },
  { level: 4, minXP: 300, title: 'Dedicated' },
  { level: 5, minXP: 500, title: 'Super Fan' },
];

// Achievement notification component
const AchievementNotification = ({ achievement, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      className="glass rounded-xl p-4 shadow-2xl border border-[var(--accent-primary)]/30 min-w-[280px]"
    >
      <div className="flex items-center gap-3">
        <div className="text-4xl">{achievement.icon}</div>
        <div>
          <p className="text-xs text-[var(--accent-primary)] font-semibold uppercase tracking-wider">
            Achievement Unlocked!
          </p>
          <p className="font-bold text-[var(--text-primary)]">{achievement.title}</p>
          <p className="text-xs text-[var(--text-secondary)]">{achievement.description}</p>
          <p className="text-xs text-[var(--accent-secondary)] mt-1">+{achievement.xp} XP</p>
        </div>
      </div>
    </motion.div>
  );
};

// XP Bar component
export const XPBar = ({ className = '' }) => {
  const { xp, level, nextLevel, progress } = useGamification();

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass rounded-full px-4 py-2 ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">⭐</span>
          <span className="text-sm font-bold text-[var(--accent-primary)]">Lvl {level.level}</span>
        </div>
        <div className="flex-1 min-w-[100px]">
          <div className="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
        <span className="text-xs text-[var(--text-secondary)]">{xp} XP</span>
      </div>
    </motion.div>
  );
};

// Achievements panel component
export const AchievementsPanel = ({ isOpen, onClose }) => {
  const { unlockedAchievements, xp, level } = useGamification();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg max-h-[80vh] overflow-auto"
          >
            <div className="glass rounded-2xl p-6 m-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Achievements</h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-[var(--bg-tertiary)] rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-3 bg-[var(--bg-tertiary)] rounded-xl">
                  <p className="text-2xl font-bold text-[var(--accent-primary)]">{xp}</p>
                  <p className="text-xs text-[var(--text-secondary)]">Total XP</p>
                </div>
                <div className="text-center p-3 bg-[var(--bg-tertiary)] rounded-xl">
                  <p className="text-2xl font-bold text-[var(--accent-secondary)]">{level.level}</p>
                  <p className="text-xs text-[var(--text-secondary)]">Level</p>
                </div>
                <div className="text-center p-3 bg-[var(--bg-tertiary)] rounded-xl">
                  <p className="text-2xl font-bold">{unlockedAchievements.length}/{Object.keys(ACHIEVEMENTS).length}</p>
                  <p className="text-xs text-[var(--text-secondary)]">Unlocked</p>
                </div>
              </div>

              {/* Achievement grid */}
              <div className="grid grid-cols-2 gap-3">
                {Object.values(ACHIEVEMENTS).map((achievement) => {
                  const isUnlocked = unlockedAchievements.includes(achievement.id);
                  return (
                    <div
                      key={achievement.id}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        isUnlocked
                          ? 'border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/10'
                          : 'border-[var(--bg-tertiary)] bg-[var(--bg-tertiary)]/50 opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-2xl ${!isUnlocked && 'grayscale'}`}>
                          {isUnlocked ? achievement.icon : '🔒'}
                        </span>
                        <div>
                          <p className="font-semibold text-sm">{achievement.title}</p>
                          <p className="text-xs text-[var(--accent-secondary)]">+{achievement.xp} XP</p>
                        </div>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {isUnlocked ? achievement.description : '???'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Provider component
export const GamificationProvider = ({ children }) => {
  const [xp, setXP] = useState(() => {
    const saved = localStorage.getItem('portfolio_xp');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [unlockedAchievements, setUnlockedAchievements] = useState(() => {
    const saved = localStorage.getItem('portfolio_achievements');
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({
    projectsViewed: 0,
    timeSpent: 0,
    maxScroll: 0,
    skillCategoriesViewed: [],
  });

  // Calculate level
  const level = LEVELS.slice().reverse().find(l => xp >= l.minXP) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.minXP > xp) || LEVELS[LEVELS.length - 1];
  const progress = nextLevel
    ? ((xp - level.minXP) / (nextLevel.minXP - level.minXP)) * 100
    : 100;

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('portfolio_xp', xp.toString());
  }, [xp]);

  useEffect(() => {
    localStorage.setItem('portfolio_achievements', JSON.stringify(unlockedAchievements));
  }, [unlockedAchievements]);

  // Unlock achievement function
  const unlockAchievement = useCallback((achievementId) => {
    if (unlockedAchievements.includes(achievementId)) return;

    const achievement = ACHIEVEMENTS[achievementId];
    if (!achievement) return;

    setUnlockedAchievements(prev => [...prev, achievementId]);
    setXP(prev => prev + achievement.xp);
    setNotifications(prev => [...prev, { id: Date.now(), achievement }]);
  }, [unlockedAchievements]);

  // Add XP without achievement
  const addXP = useCallback((amount) => {
    setXP(prev => prev + amount);
  }, []);

  // Track stats
  const trackStat = useCallback((stat, value) => {
    setStats(prev => {
      const newStats = { ...prev };
      if (stat === 'projectsViewed') {
        newStats.projectsViewed = Math.max(prev.projectsViewed, value);
        if (newStats.projectsViewed >= 3) unlockAchievement('codeReader');
      } else if (stat === 'maxScroll') {
        newStats.maxScroll = Math.max(prev.maxScroll, value);
        if (newStats.maxScroll >= 90) unlockAchievement('explorer');
      } else if (stat === 'skillCategory') {
        if (!prev.skillCategoriesViewed.includes(value)) {
          newStats.skillCategoriesViewed = [...prev.skillCategoriesViewed, value];
          if (newStats.skillCategoriesViewed.length >= 4) unlockAchievement('skillMaster');
        }
      }
      return newStats;
    });
  }, [unlockAchievement]);

  // Check time-based achievements
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 22 || hour < 5) unlockAchievement('nightOwl');
    if (hour >= 5 && hour < 8) unlockAchievement('earlyBird');

    // Track time spent
    const startTime = Date.now();
    const interval = setInterval(() => {
      const timeSpent = (Date.now() - startTime) / 1000 / 60; // minutes
      if (timeSpent >= 2) unlockAchievement('curious');
    }, 30000);

    return () => clearInterval(interval);
  }, [unlockAchievement]);

  // Track scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollPercent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
      trackStat('maxScroll', scrollPercent);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [trackStat]);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <GamificationContext.Provider
      value={{
        xp,
        level,
        nextLevel,
        progress,
        unlockedAchievements,
        unlockAchievement,
        addXP,
        trackStat,
        stats,
      }}
    >
      {children}

      {/* Achievement notifications */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        <AnimatePresence>
          {notifications.map(notification => (
            <AchievementNotification
              key={notification.id}
              achievement={notification.achievement}
              onClose={() => removeNotification(notification.id)}
            />
          ))}
        </AnimatePresence>
      </div>
    </GamificationContext.Provider>
  );
};

export default GamificationProvider;

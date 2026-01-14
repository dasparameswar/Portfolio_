import { createContext, useContext, useState, useEffect } from 'react';

const TimeContext = createContext();

export const useTimeOfDay = () => useContext(TimeContext);

export const DayNightProvider = ({ children }) => {
  const [timeOfDay, setTimeOfDay] = useState('day');
  const [hour, setHour] = useState(12);
  const [greeting, setGreeting] = useState('Hello');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const currentHour = now.getHours();
      setHour(currentHour);

      // Determine time of day
      if (currentHour >= 5 && currentHour < 8) {
        setTimeOfDay('dawn');
        setGreeting('Good morning');
      } else if (currentHour >= 8 && currentHour < 12) {
        setTimeOfDay('morning');
        setGreeting('Good morning');
      } else if (currentHour >= 12 && currentHour < 17) {
        setTimeOfDay('afternoon');
        setGreeting('Good afternoon');
      } else if (currentHour >= 17 && currentHour < 20) {
        setTimeOfDay('evening');
        setGreeting('Good evening');
      } else if (currentHour >= 20 && currentHour < 22) {
        setTimeOfDay('dusk');
        setGreeting('Good evening');
      } else {
        setTimeOfDay('night');
        setGreeting('Good night');
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  // Get gradient colors based on time of day
  const getGradient = () => {
    switch (timeOfDay) {
      case 'dawn':
        return {
          sky: 'linear-gradient(180deg, #1a1a2e 0%, #4a3b6b 30%, #e8a87c 70%, #f8d49b 100%)',
          accent: '#e8a87c',
        };
      case 'morning':
        return {
          sky: 'linear-gradient(180deg, #87ceeb 0%, #b0e0e6 50%, #f0f8ff 100%)',
          accent: '#87ceeb',
        };
      case 'afternoon':
        return {
          sky: 'linear-gradient(180deg, #4a90c2 0%, #87ceeb 50%, #98d8e8 100%)',
          accent: '#4a90c2',
        };
      case 'evening':
        return {
          sky: 'linear-gradient(180deg, #2c3e50 0%, #e74c3c 30%, #f39c12 60%, #f1c40f 100%)',
          accent: '#e74c3c',
        };
      case 'dusk':
        return {
          sky: 'linear-gradient(180deg, #1a1a2e 0%, #4a3b6b 40%, #9b59b6 70%, #e74c3c 100%)',
          accent: '#9b59b6',
        };
      case 'night':
        return {
          sky: 'linear-gradient(180deg, #0a0a0f 0%, #1a1a2e 50%, #2d2d44 100%)',
          accent: '#6366f1',
        };
      default:
        return {
          sky: 'linear-gradient(180deg, #4a90c2 0%, #87ceeb 100%)',
          accent: '#4a90c2',
        };
    }
  };

  // Get ambient elements (stars, sun, moon)
  const getAmbientElements = () => {
    switch (timeOfDay) {
      case 'night':
      case 'dawn':
      case 'dusk':
        return { showStars: true, showMoon: timeOfDay === 'night', showSun: false };
      case 'morning':
      case 'afternoon':
        return { showStars: false, showMoon: false, showSun: true };
      case 'evening':
        return { showStars: false, showMoon: false, showSun: true };
      default:
        return { showStars: false, showMoon: false, showSun: false };
    }
  };

  return (
    <TimeContext.Provider
      value={{
        timeOfDay,
        hour,
        greeting,
        gradient: getGradient(),
        ambient: getAmbientElements(),
      }}
    >
      {children}
    </TimeContext.Provider>
  );
};

// Ambient background component
export const AmbientBackground = () => {
  const { timeOfDay, ambient, gradient } = useTimeOfDay();

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      {/* Sky gradient overlay */}
      <div
        className="absolute inset-0 opacity-10 transition-all duration-[3000ms]"
        style={{ background: gradient.sky }}
      />

      {/* Stars */}
      {ambient.showStars && (
        <div className="absolute inset-0">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 60}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
                opacity: 0.3 + Math.random() * 0.7,
              }}
            />
          ))}
        </div>
      )}

      {/* Moon */}
      {ambient.showMoon && (
        <div className="absolute top-20 right-20 w-16 h-16 rounded-full bg-gradient-to-br from-gray-100 to-gray-300 shadow-[0_0_60px_rgba(255,255,255,0.3)] opacity-20" />
      )}

      {/* Sun */}
      {ambient.showSun && (
        <div
          className="absolute w-24 h-24 rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, #f39c12 0%, #e74c3c 50%, transparent 70%)',
            top: timeOfDay === 'morning' ? '15%' : timeOfDay === 'afternoon' ? '10%' : '30%',
            right: timeOfDay === 'morning' ? '30%' : timeOfDay === 'afternoon' ? '20%' : '15%',
            boxShadow: '0 0 100px 50px rgba(243, 156, 18, 0.2)',
          }}
        />
      )}
    </div>
  );
};

export default DayNightProvider;

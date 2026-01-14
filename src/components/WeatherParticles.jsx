import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

// Weather types and their particle configurations
const WEATHER_CONFIG = {
  clear: {
    particles: 0,
    type: null,
  },
  clouds: {
    particles: 5,
    type: 'cloud',
  },
  rain: {
    particles: 100,
    type: 'rain',
  },
  drizzle: {
    particles: 50,
    type: 'rain',
  },
  thunderstorm: {
    particles: 120,
    type: 'rain',
    lightning: true,
  },
  snow: {
    particles: 80,
    type: 'snow',
  },
  mist: {
    particles: 30,
    type: 'mist',
  },
  fog: {
    particles: 40,
    type: 'mist',
  },
};

// Rain drop component
const RainDrop = ({ delay, duration, left }) => (
  <motion.div
    className="absolute w-0.5 h-4 bg-gradient-to-b from-blue-400/60 to-transparent rounded-full"
    style={{ left: `${left}%` }}
    initial={{ top: '-5%', opacity: 0 }}
    animate={{
      top: '105%',
      opacity: [0, 1, 1, 0],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: 'linear',
    }}
  />
);

// Snowflake component
const Snowflake = ({ delay, duration, left, size }) => (
  <motion.div
    className="absolute text-white/60"
    style={{
      left: `${left}%`,
      fontSize: `${size}px`,
    }}
    initial={{ top: '-5%', opacity: 0, rotate: 0 }}
    animate={{
      top: '105%',
      opacity: [0, 1, 1, 0],
      rotate: 360,
      x: [0, 20, -20, 10, 0],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: 'linear',
      x: {
        duration: duration / 2,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    }}
  >
    ❄
  </motion.div>
);

// Cloud component
const Cloud = ({ delay, left, top, scale }) => (
  <motion.div
    className="absolute"
    style={{ left: `${left}%`, top: `${top}%` }}
    initial={{ x: '-100%', opacity: 0 }}
    animate={{
      x: '200%',
      opacity: [0, 0.15, 0.15, 0],
    }}
    transition={{
      duration: 60,
      delay,
      repeat: Infinity,
      ease: 'linear',
    }}
  >
    <svg
      width={100 * scale}
      height={60 * scale}
      viewBox="0 0 100 60"
      fill="currentColor"
      className="text-white"
    >
      <ellipse cx="30" cy="40" rx="25" ry="15" />
      <ellipse cx="55" cy="35" rx="30" ry="20" />
      <ellipse cx="75" cy="42" rx="20" ry="12" />
      <ellipse cx="50" cy="25" rx="20" ry="15" />
    </svg>
  </motion.div>
);

// Mist particle component
const MistParticle = ({ delay, left, top }) => (
  <motion.div
    className="absolute w-32 h-8 bg-white/5 rounded-full blur-xl"
    style={{ left: `${left}%`, top: `${top}%` }}
    animate={{
      x: [0, 100, 0],
      opacity: [0.05, 0.15, 0.05],
    }}
    transition={{
      duration: 10,
      delay,
      repeat: Infinity,
      ease: 'easeInOut',
    }}
  />
);

// Lightning effect
const Lightning = () => {
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setFlash(true);
        setTimeout(() => setFlash(false), 100);
        setTimeout(() => {
          setFlash(true);
          setTimeout(() => setFlash(false), 50);
        }, 150);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return flash ? (
    <div className="fixed inset-0 bg-white/20 pointer-events-none z-50" />
  ) : null;
};

const WeatherParticles = ({ weatherType = 'clear' }) => {
  const config = WEATHER_CONFIG[weatherType] || WEATHER_CONFIG.clear;
  const containerRef = useRef(null);

  if (!config.particles) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Rain particles */}
      {config.type === 'rain' &&
        [...Array(config.particles)].map((_, i) => (
          <RainDrop
            key={i}
            delay={Math.random() * 2}
            duration={0.5 + Math.random() * 0.5}
            left={Math.random() * 100}
          />
        ))}

      {/* Snow particles */}
      {config.type === 'snow' &&
        [...Array(config.particles)].map((_, i) => (
          <Snowflake
            key={i}
            delay={Math.random() * 5}
            duration={5 + Math.random() * 5}
            left={Math.random() * 100}
            size={8 + Math.random() * 12}
          />
        ))}

      {/* Cloud particles */}
      {config.type === 'cloud' &&
        [...Array(config.particles)].map((_, i) => (
          <Cloud
            key={i}
            delay={i * 12}
            left={-20}
            top={5 + Math.random() * 30}
            scale={0.5 + Math.random() * 1}
          />
        ))}

      {/* Mist particles */}
      {config.type === 'mist' &&
        [...Array(config.particles)].map((_, i) => (
          <MistParticle
            key={i}
            delay={Math.random() * 10}
            left={Math.random() * 100}
            top={Math.random() * 100}
          />
        ))}

      {/* Lightning effect */}
      {config.lightning && <Lightning />}
    </div>
  );
};

// Weather fetcher hook
export const useWeather = (city = 'Kolkata') => {
  const [weather, setWeather] = useState('clear');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // Using Open-Meteo API (free, no key required)
        // First get coordinates for the city
        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
        );
        const geoData = await geoResponse.json();

        if (geoData.results && geoData.results[0]) {
          const { latitude, longitude } = geoData.results[0];

          // Then get weather
          const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=weather_code,temperature_2m`
          );
          const data = await weatherResponse.json();

          if (data.current) {
            setWeatherData({
              temp: Math.round(data.current.temperature_2m),
              code: data.current.weather_code,
            });

            // Map weather codes to types
            const code = data.current.weather_code;
            if (code === 0) setWeather('clear');
            else if (code <= 3) setWeather('clouds');
            else if (code <= 49) setWeather('fog');
            else if (code <= 59) setWeather('drizzle');
            else if (code <= 69) setWeather('rain');
            else if (code <= 79) setWeather('snow');
            else if (code <= 99) setWeather('thunderstorm');
            else setWeather('clear');
          }
        }
      } catch (error) {
        console.log('Weather fetch failed, using default');
        setWeather('clear');
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    // Refresh weather every 30 minutes
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [city]);

  return { weather, weatherData, loading };
};

// Weather indicator component
export const WeatherIndicator = ({ city = 'Kolkata', className = '' }) => {
  const { weather, weatherData, loading } = useWeather(city);

  const weatherIcons = {
    clear: '☀️',
    clouds: '☁️',
    fog: '🌫️',
    mist: '🌫️',
    drizzle: '🌦️',
    rain: '🌧️',
    snow: '❄️',
    thunderstorm: '⛈️',
  };

  if (loading) return null;

  return (
    <div className={`flex items-center gap-2 text-sm ${className}`}>
      <span>{weatherIcons[weather] || '🌡️'}</span>
      {weatherData && (
        <span className="text-[var(--text-secondary)]">
          {weatherData.temp}°C in {city}
        </span>
      )}
    </div>
  );
};

export default WeatherParticles;

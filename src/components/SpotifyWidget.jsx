import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Note: For real Spotify integration, you'd need:
// 1. Spotify Developer account
// 2. Backend server for OAuth token refresh
// 3. Currently playing API endpoint

// This is a mock widget that shows music taste
const SpotifyWidget = ({ className = '' }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Simulated favorite tracks (replace with real Spotify API)
  const favoriteTracks = [
    { name: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours' },
    { name: 'Starboy', artist: 'The Weeknd', album: 'Starboy' },
    { name: 'Shape of You', artist: 'Ed Sheeran', album: '÷' },
    { name: 'Levitating', artist: 'Dua Lipa', album: 'Future Nostalgia' },
    { name: 'Heat Waves', artist: 'Glass Animals', album: 'Dreamland' },
  ];

  useEffect(() => {
    // Simulate currently playing (randomly pick a track)
    const randomTrack = favoriteTracks[Math.floor(Math.random() * favoriteTracks.length)];
    setCurrentTrack(randomTrack);
    setIsPlaying(Math.random() > 0.3); // 70% chance "playing"
  }, []);

  if (!currentTrack) return null;

  return (
    <div className={`fixed bottom-6 left-6 z-40 ${className}`}>
      {/* Mini player button */}
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        className="glass rounded-full p-3 shadow-lg flex items-center gap-2 hover:scale-105 transition-transform"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        data-magnetic
        data-magnetic-strength="0.2"
      >
        {/* Spotify icon */}
        <svg className="w-6 h-6 text-green-500" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
        </svg>

        {/* Playing animation */}
        {isPlaying && (
          <div className="flex items-end gap-0.5 h-4">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="w-1 bg-green-500 rounded-full"
                animate={{
                  height: ['4px', '16px', '8px', '12px', '4px'],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
              />
            ))}
          </div>
        )}
      </motion.button>

      {/* Expanded player */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-16 left-0 glass rounded-xl p-4 shadow-2xl w-72"
          >
            {/* Header */}
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-5 h-5 text-green-500" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
              </svg>
              <span className="text-sm font-medium">
                {isPlaying ? 'Now Playing' : 'Recently Played'}
              </span>
            </div>

            {/* Current track */}
            <div className="flex items-center gap-3">
              {/* Album art placeholder */}
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center">
                <svg className="w-8 h-8 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
              </div>

              {/* Track info */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{currentTrack.name}</p>
                <p className="text-xs text-[var(--text-secondary)] truncate">
                  {currentTrack.artist}
                </p>
                <p className="text-xs text-[var(--text-tertiary)] truncate">
                  {currentTrack.album}
                </p>
              </div>
            </div>

            {/* Progress bar (simulated) */}
            {isPlaying && (
              <div className="mt-3">
                <div className="h-1 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-green-500"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 180, ease: 'linear' }}
                  />
                </div>
                <div className="flex justify-between text-xs text-[var(--text-tertiary)] mt-1">
                  <span>0:00</span>
                  <span>3:00</span>
                </div>
              </div>
            )}

            {/* Music taste */}
            <div className="mt-4 pt-3 border-t border-[var(--bg-tertiary)]">
              <p className="text-xs text-[var(--text-secondary)] mb-2">Music I code to:</p>
              <div className="flex flex-wrap gap-1">
                {['Lo-Fi', 'Indie', 'Electronic', 'Pop'].map((genre) => (
                  <span
                    key={genre}
                    className="text-xs px-2 py-0.5 bg-[var(--bg-tertiary)] rounded-full"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>

            {/* Connect prompt */}
            <a
              href="https://open.spotify.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-2 text-xs text-green-500 hover:text-green-400 transition-colors"
            >
              <span>Open Spotify</span>
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SpotifyWidget;

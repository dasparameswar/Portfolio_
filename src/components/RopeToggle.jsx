import { useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const RopeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);

  // Motion values for drag
  const y = useMotionValue(0);

  // Transform for rope stretch
  const ropeStretch = useTransform(y, [0, 60], [1, 1.2]);

  // Threshold to trigger toggle
  const TOGGLE_THRESHOLD = 50;

  const handleDragEnd = () => {
    setIsDragging(false);

    if (y.get() >= TOGGLE_THRESHOLD && !hasTriggered) {
      toggleTheme();
      setHasTriggered(true);
    }

    animate(y, 0, {
      type: 'spring',
      stiffness: 500,
      damping: 25,
      onComplete: () => setHasTriggered(false)
    });
  };

  const handleDrag = () => {
    if (y.get() >= TOGGLE_THRESHOLD && !hasTriggered) {
      toggleTheme();
      setHasTriggered(true);
    }
  };

  return (
    <div
      className="fixed top-4 right-8 z-[60]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => !isDragging && setIsHovered(false)}
    >
      {/* Hover trigger area - always visible but subtle */}
      <motion.div
        animate={{
          opacity: isHovered ? 0 : 1,
          scale: isHovered ? 0.8 : 1
        }}
        className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer glass"
        onClick={() => setIsHovered(true)}
      >
        {theme === 'dark' ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        )}
      </motion.div>

      {/* Rope and handle - only shows on hover */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{
          opacity: isHovered ? 1 : 0,
          y: isHovered ? 0 : -20,
          pointerEvents: isHovered ? 'auto' : 'none'
        }}
        transition={{ duration: 0.2 }}
        className="absolute top-0 right-0 flex flex-col items-center"
      >
        {/* Short rope SVG */}
        <motion.svg
          width="12"
          height="50"
          className="overflow-visible"
          style={{ scaleY: ropeStretch, transformOrigin: 'top' }}
        >
          {/* Rope shadow */}
          <path
            d="M6 0 C 4 12, 8 25, 6 38 C 5 44, 7 50, 6 50"
            stroke="rgba(0,0,0,0.2)"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
          {/* Main rope */}
          <path
            d="M6 0 C 4 12, 8 25, 6 38 C 5 44, 7 50, 6 50"
            stroke="#8B7355"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          {/* Rope highlight */}
          <path
            d="M5 0 C 3 12, 7 25, 5 38 C 4 44, 6 50, 5 50"
            stroke="#A69076"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
        </motion.svg>

        {/* Draggable Handle */}
        <motion.div
          drag="y"
          dragConstraints={{ top: 0, bottom: 70 }}
          dragElastic={0.05}
          style={{ y }}
          onDragStart={() => setIsDragging(true)}
          onDrag={handleDrag}
          onDragEnd={handleDragEnd}
          whileHover={{ scale: 1.1 }}
          whileDrag={{ scale: 1.15 }}
          className="cursor-grab active:cursor-grabbing touch-none -mt-1"
        >
          {/* Pull handle ball */}
          <motion.div
            animate={{
              boxShadow: isDragging
                ? '0 8px 25px rgba(139, 92, 246, 0.6)'
                : theme === 'dark'
                  ? '0 4px 15px rgba(139, 92, 246, 0.4)'
                  : '0 4px 15px rgba(245, 158, 11, 0.4)',
            }}
            className={`w-10 h-10 rounded-full relative transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-violet-400 via-purple-500 to-indigo-600'
                : 'bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-400'
            }`}
          >
            {/* Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              )}
            </div>

            {/* Shine */}
            <div className="absolute top-1.5 left-2.5 w-2 h-2 bg-white/40 rounded-full" />
          </motion.div>
        </motion.div>

        {/* Tooltip - "Drag to toggle" */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{
            opacity: isHovered && !isDragging ? 1 : 0,
            x: isHovered && !isDragging ? 0 : 10
          }}
          className="absolute top-12 right-full mr-3 whitespace-nowrap pointer-events-none"
        >
          <div className="glass px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
            Drag to toggle
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default RopeToggle;

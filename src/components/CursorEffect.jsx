import { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const CursorEffect = () => {
  const [isPointer, setIsPointer] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [trail, setTrail] = useState([]);

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 200 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      // Add to trail
      setTrail(prev => {
        const newTrail = [...prev, { x: e.clientX, y: e.clientY, id: Date.now() }];
        return newTrail.slice(-15); // Keep last 15 points
      });
    };

    const handleMouseEnter = () => setIsHidden(false);
    const handleMouseLeave = () => setIsHidden(true);

    const handlePointerChange = () => {
      const hoveredElement = document.elementFromPoint(cursorX.get(), cursorY.get());
      if (hoveredElement) {
        const computedStyle = window.getComputedStyle(hoveredElement);
        setIsPointer(
          computedStyle.cursor === 'pointer' ||
          hoveredElement.tagName === 'A' ||
          hoveredElement.tagName === 'BUTTON'
        );
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('mouseover', handlePointerChange);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('mouseover', handlePointerChange);
    };
  }, [cursorX, cursorY]);

  // Remove old trail points
  useEffect(() => {
    const interval = setInterval(() => {
      setTrail(prev => prev.filter(p => Date.now() - p.id < 500));
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Don't show on touch devices
  if (typeof window !== 'undefined' && 'ontouchstart' in window) {
    return null;
  }

  return (
    <>
      {/* Trail effect */}
      {trail.map((point, i) => (
        <motion.div
          key={point.id}
          initial={{ opacity: 0.5, scale: 1 }}
          animate={{ opacity: 0, scale: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed pointer-events-none z-[9998] w-2 h-2 rounded-full"
          style={{
            left: point.x - 4,
            top: point.y - 4,
            background: `linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))`,
          }}
        />
      ))}

      {/* Main cursor */}
      <motion.div
        className="fixed pointer-events-none z-[9999] mix-blend-difference"
        style={{
          left: cursorXSpring,
          top: cursorYSpring,
          x: '-50%',
          y: '-50%',
          opacity: isHidden ? 0 : 1,
        }}
      >
        <motion.div
          animate={{
            scale: isPointer ? 1.5 : 1,
            rotate: isPointer ? 45 : 0,
          }}
          transition={{ duration: 0.2 }}
          className="w-5 h-5 border-2 border-white rounded-full flex items-center justify-center"
        >
          {isPointer && (
            <div className="w-1.5 h-1.5 bg-white rounded-full" />
          )}
        </motion.div>
      </motion.div>

      {/* Outer ring */}
      <motion.div
        className="fixed pointer-events-none z-[9998]"
        style={{
          left: cursorX,
          top: cursorY,
          x: '-50%',
          y: '-50%',
          opacity: isHidden ? 0 : 0.5,
        }}
      >
        <motion.div
          animate={{
            scale: isPointer ? 2 : 1,
          }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="w-10 h-10 border border-[var(--accent-primary)]/50 rounded-full"
        />
      </motion.div>
    </>
  );
};

export default CursorEffect;

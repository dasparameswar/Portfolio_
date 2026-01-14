import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const MorphingBlobs = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-5">
      {/* Primary blob */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
        style={{
          background: 'radial-gradient(circle, var(--accent-primary) 0%, transparent 70%)',
          top: '10%',
          left: '-10%',
        }}
        animate={{
          scale: [1, 1.2, 1.1, 1],
          x: [0, 100, 50, 0],
          y: [0, 50, 100, 0],
          borderRadius: [
            '60% 40% 30% 70% / 60% 30% 70% 40%',
            '30% 60% 70% 40% / 50% 60% 30% 60%',
            '60% 40% 30% 70% / 60% 30% 70% 40%',
          ],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Secondary blob */}
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full opacity-15 blur-3xl"
        style={{
          background: 'radial-gradient(circle, var(--accent-secondary) 0%, transparent 70%)',
          top: '50%',
          right: '-15%',
        }}
        animate={{
          scale: [1.1, 1, 1.2, 1.1],
          x: [0, -80, -40, 0],
          y: [0, -60, 40, 0],
          borderRadius: [
            '40% 60% 60% 40% / 60% 40% 60% 40%',
            '60% 40% 30% 70% / 40% 60% 70% 30%',
            '40% 60% 60% 40% / 60% 40% 60% 40%',
          ],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Tertiary blob */}
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full opacity-10 blur-3xl"
        style={{
          background: 'radial-gradient(circle, #60A5FA 0%, transparent 70%)',
          bottom: '10%',
          left: '30%',
        }}
        animate={{
          scale: [1, 1.15, 0.95, 1],
          x: [0, 60, -30, 0],
          y: [0, -40, 20, 0],
          borderRadius: [
            '50% 50% 50% 50% / 50% 50% 50% 50%',
            '70% 30% 50% 50% / 30% 70% 50% 50%',
            '50% 50% 50% 50% / 50% 50% 50% 50%',
          ],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Accent blob 1 */}
      <motion.div
        className="absolute w-[300px] h-[300px] rounded-full opacity-10 blur-2xl"
        style={{
          background: 'radial-gradient(circle, #A78BFA 0%, transparent 70%)',
          top: '30%',
          left: '50%',
        }}
        animate={{
          scale: [1, 1.3, 1],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* Accent blob 2 */}
      <motion.div
        className="absolute w-[350px] h-[350px] rounded-full opacity-8 blur-3xl"
        style={{
          background: 'radial-gradient(circle, #F472B6 0%, transparent 70%)',
          bottom: '20%',
          right: '20%',
        }}
        animate={{
          scale: [1.1, 0.9, 1.1],
          x: [0, -50, 30, 0],
          y: [0, 30, -20, 0],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Small floating orbs */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-4 h-4 rounded-full"
          style={{
            background: `var(--accent-${i % 2 === 0 ? 'primary' : 'secondary'})`,
            left: `${15 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
            filter: 'blur(2px)',
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.5, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 4 + i,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.5,
          }}
        />
      ))}
    </div>
  );
};

export default MorphingBlobs;

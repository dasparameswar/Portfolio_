import { useRef, useState, lazy, Suspense } from 'react';
import { motion, useInView } from 'framer-motion';
import { Code2, Server, Smartphone, Brain, Cloud, Globe2 } from 'lucide-react';
import { skills } from '../data/portfolioData';
import InteractiveTerminal from '../components/InteractiveTerminal';

// Lazy load 3D skill orbit for performance
const SkillOrbit3D = lazy(() => import('../components/SkillOrbit'));

const categoryIcons = {
  frontend: Code2,
  backend: Server,
  mobile: Smartphone,
  aiml: Brain,
  devops: Cloud,
};

const categoryColors = {
  frontend: '#61dafb',
  backend: '#68a063',
  mobile: '#a855f7',
  aiml: '#f59e0b',
  devops: '#06b6d4',
};

const categoryNames = {
  frontend: 'Frontend',
  backend: 'Backend',
  mobile: 'Mobile',
  aiml: 'AI / ML',
  devops: 'DevOps',
};

const SkillBar = ({ skill, index, isInView }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ delay: index * 0.1 }}
      className="mb-4"
    >
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium">{skill.name}</span>
        <span className="text-sm text-[var(--text-secondary)]">{skill.level}%</span>
      </div>
      <div className="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={isInView ? { width: `${skill.level}%` } : {}}
          transition={{ duration: 1, delay: index * 0.1, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] rounded-full"
        />
      </div>
    </motion.div>
  );
};

const SkillOrb = ({ skill, index, total, isHovered }) => {
  const angle = (index / total) * Math.PI * 2;
  const radius = 120;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: 1,
        x: isHovered ? x * 1.2 : x,
        y: isHovered ? y * 1.2 : y,
      }}
      transition={{ delay: index * 0.05, duration: 0.5 }}
      whileHover={{ scale: 1.2, zIndex: 10 }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer"
    >
      <div className="glass px-3 py-1.5 rounded-full text-sm whitespace-nowrap hover:bg-[var(--accent-primary)]/20 transition-colors">
        {skill.name}
      </div>
    </motion.div>
  );
};

const CategoryCard = ({ category, skills, isActive, onClick }) => {
  const Icon = categoryIcons[category];
  const color = categoryColors[category];

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      className={`relative p-6 rounded-2xl text-left transition-all duration-300 w-full ${
        isActive
          ? 'glass border-2 border-[var(--accent-primary)]'
          : 'glass border-2 border-transparent hover:border-[var(--accent-primary)]/30'
      }`}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon size={24} style={{ color }} />
      </div>
      <h4 className="font-semibold mb-1">{categoryNames[category]}</h4>
      <p className="text-sm text-[var(--text-secondary)]">
        {skills.length} technologies
      </p>
      {isActive && (
        <motion.div
          layoutId="activeIndicator"
          className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-8 bg-gradient-to-b from-[var(--accent-primary)] to-[var(--accent-secondary)] rounded-full"
        />
      )}
    </motion.button>
  );
};

const Skills = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const [activeCategory, setActiveCategory] = useState('frontend');
  const [viewMode, setViewMode] = useState('bars'); // 'bars', 'orbs', or '3d'

  return (
    <section id="skills" ref={sectionRef} className="min-h-screen py-20 relative">
      {/* Background decoration */}
      <div className="absolute top-1/3 right-0 w-96 h-96 bg-[var(--accent-secondary)]/10 rounded-full blur-[120px] translate-x-1/2" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-sm uppercase tracking-widest text-[var(--accent-primary)] mb-4">
            What I work with
          </h2>
          <h3 className="text-4xl sm:text-5xl font-bold mb-4">
            Technical <span className="gradient-text">Skills</span>
          </h3>
          <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
            A comprehensive toolkit built over years of hands-on experience
          </p>
        </motion.div>

        {/* View Mode Toggle */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          className="flex justify-center gap-2 mb-12"
        >
          <button
            onClick={() => setViewMode('bars')}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              viewMode === 'bars'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'glass hover:bg-[var(--bg-tertiary)]'
            }`}
          >
            Progress Bars
          </button>
          <button
            onClick={() => setViewMode('orbs')}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              viewMode === 'orbs'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'glass hover:bg-[var(--bg-tertiary)]'
            }`}
          >
            Skill Orbs
          </button>
          <button
            onClick={() => setViewMode('3d')}
            className={`px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
              viewMode === '3d'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'glass hover:bg-[var(--bg-tertiary)]'
            }`}
          >
            <Globe2 size={16} />
            3D Orbit
          </button>
        </motion.div>

        {/* 3D Orbit View */}
        {viewMode === '3d' ? (
          <Suspense fallback={
            <div className="h-[500px] flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
            </div>
          }>
            <SkillOrbit3D />
          </Suspense>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Category Selection */}
            <div className="space-y-4">
              {Object.keys(skills).map((category) => (
                <CategoryCard
                  key={category}
                  category={category}
                  skills={skills[category]}
                  isActive={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                />
              ))}
            </div>

            {/* Skills Display */}
            <div className="lg:col-span-2">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="glass p-8 rounded-2xl min-h-[400px]"
              >
                <div className="flex items-center gap-3 mb-6">
                  {(() => {
                    const Icon = categoryIcons[activeCategory];
                    return (
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${categoryColors[activeCategory]}20` }}
                      >
                        <Icon size={20} style={{ color: categoryColors[activeCategory] }} />
                      </div>
                    );
                  })()}
                  <h4 className="text-xl font-semibold">{categoryNames[activeCategory]}</h4>
                </div>

                {viewMode === 'bars' ? (
                  <div className="grid sm:grid-cols-2 gap-x-8">
                    {skills[activeCategory].map((skill, index) => (
                      <SkillBar key={skill.name} skill={skill} index={index} isInView={isInView} />
                    ))}
                  </div>
                ) : (
                  <div className="relative h-[300px] flex items-center justify-center">
                    {/* Center icon */}
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center z-10"
                      style={{ backgroundColor: `${categoryColors[activeCategory]}30` }}
                    >
                      {(() => {
                        const Icon = categoryIcons[activeCategory];
                        return <Icon size={32} style={{ color: categoryColors[activeCategory] }} />;
                      })()}
                    </div>
                    {/* Orbiting skills */}
                    {skills[activeCategory].map((skill, index) => (
                      <SkillOrb
                        key={skill.name}
                        skill={skill}
                        index={index}
                        total={skills[activeCategory].length}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        )}

        {/* All Skills Tags */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5 }}
          className="mt-16"
        >
          <h4 className="text-center text-lg font-semibold mb-6">All Technologies</h4>
          <div className="flex flex-wrap justify-center gap-3">
            {Object.values(skills)
              .flat()
              .map((skill, index) => (
                <motion.span
                  key={skill.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={isInView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ delay: index * 0.02 }}
                  whileHover={{ scale: 1.1, y: -2 }}
                  className="px-4 py-2 glass rounded-full text-sm cursor-default hover:bg-[var(--accent-primary)]/20 transition-colors"
                >
                  {skill.name}
                </motion.span>
              ))}
          </div>
        </motion.div>

        {/* Interactive Terminal */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.7 }}
          className="mt-20"
        >
          <h4 className="text-center text-lg font-semibold mb-2">Interactive Terminal</h4>
          <p className="text-center text-[var(--text-secondary)] mb-8">
            Type commands to explore my portfolio in a fun way!
          </p>
          <InteractiveTerminal />
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;

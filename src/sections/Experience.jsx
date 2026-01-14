import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Briefcase, Calendar, MapPin, ChevronRight, Star } from 'lucide-react';
import { experience } from '../data/portfolioData';

const TimelineItem = ({ item, index, isInView, isActive, onClick }) => {
  const isEven = index % 2 === 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: isEven ? -50 : 50 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ delay: index * 0.2, duration: 0.6 }}
      className={`relative flex items-center ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} flex-row`}
    >
      {/* Content Card */}
      <motion.div
        onClick={onClick}
        whileHover={{ scale: 1.02 }}
        className={`w-full lg:w-[calc(50%-40px)] cursor-pointer ${isEven ? 'lg:pr-8' : 'lg:pl-8'}`}
      >
        <div
          className={`glass p-6 rounded-2xl transition-all duration-300 ${
            isActive ? 'border-2 border-[var(--accent-primary)] glow-box' : 'border-2 border-transparent hover:border-[var(--accent-primary)]/30'
          } ${item.type === 'current' ? 'relative overflow-hidden' : ''}`}
        >
          {/* Current job indicator */}
          {item.type === 'current' && (
            <div className="absolute top-0 right-0 px-3 py-1 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white text-xs font-medium rounded-bl-xl">
              Current
            </div>
          )}

          <div className="flex items-start justify-between mb-4">
            <div>
              <h4 className="text-xl font-semibold">{item.role}</h4>
              <p className="text-[var(--accent-primary)] font-medium">{item.company}</p>
            </div>
            <div className="flex items-center gap-1 text-sm text-[var(--text-secondary)]">
              <Calendar size={14} />
              {item.period}
            </div>
          </div>

          {/* Highlights */}
          <motion.div
            initial={false}
            animate={{ height: isActive ? 'auto' : 0, opacity: isActive ? 1 : 0 }}
            className="overflow-hidden"
          >
            <ul className="space-y-2 mt-4">
              {item.highlights.map((highlight, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={isActive ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                >
                  <ChevronRight size={16} className="text-[var(--accent-primary)] flex-shrink-0 mt-0.5" />
                  {highlight}
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {!isActive && (
            <p className="text-sm text-[var(--text-secondary)] mt-2">Click to see details</p>
          )}
        </div>
      </motion.div>

      {/* Timeline Node */}
      <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center justify-center">
        <motion.div
          animate={isActive ? { scale: 1.2 } : { scale: 1 }}
          className={`w-12 h-12 rounded-full flex items-center justify-center z-10 ${
            item.type === 'current'
              ? 'bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)]'
              : 'glass border-2 border-[var(--accent-primary)]'
          }`}
        >
          <Briefcase size={20} className={item.type === 'current' ? 'text-white' : ''} />
        </motion.div>
      </div>

      {/* Empty space for other side */}
      <div className="hidden lg:block w-[calc(50%-40px)]" />
    </motion.div>
  );
};

const MobileTimeline = ({ item, index, isInView, isActive, onClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.2 }}
      className="relative pl-8 pb-8 last:pb-0"
    >
      {/* Timeline line */}
      <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[var(--accent-primary)] to-[var(--accent-secondary)]" />

      {/* Timeline node */}
      <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center">
        {item.type === 'current' ? (
          <Star size={12} className="text-white" />
        ) : (
          <div className="w-2 h-2 rounded-full bg-white" />
        )}
      </div>

      {/* Content */}
      <motion.div
        onClick={onClick}
        whileTap={{ scale: 0.98 }}
        className={`glass p-5 rounded-xl cursor-pointer transition-all ${
          isActive ? 'border-2 border-[var(--accent-primary)]' : 'border-2 border-transparent'
        }`}
      >
        {item.type === 'current' && (
          <span className="inline-block px-2 py-0.5 mb-2 text-xs font-medium bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white rounded-full">
            Current
          </span>
        )}
        <h4 className="font-semibold">{item.role}</h4>
        <p className="text-[var(--accent-primary)] text-sm">{item.company}</p>
        <p className="text-xs text-[var(--text-secondary)] mt-1">{item.period}</p>

        <motion.div
          initial={false}
          animate={{ height: isActive ? 'auto' : 0, opacity: isActive ? 1 : 0 }}
          className="overflow-hidden"
        >
          <ul className="mt-3 space-y-1.5">
            {item.highlights.map((highlight, i) => (
              <li key={i} className="text-sm text-[var(--text-secondary)] flex items-start gap-2">
                <ChevronRight size={14} className="text-[var(--accent-primary)] flex-shrink-0 mt-0.5" />
                {highlight}
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

const Experience = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section id="experience" ref={sectionRef} className="min-h-screen py-20 relative">
      {/* Background decoration */}
      <div className="absolute top-1/2 right-0 w-72 h-72 bg-[var(--accent-secondary)]/10 rounded-full blur-[100px] translate-x-1/2" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-sm uppercase tracking-widest text-[var(--accent-primary)] mb-4">
            My Journey
          </h2>
          <h3 className="text-4xl sm:text-5xl font-bold mb-4">
            Work <span className="gradient-text">Experience</span>
          </h3>
          <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
            From mobile apps to AI-powered web platforms, here's my professional journey
          </p>
        </motion.div>

        {/* Desktop Timeline */}
        <div className="hidden lg:block relative">
          {/* Center line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[var(--accent-primary)] via-[var(--accent-secondary)] to-transparent" />

          <div className="space-y-12">
            {experience.map((item, index) => (
              <TimelineItem
                key={item.id}
                item={item}
                index={index}
                isInView={isInView}
                isActive={activeIndex === index}
                onClick={() => setActiveIndex(activeIndex === index ? -1 : index)}
              />
            ))}
          </div>
        </div>

        {/* Mobile Timeline */}
        <div className="lg:hidden">
          {experience.map((item, index) => (
            <MobileTimeline
              key={item.id}
              item={item}
              index={index}
              isInView={isInView}
              isActive={activeIndex === index}
              onClick={() => setActiveIndex(activeIndex === index ? -1 : index)}
            />
          ))}
        </div>

        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.8 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { value: '3+', label: 'Years Experience' },
            { value: '3', label: 'Companies' },
            { value: '10+', label: 'Projects Delivered' },
            { value: '500K+', label: 'Users Impacted' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -5 }}
              className="glass p-6 rounded-xl text-center"
            >
              <div className="text-3xl font-bold gradient-text">{stat.value}</div>
              <div className="text-sm text-[var(--text-secondary)]">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Experience;

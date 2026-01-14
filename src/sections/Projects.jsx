import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ExternalLink, Github, ArrowRight, Sparkles } from 'lucide-react';
import { projects } from '../data/portfolioData';

const ProjectCard = ({ project, index, isInView }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.6 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative"
      style={{ perspective: '1000px' }}
    >
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl -z-10"
        style={{ backgroundColor: project.color + '30' }}
      />

      <div className="glass rounded-2xl overflow-hidden h-full flex flex-col">
        {/* Project Image/Preview with Device Mockup */}
        <div
          className="relative h-48 overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${project.color}20, ${project.color}40)`,
          }}
        >
          {/* Device Mockup */}
          <div className="absolute inset-0 flex items-center justify-center">
            {project.type === 'mobile' ? (
              // Phone mockup
              <motion.div
                animate={{ y: isHovered ? -5 : 0 }}
                className="relative w-20 h-36 bg-gray-900 rounded-xl border-4 border-gray-800 shadow-2xl"
              >
                <div className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-gray-800 rounded-full" />
                <div
                  className="w-full h-full rounded-lg overflow-hidden"
                  style={{ backgroundColor: project.color + '40' }}
                >
                  <div className="p-2 space-y-1">
                    <div className="w-full h-2 rounded" style={{ backgroundColor: project.color }} />
                    <div className="w-3/4 h-2 rounded bg-white/20" />
                    <div className="w-1/2 h-2 rounded bg-white/20" />
                  </div>
                </div>
              </motion.div>
            ) : (
              // Laptop mockup
              <motion.div
                animate={{ y: isHovered ? -5 : 0, rotateX: isHovered ? 5 : 0 }}
                className="relative"
              >
                <div className="w-40 h-24 bg-gray-900 rounded-t-lg border-4 border-gray-800 border-b-0">
                  <div
                    className="w-full h-full rounded-t overflow-hidden"
                    style={{ backgroundColor: project.color + '30' }}
                  >
                    <div className="p-2 space-y-1">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-red-400" />
                        <div className="w-2 h-2 rounded-full bg-yellow-400" />
                        <div className="w-2 h-2 rounded-full bg-green-400" />
                      </div>
                      <div className="w-full h-2 rounded" style={{ backgroundColor: project.color }} />
                      <div className="w-3/4 h-1.5 rounded bg-white/20" />
                      <div className="w-1/2 h-1.5 rounded bg-white/20" />
                    </div>
                  </div>
                </div>
                <div className="w-44 h-2 bg-gray-700 rounded-b-lg mx-auto" />
                <div className="w-24 h-1 bg-gray-600 rounded-b mx-auto" />
              </motion.div>
            )}
          </div>

          {/* Metrics badge */}
          <div className="absolute top-4 left-4 glass px-3 py-1 rounded-full">
            <span className="text-xs font-medium">{project.metrics}</span>
          </div>

          {/* Type badge */}
          <div className="absolute top-4 right-4 glass px-3 py-1 rounded-full">
            <span className="text-xs font-medium capitalize">{project.type || 'web'}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-grow">
          <h4 className="text-xl font-semibold mb-2 group-hover:text-[var(--accent-primary)] transition-colors">
            {project.title}
          </h4>
          <p className="text-[var(--text-secondary)] text-sm mb-4 flex-grow">
            {project.description}
          </p>

          {/* Tech Stack */}
          <div className="flex flex-wrap gap-2 mb-4">
            {project.tech.map((tech) => (
              <span
                key={tech}
                className="px-2 py-1 text-xs rounded-md bg-[var(--bg-tertiary)]"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white text-sm font-medium"
            >
              <ExternalLink size={16} />
              View Project
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-lg glass hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <Github size={20} />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const FeaturedProject = ({ project, isInView }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="glass rounded-3xl overflow-hidden mb-16"
    >
      <div className="grid lg:grid-cols-2">
        {/* Preview with Device Mockup */}
        <div
          className="relative h-64 lg:h-auto min-h-[300px]"
          style={{
            background: `linear-gradient(135deg, ${project.color}20, ${project.color}40)`,
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            {project.type === 'mobile' ? (
              // Large phone mockup
              <motion.div
                animate={{ y: isHovered ? -10 : 0, rotateY: isHovered ? 5 : 0 }}
                transition={{ duration: 0.3 }}
                className="relative w-32 h-56 bg-gray-900 rounded-3xl border-4 border-gray-800 shadow-2xl"
                style={{ perspective: '1000px' }}
              >
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-1.5 bg-gray-800 rounded-full" />
                <div
                  className="w-full h-full rounded-2xl overflow-hidden"
                  style={{ backgroundColor: project.color + '40' }}
                >
                  <div className="p-3 space-y-2">
                    <div className="w-full h-3 rounded" style={{ backgroundColor: project.color }} />
                    <div className="w-3/4 h-2 rounded bg-white/20" />
                    <div className="w-1/2 h-2 rounded bg-white/20" />
                    <div className="w-full h-16 rounded-lg bg-white/10 mt-4" />
                    <div className="w-2/3 h-2 rounded bg-white/20" />
                  </div>
                </div>
              </motion.div>
            ) : (
              // Large laptop mockup
              <motion.div
                animate={{ y: isHovered ? -10 : 0, rotateX: isHovered ? 5 : 0 }}
                transition={{ duration: 0.3 }}
                className="relative"
              >
                <div className="w-64 h-40 bg-gray-900 rounded-t-xl border-4 border-gray-800 border-b-0 shadow-2xl">
                  <div
                    className="w-full h-full rounded-t-lg overflow-hidden"
                    style={{ backgroundColor: project.color + '30' }}
                  >
                    <div className="p-3 space-y-2">
                      <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-400" />
                        <div className="w-3 h-3 rounded-full bg-yellow-400" />
                        <div className="w-3 h-3 rounded-full bg-green-400" />
                      </div>
                      <div className="w-full h-3 rounded" style={{ backgroundColor: project.color }} />
                      <div className="w-3/4 h-2 rounded bg-white/20" />
                      <div className="w-1/2 h-2 rounded bg-white/20" />
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div className="h-8 rounded bg-white/10" />
                        <div className="h-8 rounded bg-white/10" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="w-72 h-3 bg-gray-700 rounded-b-xl mx-auto" />
                <div className="w-40 h-1.5 bg-gray-600 rounded-b mx-auto" />
              </motion.div>
            )}
          </div>
          <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[var(--accent-primary)]">
            <span className="text-xs font-medium text-white">Featured</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 lg:p-12">
          <h3 className="text-3xl font-bold mb-4">{project.title}</h3>
          <p className="text-[var(--text-secondary)] mb-6">{project.description}</p>

          <div className="mb-6">
            <span className="text-sm text-[var(--text-secondary)]">Key Metrics</span>
            <p className="text-2xl font-bold gradient-text">{project.metrics}</p>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {project.tech.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1.5 text-sm rounded-lg bg-[var(--bg-tertiary)]"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white font-medium"
            >
              View Live Demo
              <ArrowRight size={18} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-6 py-3 rounded-xl glass hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <Github size={18} />
              Source Code
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Projects = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const [filter, setFilter] = useState('all');

  const filters = ['all', 'web', 'mobile', 'ai'];

  const filteredProjects = filter === 'all'
    ? projects
    : projects.filter(p => p.type === filter || (filter === 'web' && !p.type));

  return (
    <section id="projects" ref={sectionRef} className="min-h-screen py-20 relative">
      {/* Background decoration */}
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[var(--accent-primary)]/10 rounded-full blur-[120px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-sm uppercase tracking-widest text-[var(--accent-primary)] mb-4">
            My Work
          </h2>
          <h3 className="text-4xl sm:text-5xl font-bold mb-4">
            Featured <span className="gradient-text">Projects</span>
          </h3>
          <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
            A showcase of my recent work, from AI-powered applications to mobile apps with millions of downloads
          </p>
        </motion.div>

        {/* Filter Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2 }}
          className="flex justify-center gap-3 mb-12"
        >
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all capitalize ${
                filter === f
                  ? 'bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white'
                  : 'glass hover:bg-[var(--bg-tertiary)]'
              }`}
            >
              {f}
            </button>
          ))}
        </motion.div>

        {/* Featured Project */}
        {filteredProjects.length > 0 && (
          <FeaturedProject project={filteredProjects[0]} isInView={isInView} />
        )}

        {/* Project Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.slice(1).map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              isInView={isInView}
            />
          ))}
        </div>

        {/* View More Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8 }}
          className="text-center mt-12"
        >
          <motion.a
            href="https://github.com/dasparameswar"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl glass hover:bg-[var(--bg-tertiary)] transition-colors"
          >
            <Github size={20} />
            View More on GitHub
            <ArrowRight size={18} />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default Projects;

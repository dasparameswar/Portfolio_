import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { MapPin, Mail, Phone, Calendar, GraduationCap, Award } from 'lucide-react';
import { personalInfo, education, certifications } from '../data/portfolioData';

const About = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <section id="about" ref={sectionRef} className="min-h-screen py-20 relative">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-[var(--accent-primary)]/10 rounded-full blur-[100px] -translate-x-1/2" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-sm uppercase tracking-widest text-[var(--accent-primary)] mb-4">
            Get to know me
          </h2>
          <h3 className="text-4xl sm:text-5xl font-bold mb-4">
            About <span className="gradient-text">Me</span>
          </h3>
          <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
            A passionate developer on a mission to create impactful digital experiences
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="grid lg:grid-cols-2 gap-12"
        >
          {/* Left - Photo & Personal Info */}
          <motion.div variants={itemVariants} className="space-y-8">
            {/* Photo */}
            <div className="relative mx-auto lg:mx-0 w-72 h-80 sm:w-80 sm:h-96">
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] rounded-2xl rotate-6" />
              <div className="absolute inset-0 glass rounded-2xl overflow-hidden">
                <img
                  src="/photo.jpg"
                  alt="Parameswar Das"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              {/* Floating badge */}
              <motion.div
                initial={{ scale: 0 }}
                animate={isInView ? { scale: 1 } : {}}
                transition={{ delay: 0.5, type: 'spring' }}
                className="absolute -bottom-4 -right-4 glass px-4 py-2 rounded-xl"
              >
                <p className="text-sm font-medium gradient-text">3+ Years Experience</p>
              </motion.div>
            </div>

            {/* Personal Info Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass p-4 rounded-xl">
                <MapPin size={20} className="text-[var(--accent-primary)] mb-2" />
                <p className="text-sm text-[var(--text-secondary)]">Location</p>
                <p className="font-medium">{personalInfo.location}</p>
              </div>
              <div className="glass p-4 rounded-xl">
                <Mail size={20} className="text-[var(--accent-primary)] mb-2" />
                <p className="text-sm text-[var(--text-secondary)]">Email</p>
                <p className="font-medium text-sm break-all">{personalInfo.email}</p>
              </div>
              <div className="glass p-4 rounded-xl">
                <Phone size={20} className="text-[var(--accent-primary)] mb-2" />
                <p className="text-sm text-[var(--text-secondary)]">Phone</p>
                <p className="font-medium">{personalInfo.phone}</p>
              </div>
              <div className="glass p-4 rounded-xl">
                <Calendar size={20} className="text-[var(--accent-primary)] mb-2" />
                <p className="text-sm text-[var(--text-secondary)]">Born</p>
                <p className="font-medium">June 27, 2001</p>
              </div>
            </div>
          </motion.div>

          {/* Right - Story & Education */}
          <motion.div variants={itemVariants} className="space-y-8">
            {/* My Story */}
            <div className="glass p-6 rounded-2xl">
              <h4 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center">
                  <Sparkles size={16} className="text-white" />
                </span>
                My Story
              </h4>
              <div className="space-y-4 text-[var(--text-secondary)]">
                <p>
                  My journey into tech started during my B.Tech at ISBM Pune, where I discovered
                  my passion for building things that people actually use. What began as curiosity
                  about how apps work turned into a full-blown obsession with creating seamless
                  digital experiences.
                </p>
                <p>
                  Over the past 3+ years, I've had the privilege of working on everything from
                  healthcare platforms serving thousands of users to AI-powered applications
                  that push the boundaries of what's possible in the browser.
                </p>
                <p>
                  Today, I specialize in React ecosystems, mobile development with React Native,
                  and integrating emerging AI technologies. I'm particularly excited about
                  vector databases, 3D web experiences, and making AI accessible to everyday users.
                </p>
              </div>
            </div>

            {/* Education */}
            <div className="glass p-6 rounded-2xl">
              <h4 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center">
                  <GraduationCap size={16} className="text-white" />
                </span>
                Education
              </h4>
              <div className="border-l-2 border-[var(--accent-primary)] pl-4">
                <h5 className="font-semibold">{education.degree}</h5>
                <p className="text-[var(--text-secondary)]">{education.institution}</p>
                <p className="text-sm text-[var(--text-secondary)]">{education.period}</p>
                <p className="mt-2">
                  <span className="text-[var(--accent-primary)] font-medium">CGPA: {education.cgpa}</span>
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {education.coursework.slice(0, 4).map((course, index) => (
                    <span key={index} className="px-2 py-1 text-xs bg-[var(--bg-tertiary)] rounded-md">
                      {course}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Certifications */}
            <div className="glass p-6 rounded-2xl">
              <h4 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center">
                  <Award size={16} className="text-white" />
                </span>
                Certifications
              </h4>
              <ul className="space-y-2">
                {certifications.map((cert, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] mt-2 flex-shrink-0" />
                    {cert}
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

// Import Sparkles icon
const Sparkles = ({ size, className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    <path d="M5 3v4"/>
    <path d="M19 17v4"/>
    <path d="M3 5h4"/>
    <path d="M17 19h4"/>
  </svg>
);

export default About;

import { motion } from 'framer-motion';
import { Heart, ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { personalInfo } from '../data/portfolioData';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative py-12 border-t border-[var(--bg-tertiary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8 items-center">
          {/* Left - Logo & Copyright */}
          <div className="text-center md:text-left">
            <motion.a
              href="#home"
              className="inline-flex items-center gap-2 mb-2"
              whileHover={{ scale: 1.05 }}
            >
              <img src="/logo.png" alt="Logo" className="w-8 h-8 rounded-lg" />
              <span className="text-xl font-bold gradient-text">Parameswar</span>
            </motion.a>
            <p className="text-sm text-[var(--text-secondary)]">
              Full-Stack Developer
            </p>
          </div>

          {/* Center - Social Links */}
          <div className="flex justify-center gap-4">
            <motion.a
              href={personalInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -3 }}
              className="p-3 glass rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <Github size={20} />
            </motion.a>
            <motion.a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -3 }}
              className="p-3 glass rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <Linkedin size={20} />
            </motion.a>
            <motion.a
              href={`mailto:${personalInfo.email}`}
              whileHover={{ y: -3 }}
              className="p-3 glass rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <Mail size={20} />
            </motion.a>
          </div>

          {/* Right - Back to Top */}
          <div className="flex justify-center md:justify-end">
            <motion.button
              onClick={scrollToTop}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.9 }}
              className="flex items-center gap-2 px-4 py-2 glass rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <ArrowUp size={18} />
              <span className="text-sm">Back to Top</span>
            </motion.button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-[var(--bg-tertiary)]">
          <p className="text-center text-sm text-[var(--text-secondary)]">
            &copy; {currentYear} {personalInfo.name}. Built with{' '}
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="inline-block"
            >
              <Heart size={14} className="inline text-red-500 fill-red-500" />
            </motion.span>{' '}
            using React, Three.js & Framer Motion
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

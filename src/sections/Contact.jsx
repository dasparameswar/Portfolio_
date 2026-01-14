import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Send, Mail, Phone, MapPin, Github, Linkedin, Twitter, CheckCircle, Loader2 } from 'lucide-react';
import { personalInfo } from '../data/portfolioData';

const ContactInfo = ({ icon: Icon, label, value, href }) => (
  <motion.a
    href={href}
    target={href.startsWith('http') ? '_blank' : undefined}
    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
    whileHover={{ x: 5 }}
    className="flex items-center gap-4 p-4 glass rounded-xl hover:bg-[var(--bg-tertiary)] transition-colors group"
  >
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center group-hover:scale-110 transition-transform">
      <Icon size={20} className="text-white" />
    </div>
    <div>
      <p className="text-sm text-[var(--text-secondary)]">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  </motion.a>
);

const SocialLink = ({ href, icon: Icon, label }) => (
  <motion.a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    whileHover={{ y: -5, scale: 1.1 }}
    whileTap={{ scale: 0.9 }}
    className="w-12 h-12 glass rounded-xl flex items-center justify-center hover:bg-[var(--accent-primary)] transition-colors group"
    title={label}
  >
    <Icon size={20} className="group-hover:text-white transition-colors" />
  </motion.a>
);

const InputField = ({ label, name, type = 'text', placeholder, value, onChange, required, rows }) => {
  const Component = rows ? 'textarea' : 'input';

  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium">
        {label} {required && <span className="text-[var(--accent-primary)]">*</span>}
      </label>
      <Component
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        rows={rows}
        className="w-full px-4 py-3 rounded-xl bg-[var(--bg-tertiary)] border-2 border-transparent focus:border-[var(--accent-primary)] outline-none transition-colors resize-none placeholder:text-[var(--text-secondary)]/50"
      />
    </div>
  );
};

const Contact = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState('idle'); // idle, loading, success, error

  const handleChange = (e) => {
    setFormState((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');

    // Simulate form submission
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // In production, replace with actual form submission logic
    // Example: send to your backend API or use a service like Formspree
    console.log('Form submitted:', formState);

    setStatus('success');
    setFormState({ name: '', email: '', subject: '', message: '' });

    // Reset status after 3 seconds
    setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <section id="contact" ref={sectionRef} className="min-h-screen py-20 relative">
      {/* Background decoration */}
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[var(--accent-primary)]/10 rounded-full blur-[120px] -translate-x-1/2" />
      <div className="absolute top-1/3 right-0 w-72 h-72 bg-[var(--accent-secondary)]/10 rounded-full blur-[100px] translate-x-1/2" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-sm uppercase tracking-widest text-[var(--accent-primary)] mb-4">
            Get in touch
          </h2>
          <h3 className="text-4xl sm:text-5xl font-bold mb-4">
            Let's <span className="gradient-text">Connect</span>
          </h3>
          <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
            Have a project in mind or want to discuss opportunities? I'd love to hear from you!
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left - Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Contact Cards */}
            <ContactInfo
              icon={Mail}
              label="Email"
              value={personalInfo.email}
              href={`mailto:${personalInfo.email}`}
            />
            <ContactInfo
              icon={Phone}
              label="Phone"
              value={personalInfo.phone}
              href={`tel:${personalInfo.phone}`}
            />
            <ContactInfo
              icon={MapPin}
              label="Location"
              value={personalInfo.location}
              href={`https://maps.google.com/?q=${personalInfo.location}`}
            />

            {/* Social Links */}
            <div className="pt-6">
              <p className="text-sm text-[var(--text-secondary)] mb-4">Connect with me on social media</p>
              <div className="flex gap-4">
                <SocialLink href={personalInfo.github} icon={Github} label="GitHub" />
                <SocialLink href={personalInfo.linkedin} icon={Linkedin} label="LinkedIn" />
                <SocialLink href={`mailto:${personalInfo.email}`} icon={Mail} label="Email" />
              </div>
            </div>

            {/* Availability Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.5 }}
              className="glass p-6 rounded-2xl mt-8"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
                </span>
                <span className="font-medium">Available for new opportunities</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                I'm currently open to full-time positions, freelance projects, and interesting collaborations. Let's build something amazing together!
              </p>
            </motion.div>
          </motion.div>

          {/* Right - Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <form onSubmit={handleSubmit} className="glass p-8 rounded-2xl space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <InputField
                  label="Your Name"
                  name="name"
                  placeholder="John Doe"
                  value={formState.name}
                  onChange={handleChange}
                  required
                />
                <InputField
                  label="Your Email"
                  name="email"
                  type="email"
                  placeholder="john@example.com"
                  value={formState.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <InputField
                label="Subject"
                name="subject"
                placeholder="Project Discussion"
                value={formState.subject}
                onChange={handleChange}
                required
              />

              <InputField
                label="Message"
                name="message"
                placeholder="Tell me about your project..."
                value={formState.message}
                onChange={handleChange}
                required
                rows={5}
              />

              <motion.button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                whileHover={{ scale: status === 'idle' ? 1.02 : 1 }}
                whileTap={{ scale: status === 'idle' ? 0.98 : 1 }}
                className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                  status === 'success'
                    ? 'bg-green-500 text-white'
                    : 'bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white'
                } disabled:opacity-70`}
              >
                {status === 'idle' && (
                  <>
                    Send Message
                    <Send size={18} />
                  </>
                )}
                {status === 'loading' && (
                  <>
                    Sending...
                    <Loader2 size={18} className="animate-spin" />
                  </>
                )}
                {status === 'success' && (
                  <>
                    Message Sent!
                    <CheckCircle size={18} />
                  </>
                )}
              </motion.button>

              <p className="text-xs text-center text-[var(--text-secondary)]">
                I typically respond within 24-48 hours
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;

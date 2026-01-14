import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Section messages - character explains each section
const sectionMessages = {
  home: [
    "Welcome! I'm here to guide you through Parameswar's portfolio!",
    "He's a Full-Stack Developer with 3+ years of experience!",
    "Click on me to chat and ask questions!"
  ],
  about: [
    "This is Parameswar! A passionate developer from Hyderabad.",
    "He graduated from ISBM Pune with a CGPA of 8.94!",
    "His journey started with curiosity about how apps work..."
  ],
  skills: [
    "Check out his technical skills!",
    "React, Node.js, React Native, AI/ML - he knows it all!",
    "Hover over the skills to see his expertise level!"
  ],
  projects: [
    "Here are some amazing projects he's built!",
    "From AI chatbots to mobile apps with 500K+ downloads!",
    "Click on any project to learn more!"
  ],
  experience: [
    "His professional journey through different companies!",
    "From CIYA Technology to Tiqo Technology!",
    "Each role helped him grow as a developer!"
  ],
  contact: [
    "Want to work with him? Get in touch!",
    "He's currently available for new opportunities!",
    "Don't be shy, send a message!"
  ]
};

// Knowledge base for AI chat
const KNOWLEDGE_BASE = {
  name: 'Parameswar Das',
  role: 'Full-Stack Developer',
  location: 'Hyderabad, India',
  email: 'pdas87683@gmail.com',
  phone: '+91 7978459689',
  skills: {
    frontend: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Three.js'],
    backend: ['Node.js', 'Express', 'Python', 'Django', 'FastAPI'],
    mobile: ['React Native'],
    database: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis'],
    ai: ['OpenAI API', 'LangChain'],
  },
  experience: [
    { company: 'Tiqo Technology', role: 'Full-Stack Developer', period: 'Oct 2024 - Present' },
    { company: 'CIYA Technology', role: 'Full-Stack Developer', period: 'Jan 2022 - Oct 2024' },
  ],
};

// AI response generator
const generateResponse = (message) => {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.match(/\b(hi|hello|hey|howdy)\b/)) {
    return `Hello! 👋 I'm here to tell you about ${KNOWLEDGE_BASE.name}. Ask me anything about his skills, experience, or how to contact him!`;
  }

  if (lowerMessage.match(/\b(name|who|about)\b/)) {
    return `This portfolio belongs to ${KNOWLEDGE_BASE.name}, a ${KNOWLEDGE_BASE.role} based in ${KNOWLEDGE_BASE.location}. He's passionate about building amazing web experiences!`;
  }

  if (lowerMessage.match(/\b(skill|tech|stack|know|language|framework)\b/)) {
    return `${KNOWLEDGE_BASE.name} is skilled in:\n• Frontend: ${KNOWLEDGE_BASE.skills.frontend.join(', ')}\n• Backend: ${KNOWLEDGE_BASE.skills.backend.join(', ')}\n• Mobile: ${KNOWLEDGE_BASE.skills.mobile.join(', ')}\n• AI/ML: ${KNOWLEDGE_BASE.skills.ai.join(', ')}`;
  }

  if (lowerMessage.match(/\b(frontend|front-end|react|ui)\b/)) {
    return `For frontend, he specializes in ${KNOWLEDGE_BASE.skills.frontend.join(', ')}. He creates beautiful, responsive, and interactive user interfaces!`;
  }

  if (lowerMessage.match(/\b(backend|back-end|server|api)\b/)) {
    return `On the backend, he works with ${KNOWLEDGE_BASE.skills.backend.join(', ')}. He builds robust APIs and scalable server-side applications.`;
  }

  if (lowerMessage.match(/\b(contact|email|reach|hire|connect)\b/)) {
    return `You can reach ${KNOWLEDGE_BASE.name} at:\n📧 ${KNOWLEDGE_BASE.email}\n📱 ${KNOWLEDGE_BASE.phone}\n\nOr scroll to the contact section to send a message!`;
  }

  if (lowerMessage.match(/\b(experience|work|job|company)\b/)) {
    const exp = KNOWLEDGE_BASE.experience.map(e => `• ${e.company} - ${e.role} (${e.period})`).join('\n');
    return `Here's his work experience:\n${exp}\n\nHe has 3+ years of production experience!`;
  }

  if (lowerMessage.match(/\b(project)\b/)) {
    return `He's built amazing projects including:\n• Jeev AI Chatbot - Mental health app with 10K+ users\n• Jeev Community App - 500K+ downloads\n• Jeev Admin Panel & Website\n\nCheck the Projects section for more details!`;
  }

  if (lowerMessage.match(/\b(where|location|live|from|country)\b/)) {
    return `${KNOWLEDGE_BASE.name} is based in ${KNOWLEDGE_BASE.location}. He's open to remote opportunities worldwide!`;
  }

  if (lowerMessage.match(/\b(thank|thanks|thx)\b/)) {
    return `You're welcome! 😊 Feel free to explore the portfolio and reach out if you'd like to work together!`;
  }

  if (lowerMessage.match(/\b(bye|goodbye|see you)\b/)) {
    return `Goodbye! 👋 Don't forget to check out the projects and feel free to come back anytime!`;
  }

  return `I can tell you about ${KNOWLEDGE_BASE.name}'s skills, projects, experience, or contact info. What would you like to know? 🤔`;
};

const GuideCharacter = () => {
  const [currentSection, setCurrentSection] = useState('home');
  const [messageIndex, setMessageIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { type: 'bot', text: `Hi! 👋 I'm your guide. Ask me anything about Parameswar!` }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isChatOpen) {
      inputRef.current?.focus();
    }
  }, [isChatOpen]);

  // Detect current section based on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'skills', 'projects', 'experience', 'contact'];
      const scrollPosition = window.scrollY + window.innerHeight / 3;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            if (currentSection !== section) {
              setCurrentSection(section);
              setMessageIndex(0);
            }
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentSection]);

  // Rotate messages when not in chat mode
  useEffect(() => {
    if (isChatOpen) return;

    const messages = sectionMessages[currentSection] || [];
    if (messages.length <= 1) return;

    const timer = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [currentSection, isChatOpen]);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setChatMessages(prev => [...prev, { type: 'user', text: userMessage }]);

    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500));

    const response = generateResponse(userMessage);
    setIsTyping(false);
    setChatMessages(prev => [...prev, { type: 'bot', text: response }]);
  };

  const currentMessage = sectionMessages[currentSection]?.[messageIndex] || '';

  const quickQuestions = [
    'What skills do you have?',
    'How can I contact you?',
    'Tell me about projects',
  ];

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="fixed bottom-6 right-6 z-50"
    >
      <AnimatePresence mode="wait">
        {/* Chat Mode */}
        {isChatOpen && (
          <motion.div
            key="chat"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-[340px] max-w-[calc(100vw-48px)] glass rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Chat Header */}
            <div className="flex items-center gap-3 p-3 border-b border-[var(--bg-tertiary)]">
              <div className="w-10 h-10">
                <CharacterAvatar size="small" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm">Portfolio Guide</h3>
                <p className="text-xs text-[var(--text-secondary)]">Ask me anything!</p>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="p-1.5 hover:bg-[var(--bg-tertiary)] rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Chat Messages */}
            <div className="h-[300px] overflow-y-auto p-3 space-y-3">
              {chatMessages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-2.5 rounded-2xl text-sm ${
                      msg.type === 'user'
                        ? 'bg-[var(--accent-primary)] text-white rounded-br-sm'
                        : 'bg-[var(--bg-tertiary)] rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-[var(--bg-tertiary)] p-2.5 rounded-2xl rounded-bl-sm">
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.div
                          key={i}
                          className="w-2 h-2 bg-[var(--text-secondary)] rounded-full"
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Questions */}
            {chatMessages.length <= 2 && (
              <div className="px-3 pb-2 flex flex-wrap gap-1.5">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInputValue(q);
                      setTimeout(() => handleSendMessage(), 100);
                    }}
                    className="text-xs px-2.5 py-1 bg-[var(--bg-tertiary)] hover:bg-[var(--accent-primary)]/20 rounded-full transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-[var(--bg-tertiary)]">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-[var(--bg-tertiary)] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="px-3 py-2 bg-[var(--accent-primary)] text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Minimized State */}
        {!isChatOpen && isMinimized && (
          <motion.button
            key="minimized"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setIsMinimized(false)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="relative"
          >
            <CharacterAvatar size="small" />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--accent-primary)] rounded-full flex items-center justify-center animate-pulse">
              <span className="text-white text-xs">💬</span>
            </div>
          </motion.button>
        )}

        {/* Normal State - Guide Messages */}
        {!isChatOpen && !isMinimized && (
          <motion.div
            key="normal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-end gap-3"
          >
            {/* Speech Bubble */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentMessage}
                initial={{ opacity: 0, scale: 0.8, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: -20 }}
                className="relative max-w-[220px]"
              >
                <div className="glass px-4 py-3 rounded-2xl rounded-br-sm shadow-lg">
                  <p className="text-sm leading-relaxed">{currentMessage}</p>
                  <button
                    onClick={() => setIsChatOpen(true)}
                    className="mt-2 text-xs text-[var(--accent-primary)] hover:underline flex items-center gap-1"
                  >
                    💬 Click to chat with me
                  </button>
                </div>
                <div className="absolute bottom-2 -right-2 w-4 h-4 glass rotate-45" />
              </motion.div>
            </AnimatePresence>

            {/* Character - Clickable to open chat */}
            <div className="relative">
              <button onClick={() => setIsChatOpen(true)} className="block">
                <CharacterAvatar size="medium" />
              </button>

              {/* Minimize/Close buttons */}
              <div className="absolute -top-2 -right-2 flex gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); setIsMinimized(true); }}
                  className="w-5 h-5 rounded-full bg-[var(--bg-tertiary)] hover:bg-[var(--accent-primary)] flex items-center justify-center text-xs transition-colors"
                >
                  −
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setIsVisible(false); }}
                  className="w-5 h-5 rounded-full bg-[var(--bg-tertiary)] hover:bg-red-500 flex items-center justify-center text-xs transition-colors"
                >
                  ×
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Cute cartoon character avatar
const CharacterAvatar = ({ size = 'medium' }) => {
  const sizeClasses = {
    small: 'w-10 h-10',
    medium: 'w-16 h-16',
    large: 'w-20 h-20'
  };

  return (
    <motion.div
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      className={`${sizeClasses[size]} relative cursor-pointer`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <circle cx="50" cy="50" r="48" fill="url(#avatarGradient)" />
        <ellipse cx="50" cy="55" rx="30" ry="32" fill="#FDBF60" />
        <path d="M20 45 Q25 20 50 18 Q75 20 80 45 Q75 30 50 28 Q25 30 20 45" fill="#2D2D2D" />
        <ellipse cx="30" cy="40" rx="8" ry="10" fill="#2D2D2D" />
        <ellipse cx="70" cy="40" rx="8" ry="10" fill="#2D2D2D" />
        <ellipse cx="20" cy="55" rx="6" ry="8" fill="#FDBF60" />
        <ellipse cx="80" cy="55" rx="6" ry="8" fill="#FDBF60" />
        <ellipse cx="38" cy="52" rx="8" ry="9" fill="white" />
        <ellipse cx="62" cy="52" rx="8" ry="9" fill="white" />
        <circle cx="40" cy="53" r="4" fill="#2D2D2D" />
        <circle cx="64" cy="53" r="4" fill="#2D2D2D" />
        <circle cx="42" cy="51" r="1.5" fill="white" />
        <circle cx="66" cy="51" r="1.5" fill="white" />
        <path d="M30 44 Q38 41 46 44" stroke="#2D2D2D" strokeWidth="2" fill="none" />
        <path d="M54 44 Q62 41 70 44" stroke="#2D2D2D" strokeWidth="2" fill="none" />
        <ellipse cx="50" cy="60" rx="3" ry="2" fill="#E8A850" />
        <path d="M38 70 Q50 80 62 70" stroke="#D35400" strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="28" cy="65" rx="6" ry="4" fill="#FFB6C1" opacity="0.6" />
        <ellipse cx="72" cy="65" rx="6" ry="4" fill="#FFB6C1" opacity="0.6" />
        <rect x="28" y="46" width="18" height="14" rx="3" fill="none" stroke="#6366f1" strokeWidth="2" />
        <rect x="54" y="46" width="18" height="14" rx="3" fill="none" stroke="#6366f1" strokeWidth="2" />
        <path d="M46 52 L54 52" stroke="#6366f1" strokeWidth="2" />
        <defs>
          <linearGradient id="avatarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  );
};

export default GuideCharacter;

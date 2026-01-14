import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamification } from './GamificationSystem';

// Knowledge base about Parameswar Das
const KNOWLEDGE_BASE = {
  name: 'Parameswar Das',
  role: 'Full-Stack Developer',
  location: 'India',
  email: 'parameswardas1234@gmail.com',
  phone: '+91 9749aboringredacted',

  skills: {
    frontend: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Three.js'],
    backend: ['Node.js', 'Express', 'Python', 'Django', 'FastAPI'],
    database: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis'],
    tools: ['Git', 'Docker', 'AWS', 'Vercel', 'Figma'],
    other: ['REST APIs', 'GraphQL', 'WebSockets', 'CI/CD'],
  },

  experience: [
    {
      title: 'Full-Stack Developer',
      description: 'Building web applications with modern technologies',
    },
  ],

  interests: ['Web Development', 'UI/UX Design', 'Open Source', 'Learning new technologies'],

  funFacts: [
    'Loves clean code and elegant solutions',
    'Passionate about creating great user experiences',
    'Always learning and exploring new technologies',
  ],
};

// AI response generator (rule-based for simplicity)
const generateResponse = (message) => {
  const lowerMessage = message.toLowerCase();

  // Greetings
  if (lowerMessage.match(/\b(hi|hello|hey|howdy)\b/)) {
    return `Hello! I'm an AI assistant here to tell you about ${KNOWLEDGE_BASE.name}. Ask me anything about his skills, experience, or how to get in touch!`;
  }

  // Name
  if (lowerMessage.match(/\b(name|who|about)\b/)) {
    return `This portfolio belongs to ${KNOWLEDGE_BASE.name}, a ${KNOWLEDGE_BASE.role} based in ${KNOWLEDGE_BASE.location}. He's passionate about building amazing web experiences!`;
  }

  // Skills
  if (lowerMessage.match(/\b(skill|tech|stack|know|language|framework)\b/)) {
    const allSkills = [
      ...KNOWLEDGE_BASE.skills.frontend,
      ...KNOWLEDGE_BASE.skills.backend,
      ...KNOWLEDGE_BASE.skills.database.slice(0, 2),
    ];
    return `${KNOWLEDGE_BASE.name} is skilled in:\n\n• Frontend: ${KNOWLEDGE_BASE.skills.frontend.join(', ')}\n• Backend: ${KNOWLEDGE_BASE.skills.backend.join(', ')}\n• Database: ${KNOWLEDGE_BASE.skills.database.join(', ')}\n\nAnd many more tools like ${KNOWLEDGE_BASE.skills.tools.join(', ')}!`;
  }

  // Frontend specific
  if (lowerMessage.match(/\b(frontend|front-end|react|ui)\b/)) {
    return `For frontend development, ${KNOWLEDGE_BASE.name} specializes in ${KNOWLEDGE_BASE.skills.frontend.join(', ')}. He creates beautiful, responsive, and interactive user interfaces!`;
  }

  // Backend specific
  if (lowerMessage.match(/\b(backend|back-end|server|api)\b/)) {
    return `On the backend, ${KNOWLEDGE_BASE.name} works with ${KNOWLEDGE_BASE.skills.backend.join(', ')}. He builds robust APIs and scalable server-side applications.`;
  }

  // Contact
  if (lowerMessage.match(/\b(contact|email|reach|hire|connect)\b/)) {
    return `You can reach ${KNOWLEDGE_BASE.name} at:\n\n📧 Email: ${KNOWLEDGE_BASE.email}\n\nOr scroll down to the contact section to send a message directly!`;
  }

  // Experience
  if (lowerMessage.match(/\b(experience|work|job|project)\b/)) {
    return `${KNOWLEDGE_BASE.name} has experience as a ${KNOWLEDGE_BASE.role}, working on various projects including web applications, APIs, and more. Check out the Projects section to see his work!`;
  }

  // Location
  if (lowerMessage.match(/\b(where|location|live|from|country)\b/)) {
    return `${KNOWLEDGE_BASE.name} is based in ${KNOWLEDGE_BASE.location}. He's open to remote opportunities worldwide!`;
  }

  // Fun facts
  if (lowerMessage.match(/\b(fun|interesting|fact|hobby|like)\b/)) {
    const randomFact = KNOWLEDGE_BASE.funFacts[Math.floor(Math.random() * KNOWLEDGE_BASE.funFacts.length)];
    return `Here's something about ${KNOWLEDGE_BASE.name}: ${randomFact}`;
  }

  // Hire
  if (lowerMessage.match(/\b(hire|available|freelance|work together)\b/)) {
    return `${KNOWLEDGE_BASE.name} is available for freelance projects and full-time opportunities! Feel free to reach out via the contact section or email at ${KNOWLEDGE_BASE.email}`;
  }

  // Thank you
  if (lowerMessage.match(/\b(thank|thanks|thx)\b/)) {
    return `You're welcome! Feel free to explore the portfolio and reach out if you'd like to work together. 😊`;
  }

  // Default response
  const defaultResponses = [
    `I can tell you about ${KNOWLEDGE_BASE.name}'s skills, experience, projects, or how to contact him. What would you like to know?`,
    `Good question! Try asking about skills, projects, experience, or contact information.`,
    `I'm here to help you learn about ${KNOWLEDGE_BASE.name}. Ask me about his technical skills, background, or how to get in touch!`,
  ];

  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
};

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: `Hi! I'm an AI assistant. Ask me anything about ${KNOWLEDGE_BASE.name}!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { unlockAchievement } = useGamification();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');

    // Add user message
    setMessages(prev => [...prev, { type: 'user', text: userMessage }]);

    // Show typing indicator
    setIsTyping(true);

    // Simulate AI thinking time
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    // Generate response
    const response = generateResponse(userMessage);

    setIsTyping(false);
    setMessages(prev => [...prev, { type: 'bot', text: response }]);

    // Award achievement for using chatbot
    unlockAchievement('terminalHacker');
  };

  const quickQuestions = [
    'What skills do you have?',
    'How can I contact you?',
    'Tell me about your experience',
  ];

  return (
    <>
      {/* Chat button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white shadow-lg flex items-center justify-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0 }}
        animate={{ scale: isOpen ? 0 : 1 }}
        data-magnetic
        data-magnetic-strength="0.3"
        data-cursor-text="Chat with AI"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-48px)] h-[500px] max-h-[calc(100vh-100px)] flex flex-col glass rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--bg-tertiary)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white">
                  🤖
                </div>
                <div>
                  <h3 className="font-semibold">AI Assistant</h3>
                  <p className="text-xs text-[var(--text-secondary)]">Ask me anything!</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-[var(--bg-tertiary)] rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      msg.type === 'user'
                        ? 'bg-[var(--accent-primary)] text-white rounded-br-md'
                        : 'bg-[var(--bg-tertiary)] rounded-bl-md'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line">{msg.text}</p>
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-[var(--bg-tertiary)] p-3 rounded-2xl rounded-bl-md">
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.div
                          key={i}
                          className="w-2 h-2 bg-[var(--text-secondary)] rounded-full"
                          animate={{ y: [0, -5, 0] }}
                          transition={{
                            duration: 0.5,
                            repeat: Infinity,
                            delay: i * 0.1,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick questions */}
            {messages.length === 1 && (
              <div className="px-4 pb-2 flex flex-wrap gap-2">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInput(q);
                      inputRef.current?.focus();
                    }}
                    className="text-xs px-3 py-1.5 bg-[var(--bg-tertiary)] hover:bg-[var(--accent-primary)]/20 rounded-full transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-[var(--bg-tertiary)]">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-[var(--bg-tertiary)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="px-4 py-2.5 bg-[var(--accent-primary)] text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;

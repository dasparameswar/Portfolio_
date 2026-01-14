import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamification } from './GamificationSystem';

const commands = {
  help: {
    output: `Available commands:
  about     - Learn about me
  skills    - View my technical skills
  projects  - See my projects
  contact   - Get my contact info
  experience- View my work history
  snake     - Play Snake game 🐍
  clear     - Clear terminal
  sudo hire - Special command ;)`
  },
  about: {
    output: `
╔══════════════════════════════════════════╗
║         PARAMESWAR DAS                    ║
║         Full-Stack Developer              ║
╠══════════════════════════════════════════╣
║  Location: Hyderabad, India              ║
║  Experience: 3+ Years                     ║
║  Education: ISBM Pune (CGPA: 8.94)       ║
╠══════════════════════════════════════════╣
║  Passionate about building scalable      ║
║  applications and exploring AI/ML        ║
╚══════════════════════════════════════════╝`
  },
  skills: {
    output: `
┌─────────────────────────────────────────┐
│           TECHNICAL SKILLS               │
├─────────────────────────────────────────┤
│  Frontend                                │
│  ├── React.js      ████████████░░ 90%   │
│  ├── Next.js       ███████████░░░ 85%   │
│  ├── TypeScript    ██████████░░░░ 80%   │
│  └── Tailwind CSS  ████████████░░ 90%   │
│                                          │
│  Mobile                                  │
│  └── React Native  ███████████░░░ 85%   │
│                                          │
│  Backend                                 │
│  ├── Node.js       ███████████░░░ 85%   │
│  ├── Express.js    ██████████░░░░ 80%   │
│  └── MongoDB       █████████░░░░░ 75%   │
│                                          │
│  AI/ML                                   │
│  ├── OpenAI API    ██████████░░░░ 80%   │
│  └── LangChain     ████████░░░░░░ 70%   │
└─────────────────────────────────────────┘`
  },
  projects: {
    output: `
╭──────────────────────────────────────────╮
│            MY PROJECTS                    │
├──────────────────────────────────────────┤
│                                           │
│  1. JEEV AI CHATBOT                       │
│     AI-powered mental health chatbot      │
│     Tech: React Native, Node.js, OpenAI   │
│     Users: 10,000+                         │
│                                           │
│  2. JEEV COMMUNITY APP                    │
│     Community platform with video calls   │
│     Tech: React Native, WebRTC, Socket.io │
│     Downloads: 500K+                       │
│                                           │
│  3. JEEV ADMIN PANEL                      │
│     Dashboard for user management         │
│     Tech: React.js, Chart.js, Node.js     │
│                                           │
│  4. JEEV WEBSITE                          │
│     Landing page with animations          │
│     Tech: Next.js, Framer Motion          │
│                                           │
╰──────────────────────────────────────────╯`
  },
  contact: {
    output: `
┌─────────────────────────────────────────┐
│           CONTACT INFO                   │
├─────────────────────────────────────────┤
│                                          │
│  📧 Email: pdas87683@gmail.com          │
│                                          │
│  💼 LinkedIn: /in/parameswardas         │
│                                          │
│  🐙 GitHub: /dasparameswar              │
│                                          │
│  📱 Phone: +91 7978459689               │
│                                          │
│  💬 Open to opportunities!               │
│                                          │
└─────────────────────────────────────────┘`
  },
  experience: {
    output: `
╔══════════════════════════════════════════╗
║           WORK EXPERIENCE                 ║
╠══════════════════════════════════════════╣
║                                           ║
║  TIQO TECHNOLOGY                          ║
║  Full-Stack Developer                     ║
║  Oct 2024 - Present                       ║
║  • Building SaaS applications             ║
║  • React.js, Node.js, MongoDB             ║
║                                           ║
╠══════════════════════════════════════════╣
║                                           ║
║  CIYA TECHNOLOGY                          ║
║  Full-Stack Developer                     ║
║  Jan 2022 - Oct 2024                      ║
║  • Built Jeev mental health app           ║
║  • Achieved 500K+ app downloads           ║
║  • React Native, OpenAI integration       ║
║                                           ║
╚══════════════════════════════════════════╝`
  },
  'sudo hire': {
    output: `
🎉 CONGRATULATIONS! You've found the easter egg!

╔══════════════════════════════════════════╗
║                                           ║
║   I would LOVE to work with you!          ║
║                                           ║
║   Let's build something amazing together  ║
║                                           ║
║   📧 pdas87683@gmail.com                 ║
║   📱 +91 7978459689                       ║
║                                           ║
╚══════════════════════════════════════════╝

    [ACCESS GRANTED] ✓
`
  },
  snake: {
    action: 'snake'
  },
  clear: {
    action: 'clear'
  }
};

// Snake Game Component
const SnakeGame = ({ onExit, onScore }) => {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('snake_highscore') || '0');
  });

  const gameRef = useRef({
    snake: [{ x: 10, y: 10 }],
    food: { x: 15, y: 15 },
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
  });

  const GRID_SIZE = 20;
  const CELL_SIZE = 15;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resetGame = () => {
      gameRef.current = {
        snake: [{ x: 10, y: 10 }],
        food: { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) },
        direction: { x: 1, y: 0 },
        nextDirection: { x: 1, y: 0 },
      };
      setScore(0);
      setGameOver(false);
    };

    const draw = () => {
      const { snake, food } = gameRef.current;

      // Clear canvas
      ctx.fillStyle = '#0d0d1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid
      ctx.strokeStyle = '#1a1a2e';
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
      }

      // Draw food
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2 - 2,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Draw snake
      snake.forEach((segment, i) => {
        const gradient = ctx.createLinearGradient(
          segment.x * CELL_SIZE,
          segment.y * CELL_SIZE,
          (segment.x + 1) * CELL_SIZE,
          (segment.y + 1) * CELL_SIZE
        );
        gradient.addColorStop(0, '#22c55e');
        gradient.addColorStop(1, '#16a34a');
        ctx.fillStyle = i === 0 ? '#4ade80' : gradient;
        ctx.fillRect(
          segment.x * CELL_SIZE + 1,
          segment.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        );
      });
    };

    const update = () => {
      if (gameOver) return;

      const { snake, food, nextDirection } = gameRef.current;
      gameRef.current.direction = nextDirection;

      const head = { ...snake[0] };
      head.x += gameRef.current.direction.x;
      head.y += gameRef.current.direction.y;

      // Check wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        if (score > highScore) {
          setHighScore(score);
          localStorage.setItem('snake_highscore', score.toString());
        }
        onScore?.(score);
        return;
      }

      // Check self collision
      if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true);
        if (score > highScore) {
          setHighScore(score);
          localStorage.setItem('snake_highscore', score.toString());
        }
        onScore?.(score);
        return;
      }

      snake.unshift(head);

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(s => s + 10);
        gameRef.current.food = {
          x: Math.floor(Math.random() * GRID_SIZE),
          y: Math.floor(Math.random() * GRID_SIZE),
        };
      } else {
        snake.pop();
      }
    };

    const handleKeyDown = (e) => {
      const { direction } = gameRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction.y !== 1) gameRef.current.nextDirection = { x: 0, y: -1 };
          e.preventDefault();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction.y !== -1) gameRef.current.nextDirection = { x: 0, y: 1 };
          e.preventDefault();
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction.x !== 1) gameRef.current.nextDirection = { x: -1, y: 0 };
          e.preventDefault();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction.x !== -1) gameRef.current.nextDirection = { x: 1, y: 0 };
          e.preventDefault();
          break;
        case 'Escape':
          onExit();
          break;
        case 'r':
        case 'R':
          if (gameOver) resetGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    draw();

    const gameLoop = setInterval(() => {
      update();
      draw();
    }, 100);

    return () => {
      clearInterval(gameLoop);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gameOver, score, highScore, onExit, onScore]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex justify-between w-full text-sm">
        <span className="text-green-400">Score: {score}</span>
        <span className="text-yellow-400">High Score: {highScore}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={GRID_SIZE * CELL_SIZE}
        height={GRID_SIZE * CELL_SIZE}
        className="border border-green-400/30 rounded"
      />
      {gameOver && (
        <div className="text-center">
          <p className="text-red-400 text-lg">Game Over!</p>
          <p className="text-gray-400 text-sm">Press R to restart or ESC to exit</p>
        </div>
      )}
      <p className="text-gray-500 text-xs">Use Arrow keys or WASD to move • ESC to exit</p>
    </div>
  );
};

const InteractiveTerminal = () => {
  const [history, setHistory] = useState([
    { type: 'output', content: 'Welcome to Parameswar\'s Portfolio Terminal v1.0.0' },
    { type: 'output', content: 'Type "help" for available commands.\n' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSnake, setShowSnake] = useState(false);
  const inputRef = useRef(null);
  const terminalRef = useRef(null);

  let gamification;
  try {
    gamification = useGamification();
  } catch (e) {
    gamification = { unlockAchievement: () => {} };
  }

  // Auto-scroll to bottom
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  // Focus input on click
  const handleTerminalClick = () => {
    if (!showSnake) {
      inputRef.current?.focus();
    }
  };

  // Type output character by character
  const typeOutput = async (output) => {
    setIsTyping(true);
    const chars = output.split('');
    let typed = '';

    for (let i = 0; i < chars.length; i++) {
      typed += chars[i];
      setHistory(prev => {
        const newHistory = [...prev];
        newHistory[newHistory.length - 1] = { type: 'output', content: typed };
        return newHistory;
      });
      // Faster typing for longer outputs
      await new Promise(r => setTimeout(r, chars.length > 200 ? 2 : 10));
    }
    setIsTyping(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const cmd = input.toLowerCase().trim();

    // Add command to history
    setHistory(prev => [...prev, { type: 'command', content: `$ ${input}` }]);
    setInput('');

    // Unlock terminal achievement
    gamification.unlockAchievement?.('terminalHacker');

    // Process command
    if (commands[cmd]) {
      if (commands[cmd].action === 'clear') {
        setHistory([
          { type: 'output', content: 'Terminal cleared. Type "help" for commands.\n' }
        ]);
      } else if (commands[cmd].action === 'snake') {
        setHistory(prev => [...prev, { type: 'output', content: '🐍 Starting Snake Game...\n' }]);
        setShowSnake(true);
        gamification.unlockAchievement?.('gamer');
      } else {
        // Add empty output line for typing effect
        setHistory(prev => [...prev, { type: 'output', content: '' }]);
        await typeOutput(commands[cmd].output);

        // Check for sudo hire easter egg
        if (cmd === 'sudo hire') {
          gamification.unlockAchievement?.('secretFinder');
        }
      }
    } else {
      setHistory(prev => [...prev, {
        type: 'error',
        content: `Command not found: ${input}. Type "help" for available commands.`
      }]);
    }
  };

  const handleSnakeExit = () => {
    setShowSnake(false);
    setHistory(prev => [...prev, { type: 'output', content: '\nGame ended. Type "snake" to play again.\n' }]);
  };

  const handleSnakeScore = (score) => {
    if (score >= 50) {
      gamification.addXP?.(score);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="w-full max-w-3xl mx-auto"
    >
      {/* Terminal window */}
      <div className="rounded-xl overflow-hidden shadow-2xl border border-[var(--bg-tertiary)]">
        {/* Title bar */}
        <div className="bg-[#1a1a2e] px-4 py-3 flex items-center gap-2">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <span className="ml-4 text-sm text-gray-400 font-mono">parameswar@portfolio:~</span>
          {showSnake && (
            <span className="ml-auto text-xs text-green-400 font-mono">🐍 Snake Game</span>
          )}
        </div>

        {/* Terminal content */}
        <div
          ref={terminalRef}
          onClick={handleTerminalClick}
          className="bg-[#0d0d1a] p-4 h-[400px] overflow-y-auto font-mono text-sm cursor-text"
        >
          {showSnake ? (
            <SnakeGame onExit={handleSnakeExit} onScore={handleSnakeScore} />
          ) : (
            <>
              <AnimatePresence>
                {history.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`whitespace-pre-wrap mb-1 ${
                      item.type === 'command'
                        ? 'text-green-400'
                        : item.type === 'error'
                          ? 'text-red-400'
                          : 'text-gray-300'
                    }`}
                  >
                    {item.content}
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Input line */}
              <form onSubmit={handleSubmit} className="flex items-center gap-2 mt-2">
                <span className="text-green-400">$</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isTyping}
                  className="flex-1 bg-transparent outline-none text-white caret-green-400"
                  autoFocus
                />
                <span className={`w-2 h-5 bg-green-400 ${isTyping ? 'opacity-0' : 'animate-pulse'}`} />
              </form>
            </>
          )}
        </div>
      </div>

      {/* Quick command buttons */}
      {!showSnake && (
        <div className="flex flex-wrap gap-2 mt-4 justify-center">
          {['help', 'about', 'skills', 'projects', 'snake'].map(cmd => (
            <button
              key={cmd}
              onClick={() => {
                setInput(cmd);
                setTimeout(() => {
                  inputRef.current?.form?.requestSubmit();
                }, 100);
              }}
              disabled={isTyping}
              className="px-3 py-1.5 text-xs font-mono rounded-lg glass hover:bg-[var(--accent-primary)]/20 transition-colors disabled:opacity-50"
              data-magnetic
              data-magnetic-strength="0.2"
            >
              {cmd === 'snake' ? '🐍 snake' : cmd}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default InteractiveTerminal;

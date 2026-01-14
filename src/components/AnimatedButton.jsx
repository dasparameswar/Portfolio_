import { motion } from 'framer-motion';

const AnimatedButton = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  onClick,
  href,
  className = '',
  disabled = false,
  ...props
}) => {
  const baseStyles = `
    relative inline-flex items-center justify-center font-semibold
    rounded-xl transition-all duration-300 overflow-hidden
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const variants = {
    primary: `
      bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)]
      text-white shadow-lg hover:shadow-xl hover:shadow-[var(--accent-primary)]/25
    `,
    secondary: `
      bg-[var(--bg-tertiary)] text-[var(--text-primary)]
      border border-[var(--accent-primary)]/30
      hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10
    `,
    ghost: `
      bg-transparent text-[var(--text-primary)]
      hover:bg-[var(--bg-tertiary)]
    `,
    outline: `
      bg-transparent border-2 border-[var(--accent-primary)]
      text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]
      hover:text-white
    `,
    glow: `
      bg-[var(--bg-tertiary)] text-[var(--text-primary)]
      border border-[var(--accent-primary)]/50
      shadow-[0_0_20px_var(--glow-color)]
      hover:shadow-[0_0_30px_var(--glow-color),0_0_60px_var(--glow-color)]
    `,
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm gap-2',
    md: 'px-6 py-3 text-base gap-2',
    lg: 'px-8 py-4 text-lg gap-3',
    xl: 'px-10 py-5 text-xl gap-3',
  };

  const Component = href ? motion.a : motion.button;

  return (
    <Component
      href={href}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      whileHover={{ scale: disabled ? 1 : 1.02, y: disabled ? 0 : -2 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      {...props}
    >
      {/* Animated background gradient */}
      {variant === 'primary' && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-primary)] opacity-0"
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        />
      )}

      {/* Shine effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full"
        whileHover={{ translateX: '200%' }}
        transition={{ duration: 0.6 }}
      />

      {/* Content */}
      <span className="relative flex items-center gap-2">
        {icon && iconPosition === 'left' && (
          <motion.span
            initial={{ x: 0 }}
            whileHover={{ x: -2 }}
          >
            {icon}
          </motion.span>
        )}
        {children}
        {icon && iconPosition === 'right' && (
          <motion.span
            initial={{ x: 0 }}
            whileHover={{ x: 2 }}
          >
            {icon}
          </motion.span>
        )}
      </span>
    </Component>
  );
};

export default AnimatedButton;

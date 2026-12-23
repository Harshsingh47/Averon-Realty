'use client';

import { MotionConfig, motion } from 'framer-motion';

const LUXURY_EASE = [0.22, 1, 0.36, 1];

export function AveronMotionProvider({ children }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.55, ease: LUXURY_EASE }}>
      {children}
    </MotionConfig>
  );
}

export function Reveal({ children, className = '', delay = 0, y = 16, as = 'div' }) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: LUXURY_EASE }}
    >
      {children}
    </Component>
  );
}

export function StaggerGrid({ children, className = '', stagger = 0.08 }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: LUXURY_EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function SubtleEntrance({ children, className = '', delay = 0, y = 14 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}

import React from 'react';
import { motion } from 'framer-motion';

const GeometricBackground = () => (
  <div className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden">
    <svg className="absolute inset-0 w-full h-full object-cover pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
      <motion.path 
        d="M-10,50 L20,-10 L50,110 L80,-10 L110,60" 
        fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" 
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />
      <motion.path 
        d="M-10,80 L30,20 L60,90 L90,10 L110,50" 
        fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" 
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear", delay: 2 }}
      />
      <motion.path 
        d="M-10,20 L40,100 L70,30 L95,110 L110,20" 
        fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.6" 
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "linear", delay: 4 }}
      />
      <motion.path 
        d="M0,-10 L30,70 L70,-10 L100,110" 
        fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" 
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "linear", delay: 6 }}
      />
    </svg>
    
    <div className="relative z-10 text-center px-4">
      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="text-5xl md:text-6xl font-black text-white tracking-tighter"
      >
        Task<span className="text-white/70">Cracker</span>
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="mt-4 text-white/80 font-medium tracking-widest text-sm md:text-base uppercase"
      >
        Navoda Productivity
      </motion.p>
    </div>
  </div>
);

export default GeometricBackground;

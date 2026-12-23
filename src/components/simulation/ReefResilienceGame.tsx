import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sprout, Trash2, CheckCircle, ArrowRight } from 'lucide-react';

interface Intervention {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  impact: string;
  color: string;
}

const INTERVENTIONS: Intervention[] = [
  {
    id: 'coral-planting',
    label: 'Plant Coral Fragments',
    icon: <Sprout size={18} />,
    description: 'Manual transplantation of resilient coral fragments to degraded areas.',
    impact: '+5% Structural Complexity',
    color: 'emerald'
  },
  {
    id: 'pollution-cleanup',
    label: 'Pollution Cleanup',
    icon: <Trash2 size={18} />,
    description: 'Removal of macro-plastics and simulated nutrient filtering.',
    impact: '-10% Local Toxicity',
    color: 'rose'
  }
];

export const ReefResilienceGame: React.FC<{ onAction?: () => void }> = ({ onAction }) => {
  const [activeIntervention, setActiveIntervention] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [score, setScore] = useState(0);

  const handleIntervention = (id: string) => {
    setActiveIntervention(id);
    onAction?.();
    
    // Trigger sound effect
    window.dispatchEvent(new CustomEvent('ReefSound', { detail: 'policy-toggle' }));
    
    setTimeout(() => {
      setIsSuccess(true);
      window.dispatchEvent(new CustomEvent('ReefSound', { detail: 'success' }));
      setScore(prev => prev + 1);
      setTimeout(() => {
        setIsSuccess(false);
        setActiveIntervention(null);
      }, 2000);
    }, 1500);
  };

  return (
    <div className="relative z-50 w-full max-w-md bg-surface/80 backdrop-blur-xl p-5 md:p-7 rounded-2xl scholarly-border border border-line shadow-2xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-muted">Interactive Simulation</span>
            <h3 className="text-2xl font-sans text-fg font-semibold">Reef Resilience Game</h3>
          </div>
          <div className="bg-fg/5 px-4 py-2 rounded-full border border-line">
            <span className="text-xs font-mono text-accent">Score: {score}</span>
          </div>
        </div>

        <p className="text-xs text-muted leading-relaxed">
          Perform targeted interventions to boost local reef health. Every action counts.
        </p>

        <div className="grid grid-cols-1 gap-4">
          {INTERVENTIONS.map((item) => (
            <button
              key={item.id}
              onClick={(e) => {
                if (!activeIntervention) {
                  handleIntervention(item.id);
                  // Basic ripple implementation
                  const ripple = document.createElement('span');
                  ripple.className = 'absolute bg-accent/20 rounded-full animate-ripple pointer-events-none transform -translate-x-1/2 -translate-y-1/2';
                  const rect = e.currentTarget.getBoundingClientRect();
                  ripple.style.left = `${e.clientX - rect.left}px`;
                  ripple.style.top = `${e.clientY - rect.top}px`;
                  ripple.style.width = ripple.style.height = `${Math.max(rect.width, rect.height) * 2}px`;
                  e.currentTarget.appendChild(ripple);
                  setTimeout(() => ripple.remove(), 600);
                }
              }}
              disabled={!!activeIntervention}
              className={`
                relative group flex items-center gap-4 p-4 rounded-2xl border transition-all duration-500
                ${activeIntervention === item.id 
                  ? 'bg-accent text-surface border-accent' 
                  : 'bg-surface border-line hover:border-accent/40 hover:bg-fg/5'
                }
              `}
            >
              <div className={`p-3 rounded-xl ${activeIntervention === item.id ? 'bg-surface/20' : 'bg-fg/5 text-accent'}`}>
                {item.icon}
              </div>
              <div className="text-left">
                <p className="text-xs font-bold">{item.label}</p>
                <p className="text-xs text-muted group-hover:text-accent/60 transition-colors">{item.impact}</p>
              </div>
              <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowRight size={14} className="text-muted" />
              </div>

              {activeIntervention === item.id && (
                <motion.div 
                  layoutId="activeGlow"
                  className="absolute inset-0 bg-accent/20 rounded-2xl -z-10 blur-xl"
                />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-3 bg-positive/10 text-positive p-4 rounded-2xl border border-positive/20"
            >
              <CheckCircle size={18} />
              <div className="flex-1">
                <p className="text-xs font-bold">Intervention Successful</p>
                <p className="text-xs opacity-60">Reef structural complexity increased.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {activeIntervention && !isSuccess && (
          <div className="flex items-center gap-3 bg-fg/5 p-4 rounded-2xl border border-line">
            <div className="w-4 h-4 border-2 border-line border-t-accent rounded-full animate-spin" />
            <p className="text-xs text-muted">Deploying drones...</p>
          </div>
        )}
      </div>
    </div>
  );
};

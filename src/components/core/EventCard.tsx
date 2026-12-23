import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EventData } from '../../types/events.ts';
import { Leaf, Zap, Settings2, Info, X, ExternalLink } from 'lucide-react';

interface EventCardProps {
  event: EventData;
  isVisible: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({ event, isVisible }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const icons = {
    ecological: <Leaf size={14} className="text-positive" />,
    intervention: <Settings2 size={14} className="text-data" />,
    transformation: <Zap size={14} className="text-warning" />,
  };

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            className="absolute right-8 top-1/4 z-30 w-72"
          >
            <div className="bg-surface/95 backdrop-blur-md border border-line p-6 rounded-sm shadow-2xl relative overflow-hidden group">
              {/* Scholarly Accent: Vertical label */}
              <div className="absolute top-0 left-0 h-full w-1 bg-fg/5" />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {icons[event.type]}
                    <span className="text-xs text-muted">
                      {event.type}
                    </span>
                  </div>
                  <div className="w-8 h-px bg-fg/10" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-sans text-2xl text-fg leading-tight font-semibold">
                    {event.title}
                  </h3>
                  <p className="font-sans text-sm text-muted leading-relaxed font-semibold">
                    {event.description}
                  </p>
                </div>

                <button 
                  onClick={() => setIsExpanded(true)}
                  className="flex items-center gap-2 text-xs text-muted hover:text-accent transition-colors"
                >
                  <Info size={10} />
                  Learn More
                </button>

                {/* Decorative "Plate" Number or ID */}
                <div className="pt-2 flex justify-end">
                  <span className="text-xs text-muted">
                    Ref: {event.id}
                  </span>
                </div>
              </div>

              {/* Subtle Texture/Grid */}
              <div className="absolute top-0 right-0 w-16 h-16 bg-accent/[0.02] -rotate-45 translate-x-8 -translate-y-8" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detailed Modal */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[600] flex items-center justify-center bg-fg/40 backdrop-blur-md p-5 md:p-6"
            onClick={() => setIsExpanded(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-surface scholarly-border p-5 md:p-8 rounded-2xl max-w-2xl w-full shadow-2xl relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-3">
                    {icons[event.type]}
                    <span className="text-xs text-muted">
                      {event.type} Report
                    </span>
                  </div>
                  <button onClick={() => setIsExpanded(false)} className="text-muted hover:text-accent">
                    <X size={24} />
                  </button>
                </div>

                <h2 className="text-3xl md:text-5xl font-serif text-fg mb-6">{event.title}</h2>
                
                <div className="prose prose-accent max-w-none">
                  <p className="text-lg font-sans text-muted leading-relaxed mb-8 font-semibold">
                    {event.detailedDescription || event.description}
                  </p>
                </div>

                {event.relatedMetrics && (
                  <div className="mt-12 pt-8 border-t border-line">
                    <h4 className="text-xs text-muted mb-4">Related System Metrics</h4>
                    <div className="flex flex-wrap gap-3">
                      {event.relatedMetrics.map(metricId => (
                        <span key={metricId} className="px-3 py-1 bg-fg/5 rounded-full text-xs text-muted border border-line">
                          {metricId}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-12 flex justify-between items-center">
                  <span className="text-xs text-muted">
                    Archive ID: {event.id} // 2026.03.25
                  </span>
                  <button className="flex items-center gap-2 text-xs text-muted hover:text-accent transition-colors">
                    <ExternalLink size={12} />
                    View Dataset
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

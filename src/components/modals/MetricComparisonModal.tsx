import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Activity, TrendingUp, Zap, ShieldCheck } from 'lucide-react';
import { MetricState } from '../../types.ts';
import { LineChart, Line, ResponsiveContainer, YAxis, XAxis, Tooltip, CartesianGrid } from 'recharts';
import { getThemeColor } from '../../constants/colors.ts';
import { rcGrid, rcAxis, rcTooltip } from '../../lib/chartTheme.ts';

interface MetricComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMetrics: MetricState[];
  theme: 'light' | 'dark';
}

export const MetricComparisonModal: React.FC<MetricComparisonModalProps> = ({
  isOpen,
  onClose,
  selectedMetrics,
  theme
}) => {
  const isDark = theme === 'dark';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-modal-layer flex items-center justify-center p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-fg/60 backdrop-blur-xl"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-surface w-full max-w-6xl h-full max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-5 md:p-6 md:p-8 border-b border-line flex justify-between items-center bg-accent/[0.02]">
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-muted">
                  <Activity size={16} />
                  <span className="text-xs font-bold">Comparative Analysis</span>
                </div>
                <h2 className="text-4xl font-serif text-fg leading-none">Metric Convergence</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-4 hover:bg-fg/5 rounded-full text-muted transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 md:p-6 md:p-8 space-y-5 md:space-y-6 custom-scrollbar">
              {selectedMetrics.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-40">
                  <TrendingUp size={64} strokeWidth={1} />
                  <p className="font-sans text-2xl font-semibold">Select multiple metrics to begin comparison.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                  {/* Side-by-Side Cards */}
                  {selectedMetrics.map((metric) => {
                    const accentColor = getThemeColor(metric, isDark);
                    const historyData = metric.history.map((v, i) => ({
                      name: ['Past', 'Present', 'Future'][i],
                      value: v,
                    }));

                    return (
                      <motion.div 
                        key={metric.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-5 md:p-6 rounded-2xl border border-line bg-accent/[0.01] space-y-5 md:space-y-6"
                      >
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <span className="text-xs opacity-40" style={{ color: accentColor }}>{metric.id}</span>
                            <h3 className="text-3xl font-serif text-fg">{metric.label}</h3>
                          </div>
                          <div className="px-4 py-2 rounded-full border border-line bg-fg/5">
                            <span className="font-mono text-xl font-bold" style={{ color: accentColor }}>{(metric.value * 100).toFixed(1)}%</span>
                          </div>
                        </div>

                        {/* Mini Chart */}
                        <div className="h-48 w-full bg-surface/50 rounded-2xl p-4 border border-line">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={historyData}>
                              <CartesianGrid {...rcGrid} />
                              <XAxis dataKey="name" hide />
                              <YAxis hide domain={[0, 1]} />
                              <Tooltip 
                                {...rcTooltip}
                              />
                              <Line 
                                type="monotone" 
                                dataKey="value" 
                                stroke={accentColor} 
                                strokeWidth={3} 
                                dot={{ fill: accentColor, r: 4 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-fg/5 rounded-xl border border-line space-y-1">
                            <div className="flex items-center gap-2 text-muted">
                              <Zap size={12} />
                              <span className="text-xs">Stress</span>
                            </div>
                            <span className="block font-sans text-lg text-fg font-semibold">{(metric.stress * 100).toFixed(0)}%</span>
                          </div>
                          <div className="p-4 bg-fg/5 rounded-xl border border-line space-y-1">
                            <div className="flex items-center gap-2 text-muted">
                              <ShieldCheck size={12} />
                              <span className="text-xs">Confidence</span>
                            </div>
                            <span className="block font-sans text-lg text-fg font-semibold">{metric.confidence}</span>
                          </div>
                        </div>

                        <p className="text-sm font-sans text-muted leading-relaxed font-semibold">
                          {metric.impact || "Systemic indicator of environmental flux and biological resilience."}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-5 md:p-6 border-t border-line bg-accent/[0.02] flex justify-center">
              <p className="text-xs text-muted">
                Data Reef / Comparative Audit Protocol / v1.0
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

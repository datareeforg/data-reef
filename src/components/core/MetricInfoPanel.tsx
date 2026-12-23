/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MetricState, DataConfidence } from '../../types.ts';
import { getThemeColor, getSDGColors } from '../../constants/colors.ts';
import { ProtectedText } from './LegibilitySystem.tsx';
import { X, Target, Lightbulb, Shield, BookOpen, Database, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { MetricLifecycleVisualizer } from './MetricLifecycleVisualizer.tsx';
import { MotionErrorBoundary } from './MotionErrorBoundary.tsx';

interface MetricInfoPanelProps {
  metric: MetricState | null;
  onClose: () => void;
}

export const MetricInfoPanel: React.FC<MetricInfoPanelProps> = ({ metric, onClose }) => {
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  useEffect(() => {
    if (metric?.metadata?.flashcards) {
      const interval = setInterval(() => {
        setFlashcardIndex((prev) => (prev + 1) % metric.metadata!.flashcards!.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [metric]);

  // Reset summary when metric changes
  useEffect(() => {
    setAiSummary(null);
  }, [metric?.id]);

  const handleSummarize = async () => {
    if (!metric || isSummarizing) return;
    
    setIsSummarizing(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: "gemini-3.5-flash",
          contents: `Summarize the environmental status and trend for the following metric: ${metric.label}. 
          Impact: ${metric.impact}. 
          Current Value: ${(metric.value * 100).toFixed(1)}%. 
          Additional Context: ${metric.aiExplainer || 'None'}.
          Provide a concise, scholarly summary for a high-level briefing.`,
          config: {
            systemInstruction: "You are an environmental data scientist providing executive summaries for reef resilience stakeholders."
          }
        })
      });
      if (!res.ok) throw new Error('Failed to generate summary');
      const data = await res.json();
      setAiSummary(data.text || "Unable to generate summary.");
    } catch (error) {
      console.error("AI Summarization failed:", error);
      setAiSummary("Unable to generate AI summary at this time.");
    } finally {
      setIsSummarizing(false);
    }
  };

  if (!metric) return null;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const accentColor = getThemeColor(metric, isDark);
  const chartData = metric.history.map((val, i) => ({ time: i, value: val * 100 }));

  const colors = getSDGColors(metric.sdg || 'SDG 14', isDark);
  const mainColor = colors.main;

  // SDG Progress Calculation (Synthetic for visualization)
  const sdgTargetValue = 0.85; // Target value for 2030
  const currentSdgProgress = Math.min((metric.value / sdgTargetValue) * 100, 100);

  return (
    <AnimatePresence>
      {metric && (
        <MotionErrorBoundary componentName="MetricInfoPanel">
          {/* Mobile Sidebar (Left) */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            style={{ 
              backgroundImage: `linear-gradient(to bottom right, ${mainColor}1a, ${mainColor}0d)`
            }}
            className="fixed inset-y-0 left-0 w-full md:w-96 bg-surface/95 backdrop-blur-2xl border-r border-line z-[200] p-5 md:p-6 lg:hidden shadow-2xl flex flex-col overflow-y-auto custom-scrollbar"
          >
            <div className="flex justify-between items-start mb-12">
              <div className="space-y-1">
                <span className="text-xs text-muted">Metric Audit</span>
                <ProtectedText variant="subtitle" autoContrast className="text-3xl leading-none" style={{ color: accentColor }}>{metric.label}</ProtectedText>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-fg/5 rounded-full text-muted">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 md:space-y-6">
              {/* Mobile Content */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Target size={16} style={{ color: accentColor }} />
                    <span className="text-xs opacity-60" style={{ color: accentColor }}>{metric.sdg} Alignment</span>
                  </div>
                  <ProtectedText variant="body" className="text-xl leading-relaxed opacity-80" style={{ color: accentColor }}>{metric.impact}</ProtectedText>
                </div>

                {/* SDG Progress Tracker (Mobile) */}
                <div className="p-4 bg-fg/5 rounded-2xl border border-line space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted">SDG 2030 Progress</span>
                    <span className="text-xs font-mono font-bold text-accent">{currentSdgProgress.toFixed(0)}%</span>
                  </div>
                  <div className="relative h-1.5 w-full bg-fg/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${currentSdgProgress}%` }}
                      className="h-full bg-accent"
                    />
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div className="h-40 w-full bg-surface/40 rounded-2xl border border-line p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <Area type="monotone" dataKey="value" stroke={accentColor} fill={accentColor} fillOpacity={0.1} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Lifecycle */}
              {metric.lifecycle && (
                <MetricLifecycleVisualizer 
                  steps={metric.lifecycle} 
                  accentColor={accentColor} 
                  stress={metric.stress}
                  confidence={metric.confidence === DataConfidence.MEASURED ? 1 : metric.confidence === DataConfidence.MODELED ? 0.7 : 0.4}
                />
              )}
            </div>
          </motion.div>

          {/* Desktop Pop-up (Behind Footer) */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{ 
              backgroundImage: `linear-gradient(to bottom right, ${mainColor}1a, ${mainColor}0d)`
            }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 w-full max-w-6xl bg-surface/90 backdrop-blur-3xl border border-line z-[90] hidden lg:block rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="max-h-[80vh] overflow-y-auto custom-scrollbar p-5 md:p-8">
              <div className="grid grid-cols-12 gap-6 lg:gap-8">
                
                {/* Left Column: Core Info & Chart */}
                <div className="col-span-4 space-y-5 md:space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded-full bg-fg/10 text-xs text-accent">
                        {metric.esg || 'E'} Impact
                      </span>
                      {metric.sdg && (
                        <span className="px-2 py-0.5 rounded-full bg-data/10 text-xs text-data">
                          {metric.sdg}
                        </span>
                      )}
                    </div>
                    <ProtectedText variant="subtitle" autoContrast className="text-3xl md:text-5xl leading-none" style={{ color: accentColor }}>{metric.label}</ProtectedText>
                    <ProtectedText variant="body" autoContrast className="text-lg leading-relaxed opacity-70" style={{ color: accentColor }}>{metric.impact}</ProtectedText>
                  </div>

                  {/* Chart Section */}
                  <div className="p-6 bg-surface/40 rounded-3xl border border-line shadow-inner space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs opacity-40" style={{ color: accentColor }}>Historical Flux</span>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={handleSummarize}
                          disabled={isSummarizing}
                          className="flex items-center gap-2 px-3 py-1 bg-fg/10 hover:bg-accent/20 rounded-full text-xs text-accent transition-all disabled:opacity-50"
                        >
                          {isSummarizing ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                          {aiSummary ? "Re-Summarize" : "Summarize"}
                        </button>
                        <span className="text-xl font-sans font-semibold" style={{ color: accentColor }}>{(metric.value * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                    
                    <AnimatePresence>
                      {aiSummary && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 bg-fg/5 rounded-2xl border border-line mb-4">
                            <h5 className="text-xs text-muted mb-2 flex items-center gap-2">
                              <Sparkles size={10} />
                              AI Executive Summary
                            </h5>
                            <p className="text-xs font-sans text-fg leading-relaxed font-semibold">
                              {aiSummary}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="h-32 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <Area type="monotone" dataKey="value" stroke={accentColor} fill={accentColor} fillOpacity={0.1} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    {metric.id === 'wastewaterQuality' ? (
                      <div className="p-6 bg-fg/10 rounded-2xl border border-line flex flex-col gap-4 shadow-lg">
                        <div className="flex items-center gap-3">
                          <Lightbulb className="text-accent" size={20} />
                          <span className="text-xs text-accent font-bold">AI System Insight</span>
                        </div>
                        <div className="space-y-4">
                          <p className="text-xs font-sans text-fg leading-relaxed font-semibold">
                            Current trends show a 12% improvement in nitrogen removal efficiency due to recent bioreactor upgrades in the northern district.
                          </p>
                          <div className="p-4 bg-fg/5 rounded-xl border border-line">
                            <span className="block text-xs text-muted mb-2">Actionable Insight</span>
                            <p className="text-xs font-sans text-muted font-semibold">
                              Accelerating the phase-2 bioreactor upgrades could potentially decouple urban growth from estuarine nutrient spikes by 2028.
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : metric.aiExplainer && (
                      <div className="p-4 bg-fg/5 rounded-2xl border border-line flex gap-4">
                        <Lightbulb className="text-muted shrink-0" size={18} />
                        <p className="text-xs font-sans text-muted leading-relaxed font-semibold">{metric.aiExplainer}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Middle Column: Lifecycle & Best Practices */}
                <div className="col-span-5 space-y-5 md:space-y-6 border-l border-line pl-12">
                  {metric.lifecycle && (
                    <MetricLifecycleVisualizer 
                      steps={metric.lifecycle} 
                      accentColor={accentColor} 
                      stress={metric.stress}
                      confidence={metric.confidence === DataConfidence.MEASURED ? 1 : metric.confidence === DataConfidence.MODELED ? 0.7 : 0.4}
                    />
                  )}
                  
                  {metric.metadata?.bestPractices && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-muted">
                        <Shield size={16} />
                        <span className="text-xs">Community Best Practices</span>
                      </div>
                      <div className="grid gap-3">
                        {metric.metadata.bestPractices.map((practice, i) => (
                          <div key={i} className="flex items-start gap-4 p-4 bg-surface/20 rounded-2xl border border-line">
                            <span className="text-xs font-mono text-muted">{i + 1}</span>
                            <p className="text-xs font-sans text-muted font-semibold">{practice}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Examples, Flashcards & SDG Tracker */}
                <div className="col-span-3 space-y-5 md:space-y-6 border-l border-line pl-12 flex flex-col">
                  <div className="flex justify-end">
                    <button onClick={onClose} className="p-2 hover:bg-fg/5 rounded-full text-muted">
                      <X size={24} />
                    </button>
                  </div>

                  {/* SDG Progress Tracker */}
                  <div className="p-6 bg-fg/5 rounded-3xl border border-line space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-muted">
                        <Target size={16} />
                        <span className="text-xs">SDG 2030 Progress</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-accent">{currentSdgProgress.toFixed(0)}%</span>
                    </div>
                    
                    <div className="relative h-2 w-full bg-fg/10 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${currentSdgProgress}%` }}
                        className="h-full bg-accent"
                      />
                    </div>

                    {currentSdgProgress > 80 && (
                      <div className="flex items-center gap-2 text-xs tracking-tighter text-healthy">
                        <CheckCircle2 size={10} />
                        On track for 2030 target maturity
                      </div>
                    )}

                    <div className="pt-2 border-t border-line">
                      <p className="text-xs font-sans text-muted leading-tight font-semibold">
                        Current trajectory contributes <strong>{((metric.value / sdgTargetValue) * 100).toFixed(1)}%</strong> towards the strategic reef resilience benchmark set for 2030.
                      </p>
                    </div>
                  </div>

                  {/* Flashcard */}
                  {metric.metadata?.flashcards && (
                    <div className="relative h-32 bg-accent text-surface rounded-3xl p-6 overflow-hidden shadow-xl">
                      <div className="absolute top-4 left-6 flex items-center gap-2 opacity-40">
                        <BookOpen size={12} />
                        <span className="text-xs">Flashcard Fact</span>
                      </div>
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={flashcardIndex}
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -20, opacity: 0 }}
                          className="mt-4 text-xs font-sans leading-relaxed font-semibold"
                        >
                          {metric.metadata.flashcards[flashcardIndex]}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                  )}

                  {/* SDG Details */}
                  {metric.metadata?.sdgDetails && (
                    <div className="p-6 bg-data/5 rounded-3xl border border-data/10 space-y-4" style={{ backgroundColor: `${accentColor}05`, borderColor: `${accentColor}10` }}>
                      <div className="flex items-center gap-3" style={{ color: `${accentColor}60` }}>
                        <Target size={18} />
                        <span className="text-xs">SDG Alignment</span>
                      </div>
                      <div className="space-y-3">
                        <p className="text-xs font-sans leading-relaxed font-semibold" style={{ color: accentColor }}>
                          <span className="text-xs block opacity-40">Target</span>
                          {metric.metadata.sdgDetails.target}
                        </p>
                        <p className="text-xs font-sans leading-relaxed font-semibold" style={{ color: accentColor }}>
                          <span className="text-xs block opacity-40">Indicator</span>
                          {metric.metadata.sdgDetails.indicator}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Examples */}
                  {metric.metadata?.examples && (
                    <div className="space-y-4 flex-1">
                      <div className="flex items-center gap-3 text-muted">
                        <Database size={16} />
                        <span className="text-xs">Real-World Examples</span>
                      </div>
                      <div className="space-y-3">
                        {metric.metadata.examples.slice(0, 2).map((example, i) => (
                          <div key={i} className="p-4 bg-surface/40 rounded-2xl border border-line">
                            <h4 className="text-xs text-accent">{example.title}</h4>
                            <p className="text-xs font-sans text-muted leading-tight font-semibold">{example.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </MotionErrorBoundary>
      )}
    </AnimatePresence>
  );
};

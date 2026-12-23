import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Zap, Activity, Droplets, BookOpen, ExternalLink, ArrowRight, CheckCircle2 } from 'lucide-react';
import { LegibilityLayer, ProtectedText } from '../core/LegibilitySystem.tsx';

interface ReefStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  reefHealthValue: number;
  confidenceValue: number;
}

export const ReefStoryModal: React.FC<ReefStoryModalProps> = ({
  isOpen,
  onClose,
  reefHealthValue,
  confidenceValue
}) => {
  const [activeChapter, setActiveChapter] = useState(0);

  if (!isOpen) return null;

  const chapters = [
    {
      title: "Chapter I: The Baseline Pulse",
      subtitle: "Quantifying Coral Calcification and Zooxanthellae Symbiosis",
      content: `The coastal benthic layer operates as a delicate living ledger. At a normalized Reef Health Index of ${(reefHealthValue * 100).toFixed(1)}%, the ecosystem exhibits steady calcification rates across branching Acropora colonies. Data Reef Monitorium synthesizes acoustic benthic telemetry with satellite turbidity indices to establish this baseline, ensuring every fluctuation is captured with high evidentiary fidelity.`
    },
    {
      title: "Chapter II: Urban Runoff & Thermal Stress",
      subtitle: "Tracing the Human Echo from Watershed to Reef",
      content: `Every drop of water consumed in the urban grid carries the chemical signature of human activity. Elevated nitrogen and phosphorus levels from stormwater outflows trigger localized algae blooms, reducing light penetration and suppressing photosynthetic efficiency in deeper coral terraces. Monitoring these vectors in real-time provides municipal planners with actionable intervention triggers.`
    },
    {
      title: "Chapter III: Data Confidence & Evidence Provenance",
      subtitle: "Bridging Algorithmic Inferences with Human Verification",
      content: `With a Data Confidence Index of ${(confidenceValue * 100).toFixed(1)}%, our multi-modal telemetry pipeline combines automated sensor arrays with rigorous human-verified field audits. This eliminates institutional amnesia and ensures that policy decisions are grounded in verifiable, peer-reviewed empirical evidence rather than anecdotal assumptions.`
    },
    {
      title: "Chapter IV: Regeneration Pathways",
      subtitle: "Policy Simulations and Long-Term Ecological Recovery",
      content: `Through targeted stormwater mitigation, wastewater treatment upgrades, and marine protected area enforcement, benthic recovery can be accelerated by up to 34% over a five-year horizon. Data Reef Monitorium empowers stakeholders to model these interventions before capital allocation.`
    }
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-modal-layer flex items-center justify-center p-4 sm:p-6 bg-fg/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-fg border border-line rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-5 md:p-6 sm:p-6 border-b border-line flex items-center justify-between bg-fg/[0.02]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-warning/10 text-warning flex items-center justify-center border border-warning/20">
                <Zap size={24} />
              </div>
              <div>
                <span className="text-xs text-warning/80 font-bold">Interactive Narrative Dossier</span>
                <h2 className="text-2xl sm:text-3xl font-serif text-surface">Reef Health & Data Confidence Story</h2>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 rounded-full bg-fg/5 text-surface/60 hover:text-surface hover:bg-fg/10 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 sm:px-6 bg-fg/[0.01] border-b border-line">
            <div className="p-4 rounded-2xl bg-fg/[0.02] border border-line">
              <span className="block text-xs text-muted">Reef Health Index</span>
              <span className="text-xl font-sans text-warning font-semibold">{(reefHealthValue * 100).toFixed(1)}%</span>
            </div>
            <div className="p-4 rounded-2xl bg-fg/[0.02] border border-line">
              <span className="block text-xs text-muted">Data Confidence</span>
              <span className="text-xl font-sans text-data font-semibold">{(confidenceValue * 100).toFixed(1)}%</span>
            </div>
            <div className="p-4 rounded-2xl bg-fg/[0.02] border border-line">
              <span className="block text-xs text-muted">Evidence Model</span>
              <span className="text-sm font-sans text-positive font-semibold">Verified Peer-Reviewed</span>
            </div>
            <div className="p-4 rounded-2xl bg-fg/[0.02] border border-line">
              <span className="block text-xs text-muted">Protocol</span>
              <span className="text-sm font-sans text-surface/80 font-semibold">Data Reef v2.5.1</span>
            </div>
          </div>

          {/* Chapter Navigation Tabs */}
          <div className="flex overflow-x-auto px-8 pt-6 gap-3 no-scrollbar border-b border-line pb-2">
            {chapters.map((ch, idx) => (
              <button
                key={idx}
                onClick={() => setActiveChapter(idx)}
                className={`px-5 py-3 rounded-2xl text-xs whitespace-nowrap transition-all ${
                  activeChapter === idx
                    ? 'bg-warning text-fg font-bold shadow-lg'
                    : 'bg-fg/5 text-surface/60 hover:bg-fg/10 hover:text-surface'
                }`}
              >
                Chapter {idx + 1}
              </button>
            ))}
          </div>

          {/* Story Content Body */}
          <div className="p-5 md:p-6 sm:p-6 overflow-y-auto space-y-6 flex-1">
            <motion.div
              key={activeChapter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-6 max-w-3xl"
            >
              <div className="space-y-2">
                <span className="text-xs text-warning/80">{chapters[activeChapter].title}</span>
                <h3 className="text-3xl sm:text-4xl font-serif text-surface">{chapters[activeChapter].subtitle}</h3>
              </div>
              <p className="text-lg sm:text-xl font-sans text-surface/80 leading-relaxed font-semibold">
                {chapters[activeChapter].content}
              </p>
            </motion.div>
          </div>

          {/* Footer */}
          <div className="p-6 sm:p-8 border-t border-line flex items-center justify-between bg-fg/[0.02]">
            <div className="flex items-center gap-3">
              <BookOpen size={18} className="text-surface/65" />
              <span className="text-xs text-surface/65">
                Evidence Model ID: RF-9024-HEALTH
              </span>
            </div>
            <div className="flex gap-4">
              {activeChapter < chapters.length - 1 ? (
                <button
                  onClick={() => setActiveChapter(activeChapter + 1)}
                  className="px-6 py-3 bg-warning text-fg text-xs rounded-full font-bold hover:bg-warning transition-all flex items-center gap-2"
                >
                  Next Chapter <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-fg/10 text-surface text-xs rounded-full hover:bg-fg/20 transition-all"
                >
                  Close Dossier
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

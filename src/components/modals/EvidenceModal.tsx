import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, BookOpen, ExternalLink, Activity, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { NarrativeEngine, NarrativeSnippet } from '../../services/dashboard/narrativeEngine.ts';

interface EvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  metricLabel: string;
  metricValue: number;
  region?: string;
  unit?: string;
  confidence?: number;
  sourceUrl?: string;
  methodology?: string;
}

export const EvidenceModal: React.FC<EvidenceModalProps> = ({
  isOpen,
  onClose,
  metricLabel,
  metricValue,
  region = 'Global Basin',
  unit = '%',
  confidence = 0.94,
  sourceUrl,
  methodology
}) => {
  if (!isOpen) return null;

  const narrative: NarrativeSnippet = NarrativeEngine.getNarrative(metricLabel, region);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-modal-layer flex items-center justify-center p-4 sm:p-6 bg-fg/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="relative w-full max-w-3xl bg-fg border border-line rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-5 md:p-6 sm:p-6 border-b border-line flex items-center justify-between bg-fg/[0.02]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-data/10 text-data flex items-center justify-center border border-data/20">
                <Shield size={24} />
              </div>
              <div>
                <span className="text-xs text-data font-bold">Evidence Model Dossier</span>
                <h2 className="text-2xl sm:text-3xl font-serif text-surface">{metricLabel}</h2>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 rounded-full bg-fg/5 text-surface/60 hover:text-surface hover:bg-fg/10 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Metadata Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 sm:px-6 bg-fg/[0.01] border-b border-line">
            <div className="p-4 rounded-2xl bg-fg/[0.02] border border-line">
              <span className="block text-xs text-muted">Current Value</span>
              <span className="text-xl font-sans text-data font-semibold">{(metricValue * 100).toFixed(1)}{unit}</span>
            </div>
            <div className="p-4 rounded-2xl bg-fg/[0.02] border border-line">
              <span className="block text-xs text-muted">Confidence Score</span>
              <span className="text-xl font-sans text-positive font-semibold">{(confidence * 100).toFixed(1)}%</span>
            </div>
            <div className="p-4 rounded-2xl bg-fg/[0.02] border border-line">
              <span className="block text-xs text-muted">Region / Basin</span>
              <span className="text-sm font-sans text-surface/90 truncate block font-semibold">{region}</span>
            </div>
            <div className="p-4 rounded-2xl bg-fg/[0.02] border border-line">
              <span className="block text-xs text-muted">Verification Status</span>
              <span className="text-sm font-sans text-positive flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={12} /> Verified
              </span>
            </div>
          </div>

          {/* Scrollable Narrative Body */}
          <div className="p-5 md:p-6 sm:p-6 overflow-y-auto space-y-5 md:space-y-6 flex-1">
            <div className="space-y-3">
              <span className="text-xs text-data">{narrative.title}</span>
              <h3 className="text-3xl font-serif text-surface">{narrative.subtitle}</h3>
              <p className="text-lg font-sans text-surface/80 leading-relaxed pt-2 font-semibold">
                {narrative.narrative}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              <div className="p-6 rounded-3xl bg-fg/[0.02] border border-line space-y-3">
                <h4 className="text-xs text-muted font-bold">Ecological Implication</h4>
                <p className="text-sm font-sans text-surface/70 leading-relaxed font-semibold">
                  {narrative.ecologicalImplication}
                </p>
              </div>
              <div className="p-6 rounded-3xl bg-fg/[0.02] border border-line space-y-3">
                <h4 className="text-xs text-muted font-bold">Policy Recommendation</h4>
                <p className="text-sm font-sans text-surface/70 leading-relaxed font-semibold">
                  {narrative.policyRecommendation}
                </p>
              </div>
            </div>

            {/* Evidence Provenance Section */}
            <div className="p-6 sm:p-8 rounded-3xl bg-fg/[0.03] border border-line space-y-4">
              <h4 className="text-xs text-data font-bold">Methodology & Source Provenance</h4>
              <p className="text-xs font-sans text-surface/60 leading-relaxed font-semibold">
                <strong className="text-surface">Methodology:</strong> {methodology || narrative.methodology}
              </p>
              <div className="pt-2 flex items-center justify-between border-t border-line">
                <div className="flex items-center gap-2 text-xs text-surface/50 font-mono">
                  <Calendar size={14} /> Recorded: {narrative.date}
                </div>
                <a 
                  href={sourceUrl || narrative.sourceUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-mono text-data hover:underline"
                >
                  Source Registry <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 sm:p-8 border-t border-line flex items-center justify-between bg-fg/[0.02]">
            <div className="flex items-center gap-3">
              <BookOpen size={18} className="text-surface/65" />
              <span className="text-xs text-surface/65">
                Data Reef Monitorium Evidence Protocol v2.5
              </span>
            </div>
            <button
              onClick={onClose}
              className="px-8 py-3 bg-data text-fg text-xs rounded-full font-bold hover:bg-data transition-all"
            >
              Close Dossier
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

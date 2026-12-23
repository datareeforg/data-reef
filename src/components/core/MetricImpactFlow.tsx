import React from 'react';
import { motion } from 'framer-motion';
import { MetricState } from '../../types.ts';
import { ArrowRight, Activity, Shield, Zap, Target, Users } from 'lucide-react';

interface MetricImpactFlowProps {
  metric: MetricState;
  accentColor: string;
}

export const MetricImpactFlow: React.FC<MetricImpactFlowProps> = ({ metric, accentColor }) => {
  return (
    <div className="space-y-5 md:space-y-6 p-5 md:p-6 bg-accent/[0.02] rounded-2xl border border-line">
      <div className="flex items-center gap-4 text-muted">
        <Activity size={14} />
        <span className="text-xs font-bold">Reef Impact Flow</span>
      </div>

      <div className="relative space-y-5 md:space-y-6">
        {/* Flow Line */}
        <div className="absolute left-6 top-8 bottom-8 w-px bg-gradient-to-b from-accent/20 via-accent/40 to-accent/20" />

        {/* Step 1: The Metric */}
        <div className="flex gap-6 items-start relative z-10">
          <div className="w-12 h-12 rounded-full bg-fg/10 border border-line flex items-center justify-center shrink-0">
            <Target size={20} style={{ color: accentColor }} />
          </div>
          <div className="space-y-2 pt-1">
            <span className="block text-xs text-muted">Primary Indicator</span>
            <h4 className="font-sans text-xl text-fg font-semibold">{metric.label}</h4>
            <p className="text-xs font-sans text-muted leading-relaxed font-semibold">
              Current systemic flux: {(metric.value * 100).toFixed(1)}% magnitude with {(metric.stress * 100).toFixed(0)}% stress load.
            </p>
          </div>
        </div>

        {/* Step 2: Indirect Effect */}
        <div className="flex gap-6 items-start relative z-10">
          <div className="w-12 h-12 rounded-full bg-fg/5 border border-line flex items-center justify-center shrink-0">
            <Zap size={20} className="text-warning/60" />
          </div>
          <div className="space-y-2 pt-1">
            <span className="block text-xs text-muted">Indirect Systemic Stress</span>
            <h4 className="font-sans text-lg text-muted font-semibold">Metabolic Cascades</h4>
            <p className="text-xs font-sans text-muted leading-relaxed font-semibold">
              Fluctuations in {metric.label.toLowerCase()} trigger secondary shifts in nutrient processing and thermal buffering capacity.
            </p>
          </div>
        </div>

        {/* Step 3: Direct Impact on Reef */}
        <div className="flex gap-6 items-start relative z-10">
          <div className="w-12 h-12 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center shrink-0 shadow-lg ">
            <Shield size={20} style={{ color: accentColor }} />
          </div>
          <div className="space-y-2 pt-1">
            <span className="block text-xs text-muted">Direct Biological Impact</span>
            <h4 className="font-sans text-lg text-fg font-bold">Coral Resilience Baseline</h4>
            <p className="text-xs font-sans text-muted leading-relaxed font-semibold">
              Directly modulates the calcification rate and symbiotic stability of the benthic architecture. 
              {metric.stress > 0.5 ? ' High stress levels are currently degrading the biological buffer.' : ' Current levels support baseline structural integrity.'}
            </p>
          </div>
        </div>

        {/* Step 4: Community Health Impact */}
        <div className="flex gap-6 items-start relative z-10">
          <div className="w-12 h-12 rounded-full bg-data/10 border border-data/20 flex items-center justify-center shrink-0">
            <Users size={20} className="text-data" />
          </div>
          <div className="space-y-2 pt-1">
            <span className="block text-xs text-data/65">Community Metabolism</span>
            <h4 className="font-sans text-lg text-data/80 font-semibold">Socio-Economic Feedback</h4>
            <p className="text-xs font-sans text-data/60 leading-relaxed font-semibold">
              Shifts in {metric.label.toLowerCase()} influence local livelihoods, food security, and the metabolic legacy of coastal settlements.
            </p>
          </div>
        </div>
      </div>

      {/* Summary Footer */}
      <div className="pt-6 border-t border-line">
        <div className="flex items-center gap-3 text-muted">
          <ArrowRight size={12} />
          <span className="text-xs">Causal Link Established</span>
        </div>
      </div>
    </div>
  );
};

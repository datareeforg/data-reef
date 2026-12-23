/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Policy } from '../../types.ts';

interface PolicyLeversProps {
  policies: Policy[];
  onToggle: (id: string) => void;
  onCompare: () => void;
}

export const PolicyLevers: React.FC<PolicyLeversProps> = ({ policies, onToggle, onCompare }) => {
  return (
    <div className="fixed bottom-8 left-8 z-50 flex flex-col gap-4 p-6 bg-surface/80 backdrop-blur-sm scholarly-border rounded-xl max-w-xs shadow-2xl">
      <h3 className="text-lg font-sans mb-2 font-semibold">System Interventions</h3>
      <div className="space-y-3">
        {policies.map((policy) => (
          <button
            key={policy.id}
            onClick={() => onToggle(policy.id)}
            className={`w-full text-left px-4 py-2 rounded-lg transition-all scholarly-border flex items-center justify-between group ${
              policy.active 
                ? 'bg-accent text-surface' 
                : 'bg-transparent hover:bg-fg/10'
            }`}
          >
            <span className="text-xs">{policy.label}</span>
            <div className={`w-2 h-2 rounded-full ${policy.active ? 'bg-surface' : 'bg-accent/30'}`} />
          </button>
        ))}
      </div>
      
      <button 
        onClick={onCompare}
        className="mt-4 w-full py-2 bg-fg/10 hover:bg-accent hover:text-surface transition-all scholarly-border rounded-lg text-xs flex items-center justify-center gap-2"
      >
        <span>Compare Scenarios</span>
      </button>

      <p className="text-xs text-muted mt-2 tracking-tighter">
        Interventions propagate downstream through the Data Reef pipeline.
      </p>
    </div>
  );
};

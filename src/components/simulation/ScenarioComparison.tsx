/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MetricState, Policy } from '../../types.ts';
import { INITIAL_POLICIES } from '../../constants.ts';
import { MetricGlyph } from '../glyphs/MetricGlyph.tsx';
import { ReefThreeScene } from '../layers/ReefThreeScene.tsx';
import { db, auth } from '../../firebase.ts';
import { collection, addDoc } from 'firebase/firestore';
import { Split, X, Save } from 'lucide-react';

interface ScenarioComparisonProps {
  currentMetrics: Record<string, MetricState>;
  currentPolicies: Policy[];
  onClose: () => void;
}

export const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({ 
  currentMetrics, 
  currentPolicies,
  onClose
}) => {
  const [scenarioA_Policies, setScenarioA] = useState<Policy[]>(currentPolicies);
  const [scenarioB_Policies, setScenarioB] = useState<Policy[]>(
    currentPolicies.map(p => ({ ...p, active: false })) // Default to "No Intervention"
  );
  const [timeA, setTimeA] = useState<'present' | 'future'>('present');
  const [timeB, setTimeB] = useState<'present' | 'future'>('future');

  // Environmental Parameters
  const [envA, setEnvA] = useState({ temp: 26, acidity: 8.1 });
  const [envB, setEnvB] = useState({ temp: 28, acidity: 7.9 });

  const [isSaving, setIsSaving] = useState(false);

  const calculateHealth = (policies: Policy[], time: 'present' | 'future', env: { temp: number, acidity: number }) => {
    let health = 0.8;
    policies.forEach(p => {
      if (p.active) health += p.impacts.reefHealth || 0;
    });
    
    // Environmental impacts
    const tempImpact = (env.temp - 26) * -0.1;
    const acidityImpact = (8.1 - env.acidity) * -0.2;
    health += tempImpact + acidityImpact;

    // Future projection penalty if no policies are active
    if (time === 'future') {
      const activeCount = policies.filter(p => p.active).length;
      if (activeCount === 0) health -= 0.3;
      else if (activeCount === 1) health -= 0.1;
    }

    return Math.max(0, Math.min(1, health));
  };

  const healthA = calculateHealth(scenarioA_Policies, timeA, envA);
  const healthB = calculateHealth(scenarioB_Policies, timeB, envB);

  const togglePolicy = (id: string, set: React.Dispatch<React.SetStateAction<Policy[]>>) => {
    set(prev => prev.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  const handleSaveScenario = async (scenarioName: string, policies: Policy[], time: 'present' | 'future', health: number) => {
    if (!auth.currentUser) {
      alert('Please sign in to save scenarios.');
      return;
    }

    const name = prompt('Enter a name for this scenario:', scenarioName);
    if (!name) return;

    setIsSaving(true);
    try {
      const scenarioData = {
        id: Math.random().toString(36).substr(2, 9),
        userId: auth.currentUser.uid,
        name,
        policies: policies.filter(p => p.active).map(p => p.id),
        timeState: time,
        reefHealth: health,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'scenarios'), scenarioData);
      alert('Scenario saved successfully!');
    } catch (error) {
      console.error('Error saving scenario:', error);
      alert('Failed to save scenario.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[110] bg-fg flex flex-col"
    >
      {/* Header */}
      <div className="h-16 bg-surface scholarly-border flex items-center justify-between px-8 z-20">
        <div className="flex items-center gap-4">
          <Split size={20} className="text-accent" />
          <h3 className="text-xl font-sans font-semibold">Scenario Comparison Mode</h3>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-fg/10 rounded-full transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Split Views */}
      <div className="flex-1 flex overflow-hidden">
        {/* Scenario A */}
        <div className="flex-1 relative border-r border-line flex flex-col">
          <div className="absolute inset-0 z-0">
            <ReefThreeScene health={healthA} scrollProgress={0.7} />
          </div>
          <div className="relative z-10 p-5 md:p-6 flex flex-col h-full overflow-y-auto custom-scrollbar">
            <div className="bg-surface/80 backdrop-blur-md p-6 scholarly-border rounded-xl mb-auto max-w-sm">
              <div className="flex justify-between items-center mb-4">
                <p className="text-xs text-muted">Scenario Alpha</p>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleSaveScenario('Scenario Alpha', scenarioA_Policies, timeA, healthA)}
                    disabled={isSaving}
                    className="p-1.5 hover:bg-fg/10 rounded-md text-muted hover:text-accent transition-colors"
                    title="Save Scenario"
                  >
                    <Save size={14} />
                  </button>
                  <select 
                    value={timeA} 
                    onChange={(e) => setTimeA(e.target.value as any)}
                    className="bg-transparent text-xs border-none focus:ring-0 cursor-pointer"
                  >
                    <option value="present">Present Day</option>
                    <option value="future">Future Projection</option>
                  </select>
                </div>
              </div>

              {/* Environmental Controls */}
              <div className="mb-8 space-y-4">
                <h4 className="text-xs text-muted">Environmental Parameters</h4>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Temperature</span>
                      <span>{envA.temp}°C</span>
                    </div>
                    <input 
                      type="range" min="24" max="32" step="0.1" 
                      value={envA.temp} 
                      onChange={(e) => setEnvA(prev => ({ ...prev, temp: parseFloat(e.target.value) }))}
                      className="w-full accent-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Acidity (pH)</span>
                      <span>{envA.acidity}</span>
                    </div>
                    <input 
                      type="range" min="7.5" max="8.3" step="0.01" 
                      value={envA.acidity} 
                      onChange={(e) => setEnvA(prev => ({ ...prev, acidity: parseFloat(e.target.value) }))}
                      className="w-full accent-accent"
                    />
                  </div>
                </div>
              </div>

              <h4 className="text-2xl font-sans mb-4 font-semibold">Active Interventions</h4>
              <div className="space-y-2">
                {scenarioA_Policies.map(p => (
                  <button 
                    key={p.id} 
                    onClick={() => togglePolicy(p.id, setScenarioA)}
                    className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors scholarly-border ${p.active ? 'bg-accent text-surface' : 'bg-transparent'}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="bg-surface/80 backdrop-blur-md p-6 scholarly-border rounded-xl mt-4 self-end">
              <p className="text-xs text-muted mb-1">Biological State</p>
              <p className="text-xl font-sans font-semibold">Health: {(healthA * 100).toFixed(0)}%</p>
            </div>
          </div>
        </div>

        {/* Scenario B */}
        <div className="flex-1 relative flex flex-col">
          <div className="absolute inset-0 z-0">
            <ReefThreeScene health={healthB} scrollProgress={0.7} />
          </div>
          <div className="relative z-10 p-5 md:p-6 flex flex-col h-full overflow-y-auto custom-scrollbar">
            <div className="bg-surface/80 backdrop-blur-md p-6 scholarly-border rounded-xl mb-auto max-w-sm self-end">
              <div className="flex justify-between items-center mb-4">
                <p className="text-xs text-muted">Scenario Beta</p>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleSaveScenario('Scenario Beta', scenarioB_Policies, timeB, healthB)}
                    disabled={isSaving}
                    className="p-1.5 hover:bg-fg/10 rounded-md text-muted hover:text-accent transition-colors"
                    title="Save Scenario"
                  >
                    <Save size={14} />
                  </button>
                  <select 
                    value={timeB} 
                    onChange={(e) => setTimeB(e.target.value as any)}
                    className="bg-transparent text-xs border-none focus:ring-0 cursor-pointer"
                  >
                    <option value="present">Present Day</option>
                    <option value="future">Future Projection</option>
                  </select>
                </div>
              </div>

              {/* Environmental Controls */}
              <div className="mb-8 space-y-4">
                <h4 className="text-xs text-muted">Environmental Parameters</h4>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Temperature</span>
                      <span>{envB.temp}°C</span>
                    </div>
                    <input 
                      type="range" min="24" max="32" step="0.1" 
                      value={envB.temp} 
                      onChange={(e) => setEnvB(prev => ({ ...prev, temp: parseFloat(e.target.value) }))}
                      className="w-full accent-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Acidity (pH)</span>
                      <span>{envB.acidity}</span>
                    </div>
                    <input 
                      type="range" min="7.5" max="8.3" step="0.01" 
                      value={envB.acidity} 
                      onChange={(e) => setEnvB(prev => ({ ...prev, acidity: parseFloat(e.target.value) }))}
                      className="w-full accent-accent"
                    />
                  </div>
                </div>
              </div>

              <h4 className="text-2xl font-sans mb-4 font-semibold">Active Interventions</h4>
              <div className="space-y-2">
                {scenarioB_Policies.map(p => (
                  <button 
                    key={p.id} 
                    onClick={() => togglePolicy(p.id, setScenarioB)}
                    className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors scholarly-border ${p.active ? 'bg-accent text-surface' : 'bg-transparent'}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-surface/80 backdrop-blur-md p-6 scholarly-border rounded-xl mt-4">
              <p className="text-xs text-muted mb-1">Biological State</p>
              <p className="text-xl font-sans font-semibold">Health: {(healthB * 100).toFixed(0)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Divergence Overlay */}
      <div className="h-24 bg-surface scholarly-border flex items-center justify-center gap-6 lg:gap-8 px-8 z-20">
        <div className="text-center">
          <p className="text-xs text-muted">Divergence in Health</p>
          <p className={`text-2xl font-sans ${Math.abs(healthA - healthB) > 0.2 ? 'text-negative' : 'text-fg'} font-semibold`}>
            {Math.abs((healthA - healthB) * 100).toFixed(0)}% Variance
          </p>
        </div>
        <div className="h-8 w-px bg-fg/10" />
        <p className="text-xs font-sans text-muted max-w-md font-semibold">
          Synchronized view highlights how policy divergences manifest in reef structural complexity and light attenuation.
        </p>
      </div>
    </motion.div>
  );
};

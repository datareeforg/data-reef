/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Layout, Globe, LayoutGrid, Database, BarChart3, ArrowRight, ArrowLeft, Printer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LegibilityLayer, ProtectedText } from '../core/LegibilitySystem.tsx';

const DASHBOARDS = [
  {
    id: 'global-sustainability',
    title: 'Global Sustainability Dashboard',
    description: 'Comprehensive system-wide visualization and monitoring of global sustainability and SIDS health metrics.',
    icon: Globe,
    color: 'var(--color-accent)',
    path: '/tools/monitorium/global',
    status: 'active'
  },
  {
    id: 'surface-explorer',
    title: 'The Surface',
    description: 'Spatial mapping engine for environmental analysis and predictive modeling.',
    icon: LayoutGrid,
    color: 'var(--color-data)',
    path: '/tools/monitorium/surface',
    status: 'active'
  },
  {
    id: 'reef-intelligence',
    title: 'Coral Reef Intelligence',
    description: '3D structural analysis and biological memory mapping of coral ecosystems.',
    icon: Database,
    color: 'var(--color-positive)',
    path: '/tools/monitorium/reef',
    status: 'active'
  },
  {
    id: 'sdg-alignment',
    title: 'UN SDGs Monitor',
    description: 'Mapping oceanic health metrics directly to sustainable development goal targets.',
    icon: BarChart3,
    color: 'var(--color-data)',
    path: '/tools/monitorium/sdg',
    status: 'active'
  }
];

export const ObservatoryHub: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface pt-32 pb-20 px-6 md:px-8 relative overflow-hidden">
      {/* Background patterns */}
      
      {/* Print Header */}
      <div className="print-header hidden">
        <h1 className="text-3xl font-bold font-serif">Data Reef Monitorium - Instrument Registry Report</h1>
        <p className="text-sm font-mono text-muted">Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</p>
        <p className="text-sm mt-2">Active instruments and global sustainability metrics summary.</p>
      </div>

      <LegibilityLayer theme="light" intensity="none">
        <div className="max-w-7xl mx-auto space-y-10 relative z-10">
          
          {/* Header */}
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/tools')}
                className="no-print flex items-center gap-2 text-xs text-muted hover:text-accent transition-colors group"
              >
                <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
                Registry
              </button>
              <div className="w-px h-4 bg-fg/10" />
              <div className="flex items-center gap-2">
                <Layout size={14} className="text-muted" />
                <span className="text-xs font-bold text-muted">Monitorium Hub</span>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <ProtectedText variant="title" className="text-accent text-3xl md:text-5xl">
                  Monitorium Hub
                </ProtectedText>
                <ProtectedText variant="body" className="text-muted text-lg md:text-xl font-sans max-w-2xl font-semibold">
                  A specialized suite of analytical interfaces designed for deep-dive monitoring of the coral reef ecosystem and regional sustainability status.
                </ProtectedText>
              </div>

              <button
                onClick={() => window.print()}
                className="no-print flex items-center gap-2 px-6 py-3 bg-accent text-surface rounded-full text-xs hover:bg-coral transition-all active:scale-95 shadow-lg self-start md:self-auto"
              >
                <Printer size={14} />
                <span>Generate PDF Report</span>
              </button>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {DASHBOARDS.map((dash, index) => (
              <motion.div
                key={dash.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={dash.status === 'active' ? { y: -8 } : {}}
                className={`group relative p-5 md:p-6 bg-fg/50 backdrop-blur-xl border rounded-2xl flex flex-col justify-between transition-all duration-500 min-h-[400px] ${
                  dash.status === 'active' 
                    ? 'border-coral/20 hover:border-coral hover:bg-raised hover:shadow-2xl' 
                    : 'border-line opacity-70 cursor-not-allowed'
                }`}
              >
                {/* Status Badge */}
                <div className="absolute top-6 right-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    dash.status === 'active' ? 'bg-coral text-surface' : 'bg-fg/10 text-muted'
                  }`}>
                    {dash.status === 'active' ? 'Active' : dash.status.replace('-', ' ')}
                  </span>
                </div>

                <div className="space-y-6">
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110"
                    style={{ backgroundColor: `color-mix(in srgb, ${dash.color} 10%, transparent)`, color: dash.color }}
                  >
                    <dash.icon size={28} />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-sans text-fg leading-tight font-semibold">
                      {dash.title}
                    </h3>
                    <p className="text-sm font-sans text-muted leading-relaxed font-semibold">
                      {dash.description}
                    </p>
                  </div>
                </div>

                {dash.status === 'active' ? (
                  <button 
                    onClick={() => navigate(dash.path)}
                    className="mt-8 flex items-center justify-between px-6 py-3 bg-accent text-surface rounded-full text-xs hover:bg-coral transition-all active:scale-95 group/btn"
                  >
                    <span>Launch Interface</span>
                    <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                ) : (
                  <div className="mt-8 py-3 px-6 bg-fg/5 rounded-full text-center border border-line">
                    <span className="text-xs text-muted">Secure Link Pending</span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Footer Note */}
          <div className="pt-20 border-t border-line text-center">
            <p className="text-xs text-muted">
              Data Reef / Causal Modeling / Monitorium Hub
            </p>
          </div>
        </div>
      </LegibilityLayer>
    </div>
  );
};

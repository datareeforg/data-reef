/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MetricState, DataConfidence, Policy } from '../../types.ts';
import { getThemeColor, getSDGColors } from '../../constants/colors.ts';
import { ProtectedText } from '../core/LegibilitySystem.tsx';
import { X, Info, Activity, History, Maximize2, Minimize2, Database, ShieldCheck, Clock, Map, Target, Zap, ArrowRight, Settings2, Users, User, Share2, ChevronDown, ChevronUp, Waves, Anchor, Droplets, Library, Globe, BarChart3, HelpCircle, Search, Sun, Moon, Languages, BookOpen, TrendingUp, Download, AlertTriangle, MessageSquare, Save, FileText, Loader2 } from 'lucide-react';

import { downloadData, calculateESGRiskScore, getRelatedMetrics, sanitizeInput, SDG_METADATA } from '../../lib/sdgMapping.ts';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ar', name: 'العربية' },
  { code: 'pt', name: 'Português' },
  { code: 'ru', name: 'Русский' },
];
import { LineChart, Line, ResponsiveContainer, YAxis, XAxis, Tooltip, AreaChart, Area } from 'recharts';
import { Link } from 'react-router-dom';
import { CommunityFeed } from './CommunityFeed.tsx';
import { ProfileTab } from './ProfileTab.tsx';
import { auth } from '../../firebase.ts';
import { MetricLifecycleVisualizer } from '../core/MetricLifecycleVisualizer.tsx';
import { MetricImpactFlow } from '../core/MetricImpactFlow.tsx';
import { MetricComparisonModal } from '../modals/MetricComparisonModal.tsx';

interface DataSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  activeMetric: MetricState | null;
  metrics: Record<string, MetricState>;
  policies: Policy[];
  onTogglePolicy: (id: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const MetadataLedger = ({ metadata }: { metadata: any }) => {
  const entries = Object.entries(metadata).filter(([_, v]) => typeof v === 'string' || typeof v === 'number');
  const [showAll, setShowAll] = useState(false);
  const displayedEntries = showAll ? entries : entries.slice(0, 50);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-muted">
          <Database size={14} />
          <span className="text-xs">Metadata Ledger</span>
        </div>
        {entries.length > 50 && (
          <button 
            onClick={() => setShowAll(!showAll)}
            className="text-xs text-muted hover:text-accent"
          >
            {showAll ? 'Show Less' : `Show All (${entries.length})`}
          </button>
        )}
      </div>
      <div className="max-h-64 overflow-y-auto custom-scrollbar space-y-2 pr-2">
        {displayedEntries.map(([key, value]) => (
          <div key={key} className="flex justify-between items-center p-3 bg-accent/[0.02] rounded-lg border border-line">
            <span className="text-xs text-muted">{key.replace(/([A-Z])/g, ' $1')}</span>
            <span className="text-xs font-sans text-fg font-semibold">{String(value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

import { generateReefReport } from '../../lib/reportGenerator.ts';
import { rcGrid, rcAxis, rcTooltip } from '../../lib/chartTheme.ts';

export const DataSidebar: React.FC<DataSidebarProps> = ({ 
  isOpen, 
  onClose, 
  onOpenSearch, 
  activeMetric, 
  metrics, 
  policies, 
  onTogglePolicy,
  theme,
  toggleTheme
}) => {
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isTranslateOpen, setIsTranslateOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'system' | 'community' | 'you'>('system');
  const [systemTab, setSystemTab] = useState<'audit' | 'interventions' | 'impact'>('impact');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [visibleGlyphTypes, setVisibleGlyphTypes] = useState<string[]>(['measured', 'modeled', 'inferred']);
  const [selectedMetricIds, setSelectedMetricIds] = useState<string[]>([]);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);
  const [selectedDataPoint, setSelectedDataPoint] = useState<any>(null);
  const [userNote, setUserNote] = useState('');
  const user = auth.currentUser;

  // Dynamic Theming: Shift accent color based on prominent SDG
  useEffect(() => {
    if (activeMetric) {
      const color = getThemeColor(activeMetric, theme === 'dark');
      document.documentElement.style.setProperty('--bg-accent', color);
    }
  }, [activeMetric, theme]);

  useEffect(() => {
    if (activeMetric?.notes) {
      setUserNote(activeMetric.notes);
    } else {
      setUserNote('');
    }
  }, [activeMetric]);

  const handleSaveNote = () => {
    if (!activeMetric) return;
    const sanitized = sanitizeInput(userNote);
    // In a real app, we'd save this to Firestore. 
    // For now, we'll just update the local state if possible or show a success message.
    activeMetric.notes = sanitized;
    alert("Note sanitized and saved locally.");
  };

  const toggleMetricSelection = (id: string) => {
    setSelectedMetricIds(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (activeMetric && !selectedMetricIds.includes(activeMetric.id)) {
      // Auto-select active metric if not already selected? 
      // Or just keep it separate. Let's keep it separate for now.
    }
  }, [activeMetric]);

  useEffect(() => {
    if (activeMetric?.metadata?.flashcards) {
      const interval = setInterval(() => {
        setFlashcardIndex((prev) => (prev + 1) % activeMetric.metadata!.flashcards!.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [activeMetric]);

  const historyData = activeMetric ? activeMetric.history.map((v, i) => ({
    name: ['Past', 'Present', 'Future'][i],
    value: v,
    stress: Math.random() * 0.5 + 0.2, // Simulated secondary data
  })) : [];

  const confidenceColor = {
    [DataConfidence.MEASURED]: 'text-positive',
    [DataConfidence.MODELED]: 'text-warning',
    [DataConfidence.INFERRED]: 'text-data',
    [DataConfidence.UNKNOWN]: 'text-muted',
  };

  const isDark = theme === 'dark';
  const themeColor = getThemeColor(activeMetric, isDark);
  const accentColor = themeColor;
  const currentSDG = activeMetric?.sdg || 'SDG 14';
  const sdg14Color = getSDGColors('SDG 14', isDark).main;

  const tronGlow = "";

  const exportToCSV = () => {
    const metricList = Object.values(metrics) as MetricState[];
    const rows = [
      ["Metric ID", "Label", "Current Value", "Confidence", "Stress", "Source Authority"],
      ...metricList.map(m => [
        m.id,
        m.label,
        m.value.toFixed(4),
        m.confidence,
        m.stress.toFixed(4),
        m.metadata?.sourceAuthority || "N/A"
      ]),
      [],
      ["Policy ID", "Label", "Status"],
      ...policies.map(p => [
        p.id,
        p.label,
        p.active ? "Active" : "Inactive"
      ])
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `data_reef_audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-fg/40 backdrop-blur-sm z-[399]"
          />

          {/* Sidebar */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 200 }}
            className={`fixed top-0 right-0 h-screen bg-surface border-l border-line z-[400] flex flex-col shadow-2xl overflow-hidden transition-all duration-500 ${isMaximized ? 'w-full' : 'w-full sm:w-[400px] md:w-[450px]'}`}
          >
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-line flex justify-between items-center bg-accent/[0.02]">
              <div className="flex items-center gap-3">
                <Activity size={20} className={`text-accent ${tronGlow}`} />
                <div>
                  <ProtectedText variant="subtitle" className="text-2xl tracking-tighter text-accent leading-none">Archive Ledger</ProtectedText>
                  <p className="text-xs text-muted dark:text-data/40 mt-1">Systemic Audit v3.1</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative md:hidden">
                  <button 
                    onClick={() => setIsTranslateOpen(!isTranslateOpen)}
                    className="p-2 hover:bg-fg/5 rounded-full transition-colors text-muted hover:text-accent"
                    title="Translate Page"
                  >
                    <Languages size={18} />
                  </button>
                  <AnimatePresence>
                    {isTranslateOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full right-0 mt-4 w-48 bg-surface scholarly-border rounded-2xl shadow-2xl p-4 z-[220] grid grid-cols-1 gap-1"
                      >
                        {LANGUAGES.map((lang) => (
                          <button
                            key={lang.code}
                            onClick={() => {
                              setIsTranslateOpen(false);
                              const select = document.querySelector('.goog-te-combo') as HTMLSelectElement;
                              if (select) {
                                select.value = lang.code;
                                select.dispatchEvent(new Event('change'));
                              }
                            }}
                            className="text-left px-4 py-2 text-xs text-muted hover:text-accent hover:bg-fg/5 rounded-lg transition-all"
                          >
                            {lang.name}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button 
                  onClick={toggleTheme}
                  className="md:hidden p-2 hover:bg-fg/5 rounded-full transition-colors text-muted hover:text-accent"
                  title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
                >
                  {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </button>
                <button 
                  onClick={() => setIsMaximized(!isMaximized)}
                  className="hidden md:flex p-2 hover:bg-fg/5 rounded-full transition-colors text-muted hover:text-accent"
                  title={isMaximized ? "Minimize" : "Maximize"}
                >
                  {isMaximized ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                </button>
                <button 
                  onClick={onClose} 
                  className="p-2 hover:bg-fg/5 rounded-full transition-colors text-muted hover:text-accent"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-line">
              {[
                { id: 'system', label: 'System', icon: Activity },
                { id: 'community', label: 'Community', icon: Users },
                { id: 'you', label: user ? 'Me' : 'You', icon: User }
              ].map((tab) => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 py-4 flex flex-col items-center gap-2 text-xs transition-all relative ${activeTab === tab.id ? 'text-accent' : 'text-muted hover:text-accent/60'}`}
                >
                  <tab.icon size={16} className={activeTab === tab.id ? tronGlow : ''} />
                  <span>{tab.label}</span>
                  {activeTab === tab.id && (
                    <motion.div layoutId="sidebarTab" className="absolute bottom-0 left-0 w-full h-0.5 bg-accent" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <AnimatePresence mode="wait">
                {activeTab === 'system' && (
                  <motion.div
                    key="system"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex-1 flex flex-col"
                  >
                    {/* Navigation Section */}
                    <div className="p-6 md:p-8 border-b border-line bg-accent/[0.02] space-y-6">
                      <div className="flex items-center gap-4 text-muted">
                        <div className="p-2 bg-fg/5 rounded-lg">
                          <Map size={14} />
                        </div>
                        <span className="text-xs font-bold">System Navigation</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                          { id: 'hero', label: 'The Surface', path: '/surface', icon: Waves },
                          { id: 'city', label: 'The Shoreline', path: '/shoreline', icon: Anchor },
                          { id: 'ocean', label: 'The Pulse', path: '/pulse', icon: Droplets },
                          { id: 'biodiversity', label: 'The Library', path: '/library', icon: Library },
                          { id: 'reef', label: 'The Reef', path: '/reef', icon: Globe },
                          { id: 'echo', label: 'Data Reef', path: '/data-reef', icon: BarChart3 },
                        ].map((item) => (
                          <Link 
                            key={item.id}
                            to={item.path}
                            onClick={onClose}
                            className={`flex items-center gap-3 p-4 rounded-xl border transition-all group ${
                              location.pathname === item.path 
                                ? 'bg-fg/10 border-line text-accent' 
                                : 'bg-surface border-line hover:bg-fg/5 text-muted'
                            }`}
                          >
                            <item.icon size={14} className={location.pathname === item.path ? 'text-accent' : 'text-muted group-hover:text-accent transition-colors'} />
                            <span className="font-sans text-xs font-medium group-hover:text-accent">{item.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Questions We Ask Section */}
                    <div className="p-6 md:p-8 border-b border-line bg-accent/[0.01] space-y-6">
                      <div className="flex items-center gap-4 text-muted">
                        <div className="p-2 bg-fg/5 rounded-lg">
                          <HelpCircle size={14} />
                        </div>
                        <span className="text-xs font-bold">Questions we ask</span>
                      </div>
                      <div className="space-y-4">
                        {[
                          { text: 'How does coastal metabolism respond to thermal stress?', category: 'Metabolism' },
                          { text: 'What is the correlation between urban runoff and coral calcification?', category: 'Impact' },
                          { text: 'Can decentralized audits improve biological accountability?', category: 'Governance' }
                        ].map((q, i) => (
                          <button 
                            key={i}
                            className="w-full text-left p-5 rounded-2xl bg-accent/[0.02] dark:bg-data/[0.02] border border-line dark:border-data/5 hover:bg-accent/[0.05] dark:hover:bg-data/[0.05] hover:border-accent/10 dark:hover:border-data/10 transition-all group"
                          >
                            <div className="flex items-center gap-3 mb-2">
                              <span className="text-xs text-muted dark:text-data/30 group-hover:text-accent/50 dark:group-hover:text-data/50">{q.category}</span>
                              <div className="h-px flex-1 bg-fg/5 dark:bg-data/5" />
                            </div>
                            <p className="text-sm font-sans text-muted dark:text-data/80 leading-relaxed group-hover:text-accent dark:group-hover:text-data font-medium">
                              "{q.text}"
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Sub-tabs for System */}
                    <div className="flex border-b border-line dark:border-data/5 bg-accent/[0.01] dark:bg-data/[0.01]">
                      {[
                        { id: 'impact', label: 'Impact' },
                        { id: 'audit', label: 'Audit' },
                        { id: 'interventions', label: 'Interventions' }
                      ].map((tab) => (
                        <button 
                          key={tab.id}
                          onClick={() => setSystemTab(tab.id as any)}
                          className={`flex-1 py-3 text-xs transition-all relative ${systemTab === tab.id ? 'text-accent dark:text-data' : 'text-muted dark:text-data/40 hover:text-accent/60 dark:hover:text-data/60'}`}
                        >
                          {tab.label}
                          {systemTab === tab.id && (
                            <motion.div layoutId="systemSubTab" className="absolute bottom-0 left-0 w-full h-0.5 bg-accent/40 dark:bg-data/40" />
                          )}
                        </button>
                      ))}
                    </div>

                    <AnimatePresence mode="wait">
                      {systemTab === 'impact' ? (
                        <motion.div
                          key="impact"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="p-6 md:p-8 space-y-5 md:space-y-6"
                        >
                          {activeMetric && (
                            <>
                              <div className="space-y-6">
                                <div className="flex items-center gap-4 text-muted">
                                  <Info size={14} />
                                  <span className="text-xs leading-none">Systemic Overview</span>
                                </div>
                                <div className="space-y-4">
                                  <h2 className="text-4xl font-serif text-fg" style={{ color: isDark && activeMetric.label === 'Reef Health' ? 'var(--color-accent-secondary)' : accentColor }}>{activeMetric.label}</h2>
                                  <p className="font-sans text-lg text-muted leading-relaxed font-semibold">
                                    {activeMetric.impact || activeMetric.aiExplainer || `A critical indicator representing the metabolic state and ecological feedback of ${activeMetric.label.toLowerCase()} across the Plate ${activeMetric.id.split('-')[0].toUpperCase()} network.`}
                                  </p>
                                </div>
                              </div>

                              <MetricImpactFlow metric={activeMetric} accentColor={accentColor} />

                              <div className="p-5 md:p-6 bg-fg/5 rounded-2xl border border-line space-y-6">
                                <div className="flex items-center gap-3 text-muted">
                                  <Zap size={14} />
                                  <span className="text-xs">Causal Summary</span>
                                </div>
                                <p className="text-xs font-sans text-fg opacity-80 leading-[1.8] font-semibold">
                                  Current biological telemetry indicates that <span className="font-bold underline">{(activeMetric.value * 100).toFixed(1)}% {activeMetric.label}</span> is exerting a dynamic pressure of <span className="font-bold">{activeMetric.stress > 0.5 ? 'HIGH' : 'STABLE'}</span> systemic stress. This cascading flux directly affects the structural resilience of the reef colony and the metabolic health of surrounding coastal communities.
                                </p>
                              </div>
                            </>
                          )}
                        </motion.div>
                      ) : systemTab === 'audit' ? (
                        <motion.div
                          key="audit"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          {activeMetric ? (
                            <div className="p-6 md:p-8 space-y-10">
                              {/* Authority & Metadata Module (Moved to top) */}
                              {activeMetric.metadata && (
                                <div className="space-y-6">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4 text-muted">
                                      <Database size={14} />
                                      <span className="text-xs">Authority & Quality</span>
                                    </div>
                                    <button 
                                      onClick={() => toggleMetricSelection(activeMetric.id)}
                                      className={`px-4 py-2 rounded-full border text-xs transition-all ${
                                        selectedMetricIds.includes(activeMetric.id)
                                          ? 'bg-accent text-surface border-accent'
                                          : 'bg-fg/5 text-muted border-line hover:bg-fg/10'
                                      }`}
                                    >
                                      {selectedMetricIds.includes(activeMetric.id) ? 'Selected' : 'Select to Compare'}
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="flex flex-col gap-2 p-4 bg-fg/5 rounded-xl border border-line">
                                      <ShieldCheck size={14} className="text-positive" />
                                      <span className={`text-xs ${theme === 'light' ? 'text-fg' : 'text-muted'}`}>Source</span>
                                      <span className="font-sans text-sm text-fg font-semibold">{activeMetric.metadata.sourceAuthority}</span>
                                    </div>
                                    <div className="flex flex-col gap-2 p-4 bg-fg/5 rounded-xl border border-line">
                                      <Clock size={14} className="text-data" />
                                      <span className={`text-xs ${theme === 'light' ? 'text-fg' : 'text-muted'}`}>Resolution</span>
                                      <span className="font-sans text-sm text-fg font-semibold">{activeMetric.metadata.temporalResolution}</span>
                                    </div>
                                    <div className="flex flex-col gap-2 p-4 bg-fg/5 rounded-xl border border-line">
                                      <Map size={14} className="text-warning" />
                                      <span className={`text-xs ${theme === 'light' ? 'text-fg' : 'text-muted'}`}>Coverage</span>
                                      <span className="font-sans text-sm text-fg font-semibold">{activeMetric.metadata.spatialCoverage}</span>
                                    </div>
                                  </div>

                                  {/* SDG Progress Tracker */}
                                  {SDG_METADATA[currentSDG] && (
                                    <div className="p-6 bg-accent/[0.02] rounded-2xl border border-line space-y-6">
                                      <div className="flex items-center gap-3 text-muted">
                                        <Target size={14} />
                                        <span className="text-xs">{currentSDG} Progress Tracker</span>
                                      </div>
                                      <div className="space-y-6">
                                        {SDG_METADATA[currentSDG].targets.map((target) => (
                                          <div key={target.id} className="space-y-2">
                                            <div className="flex justify-between items-center">
                                              <span className="text-xs font-mono text-muted">{target.id} {target.title}</span>
                                              <span className="text-xs font-mono text-accent">{(target.progress * 100).toFixed(0)}%</span>
                                            </div>
                                            <div className="h-1 bg-fg/5 rounded-full overflow-hidden">
                                              <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${target.progress * 100}%` }}
                                                className="h-full bg-accent"
                                              />
                                            </div>
                                            <p className="text-xs font-sans text-muted font-semibold">{target.description}</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* ESG Risk Scoring */}
                                  <div className="p-6 bg-negative/5 rounded-2xl border border-negative/10 space-y-6">
                                    <div className="flex items-center gap-3 text-negative/60">
                                      <AlertTriangle size={14} />
                                      <span className="text-xs">ESG Risk Profile</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <div className="space-y-1">
                                        <span className="block text-3xl font-serif text-negative">{calculateESGRiskScore(activeMetric).toFixed(1)}</span>
                                        <span className="block text-xs text-negative/65">Composite Risk Score</span>
                                      </div>
                                      <div className="text-right">
                                        <span className="block text-xs text-negative">High Risk</span>
                                        <p className="text-xs font-sans text-negative/60 max-w-[120px] font-semibold">Based on current stress levels and data volatility.</p>
                                      </div>
                                    </div>
                                  </div>

                                  {/* User Annotations */}
                                  <div className="p-6 bg-accent/[0.02] rounded-2xl border border-line space-y-4">
                                    <div className="flex items-center gap-3 text-muted">
                                      <MessageSquare size={14} />
                                      <span className="text-xs">Field Annotations</span>
                                    </div>
                                    <textarea 
                                      value={userNote}
                                      onChange={(e) => setUserNote(e.target.value)}
                                      placeholder="Add systemic observations..."
                                      className="w-full h-24 bg-surface border border-line rounded-xl p-4 text-xs font-sans focus:ring-1 focus:ring-accent/20 outline-none transition-all font-semibold"
                                    />
                                    <button 
                                      onClick={handleSaveNote}
                                      className="flex items-center gap-2 px-4 py-2 bg-fg/10 hover:bg-accent/20 text-accent rounded-full text-xs transition-all"
                                    >
                                      <Save size={12} />
                                      <span>Sanitize & Save</span>
                                    </button>
                                  </div>

                                  {/* Related Metrics */}
                                  <div className="space-y-6">
                                    <div className="flex items-center gap-4 text-muted">
                                      <TrendingUp size={14} />
                                      <span className="text-xs">Correlated Metrics</span>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3">
                                      {getRelatedMetrics(activeMetric, metrics).map((m) => (
                                        <button 
                                          key={m.id}
                                          className="flex items-center justify-between p-4 bg-accent/[0.02] rounded-2xl border border-line hover:bg-fg/5 transition-all text-left group"
                                        >
                                          <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-fg/10 flex items-center justify-center text-accent font-mono text-xs">
                                              {m.symbol}
                                            </div>
                                            <span className="font-sans text-sm text-muted group-hover:text-accent font-semibold">{m.label}</span>
                                          </div>
                                          <ArrowRight size={12} className="text-muted group-hover:text-accent transition-all" />
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {selectedMetricIds.length > 0 && (
                                    <button 
                                      onClick={() => setIsComparisonOpen(true)}
                                      className="w-full py-4 bg-fg/10 border border-line rounded-2xl flex items-center justify-center gap-3 group hover:bg-accent/20 transition-all"
                                    >
                                      <TrendingUp size={14} className="text-accent group-hover:scale-110 transition-transform" />
                                      <span className="text-xs text-accent">Compare {selectedMetricIds.length} Metrics</span>
                                    </button>
                                  )}
                                </div>
                              )}

                              {/* Metadata Ledger (Virtual Scrolling Support) */}
                              <MetadataLedger metadata={activeMetric.metadata} />

                              {/* Metric Lifecycle Visualization */}
                              {activeMetric.lifecycle && (
                                <MetricLifecycleVisualizer 
                                  steps={activeMetric.lifecycle} 
                                  accentColor={accentColor} 
                                  stress={activeMetric.stress}
                                  confidence={activeMetric.confidence === DataConfidence.MEASURED ? 1 : activeMetric.confidence === DataConfidence.MODELED ? 0.7 : 0.4}
                                />
                              )}

                              {/* Reef Impact Flow Chart */}
                              <MetricImpactFlow metric={activeMetric} accentColor={accentColor} />

                              {/* Interactive Legend */}
                              <div className="p-6 bg-accent/[0.02] rounded-2xl border border-line space-y-6">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3 text-muted">
                                    <Info size={14} />
                                    <span className="text-xs">Metric Legend</span>
                                  </div>
                                  <button className="text-xs text-muted hover:text-accent">Reset</button>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  {[
                                    { type: 'measured', label: 'Measured', color: 'bg-positive', icon: ShieldCheck, desc: 'Direct sensor data' },
                                    { type: 'modeled', label: 'Modeled', color: 'bg-warning', icon: Database, desc: 'Algorithmic projection' },
                                    { type: 'inferred', label: 'Inferred', color: 'bg-data', icon: Zap, desc: 'Statistical inference' },
                                    { type: 'stress', label: 'High Stress', color: 'bg-negative', icon: Activity, desc: 'Critical threshold' },
                                  ].map((item) => (
                                    <button
                                      key={item.type}
                                      onClick={() => {
                                        if (visibleGlyphTypes.includes(item.type)) {
                                          setVisibleGlyphTypes(prev => prev.filter(t => t !== item.type));
                                        } else {
                                          setVisibleGlyphTypes(prev => [...prev, item.type]);
                                        }
                                      }}
                                      className={`flex items-start gap-3 p-3 rounded-xl border transition-all text-left ${
                                        visibleGlyphTypes.includes(item.type) 
                                          ? 'bg-surface border-line shadow-sm' 
                                          : 'opacity-40 grayscale'
                                      }`}
                                    >
                                      <div className={`p-2 rounded-lg ${item.color}/10 text-${item.color.split('-')[1]}-500`}>
                                        <item.icon size={12} />
                                      </div>
                                      <div className="space-y-0.5">
                                        <span className="block text-xs text-accent">{item.label}</span>
                                        <span className="block text-xs font-sans text-muted leading-none font-semibold">{item.desc}</span>
                                      </div>
                                    </button>
                                   ))}
                                </div>
                              </div>

                              {/* System Identity */}
                              <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-4 text-muted">
                                    <Info size={14} />
                                    <span className="text-xs font-bold">System Identity</span>
                                  </div>
                                  <div className="flex items-center gap-2 px-3 py-1 bg-fg/5 rounded-full border border-line">
                                    <Target size={12} style={{ color: accentColor }} />
                                    <span className="text-xs text-muted font-bold">{currentSDG} Alignment</span>
                                  </div>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
                                  <ProtectedText variant="subtitle" className="text-4xl sm:text-5xl md:text-5xl tracking-tighter font-medium" style={{ color: isDark && activeMetric.label === 'Reef Health' ? 'var(--color-accent-secondary)' : accentColor }}>{activeMetric.label}</ProtectedText>
                                  <div className="relative group/conf">
                                    <span className={`text-xs font-bold px-2 py-1 rounded border border-current whitespace-nowrap self-start sm:self-auto cursor-help ${confidenceColor[activeMetric.confidence]}`} style={{ borderColor: isDark ? 'var(--color-accent-secondary)' : accentColor, color: isDark ? 'var(--color-accent-secondary)' : undefined }}>
                                      {activeMetric.confidence}
                                    </span>
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover/conf:opacity-100 transition-opacity pointer-events-none z-[500]">
                                      <div className="bg-surface/95 backdrop-blur-md scholarly-border rounded-lg p-2 shadow-xl whitespace-nowrap">
                                        <p className="text-xs font-bold" style={{ color: accentColor }}>
                                          Confidence: {activeMetric.confidence.charAt(0).toUpperCase() + activeMetric.confidence.slice(1)}
                                        </p>
                                        <p className="text-xs font-sans opacity-60 font-semibold" style={{ color: accentColor }}>
                                          {activeMetric.confidence === DataConfidence.MEASURED ? 'Direct sensor verification' : 
                                           activeMetric.confidence === DataConfidence.MODELED ? 'Algorithmic projection' : 'Statistical inference'}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <p className="font-sans text-lg leading-relaxed font-medium" style={{ color: `${accentColor}CC` }}>
                                  {activeMetric.impact || `A biological state representing the metabolic flux of ${activeMetric.label.toLowerCase()} within the coastal system.`}
                                </p>
                              </div>

                              {/* Multi-Chart Visualization Grid */}
                              <div className={`grid gap-6 lg:gap-8 ${isMaximized ? 'grid-cols-2' : 'grid-cols-1'}`}>
                                {/* Temporal Lifecycle (Line) */}
                                <div className="space-y-6">
                                  <div className="flex items-center gap-4 text-muted">
                                    <History size={14} />
                                    <span className="text-xs">Temporal Lifecycle</span>
                                  </div>
                                  <div className="h-64 w-full bg-accent/[0.02] rounded-2xl p-6 border border-line">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <LineChart 
                                        data={historyData}
                                        onClick={(data: any) => {
                                          if (data && data.activePayload && data.activePayload.length > 0) {
                                            setSelectedDataPoint(data.activePayload[0].payload);
                                          }
                                        }}
                                      >
                                        <XAxis dataKey="name" hide />
                                        <YAxis hide domain={[0, 1]} />
                                        <Tooltip 
                                          {...rcTooltip}
                                          labelStyle={{ color: 'var(--bg-ink)', fontWeight: 'bold' }}
                                        />
                                        <Line 
                                          type="monotone" 
                                          dataKey="value" 
                                          stroke="var(--bg-ink)" 
                                          strokeWidth={3} 
                                          dot={{ fill: 'var(--bg-ink)', r: 4 }}
                                          activeDot={{ r: 8, stroke: 'var(--bg-ink)', strokeWidth: 2, fill: 'var(--bg-paper)' }}
                                        />
                                      </LineChart>
                                    </ResponsiveContainer>
                                  </div>

                                  {/* Interactive Annotation Context */}
                                  <AnimatePresence>
                                    {selectedDataPoint && (
                                      <motion.div 
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="p-4 bg-fg/5 rounded-xl border border-line space-y-2"
                                      >
                                        <div className="flex justify-between items-center">
                                          <span className="text-xs text-accent">{selectedDataPoint.name} Context</span>
                                          <button onClick={() => setSelectedDataPoint(null)}><X size={10} /></button>
                                        </div>
                                        <p className="text-xs font-sans text-muted font-semibold">
                                          At this temporal node, the system recorded a value of {selectedDataPoint.value.toFixed(4)} with a stress factor of {selectedDataPoint.stress.toFixed(4)}.
                                        </p>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                              {/* Stress Distribution (Area) */}
                                <div className="space-y-6">
                                  <div className="flex items-center gap-4 text-muted dark:text-data/40">
                                    <Zap size={14} />
                                    <span className="text-xs">Stress Distribution</span>
                                  </div>
                                  <div className="h-64 w-full bg-accent/[0.02] dark:bg-data/[0.02] rounded-2xl p-6 border border-line dark:border-data/5">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <AreaChart data={historyData}>
                                        <XAxis dataKey="name" hide />
                                        <YAxis hide domain={[0, 1]} />
                                        <Tooltip 
                                          {...rcTooltip}
                                        />
                                        <Area 
                                          type="stepAfter" 
                                          dataKey="stress" 
                                          stroke={accentColor} 
                                          fill={accentColor} 
                                          fillOpacity={0.1}
                                          strokeWidth={2}
                                        />
                                      </AreaChart>
                                    </ResponsiveContainer>
                                  </div>
                                </div>
                              </div>

                              {/* Metabolic State Details */}
                              <div className="space-y-5 md:space-y-6">
                                <div className="flex items-center gap-4 text-muted dark:text-data/40">
                                  <Activity size={14} />
                                  <span className="text-xs font-bold">Metabolic State</span>
                                </div>
                              </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                                  <div className="space-y-2 relative group/conf2">
                                    <span className="block text-xs opacity-40 font-bold" style={{ color: isDark ? 'var(--color-accent-secondary)' : accentColor }}>Confidence</span>
                                    <span className={`block font-serif text-3xl font-medium cursor-help ${confidenceColor[activeMetric.confidence]}`} style={{ color: isDark ? 'var(--color-accent-secondary)' : accentColor }}>
                                      {activeMetric.confidence === DataConfidence.MEASURED ? '98%' : activeMetric.confidence === DataConfidence.MODELED ? '74%' : '42%'}
                                    </span>
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full mb-2 left-0 opacity-0 group-hover/conf2:opacity-100 transition-opacity pointer-events-none z-[500]">
                                      <div className="bg-surface/95 backdrop-blur-md scholarly-border rounded-lg p-2 shadow-xl whitespace-nowrap">
                                        <p className="text-xs font-bold" style={{ color: accentColor }}>
                                          {activeMetric.confidence.charAt(0).toUpperCase() + activeMetric.confidence.slice(1)}
                                        </p>
                                        <p className="text-xs font-sans opacity-60 font-semibold" style={{ color: accentColor }}>
                                          {activeMetric.confidence === DataConfidence.MEASURED ? 'Measured: Direct sensor verification' : 
                                           activeMetric.confidence === DataConfidence.MODELED ? 'Modeled: Algorithmic projection' : 'Inferred: Statistical inference'}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    <span className="block text-xs opacity-40 font-bold" style={{ color: accentColor }}>Systemic Stress</span>
                                    <span className="block font-serif text-3xl font-medium" style={{ color: accentColor }}>
                                      {(activeMetric.stress * 100).toFixed(0)}%
                                    </span>
                                  </div>
                                  {activeMetric.volume && (
                                    <div className="space-y-2">
                                      <span className="block text-xs opacity-40 font-bold" style={{ color: accentColor }}>Hydraulic Pressure</span>
                                      <span className="block font-serif text-3xl font-medium" style={{ color: accentColor }}>
                                        {(activeMetric.volume * 100).toFixed(0)}%
                                      </span>
                                    </div>
                                  )}
                                  {activeMetric.toxicity && (
                                    <div className="space-y-2">
                                      <span className="block text-xs opacity-40 font-bold" style={{ color: accentColor }}>Chemical Flux</span>
                                      <span className="block font-serif text-3xl font-medium" style={{ color: accentColor }}>
                                        {(activeMetric.toxicity * 100).toFixed(0)}%
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Flashcard Fact */}
                              {activeMetric.metadata?.flashcards && (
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
                                      {activeMetric.metadata.flashcards[flashcardIndex]}
                                    </motion.p>
                                  </AnimatePresence>
                                </div>
                              )}

                              {/* SDG Details */}
                              {activeMetric.metadata?.sdgDetails && (
                                <div className="p-6 bg-data/5 rounded-3xl border border-data/10 space-y-4" style={{ backgroundColor: `${accentColor}05`, borderColor: `${accentColor}10` }}>
                                  <div className="flex items-center gap-3" style={{ color: `${accentColor}60` }}>
                                    <Target size={18} />
                                    <span className="text-xs">SDG Alignment</span>
                                  </div>
                                  <div className="space-y-3">
                                    <p className="text-xs font-sans leading-relaxed font-semibold" style={{ color: accentColor }}>
                                      <span className="text-xs block opacity-40">Target</span>
                                      {activeMetric.metadata.sdgDetails.target}
                                    </p>
                                    <p className="text-xs font-sans leading-relaxed font-semibold" style={{ color: accentColor }}>
                                      <span className="text-xs block opacity-40">Indicator</span>
                                      {activeMetric.metadata.sdgDetails.indicator}
                                    </p>
                                  </div>
                                </div>
                              )}

                              {/* Examples */}
                              {activeMetric.metadata?.examples && (
                                <div className="space-y-4">
                                  <div className="flex items-center gap-3 text-muted">
                                    <Database size={16} />
                                    <span className="text-xs">Real-World Examples</span>
                                  </div>
                                  <div className="space-y-3">
                                    {activeMetric.metadata.examples.map((example, i) => (
                                      <div key={i} className="p-4 bg-accent/[0.02] rounded-2xl border border-line">
                                        <h4 className="text-xs text-accent">{example.title}</h4>
                                        <p className="text-xs font-sans text-muted leading-tight font-semibold">{example.description}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Best Practices */}
                              {activeMetric.metadata?.bestPractices && (
                                <div className="space-y-4">
                                  <div className="flex items-center gap-3 text-muted">
                                    <ShieldCheck size={16} />
                                    <span className="text-xs">Community Best Practices</span>
                                  </div>
                                  <div className="grid gap-3">
                                    {activeMetric.metadata.bestPractices.map((practice, i) => (
                                      <div key={i} className="flex items-start gap-4 p-4 bg-surface/20 rounded-2xl border border-line">
                                        <span className="text-xs font-mono text-muted">{i + 1}</span>
                                        <p className="text-xs font-sans text-muted font-semibold">{practice}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Export Actions */}
                              <div className="pt-8 border-t border-line space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <button 
                                    onClick={() => downloadData(activeMetric, activeMetric.id, 'csv')}
                                    className="flex items-center justify-center gap-3 p-4 bg-fg/10 text-accent rounded-2xl text-xs hover:bg-accent/20 transition-all"
                                  >
                                    <Download size={14} />
                                    <span>CSV Export</span>
                                  </button>
                                  <button 
                                    onClick={() => downloadData(activeMetric, activeMetric.id, 'json')}
                                    className="flex items-center justify-center gap-3 p-4 bg-fg/10 text-accent rounded-2xl text-xs hover:bg-accent/20 transition-all"
                                  >
                                    <Database size={14} />
                                    <span>JSON Export</span>
                                  </button>
                                </div>
                                
                                 <button 
                                   onClick={async () => {
                                     setIsGeneratingReport(true);
                                     try {
                                       const metricList = Object.values(metrics);
                                       const globalHealthValue = metricList.reduce((acc, m) => acc + m.value, 0) / metricList.length;
                                       await generateReefReport(metricList, globalHealthValue);
                                     } finally {
                                       setIsGeneratingReport(false);
                                     }
                                   }}
                                   disabled={isGeneratingReport}
                                   className="w-full flex items-center justify-center gap-3 p-6 text-surface rounded-3xl text-xs hover:opacity-90 transition-all group disabled:opacity-50"
                                   style={{ backgroundColor: accentColor }}
                                 >
                                   {isGeneratingReport ? (
                                     <Loader2 size={16} className="animate-spin" />
                                   ) : (
                                     <FileText size={16} className="group-hover:scale-110 transition-transform" />
                                   )}
                                   <span>{isGeneratingReport ? 'Compiling AI Report...' : 'One-Click Comprehensive Report'}</span>
                                 </button>

                                 <button 
                                   onClick={exportToCSV}
                                   className="w-full flex items-center justify-center gap-3 p-4 bg-fg/5 text-accent border border-line rounded-2xl text-xs hover:bg-fg/10 transition-all group"
                                 >
                                   <ShieldCheck size={14} className="group-hover:scale-110 transition-transform" />
                                   <span>Full Audit Ledger (CSV)</span>
                                 </button>
                                <p className="text-center mt-4 text-xs opacity-30" style={{ color: accentColor }}>
                                  CSV Format / ISO 8601 Compliance / Systemic Snapshot
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-5 md:p-8 space-y-6 opacity-40">
                              <Activity size={48} strokeWidth={1} />
                              <p className="font-sans text-xl font-semibold">Select a biogenic glyph to reveal the system history.</p>
                            </div>
                          )}
                        </motion.div>
                      ) : (
                        <motion.div
                          key="interventions"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="p-5 md:p-6 space-y-5 md:space-y-6"
                        >
                          <div className="flex items-center gap-4 text-muted">
                            <Settings2 size={14} />
                            <span className="text-xs">Active Policy Levers</span>
                          </div>
                          <div className="space-y-4">
                            {policies.map((policy) => (
                              <button
                                key={policy.id}
                                onClick={() => onTogglePolicy(policy.id)}
                                className={`w-full p-6 rounded-2xl border transition-all text-left group ${
                                  policy.active 
                                    ? 'bg-fg/10 border-line' 
                                    : 'bg-accent/[0.02] border-line hover:border-accent/10'
                                }`}
                              >
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-xs text-muted">{policy.id}</span>
                                  <div className={`w-2 h-2 rounded-full ${policy.active ? 'bg-positive' : 'bg-fg/10'}`} />
                                </div>
                                <h4 className={`font-sans text-lg transition-colors ${policy.active ? 'text-fg' : 'text-muted group-hover:text-accent'} font-semibold`}>
                                  {policy.label}
                                </h4>
                                <p className="text-xs font-sans text-muted mt-2 leading-relaxed font-semibold">
                                  {policy.description || "Systemic intervention protocol designed to modulate coastal metabolic flux."}
                                </p>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                </motion.div>
              )}

                {activeTab === 'community' && (
                  <motion.div
                    key="community"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <CommunityFeed />
                  </motion.div>
                )}
                
                {activeTab === 'you' && (
                  <motion.div
                    key="you"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <ProfileTab theme={theme} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Action */}
            <div className="p-6 md:p-8 border-t border-line bg-accent/[0.02] flex flex-col gap-4">
              <button 
                onClick={onOpenSearch}
                className="w-full py-4 text-surface rounded-xl text-xs hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-lg"
                style={{ backgroundColor: sdg14Color }}
              >
                <Search size={14} />
                Ask Data Reef
              </button>
              <div className="flex gap-4">
                <button 
                  onClick={exportToCSV}
                  className="flex-1 py-4 bg-accent text-surface rounded-xl text-xs hover:bg-accent/90 transition-colors"
                >
                  Export Audit
                </button>
                <button className="px-6 py-4 border border-line text-accent rounded-xl text-xs hover:bg-fg/5 transition-colors">
                  Share
                </button>
              </div>
              <button 
                onClick={() => (window as any).openVisionAnalyzer?.()}
                className="w-full py-4 bg-surface border border-line text-accent rounded-xl text-xs hover:bg-fg/5 transition-all flex items-center justify-center gap-3"
              >
                <Target size={14} />
                Analyze Field
              </button>
            </div>
          </motion.aside>
        </>
      )}
      <MetricComparisonModal 
        isOpen={isComparisonOpen}
        onClose={() => setIsComparisonOpen(false)}
        selectedMetrics={selectedMetricIds.map(id => metrics[id]).filter(Boolean)}
        theme={theme}
      />
    </AnimatePresence>
  );
};

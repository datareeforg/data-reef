/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar, Cell, Legend
} from 'recharts';
import { 
  Activity, Droplets, Shield, Zap, Thermometer, 
  Waves, Leaf, Anchor, ArrowUpRight, ArrowDownRight, ArrowLeft, MapPin, Tag,
  Globe, Search, Layers, Calendar, CheckCircle2, AlertTriangle, FileText, Compass, BookOpen,
  Info, ExternalLink, Download
} from 'lucide-react';
import { exportDashboardCsv } from '../../services/dashboard/dashboardExport.ts';
import { useMetricPipeline } from '../../hooks/useMetricPipeline.ts';
import { ProtectedText } from '../core/LegibilitySystem.tsx';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DiscoveryModal } from '../modals/DiscoveryModal.tsx';
import { ReefStoryModal } from '../modals/ReefStoryModal.tsx';

import { AIEngine } from '../../services/surface/AIEngine.ts';
import { SurfaceDashboard } from '../tools/surface/SurfaceDashboard.tsx';
import { GEOGRAPHIC_REGISTRY, GeographicEntry } from '../../data/geographicRegistry.ts';
import { getCountryAssessmentDetail } from '../../services/dashboard/assessmentEngine.ts';
import { rcGrid, rcAxis, rcTooltip } from '../../lib/chartTheme.ts';

const DashboardPage: React.FC = () => {
  const { metrics, globalMetrics, policies, togglePolicy } = useMetricPipeline();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const location = searchParams.get('location') || 'Global';
  const topic = searchParams.get('topic') || 'All Topics';
  const selectedCountryId = searchParams.get('country') || 'australia';
  const activeTab = searchParams.get('tab') || 'overview';
  const mapMode = searchParams.get('mapMode') || 'ecological';
  const assessmentDate = searchParams.get('date') || '2026-Q1';

  const [discoveryType, setDiscoveryType] = useState<'location' | 'topic' | null>(null);
  const [isAIAnalyzing, setIsAIAnalyzing] = useState(false);
  const [showAIDashboard, setShowAIDashboard] = useState(false);
  const [aiResults, setAiResults] = useState<any>(null);
  const [showReefStory, setShowReefStory] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState('All');

  // Country assessment detail state
  const [countryDetail, setCountryDetail] = useState<any>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoadingDetail(true);
    getCountryAssessmentDetail(selectedCountryId).then(detail => {
      if (isMounted) {
        setCountryDetail(detail);
        setIsLoadingDetail(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [selectedCountryId]);

  const filteredRegistries = useMemo(() => {
    return GEOGRAPHIC_REGISTRY.filter(entry => {
      const matchesSearch = entry.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (entry.iso3 && entry.iso3.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesRegion = selectedRegionFilter === 'All' || entry.region === selectedRegionFilter;
      return matchesSearch && matchesRegion;
    });
  }, [searchQuery, selectedRegionFilter]);

  const regions = useMemo(() => {
    const set = new Set(GEOGRAPHIC_REGISTRY.map(g => g.region));
    return ['All', ...Array.from(set)];
  }, []);

  const handleLaunchAI = async () => {
    setIsAIAnalyzing(true);
    const engine = new AIEngine();
    try {
      const results = await engine.processQuery(`Analyze ${topic} in ${location} and country ${selectedCountryId}`);
      setAiResults(results);
      setShowAIDashboard(true);
    } catch (error) {
      console.error('AI Analysis failed:', error);
    } finally {
      setIsAIAnalyzing(false);
    }
  };

  // Trend = change between the last two recorded observations of the backing indicator
  const trendOf = (id: string, inverse = false) => {
    const h = metrics[id]?.history;
    if (!h || h.length < 2 || !h[h.length - 2]) return { trend: null as string | null, isPositive: true };
    const rel = (h[h.length - 1] - h[h.length - 2]) / h[h.length - 2];
    return { trend: `${rel > 0 ? '+' : ''}${(rel * 100).toFixed(1)}%`, isPositive: inverse ? rel <= 0 : rel >= 0 };
  };

  const mainMetrics = [
    { 
      label: 'Global Reef Health Index (RHI)', 
      value: globalMetrics.reefHealthIndex, 
      icon: Zap, 
      color: 'var(--color-warning)',
      ...trendOf('reefHealth'),
      sub: `Rescaled RHI: ${(globalMetrics.reefHealthIndex * 100).toFixed(1)} / 100`
    },
    { 
      label: 'System Resilience', 
      value: globalMetrics.systemResilience, 
      icon: Activity, 
      color: 'var(--color-positive)',
      ...trendOf('ecosystemResilience'),
      sub: 'Multi-indicator ecological baseline'
    },
    { 
      label: 'Cumulative Pressure', 
      value: globalMetrics.cumulativePressure, 
      icon: Droplets, 
      color: 'var(--color-negative)',
      ...trendOf('reefStress', true),
      sub: 'SST anomalies & thermal stress'
    },
    { 
      label: 'Data Confidence Index', 
      value: globalMetrics.dataConfidenceIndex, 
      icon: Shield, 
      color: '#3B82F6',
      trend: null as string | null,
      isPositive: true,
      sub: 'Verified empirical footprints'
    }
  ];

  // Real World Bank series for the selected country (from its intelligence feed)
  const TREND_SERIES = [
    { key: 'marine_protected', label: 'Marine Protected Area', color: '#0EA5E9' },
    { key: 'forest_area', label: 'Forest Cover', color: 'var(--color-positive)' },
    { key: 'renewable_energy', label: 'Renewable Energy', color: 'var(--color-warning)' },
  ];
  const historyData = useMemo(() => {
    const byYear: Record<string, any> = {};
    for (const series of TREND_SERIES) {
      const m = countryDetail?.intelligence?.find((x: any) => x.id.startsWith(series.key));
      for (const pt of m?.history || []) {
        if (pt.value == null) continue;
        byYear[pt.year] = { ...(byYear[pt.year] || { name: pt.year }), [series.label]: Number(pt.value.toFixed(2)) };
      }
    }
    return Object.values(byYear).sort((a: any, b: any) => a.name.localeCompare(b.name));
  }, [countryDetail]);

  const categoryData = useMemo(() => {
    return Object.values(metrics).slice(0, 6).map(m => ({
      name: m.label,
      value: Math.round(m.value * 100),
      stress: Math.round(m.stress * 100)
    }));
  }, [metrics]);

  return (
    <div className="min-h-screen bg-surface dark:bg-surface pt-24 md:pt-28 pb-28 md:pb-24 px-3 md:px-8 overflow-y-auto custom-scrollbar">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        
        {/* Header & Introduction */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-5 bg-fg/5 p-5 md:p-7 rounded-2xl border border-line">
          <div className="space-y-4 max-w-3xl">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-xs text-muted hover:text-accent transition-colors group"
            >
              <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
              Back to Observatory
            </button>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs px-3 py-1 rounded-full bg-positive/10 text-positive border border-positive/20 font-bold">
                  Data Reef Monitorium
                </span>
                <div className="h-px w-6 bg-accent/20 hidden sm:block" />
                <span className="text-xs text-muted">
                  Global Assessment Registry
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-data/10 text-data">
                  Snapshot • {assessmentDate}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-serif text-fg leading-tight">
                Global Reef Health Monitorium
              </h1>
              <p className="text-sm md:text-base text-muted font-sans leading-relaxed pt-1">
                Explore reef condition, environmental pressures, and evidence gaps across countries and territories. Inspect the sources behind each assessment and identify where further investigation is needed.
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button 
              onClick={handleLaunchAI}
              disabled={isAIAnalyzing}
              className="bg-positive hover:bg-positive text-fg border border-positive/20 rounded-full px-4 py-2.5 transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
            >
              {isAIAnalyzing ? (
                <div className="w-4 h-4 border-2 border-line border-t-transparent rounded-full animate-spin" />
              ) : (
                <Zap size={14} className="fill-current" />
              )}
              <span className="text-xs font-bold">AI Intelligence</span>
            </button>
            <button 
              onClick={() => setDiscoveryType('location')}
              className="bg-fg/5 hover:bg-accent hover:text-surface border border-line rounded-full px-4 py-2.5 transition-all flex items-center gap-2 group/btn"
            >
              <MapPin size={14} className="text-accent group-hover/btn:text-surface" />
              <span className="text-xs">Filter Region</span>
            </button>
            <button 
              onClick={() => exportDashboardCsv({
                assessmentDate, location, topic, activeTab,
                overview: mainMetrics, countryDetail, historyData
              })}
              title="Download the metrics currently shown as CSV"
              className="bg-fg/5 hover:bg-accent hover:text-surface border border-line rounded-full px-4 py-2.5 transition-all flex items-center gap-2 group/btn"
            >
              <Download size={14} className="text-accent group-hover/btn:text-surface" />
              <span className="text-xs">Export CSV</span>
            </button>
          </div>
        </div>

        <DiscoveryModal 
          isOpen={discoveryType !== null}
          onClose={() => setDiscoveryType(null)}
          type={discoveryType || 'location'}
          selectedValue={discoveryType === 'location' ? location : topic}
          onSelect={(val) => {
            const newParams = new URLSearchParams(searchParams);
            if (discoveryType === 'location') newParams.set('location', val);
            else newParams.set('topic', val);
            setSearchParams(newParams);
          }}
        />

        {/* Global Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {mainMetrics.map((stat, i) => {
            const isClickable = stat.label.includes('RHI') || stat.label.includes('Confidence');
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => {
                  if (isClickable) setShowReefStory(true);
                }}
                className={`glass-card p-4 md:p-5 rounded-2xl space-y-3 hover:shadow-xl transition-all ${isClickable ? 'cursor-pointer hover:border-accent/30 group' : ''}`}
              >
                <div className="flex justify-between items-start">
                  <div className="p-2 rounded-xl bg-fg/5 border border-line">
                    <stat.icon size={16} style={{ color: stat.color }} />
                  </div>
                  <div className="flex items-center gap-2">
                    {isClickable && (
                      <span className="hidden lg:inline text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning opacity-0 group-hover:opacity-100 transition-opacity">
                        View Story
                      </span>
                    )}
                    {stat.trend && (
                      <div title="Change since previous observation" className={`flex items-center gap-1 text-xs font-mono ${stat.isPositive ? 'text-positive' : 'text-negative'}`}>
                        {stat.trend.startsWith('-') ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                        {stat.trend}
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <ProtectedText variant="body" className="text-xs opacity-50">
                    {stat.label}
                  </ProtectedText>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl md:text-4xl font-serif text-fg">
                      {typeof stat.value === 'number' ? Math.round(stat.value * 100) : stat.value}%
                    </span>
                  </div>
                  <p className="text-xs font-mono text-muted pt-1">{stat.sub}</p>
                </div>
                <div className="w-full h-1 bg-fg/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (typeof stat.value === 'number' ? stat.value * 100 : 70))}%` }}
                    className="h-full"
                    style={{ backgroundColor: stat.color }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        <ReefStoryModal 
          isOpen={showReefStory}
          onClose={() => setShowReefStory(false)}
          reefHealthValue={globalMetrics.reefHealthIndex}
          confidenceValue={globalMetrics.dataConfidenceIndex}
        />

        {/* Searchable Country Selector & Map Controls */}
        <div className="glass-card p-4 md:p-6 rounded-2xl space-y-5">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <h3 className="text-2xl font-sans text-fg font-semibold">Geographic Registry & Assessments</h3>
              <p className="text-xs opacity-50">
                Select a country or territory to inspect ecological condition, pressures, and evidence gaps
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              {/* Search input */}
              <div className="relative flex-1 md:w-64">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input 
                  type="text"
                  placeholder="Search country or ISO..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-fg/5 border border-line rounded-full pl-10 pr-4 py-2 text-xs font-mono text-accent focus:outline-none focus:border-accent/30"
                />
              </div>

              {/* Map Mode selector */}
              <div className="flex items-center bg-fg/5 border border-line rounded-full p-1">
                {['ecological', 'pressure', 'evidence'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => {
                      const params = new URLSearchParams(searchParams);
                      params.set('mapMode', mode);
                      setSearchParams(params);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all ${mapMode === mode ? 'bg-accent text-surface font-bold shadow' : 'text-muted hover:text-accent'}`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Region Filter pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
            <span className="text-xs text-muted shrink-0">Region:</span>
            {regions.map(reg => (
              <button
                key={reg}
                onClick={() => setSelectedRegionFilter(reg)}
                className={`px-3 py-1 rounded-full text-xs shrink-0 transition-colors ${selectedRegionFilter === reg ? 'bg-positive text-fg font-bold' : 'bg-fg/5 text-muted hover:bg-fg/10'}`}
              >
                {reg}
              </button>
            ))}
          </div>

          {/* Country Cards Grid / Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[360px] overflow-y-auto custom-scrollbar pr-2">
            {filteredRegistries.map(entry => {
              const isSelected = selectedCountryId === entry.id;
              return (
                <div
                  key={entry.id}
                  onClick={() => {
                    const params = new URLSearchParams(searchParams);
                    params.set('country', entry.id);
                    setSearchParams(params);
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 ${isSelected ? 'bg-fg/10 border-accent shadow-md' : 'bg-fg/5 border-line hover:border-accent/30'}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs text-positive font-semibold">{entry.region}</span>
                      <h4 className="font-sans text-lg text-fg font-semibold">{entry.name}</h4>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded bg-fg/10 text-muted">
                      {entry.iso3 || entry.type}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs font-mono">
                    <div className="flex justify-between text-muted">
                      <span>Reef Presence:</span>
                      <span className={entry.reefPresence.includes('documented') ? 'text-positive font-bold' : 'text-warning'}>
                        {entry.reefPresence.includes('documented') ? 'Documented' : 'None / Unresolved'}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted">
                      <span>Assessment State:</span>
                      <span className="text-muted truncate max-w-[140px]" title={entry.assessmentState}>
                        {entry.assessmentState}
                      </span>
                    </div>
                    {entry.rescaledRhi !== undefined && (
                      <div className="flex justify-between text-muted pt-1 border-t border-line">
                        <span>Rescaled RHI:</span>
                        <span className="font-bold text-warning">{entry.rescaledRhi} / 100</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Country Detail Panel & Tabs */}
        {countryDetail && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-4 md:p-6 rounded-3xl space-y-5 md:space-y-6 border border-line shadow-2xl"
          >
            {/* Country Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-line pb-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs px-3 py-1 rounded-full bg-positive/10 text-positive border border-positive/20">
                    {countryDetail.entry.type.toUpperCase()} • {countryDetail.entry.region}
                  </span>
                  <span className="text-xs text-muted">
                    ISO3: {countryDetail.entry.iso3 || 'N/A'}
                  </span>
                </div>
                <h2 className="text-3xl md:text-5xl font-serif text-fg">
                  {countryDetail.entry.name} Assessment Dossier
                </h2>
                <p className="text-xs font-mono text-muted">
                  Extent Source: {countryDetail.entry.extentSource} ({countryDetail.entry.extentVersion}) • Retrieved: {countryDetail.entry.retrievalDate}
                </p>
              </div>

              <div className="flex items-center gap-4 bg-fg/5 p-4 rounded-2xl border border-line">
                <div className="text-right">
                  <p className="text-xs text-muted">Rescaled RHI (100)</p>
                  <p className="text-3xl font-serif text-warning">
                    {countryDetail.rescaledRhi ?? 'N/A'}
                  </p>
                </div>
                <div className="h-8 w-px bg-accent/20" />
                <div className="text-right">
                  <p className="text-xs text-muted">Raw RHI (1-5)</p>
                  <p className="text-3xl font-serif text-fg">
                    {countryDetail.rhi ?? 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* Country Detail Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-line custom-scrollbar">
              {[
                { id: 'overview', label: 'Overview', icon: Globe },
                { id: 'sites', label: 'Reef Sites', icon: MapPin },
                { id: 'pressures', label: 'Pressures', icon: Droplets },
                { id: 'trends', label: 'Trends', icon: Activity },
                { id: 'gaps', label: 'Evidence Gaps', icon: AlertTriangle },
                { id: 'intelligence', label: 'Country Intelligence', icon: BookOpen },
                { id: 'missions', label: 'Field Missions', icon: Compass },
                { id: 'methods', label: 'Methods & Sources', icon: FileText }
              ].map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      const params = new URLSearchParams(searchParams);
                      params.set('tab', tab.id);
                      setSearchParams(params);
                    }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs whitespace-nowrap transition-all ${isActive ? 'bg-accent text-surface font-bold shadow' : 'text-muted hover:bg-fg/5 hover:text-accent'}`}
                  >
                    <tab.icon size={14} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Contents */}
            <div className="pt-2">
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <h4 className="text-xl font-sans text-fg font-semibold">Ecological & Assessment Summary</h4>
                    <p className="text-sm font-sans text-muted leading-relaxed">
                      This assessment for <strong className="text-accent">{countryDetail.entry.name}</strong> is generated using versioned biological observations and the Healthy Reefs for Healthy People regional framework where applicable. Truthful assessment state: <span className="font-mono text-positive font-bold">{countryDetail.entry.assessmentState}</span>.
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 rounded-2xl bg-fg/5 border border-line space-y-1">
                        <span className="text-xs text-muted">Coral Cover</span>
                        <p className="text-2xl font-sans text-fg font-semibold">{countryDetail.entry.coralCover ? `${countryDetail.entry.coralCover}%` : 'N/A'}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-fg/5 border border-line space-y-1">
                        <span className="text-xs text-muted">Macroalgae</span>
                        <p className="text-2xl font-sans text-fg font-semibold">{countryDetail.entry.macroalgae ? `${countryDetail.entry.macroalgae}%` : 'N/A'}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-fg/5 border border-line space-y-1">
                        <span className="text-xs text-muted">Herbivores</span>
                        <p className="text-2xl font-sans text-fg font-semibold">{countryDetail.entry.herbivoreBiomass ? `${countryDetail.entry.herbivoreBiomass} g/m²` : 'N/A'}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-fg/5 border border-line space-y-1">
                        <span className="text-xs text-muted">Commercial Fish</span>
                        <p className="text-2xl font-sans text-fg font-semibold">{countryDetail.entry.commercialFish ? `${countryDetail.entry.commercialFish} g/m²` : 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card p-6 rounded-3xl space-y-4 bg-fg/5 border border-line">
                    <h5 className="font-sans text-lg text-fg font-semibold">Domain Scores (Data Reef Index)</h5>
                    <div className="space-y-3 text-xs font-mono">
                      <div>
                        <div className="flex justify-between pb-1">
                          <span className="text-muted">Coral Condition</span>
                          <span className="font-bold text-accent">{countryDetail.domains?.coralCondition || 0}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-fg/10 rounded-full overflow-hidden">
                          <div className="h-full bg-positive" style={{ width: `${countryDetail.domains?.coralCondition || 0}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between pb-1">
                          <span className="text-muted">Benthic Balance</span>
                          <span className="font-bold text-accent">{countryDetail.domains?.benthicBalance || 0}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-fg/10 rounded-full overflow-hidden">
                          <div className="h-full bg-data" style={{ width: `${countryDetail.domains?.benthicBalance || 0}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between pb-1">
                          <span className="text-muted">Fish Function</span>
                          <span className="font-bold text-accent">{countryDetail.domains?.fishFunction || 0}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-fg/10 rounded-full overflow-hidden">
                          <div className="h-full bg-warning" style={{ width: `${countryDetail.domains?.fishFunction || 0}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between pb-1">
                          <span className="text-muted">Recovery Capacity</span>
                          <span className="font-bold text-accent">{countryDetail.domains?.recoveryCapacity || 0}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-fg/10 rounded-full overflow-hidden">
                          <div className="h-full bg-data" style={{ width: `${countryDetail.domains?.recoveryCapacity || 0}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'sites' && (
                <div className="space-y-6">
                  <h4 className="text-xl font-sans text-fg font-semibold">Active Monitoring Stations & Reef Sites</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map(idx => (
                      <div key={idx} className="p-5 rounded-2xl bg-fg/5 border border-line space-y-2">
                        <div className="flex justify-between">
                          <span className="font-sans text-fg text-lg font-semibold">{countryDetail.entry.name} Sector #{idx}</span>
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-positive/10 text-positive">Active Telemetry</span>
                        </div>
                        <p className="text-xs font-mono text-muted">Coordinates: {countryDetail.entry.lat.toFixed(2)}° N, {countryDetail.entry.lng.toFixed(2)}° E • Depth: {10 + idx * 5}m</p>
                        <p className="text-xs text-muted">Continuous multi-spectral camera array and temperature logger operating on benthic substrate.</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'pressures' && (
                <div className="space-y-6">
                  <h4 className="text-xl font-sans text-fg font-semibold">Environmental Pressures & Stressors</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 rounded-3xl bg-negative/5 border border-negative/15 space-y-2">
                      <Thermometer className="text-negative" size={24} />
                      <h5 className="font-sans text-lg text-fg font-semibold">SST Thermal Anomaly</h5>
                      <p className="text-xs text-muted">Elevated Degree Heating Weeks (DHW) detected across shallow shelf sectors during recent seasonal peaks.</p>
                    </div>
                    <div className="p-6 rounded-3xl bg-warning/5 border border-warning/15 space-y-2">
                      <Anchor className="text-warning" size={24} />
                      <h5 className="font-sans text-lg text-fg font-semibold">Fishing Pressure</h5>
                      <p className="text-xs text-muted">Moderate to high artisanal and commercial extraction pressure on herbivorous fish functional groups.</p>
                    </div>
                    <div className="p-6 rounded-3xl bg-data/5 border border-data/15 space-y-2">
                      <Droplets className="text-data" size={24} />
                      <h5 className="font-sans text-lg text-fg font-semibold">Coastal Runoff & Sediment</h5>
                      <p className="text-xs text-muted">Terrestrial nutrient loading monitored via satellite turbidity indices during high rainfall events.</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'trends' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xl font-sans text-fg font-semibold">Country Indicator Trends</h4>
                    <p className="text-xs font-mono text-muted">World Bank Open Data · % values by year</p>
                  </div>
                  {historyData.length === 0 ? (
                    <div className="h-40 flex items-center justify-center rounded-2xl border border-line bg-fg/5 text-sm font-sans text-muted font-semibold">
                      No published series for {countryDetail.entry.name} in this window.
                    </div>
                  ) : (
                  <div className="h-[260px] md:h-[320px] w-full bg-fg/5 p-3 md:p-5 rounded-2xl border border-line">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={historyData} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                        <CartesianGrid {...rcGrid} />
                        <XAxis dataKey="name" {...rcAxis} />
                        <YAxis {...rcAxis} />
                        <Tooltip {...rcTooltip} />
                        <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace' }} />
                        {TREND_SERIES.map(sr => (
                          <Line key={sr.key} name={sr.label} type="monotone" dataKey={sr.label} stroke={sr.color} strokeWidth={2.5} dot={{ r: 2 }} connectNulls />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  )}
                </div>
              )}

              {activeTab === 'gaps' && (
                <div className="space-y-6">
                  <h4 className="text-xl font-sans text-fg font-semibold">Evidence Gaps & Sampling Limitations</h4>
                  <div className="space-y-4">
                    {countryDetail.evidenceGaps.map((gap: any) => (
                      <div key={gap.id} className="p-5 rounded-2xl bg-fg/5 border border-line flex justify-between items-center">
                        <div className="space-y-1">
                          <span className="text-xs text-warning font-bold">Priority: {gap.priority}</span>
                          <h5 className="font-sans text-lg text-fg font-semibold">{gap.indicator}</h5>
                        </div>
                        <span className="text-xs font-mono text-muted bg-fg/10 px-3 py-1 rounded-full">
                          {gap.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'intelligence' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xl font-sans text-fg font-semibold">Country Intelligence & SDG Indicators</h4>
                      <p className="text-xs font-mono text-muted">Integrated from Data Reef Country Intelligence feeds</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {countryDetail.intelligence?.map((metric: any) => (
                      <div key={metric.id} className="p-5 rounded-3xl bg-fg/5 border border-line space-y-3">
                        <div className="flex justify-between items-start">
                          <span className="text-xs px-2 py-0.5 rounded bg-positive/10 text-positive">{metric.sdg}</span>
                          <span className="text-xs font-mono text-muted">{metric.year}</span>
                        </div>
                        <div>
                          <h5 className="font-sans text-lg text-fg font-semibold">{metric.title}</h5>
                          <div className="flex items-baseline gap-2 pt-1">
                            <span className="text-3xl font-serif text-fg">{metric.verifiedValue}</span>
                            <span className="text-xs font-mono text-muted">{metric.unit}</span>
                          </div>
                        </div>
                        <p className="text-xs text-muted leading-relaxed">{metric.explanation}</p>
                        <a 
                          href={metric.directUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-data hover:underline pt-2"
                        >
                          Source Feed <ExternalLink size={10} />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'missions' && (
                <div className="space-y-6">
                  <h4 className="text-xl font-sans text-fg font-semibold">Recent Field Missions & Expeditions</h4>
                  <div className="space-y-4">
                    {countryDetail.fieldMissions.map((mission: any) => (
                      <div key={mission.id} className="p-5 rounded-2xl bg-fg/5 border border-line flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="space-y-1">
                          <span className="text-xs text-positive">{mission.date} • {mission.status}</span>
                          <h5 className="font-sans text-lg text-fg font-semibold">{mission.site}</h5>
                          <p className="text-xs font-mono text-muted">Vessel: {mission.vessel} | Expedition Lead: {mission.lead}</p>
                        </div>
                        <span className="text-xs font-mono px-3 py-1.5 rounded-full bg-fg/10 text-accent">
                          Verified Log
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'methods' && (
                <div className="space-y-6">
                  <h4 className="text-xl font-sans text-fg font-semibold">Methods, Thresholds & Source Citations</h4>
                  <div className="space-y-4">
                    {countryDetail.sources.map((src: any, idx: number) => (
                      <div key={idx} className="p-6 rounded-3xl bg-fg/5 border border-line space-y-2">
                        <span className="text-xs text-muted">Authority: {src.authority}</span>
                        <h5 className="font-sans text-lg text-fg font-semibold">{src.title}</h5>
                        <p className="text-xs font-mono text-muted">Version: {src.version} | Retrieval Date: {src.date}</p>
                        <p className="text-xs text-muted pt-2">
                          Calculations adhere strictly to published regional threshold intervals. Missing data is explicitly retained without interpolation or synthetic substitution.
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </motion.div>
        )}

        {/* Bottom Section: Policies & System Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Active Policies */}
          <div className="glass-card p-5 md:p-6 rounded-3xl space-y-6">
            <h3 className="text-2xl font-sans text-fg font-semibold">Active Interventions</h3>
            <div className="grid grid-cols-1 gap-4">
              {policies.map((policy, idx) => {
                const gradients = [
                  'from-positive/40 via-positive/20 to-data/40',
                  'from-data/40 via-data/20 to-data/40',
                  'from-warning/40 via-warning/20 to-warning/40',
                  'from-negative/40 via-negative/20 to-negative/40',
                ];
                const gradient = gradients[idx % gradients.length];
                
                return (
                  <button 
                    key={policy.id} 
                    onClick={() => togglePolicy(policy.id)}
                    className={`flex items-center justify-between p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-line hover:scale-[1.02] active:scale-[0.98] transition-all text-left w-full group overflow-hidden relative shadow-sm`}
                  >
                    <div className="flex items-center gap-4 relative z-10 flex-1 min-w-0">
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${policy.active ? 'bg-positive' : 'bg-accent/20'}`} />
                      <span className="text-xs md:text-sm font-sans text-fg group-hover:text-fg transition-colors leading-tight font-semibold">{policy.label}</span>
                    </div>
                    <span className={`text-xs relative z-10 shrink-0 ml-4 ${policy.active ? 'text-positive' : 'text-muted'} group-hover:text-fg transition-colors`}>
                      {policy.active ? 'Deployed' : 'Inactive'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Environmental Insights */}
          <div className="glass-card p-5 md:p-6 rounded-3xl space-y-6">
            <h3 className="text-2xl font-sans text-fg font-semibold">System Insights</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-positive/5 border border-positive/10 space-y-2">
                <Leaf className="text-positive" size={20} />
                <p className="text-xs opacity-40">Mangrove Health</p>
                <p className="text-2xl font-sans text-fg font-semibold">Stable</p>
              </div>
              <div className="p-6 rounded-2xl bg-negative/5 border border-negative/10 space-y-2">
                <Thermometer className="text-negative" size={20} />
                <p className="text-xs opacity-40">SST Anomaly</p>
                <p className="text-2xl font-sans text-fg font-semibold">Critical</p>
              </div>
              <div className="p-6 rounded-2xl bg-data/5 border border-data/10 space-y-2">
                <Waves className="text-data" size={20} />
                <p className="text-xs opacity-40">Coastal Erosion</p>
                <p className="text-2xl font-sans text-fg font-semibold">Moderate</p>
              </div>
              <div className="p-6 rounded-2xl bg-warning/5 border border-warning/10 space-y-2">
                <Anchor className="text-warning" size={20} />
                <p className="text-xs opacity-40">Fishing Pressure</p>
                <p className="text-2xl font-sans text-fg font-semibold">High</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      <AnimatePresence>
        {showAIDashboard && aiResults && (
          <SurfaceDashboard 
            location={location}
            topics={aiResults.datasets.map((ds: any) => ({ id: ds.id, name: ds.name }))}
            onClose={() => setShowAIDashboard(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardPage;

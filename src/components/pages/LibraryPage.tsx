import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, FileText, Search, Download, Info, Zap, Filter, CheckCircle2, AlertCircle, ArrowRight, Activity, Droplets, Leaf } from 'lucide-react';
import { HeroSection } from '../core/HeroSection.tsx';
import { MetricState, DataConfidence } from '../../types.ts';
import { MetricGlyph } from '../glyphs/MetricGlyph.tsx';

interface LibraryPageProps {
  metrics: Record<string, MetricState>;
  onMetricFocus: (metric: MetricState) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({ metrics, onMetricFocus }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedDataset, setSelectedDataset] = useState<any>(null);
  const [filterType, setFilterType] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterSource, setFilterSource] = useState<string>('All');
  const [showDownloadConfirm, setShowDownloadConfirm] = useState<string | null>(null);
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);
  const [hoveredDatasetId, setHoveredDatasetId] = useState<string | null>(null);
  const [visibleGlyphTypes, setVisibleGlyphTypes] = useState<string[]>(['measured', 'modeled', 'inferred', 'stress']);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const datasets = [
    { 
      id: 'sst-01', 
      title: 'SST Anomaly Registry', 
      type: 'Temporal', 
      size: '1.2 GB', 
      source: 'Marine Observatory', 
      status: 'Verified',
      description: 'A high-resolution temporal registry of Sea Surface Temperature anomalies across the Great Barrier Reef. This dataset utilizes satellite telemetry and in-situ sensor nodes to track thermal stress patterns over a 20-year period.',
      methodology: 'Data is collected via MODIS satellite sensors and verified against a network of 450 underwater temperature loggers. Anomalies are calculated relative to a 1990-2010 baseline.',
      preview: [
        { date: '2026-01-01', lat: '-18.284', lon: '147.699', anomaly: '+1.2°C' },
        { date: '2026-01-02', lat: '-18.284', lon: '147.699', anomaly: '+1.4°C' },
        { date: '2026-01-03', lat: '-18.284', lon: '147.699', anomaly: '+1.1°C' },
      ],
      relatedMetrics: ['SST Anomaly', 'Reef Stress Index']
    },
    { 
      id: 'bio-02', 
      title: 'Biodiversity Flux Matrix', 
      type: 'Biological', 
      size: '840 MB', 
      source: 'Reef Audit Protocol', 
      status: 'Modeled',
      description: 'Comprehensive matrix of species distribution and functional diversity flux. Focuses on key indicator species including Acropora corals and herbivorous fish populations.',
      methodology: 'Utilizes AI-driven image analysis from autonomous underwater vehicles (AUVs) combined with environmental DNA (eDNA) sampling at 50 sentinel sites.',
      preview: [
        { species: 'Acropora millepora', count: '142', health: 'Stable' },
        { species: 'Ctenochaetus striatus', count: '89', health: 'Increasing' },
        { species: 'Plectropomus leopardus', count: '12', health: 'Critical' },
      ],
      relatedMetrics: ['Live Coral Cover', 'Reef Fish Biomass']
    },
    { 
      id: 'eff-03', 
      title: 'Effluent Nutrient Legacy', 
      type: 'Chemical', 
      size: '2.4 GB', 
      source: 'Urban Metabolism Unit', 
      status: 'Measured',
      description: 'Mapping the legacy of urban nutrient runoff from coastal developments. Tracks Nitrogen and Phosphorus concentrations from river mouths to the mid-shelf reef.',
      methodology: 'Monthly water quality sampling at 120 river-to-reef transects. Chemical analysis performed via high-performance liquid chromatography (HPLC).',
      preview: [
        { site: 'Burdekin Mouth', nitrate: '4.2 mg/L', phosphate: '0.8 mg/L' },
        { site: 'Fitzroy Delta', nitrate: '3.8 mg/L', phosphate: '0.6 mg/L' },
        { site: 'Mid-Shelf A', nitrate: '0.2 mg/L', phosphate: '0.05 mg/L' },
      ],
      relatedMetrics: ['Wastewater Quality', 'Industrial Effluent']
    },
    { 
      id: 'cor-04', 
      title: 'Coral Calcification Log', 
      type: 'Structural', 
      size: '450 MB', 
      source: 'Benthic Research Group', 
      status: 'Verified',
      description: 'Structural integrity logs tracking the calcification rates of massive Porites corals. Serves as a long-term proxy for ocean acidification impacts.',
      methodology: 'Core sampling of massive coral colonies. Annual growth bands analyzed via X-ray densitometry to determine skeletal density and extension rates.',
      preview: [
        { band: '2025', density: '1.24 g/cm³', extension: '1.4 cm/yr' },
        { band: '2024', density: '1.28 g/cm³', extension: '1.5 cm/yr' },
        { band: '2023', density: '1.31 g/cm³', extension: '1.6 cm/yr' },
      ],
      relatedMetrics: ['Ocean Acidification', 'Reef Stress Index']
    },
    { 
      id: 'gov-05', 
      title: 'Governance Transparency Index', 
      type: 'Social', 
      size: '120 MB', 
      source: 'ESG Accountability Lab', 
      status: 'Inferred',
      description: 'A social accountability index tracking the transparency of environmental governance and policy implementation related to reef protection.',
      methodology: 'Analysis of public policy records, corporate ESG disclosures, and local community sentiment surveys using natural language processing.',
      preview: [
        { region: 'Northern Sector', transparency: 'High', compliance: '88%' },
        { region: 'Central Sector', transparency: 'Medium', compliance: '72%' },
        { region: 'Southern Sector', transparency: 'Low', compliance: '45%' },
      ],
      relatedMetrics: ['Zoning Enforcement', 'ESG Transparency']
    },
  ];

  const types = ['All', ...new Set(datasets.map(d => d.type))];
  const statuses = ['All', ...new Set(datasets.map(d => d.status))];
  const sources = ['All', ...new Set(datasets.map(d => d.source))];

  const filteredDatasets = datasets.filter(d => {
    const matchesSearch = d.title.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
                         d.type.toLowerCase().includes(debouncedSearch.toLowerCase());
    const matchesType = filterType === 'All' || d.type === filterType;
    const matchesStatus = filterStatus === 'All' || d.status === filterStatus;
    const matchesSource = filterSource === 'All' || d.source === filterSource;
    return matchesSearch && matchesType && matchesStatus && matchesSource;
  });

  const handleDownload = (id: string) => {
    setShowDownloadConfirm(id);
  };

  const confirmDownload = () => {
    // Simulated download
    console.log(`Downloading dataset ${showDownloadConfirm}...`);
    setShowDownloadConfirm(null);
  };

  const findMetricByLabel = (label: string) => {
    return Object.values(metrics).find(m => 
      m.label.toLowerCase() === label.toLowerCase()
    );
  };

  const calculateCarbonFootprint = (preview: any[]) => {
    const avgNitrate = preview.reduce((acc, row) => acc + parseFloat(row.nitrate), 0) / preview.length;
    const avgPhosphate = preview.reduce((acc, row) => acc + parseFloat(row.phosphate), 0) / preview.length;
    return ((avgNitrate * 12.5) + (avgPhosphate * 28.2)).toFixed(2);
  };

  const calculateWaterUsage = (preview: any[]) => {
    const avgNitrate = preview.reduce((acc, row) => acc + parseFloat(row.nitrate), 0) / preview.length;
    const avgPhosphate = preview.reduce((acc, row) => acc + parseFloat(row.phosphate), 0) / preview.length;
    return ((avgNitrate + avgPhosphate) * 150).toFixed(0);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-surface"
    >
      <HeroSection 
        bgImage="https://storage.ning.com/topology/rest/1.0/file/get/31082450057?profile=original" 
        title="The Library"
      />
      
      <div className="max-w-7xl mx-auto py-16 md:py-20 px-4 md:px-8">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Main Content */}
          <div className="flex-1 space-y-10">
            <div className="space-y-6">
              <h2 className="text-4xl font-serif text-fg">Interactive Dataset Archive</h2>
              <p className="text-xl font-sans text-muted leading-relaxed font-semibold">
                Explore the accumulated resilience of the system through raw data streams and historical metabolic audits.
              </p>
            </div>

            {/* Controls */}
            <div className="space-y-5 md:space-y-6">
              {/* Search Bar */}
              <div className="relative group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-accent transition-colors" size={20} />
                <input 
                  type="text" 
                  placeholder="Search the systemic memory..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-16 pr-8 py-6 bg-accent/[0.02] scholarly-border rounded-2xl font-sans text-xl focus:ring-0 focus:border-accent transition-all font-semibold"
                />
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-8 items-center">
                <div className="flex items-center gap-4">
                  <Filter size={14} className="text-muted" />
                  <span className="text-xs text-muted">Filter By:</span>
                </div>
                
                <div className="flex gap-4">
                  <select 
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="bg-accent/[0.02] scholarly-border rounded-xl px-4 py-2 font-sans text-sm text-muted focus:ring-0 focus:border-accent outline-none font-semibold"
                  >
                    {types.map(t => <option key={t} value={t}>{t} Type</option>)}
                  </select>

                  <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="bg-accent/[0.02] scholarly-border rounded-xl px-4 py-2 font-sans text-sm text-muted focus:ring-0 focus:border-accent outline-none font-semibold"
                  >
                    {statuses.map(s => <option key={s} value={s}>{s} Status</option>)}
                  </select>

                  <select 
                    value={filterSource}
                    onChange={(e) => setFilterSource(e.target.value)}
                    className="bg-accent/[0.02] scholarly-border rounded-xl px-4 py-2 font-sans text-sm text-muted focus:ring-0 focus:border-accent outline-none font-semibold"
                  >
                    {sources.map(s => <option key={s} value={s}>{s === 'All' ? 'All Sources' : s}</option>)}
                  </select>
                </div>

                <div className="ml-auto">
                  <span className="text-xs text-muted">
                    Showing {filteredDatasets.length} of {datasets.length} entries
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Legend */}
            <div className="flex flex-col gap-8 p-5 md:p-6 bg-accent/[0.02] scholarly-border rounded-2xl relative">
              <div className="flex items-center gap-8">
                <span className="text-xs text-muted">Trust Protocol:</span>
                <div className="flex gap-6">
                  {[
                    { id: 'Verified', label: 'Verified', color: 'bg-positive', tooltip: 'Data has been cross-referenced with in-situ sensors and field audits.' },
                    { id: 'Modeled', label: 'Modeled', color: 'bg-warning', tooltip: 'Derived from algorithmic projections and historical trend analysis.' },
                    { id: 'Inferred', label: 'Inferred', color: 'bg-data', tooltip: 'Extrapolated from proxy indicators and satellite telemetry.' }
                  ].map(status => (
                    <div key={status.id} className="relative group/legend">
                      <button
                        onMouseEnter={() => setHoveredStatus(status.id)}
                        onMouseLeave={() => setHoveredStatus(null)}
                        onClick={() => setFilterStatus(filterStatus === status.id ? 'All' : status.id)}
                        className={`flex items-center gap-2 transition-all ${filterStatus === status.id ? 'opacity-100 scale-110' : 'opacity-40 hover:opacity-70'}`}
                      >
                        <div className={`w-2 h-2 rounded-full ${status.color}`} />
                        <span className="text-xs text-accent">{status.label}</span>
                      </button>
                      
                      {/* Legend Tooltip */}
                      <div className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 w-48 p-4 bg-surface scholarly-border rounded-xl shadow-2xl opacity-0 group-hover/legend:opacity-100 pointer-events-none transition-opacity z-50">
                        <p className="text-xs text-muted mb-2">Protocol Insight</p>
                        <p className="text-xs font-sans text-muted leading-relaxed font-semibold">
                          {status.tooltip}
                        </p>
                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-surface border-r border-b border-line rotate-45" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-fg/5 w-full" />

              <div className="flex items-center gap-8">
                <span className="text-xs text-muted">Dataset Type:</span>
                <div className="flex gap-4">
                  {[
                    { id: 'Temporal', label: 'Temporal', icon: <Zap size={10} />, tooltip: 'Time-series data tracking changes over systemic intervals.' },
                    { id: 'Biological', label: 'Biological', icon: <Activity size={10} />, tooltip: 'Records of species distribution, health, and functional diversity.' },
                    { id: 'Chemical', label: 'Chemical', icon: <Droplets size={10} />, tooltip: 'Analysis of nutrient concentrations and water quality parameters.' },
                    { id: 'Structural', label: 'Structural', icon: <Database size={10} />, tooltip: 'Physical architecture and calcification metrics of the reef.' },
                    { id: 'Social', label: 'Social', icon: <Info size={10} />, tooltip: 'Governance, transparency, and human interaction indices.' }
                  ].map(type => (
                    <div key={type.id} className="relative group/type">
                      <button
                        onClick={() => setFilterType(filterType === type.id ? 'All' : type.id)}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-full border transition-all ${
                          filterType === type.id 
                            ? 'bg-accent dark:bg-data text-surface border-accent dark:border-data' 
                            : 'bg-fg/5 text-muted border-line hover:bg-fg/10'
                        }`}
                      >
                        {type.icon}
                        <span className="text-xs">{type.label}</span>
                      </button>

                      {/* Type Tooltip */}
                      <div className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 w-48 p-4 bg-surface scholarly-border rounded-xl shadow-2xl opacity-0 group-hover/type:opacity-100 pointer-events-none transition-opacity z-50">
                        <p className="text-xs text-muted mb-2">Layer Definition</p>
                        <p className="text-xs font-sans text-muted leading-relaxed font-semibold">
                          {type.tooltip}
                        </p>
                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-surface border-r border-b border-line rotate-45" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-fg/5 w-full" />

              <div className="flex items-center gap-8">
                <span className="text-xs text-muted">Metric Glyphs:</span>
                <div className="flex gap-4">
                  {[
                    { id: 'measured', label: 'Measured', color: 'bg-positive', tooltip: 'Direct sensor data with high confidence.' },
                    { id: 'modeled', label: 'Modeled', color: 'bg-warning', tooltip: 'Algorithmic projection based on historical trends.' },
                    { id: 'inferred', label: 'Inferred', color: 'bg-data', tooltip: 'Statistical inference from proxy indicators.' },
                    { id: 'stress', label: 'High Stress', color: 'bg-negative', tooltip: 'Metric has exceeded critical threshold.' }
                  ].map(glyph => (
                    <div key={glyph.id} className="relative group/glyph">
                      <button
                        onClick={() => {
                          if (visibleGlyphTypes.includes(glyph.id)) {
                            setVisibleGlyphTypes(prev => prev.filter(t => t !== glyph.id));
                          } else {
                            setVisibleGlyphTypes(prev => [...prev, glyph.id]);
                          }
                        }}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-full border transition-all ${
                          visibleGlyphTypes.includes(glyph.id) 
                            ? 'bg-surface border-line shadow-sm' 
                            : 'opacity-30 grayscale border-transparent'
                        }`}
                      >
                        <div className={`w-2 h-2 rounded-full ${glyph.color}`} />
                        <span className="text-xs text-accent">{glyph.label}</span>
                      </button>

                      {/* Glyph Tooltip */}
                      <div className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 w-48 p-4 bg-surface scholarly-border rounded-xl shadow-2xl opacity-0 group-hover/glyph:opacity-100 pointer-events-none transition-opacity z-50">
                        <p className="text-xs text-muted mb-2">Glyph Semantics</p>
                        <p className="text-xs font-sans text-muted leading-relaxed font-semibold">
                          {glyph.tooltip}
                        </p>
                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-surface border-r border-b border-line rotate-45" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Dataset Grid */}
            <div className="grid grid-cols-1 gap-8">
              {filteredDatasets.map((dataset, index) => (
                <div key={dataset.id} className="relative">
                  <motion.button
                    layoutId={dataset.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ 
                      opacity: 1, 
                      y: [0, -5, 0],
                      scale: hoveredStatus === dataset.status ? 1.02 : 1,
                      backgroundColor: hoveredStatus === dataset.status ? 'rgba(var(--accent-rgb), 0.08)' : 'rgba(var(--accent-rgb), 0.02)',
                      transition: {
                        y: {
                          repeat: Infinity,
                          duration: 3 + index,
                          ease: "easeInOut"
                        },
                        opacity: { duration: 0.5 },
                        scale: { duration: 0.2 },
                        backgroundColor: { duration: 0.2 }
                      }
                    }}
                    onMouseEnter={() => setHoveredDatasetId(dataset.id)}
                    onMouseLeave={() => setHoveredDatasetId(null)}
                    onClick={() => setSelectedDataset(dataset)}
                    className={`w-full group p-5 md:p-6 scholarly-border rounded-2xl transition-all flex items-center justify-between text-left backdrop-blur-sm border border-line shadow-lg ${
                      hoveredStatus && hoveredStatus !== dataset.status ? 'opacity-20 grayscale' : 'opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-10">
                      <div className="p-5 bg-fg/5 rounded-2xl text-muted group-hover:text-accent transition-colors">
                        <FileText size={28} />
                      </div>
                      <div>
                        <h3 className="text-3xl font-serif text-fg leading-none">{dataset.title}</h3>
                        <div className="flex items-center gap-6 mt-3">
                          <span className="text-xs text-muted">{dataset.type}</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-accent/20" />
                          <span className="text-xs text-muted">{dataset.size}</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-accent/20" />
                          <span className={`font-mono text-xs ${
                            dataset.status === 'Verified' ? 'text-positive' : 
                            dataset.status === 'Modeled' ? 'text-warning' : 'text-data'
                          }`}>{dataset.status}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-2">
                      <span className="text-xs text-muted">Open Entry</span>
                      <div className="p-3 bg-accent text-surface rounded-full shadow-xl">
                        <Zap size={18} />
                      </div>
                    </div>
                  </motion.button>

                  {/* Tooltip */}
                  <AnimatePresence>
                    {hoveredDatasetId === dataset.id && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                        className="absolute z-[50] left-1/2 -translate-x-1/2 -top-48 w-80 p-6 bg-surface scholarly-border rounded-2xl shadow-2xl pointer-events-none"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-muted">
                            <Info size={12} />
                            <span className="text-xs">Dataset Insight</span>
                          </div>
                          <p className="text-xs font-sans text-muted leading-relaxed line-clamp-3 font-semibold">
                            {dataset.description}
                          </p>
                          <div className="pt-4 border-t border-line">
                            <p className="text-xs text-muted mb-2">Related Metrics</p>
                            <div className="flex flex-wrap gap-2">
                              {dataset.relatedMetrics.map((m: string) => (
                                <span key={m} className="px-2 py-1 bg-fg/5 rounded-md text-xs font-mono text-muted">{m}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                        {/* Tooltip Arrow */}
                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-surface border-r border-b border-line rotate-45" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="w-full lg:w-80 space-y-5 md:space-y-6">
            <div className="p-5 md:p-6 scholarly-border rounded-2xl bg-accent/[0.02] space-y-6">
              <h4 className="text-xl font-sans text-fg font-semibold">Audit Summary</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-line pb-4">
                  <span className="text-xs text-muted">Total Entries</span>
                  <span className="text-sm font-sans font-semibold">1,284</span>
                </div>
                <div className="flex justify-between items-center border-b border-line pb-4">
                  <span className="text-xs text-muted">Storage Volume</span>
                  <span className="text-sm font-sans font-semibold">4.8 TB</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted">Last Update</span>
                  <span className="text-sm font-sans font-semibold">2h ago</span>
                </div>
              </div>
            </div>

            <div className="p-5 md:p-6 scholarly-border rounded-2xl bg-accent/[0.02] space-y-6">
              <h4 className="text-xl font-sans text-fg font-semibold">Authority Protocol</h4>
              <p className="text-sm font-sans text-muted leading-relaxed font-semibold">
                All datasets are verified through the Global Reef Audit Protocol and stored in the decentralized biogenic ledger.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Dataset Detail Modal */}
      <AnimatePresence>
        {selectedDataset && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-5 md:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDataset(null)}
              className="absolute inset-0 bg-fg/80 backdrop-blur-xl"
            />
            <motion.div 
              layoutId={selectedDataset.id}
              className="relative bg-surface w-full max-w-4xl rounded-3xl p-5 md:p-8 scholarly-border shadow-2xl space-y-5 md:space-y-6 overflow-y-auto max-h-[90vh] custom-scrollbar"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <span className="text-xs text-muted">{selectedDataset.id}</span>
                  <h2 className="text-3xl md:text-5xl font-serif text-fg tracking-tighter">{selectedDataset.title}</h2>
                </div>
                <button 
                  onClick={() => setSelectedDataset(null)}
                  className="p-2 hover:bg-fg/5 rounded-full text-muted"
                >
                  <Zap size={24} className="rotate-45" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                <div className="space-y-2">
                  <span className="block text-xs text-muted">Source Authority</span>
                  <span className="block font-sans text-xl font-semibold">{selectedDataset.source}</span>
                </div>
                <div className="space-y-2">
                  <span className="block text-xs text-muted">Trust Status</span>
                  <span className="block font-sans text-xl text-positive font-semibold">{selectedDataset.status}</span>
                </div>
                <div className="space-y-2">
                  <span className="block text-xs text-muted">Data Type</span>
                  <span className="block font-sans text-xl font-semibold">{selectedDataset.type}</span>
                </div>
              </div>

              <div className="space-y-5 md:space-y-6">
                <div className="p-5 md:p-6 bg-accent/[0.02] rounded-2xl scholarly-border space-y-4">
                  <div className="flex items-center gap-4 text-muted">
                    <Info size={16} />
                    <span className="text-xs">Description & Methodology</span>
                  </div>
                  <div className="space-y-6">
                    <p className="text-muted font-sans leading-relaxed font-semibold">
                      {selectedDataset.description}
                    </p>
                    <div className="pt-4 border-t border-line">
                      <p className="text-xs text-muted mb-2">Methodology</p>
                      <p className="text-muted font-sans leading-relaxed text-sm font-semibold">
                        {selectedDataset.methodology}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Nutrient Estimation Section for Effluent Dataset */}
                {selectedDataset.id === 'eff-03' && (
                  <div className="p-5 md:p-6 bg-positive/5 rounded-2xl border border-positive/10 space-y-4">
                    <div className="flex items-center gap-4 text-positive">
                      <Leaf size={16} />
                      <span className="text-xs">Systemic Impact Estimation</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-1">
                        <span className="block text-xs text-muted">Est. Carbon Footprint</span>
                        <span className="block text-2xl font-sans text-positive font-semibold">
                          {calculateCarbonFootprint(selectedDataset.preview)} kg CO2e
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="block text-xs text-muted">Est. Water Usage</span>
                        <span className="block text-2xl font-sans text-positive font-semibold">
                          {calculateWaterUsage(selectedDataset.preview)} L
                        </span>
                      </div>
                    </div>
                    <p className="text-xs font-sans text-muted font-semibold">
                      *Estimations based on nitrate and phosphate concentrations in urban metabolism audits.
                    </p>
                  </div>
                )}

                {/* Data Preview */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4 text-muted">
                    <Database size={16} />
                    <span className="text-xs">Data Preview (First 3 Rows)</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-line">
                          {Object.keys(selectedDataset.preview[0]).map(key => (
                            <th key={key} className="py-4 px-4 text-muted">{key}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {selectedDataset.preview.map((row: any, i: number) => (
                          <tr key={i} className="border-b border-line">
                            {Object.values(row).map((val: any, j: number) => (
                              <td key={j} className="py-4 px-4 text-muted">{val}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Related Metrics */}
                <div className="space-y-5 md:space-y-6">
                  <div className="flex items-center gap-4 text-muted">
                    <Zap size={16} />
                    <span className="text-xs">Related System Metrics</span>
                  </div>
                  <div className="flex flex-wrap gap-8 lg:gap-10 justify-center md:justify-start">
                    {selectedDataset.relatedMetrics.map((metricLabel: string) => {
                      const metric = findMetricByLabel(metricLabel);
                      if (!metric) return null;

                      // Filter based on visibleGlyphTypes
                      const isMeasured = metric.confidence === DataConfidence.MEASURED;
                      const isModeled = metric.confidence === DataConfidence.MODELED;
                      const isInferred = metric.confidence === DataConfidence.INFERRED;
                      const isHighStress = metric.stress > 0.7;

                      const isVisible = 
                        (isMeasured && visibleGlyphTypes.includes('measured')) ||
                        (isModeled && visibleGlyphTypes.includes('modeled')) ||
                        (isInferred && visibleGlyphTypes.includes('inferred')) ||
                        (isHighStress && visibleGlyphTypes.includes('stress'));

                      if (!isVisible) return null;

                      return (
                        <div key={metricLabel} className="flex flex-col items-center gap-6 group/glyph">
                          <MetricGlyph 
                            metric={metric} 
                            size={72} 
                            onFocus={() => onMetricFocus(metric)}
                          />
                          <div className="flex items-center gap-2 opacity-40 group-hover/glyph:opacity-100 transition-opacity">
                            <span className="text-xs text-accent">{metricLabel}</span>
                            <ArrowRight size={10} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-8 border-t border-line">
                <button 
                  onClick={() => handleDownload(selectedDataset.id)}
                  className="flex-1 py-4 bg-accent text-surface rounded-xl text-xs hover:bg-accent/90 transition-colors flex items-center justify-center gap-3"
                >
                  <Download size={16} />
                  Download CSV
                </button>
                <button className="px-8 py-4 border border-line text-accent rounded-xl text-xs hover:bg-fg/5 transition-colors">
                  View Raw
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Download Confirmation Dialog */}
      <AnimatePresence>
        {showDownloadConfirm && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-5 md:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDownloadConfirm(null)}
              className="absolute inset-0 bg-fg/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-surface p-5 md:p-8 rounded-2xl scholarly-border shadow-2xl max-w-md w-full space-y-5 md:space-y-6"
            >
              <div className="flex items-center gap-4 text-warning">
                <AlertCircle size={32} />
                <h3 className="text-2xl font-sans font-semibold">Confirm Download</h3>
              </div>
              <p className="text-muted font-sans leading-relaxed font-semibold">
                You are about to initiate a systemic audit download for dataset <span className="text-accent font-bold">{showDownloadConfirm}</span>. This action will be recorded in the biogenic ledger.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={confirmDownload}
                  className="flex-1 py-4 bg-accent text-surface rounded-xl text-xs hover:bg-accent/90 transition-colors flex items-center justify-center gap-3"
                >
                  <CheckCircle2 size={16} />
                  Confirm
                </button>
                <button 
                  onClick={() => setShowDownloadConfirm(null)}
                  className="flex-1 py-4 border border-line text-accent rounded-xl text-xs hover:bg-fg/5 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

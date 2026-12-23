import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Settings, 
  Layers, 
  BarChart3, 
  FileText, 
  Share2, 
  Maximize2, 
  Minimize2,
  MapPin,
  ChevronRight,
  ChevronLeft,
  Globe,
  Database,
  Info,
  X,
  LayoutGrid,
  Hash,
  Check
} from 'lucide-react';
import { MapController } from '../../../services/surface/MapController.ts';
import { AIEngine } from '../../../services/surface/AIEngine.ts';
import { ChartGenerator } from '../../../services/surface/ChartGenerator.ts';
import { AnalysisResults, GeoJSONFeature, Dataset } from '../../../services/surface/types.ts';
import { SURFACE_DATASETS } from './constants.ts';

import { SurfaceDashboard } from './SurfaceDashboard.tsx';
import { IntelligenceReport } from './IntelligenceReport.tsx';

export const Surface: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [activeTab, setActiveTab] = useState<'map' | 'data' | 'insights'>('map');
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<{ feature: GeoJSONFeature; index: number } | null>(null);
  
  const [isSelectionPanelOpen, setIsSelectionPanelOpen] = useState(false);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [isSelectingAll, setIsSelectingAll] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapControllerRef = useRef<MapController | null>(null);
  const aiEngineRef = useRef<AIEngine | null>(null);
  const chartGeneratorRef = useRef<ChartGenerator | null>(null);

  useEffect(() => {
    if (!mapControllerRef.current && mapContainerRef.current) {
      const controller = new MapController();
      controller.initialize('surface-map-container');
      mapControllerRef.current = controller;
    }
    
    if (!aiEngineRef.current) aiEngineRef.current = new AIEngine();
    if (!chartGeneratorRef.current) chartGeneratorRef.current = new ChartGenerator();

    return () => {
      if (mapControllerRef.current) {
        mapControllerRef.current.remove();
        mapControllerRef.current = null;
      }
    };
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || !aiEngineRef.current) return;

    setIsAnalyzing(true);
    try {
      const analysisResults = await aiEngineRef.current.processQuery(query);
      setResults(analysisResults);
      
      if (mapControllerRef.current && analysisResults.layers) {
        mapControllerRef.current.visualize(analysisResults, (feature, index) => {
          setSelectedFeature({ feature, index });
        });
      }
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleMetric = (id: string) => {
    setSelectedMetrics(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (isSelectingAll) {
      setSelectedMetrics([]);
    } else {
      setSelectedMetrics(SURFACE_DATASETS.map(d => d.id));
    }
    setIsSelectingAll(!isSelectingAll);
  };

  const generateDashboardFromSelection = () => {
    if (selectedMetrics.length === 0) return;
    setIsDashboardOpen(true);
    setIsSelectionPanelOpen(false);
  };

  const getActiveDashboardTopics = () => {
    if (selectedMetrics.length > 0) {
      return SURFACE_DATASETS.filter(d => selectedMetrics.includes(d.id));
    }
    return results?.datasets.map(ds => ({ id: ds.id, name: ds.name })) || [];
  };

  return (
    <div className="flex h-full w-full bg-surface text-fg overflow-hidden font-sans">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 320 : 0 }}
        className="relative flex flex-col border-r border-line bg-surface/80 backdrop-blur-xl z-20"
      >
        <div className="p-6 flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-positive to-data flex items-center justify-center shadow-lg ">
                <Globe className="text-fg" size={24} />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-fg to-line">
                  THE SURFACE
                </h1>
                <span className="text-xs text-positive">
                  AI Mapping Engine
                </span>
              </div>
            </div>
          </div>

          {/* New Sidebar Navigation Buttons */}
          <div className="grid grid-cols-2 gap-2 mb-8">
            <button className="flex items-center justify-center gap-2 px-4 py-3 bg-surface border border-line rounded-2xl text-xs font-bold text-muted hover:text-fg hover:bg-raised transition-all group">
              <Hash size={14} className="group-hover:text-positive transition-colors" />
              TOPIC
            </button>
            <button 
              onClick={() => setIsSelectionPanelOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-surface border border-line rounded-2xl text-xs font-bold text-muted hover:text-fg hover:bg-raised transition-all group"
            >
              <LayoutGrid size={14} className="group-hover:text-positive transition-colors" />
              DASHBOARD
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto custom-scrollbar pr-2">
            <div>
              <label className="text-xs text-muted mb-2 block">
                Spatial Intelligence Query
              </label>
              <form onSubmit={handleSearch} className="relative">
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Analyze flood risk in Miami..."
                  className="w-full h-32 bg-surface/50 border border-line rounded-2xl p-4 text-sm focus:ring-2 focus:ring-positive/50 focus:border-positive transition-all resize-none placeholder:text-muted"
                />
                <button 
                  type="submit"
                  disabled={isAnalyzing}
                  className="absolute bottom-3 right-3 p-2 bg-positive hover:bg-positive text-fg rounded-xl transition-colors shadow-lg  disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <div className="w-5 h-5 border-2 border-line border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Search size={20} />
                  )}
                </button>
              </form>
            </div>

            {results && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="p-4 rounded-2xl bg-surface/50 border border-line">
                  <h3 className="text-xs font-bold text-positive mb-2 flex items-center gap-2">
                    <Info size={14} />
                    Interpretation
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">
                    "{results.interpretation?.intent}"
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs text-muted block">
                      Relevant Datasets
                    </label>
                    <button 
                      onClick={() => {
                        setSelectedMetrics([]);
                        setIsDashboardOpen(true);
                      }}
                      className="text-xs font-bold text-positive hover:text-positive transition-colors flex items-center gap-1"
                    >
                      <Maximize2 size={10} />
                      Dashboard
                    </button>
                  </div>
                  {results.datasets.map((ds) => (
                    <div key={ds.id} className="p-3 rounded-xl bg-surface/30 border border-line/50 hover:border-positive/30 transition-colors group cursor-pointer">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-bold text-fg group-hover:text-positive transition-colors">{ds.name}</span>
                        <span className="text-xs font-mono text-positive">{(ds.relevance_score! * 100).toFixed(0)}%</span>
                      </div>
                      <p className="text-xs text-muted line-clamp-2">{ds.description}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          <div className="mt-auto pt-6 border-t border-line flex items-center justify-between">
            <button className="p-2 hover:bg-raised rounded-lg transition-colors text-muted hover:text-fg">
              <Settings size={20} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-positive" />
              <span className="text-xs text-muted">Engine Online</span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-surface border border-line rounded-full flex items-center justify-center text-muted hover:text-fg z-30 shadow-xl"
        >
          {isSidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col overflow-hidden">
        {/* Map Container */}
        <div 
          id="surface-map-container" 
          ref={mapContainerRef}
          className="absolute inset-0 z-0"
        />

        {/* Overlay UI */}
        <div className="absolute inset-0 pointer-events-none z-10 flex flex-col">
          {/* Top Bar */}
          <div className="p-6 flex justify-between items-start">
            <div className="flex gap-2 pointer-events-auto">
              <div className="bg-surface/80 backdrop-blur-md border border-line rounded-2xl p-1 flex gap-1 shadow-2xl">
                <button 
                  onClick={() => setActiveTab('map')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'map' ? 'bg-positive text-fg' : 'hover:bg-raised text-muted'}`}
                >
                  <Layers size={14} />
                  Spatial
                </button>
                <button 
                  onClick={() => setActiveTab('data')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'data' ? 'bg-positive text-fg' : 'hover:bg-raised text-muted'}`}
                >
                  <Database size={14} />
                  Catalog
                </button>
                <button 
                  onClick={() => setActiveTab('insights')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'insights' ? 'bg-positive text-fg' : 'hover:bg-raised text-muted'}`}
                >
                  <BarChart3 size={14} />
                  Intelligence
                </button>
              </div>
            </div>

            <div className="flex gap-2 pointer-events-auto">
              <button className="w-10 h-10 bg-surface/80 backdrop-blur-md border border-line rounded-xl flex items-center justify-center text-muted hover:text-fg shadow-2xl transition-all">
                <Share2 size={18} />
              </button>
              <button className="w-10 h-10 bg-surface/80 backdrop-blur-md border border-line rounded-xl flex items-center justify-center text-muted hover:text-fg shadow-2xl transition-all">
                <FileText size={18} />
              </button>
            </div>
          </div>

          {/* Feature Insight Modal (Marker Click) */}
          <AnimatePresence>
            {selectedFeature && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute right-6 top-24 w-80 bg-surface/90 backdrop-blur-xl border border-line rounded-3xl p-6 pointer-events-auto shadow-2xl"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-positive/10 rounded-lg">
                    <MapPin size={18} className="text-positive" />
                  </div>
                  <button onClick={() => setSelectedFeature(null)} className="text-muted hover:text-fg">
                    <X size={18} />
                  </button>
                </div>
                <h3 className="text-lg font-bold text-fg mb-2">
                  {selectedFeature.feature.properties?.name || 'Location Insight'}
                </h3>
                <p className="text-sm text-muted leading-relaxed mb-6">
                  {selectedFeature.feature.properties?.description || 'Detailed environmental analysis for this specific coordinate.'}
                </p>
                <div className="space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted">Confidence</span>
                    <span className="text-positive font-mono">98.2%</span>
                  </div>
                  <div className="w-full h-1 bg-raised rounded-full overflow-hidden">
                    <div className="w-[98%] h-full bg-positive" />
                  </div>
                </div>
                <button className="w-full mt-6 py-3 bg-raised hover:bg-raised text-fg rounded-xl text-xs font-bold transition-all">
                  View Full Data
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Insights Panel */}
          <AnimatePresence>
            {results && results.insights && (
              <motion.div 
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                className="mt-auto p-6 pointer-events-auto"
              >
                <div className="max-w-4xl mx-auto bg-surface/80 backdrop-blur-xl border border-line rounded-3xl p-6 shadow-2xl">
                  <div className="flex gap-8">
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-2">
                        <h2 className="text-lg font-bold text-fg">Analysis Summary</h2>
                        <button 
                          onClick={() => setIsReportOpen(true)}
                          className="text-xs font-bold text-positive hover:text-positive transition-colors flex items-center gap-2"
                        >
                          <FileText size={14} />
                          Full Report
                        </button>
                      </div>
                      <p className="text-sm text-muted leading-relaxed">
                        {results.insights.summary}
                      </p>
                    </div>
                    <div className="w-64 border-l border-line pl-8">
                      <h3 className="text-xs text-positive mb-3">Key Indicators</h3>
                      <div className="space-y-3">
                        {results.insights.key_points.slice(0, 3).map((point, i) => (
                          <div key={i} className="flex gap-3 items-start">
                            <div className="w-1 h-1 rounded-full bg-positive mt-1.5 shrink-0" />
                            <p className="text-xs text-muted leading-tight">{point}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Selection Panel Modal */}
      <AnimatePresence>
        {isSelectionPanelOpen && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-5 md:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSelectionPanelOpen(false)}
              className="absolute inset-0 bg-surface/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-surface w-full max-w-2xl rounded-3xl border border-line shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-5 md:p-6 border-b border-line flex justify-between items-center bg-surface/50">
                <div>
                  <h2 className="text-2xl font-bold text-fg">Select Dashboard Metrics</h2>
                  <p className="text-xs text-muted mt-1">Choose layers for comprehensive analysis</p>
                </div>
                <button onClick={() => setIsSelectionPanelOpen(false)} className="p-2 hover:bg-raised rounded-full text-muted transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 md:p-6 custom-scrollbar">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-xs font-bold text-muted">
                    Available Datasets ({SURFACE_DATASETS.length})
                  </span>
                  <button 
                    onClick={handleSelectAll}
                    className="text-xs font-bold text-positive hover:text-positive transition-colors flex items-center gap-2"
                  >
                    {isSelectingAll ? 'Deselect All' : 'Select All'}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {SURFACE_DATASETS.map((metric) => (
                    <button
                      key={metric.id}
                      onClick={() => toggleMetric(metric.id)}
                      className={`p-4 rounded-2xl border transition-all flex items-center justify-between text-left group ${
                        selectedMetrics.includes(metric.id)
                          ? 'bg-positive/10 border-positive/50'
                          : 'bg-surface/50 border-line hover:border-line'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all ${
                          selectedMetrics.includes(metric.id)
                            ? 'bg-positive border-positive text-fg'
                            : 'border-line bg-raised'
                        }`}>
                          {selectedMetrics.includes(metric.id) && <Check size={14} strokeWidth={3} />}
                        </div>
                        <div>
                          <p className={`text-sm font-bold transition-colors ${selectedMetrics.includes(metric.id) ? 'text-positive' : 'text-fg'}`}>
                            {metric.name}
                          </p>
                          <p className="text-xs text-muted line-clamp-1">{metric.description}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {metric.tags.slice(0, 2).map((tag, i) => (
                          <span key={i} className="px-2 py-0.5 bg-raised rounded text-xs text-muted">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 md:p-6 bg-surface border-t border-line flex items-center justify-between">
                <p className="text-xs text-muted">
                  <span className="text-fg font-bold">{selectedMetrics.length}</span> metrics selected for generation
                </p>
                <button 
                  disabled={selectedMetrics.length === 0}
                  onClick={generateDashboardFromSelection}
                  className="px-8 py-3 bg-positive hover:bg-positive disabled:opacity-50 disabled:hover:bg-positive text-fg rounded-2xl text-sm font-bold transition-all shadow-lg "
                >
                  Generate Dashboard
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {isDashboardOpen && (
          <SurfaceDashboard 
            location={results?.interpretation?.location || 'Global Selection'}
            topics={getActiveDashboardTopics()}
            onClose={() => setIsDashboardOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isReportOpen && results && (
          <IntelligenceReport 
            results={results}
            onClose={() => setIsReportOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

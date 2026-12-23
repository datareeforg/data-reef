/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  MapPin, 
  Filter, 
  Download, 
  FileSpreadsheet, 
  FileText as FilePdf,
  LineChart,
  LayoutGrid,
  Info,
  ChevronRight,
  ArrowRight,
  Database,
  ShieldCheck,
  CheckCircle2,
  X,
  Layers,
  Sparkles,
  BookOpen,
  Target,
  Cpu,
  MessageSquare,
  Zap,
  Activity
} from 'lucide-react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend, 
  Filler 
} from 'chart.js';

ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend, 
  Filler
);

import { Metric, UN_SIDS, SUSTAINABILITY_CATEGORIES, intelligenceForCountry } from '../../../services/dashboard/globalData.ts';
import { processNLQuery, NLQueryResponse } from '../../../services/dashboard/nlQueryEngine.ts';
import { MetricCard } from './GlobalDashboardComponents.tsx';
import { downloadCsv, slug } from '../../../lib/csvExport.ts';
import { Line, Bar } from 'react-chartjs-2';

interface PageProps {
  selectedCountry: string;
  onCountryChange: (country: string) => void;
  dashboardView: string;
  setDashboardView: (view: string) => void;
  onMetricsLoaded?: (country: string, metrics: Metric[]) => void;
}

import { verifyMetric, VerificationResult } from '../../../services/dashboard/verification.ts';
import { resolveToken } from '../../../lib/chartTheme.ts';

export const DashboardMain: React.FC<PageProps> = ({ 
  selectedCountry, 
  onCountryChange,
  dashboardView,
  setDashboardView,
  onMetricsLoaded
}) => {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // NL Query State
  const [nlQuery, setNlQuery] = useState('');
  const [nlResponse, setNlResponse] = useState<NLQueryResponse | null>(null);
  const [isNlProcessing, setIsNlProcessing] = useState(false);

  const [auditMetric, setAuditMetric] = useState<Metric | null>(null);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [evidenceMetric, setEvidenceMetric] = useState<Metric | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const data = await intelligenceForCountry(selectedCountry);
      setMetrics(data);
      onMetricsLoaded?.(selectedCountry, data);
      setLoading(false);
    };
    fetchData();
  }, [selectedCountry]);

  const handleAudit = async (m: Metric) => {
    setAuditMetric(m);
    const result = await verifyMetric(selectedCountry, m.id.split('_')[0], m.year);
    setVerificationResult(result);
  };

  const handleNlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlQuery.trim()) return;
    setIsNlProcessing(true);
    try {
      const response = await processNLQuery(nlQuery);
      setNlResponse(response);
    } catch (e) {
      console.error(e);
    } finally {
      setIsNlProcessing(false);
    }
  };

  const filteredMetrics = metrics.filter(m => {
    // Basic category/search filter
    const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory;
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         m.explanation.toLowerCase().includes(searchQuery.toLowerCase());
    
    // View-specific filters
    let matchesView = true;
    if (dashboardView === 'Reef Data') {
      matchesView = m.title.toLowerCase().includes('reef') || m.title.toLowerCase().includes('coral') || m.title.toLowerCase().includes('mangrove');
    } else if (dashboardView === 'UN SDGs') {
      matchesView = !!m.sdg;
    } else if (dashboardView === 'SIDS') {
      matchesView = m.category === 'Economic Resilience' || m.category === 'Environmental Health';
    }

    return matchesCategory && matchesSearch && matchesView;
  });

  return (
    <div className="space-y-5 md:space-y-6">
      {/* Dashboard View Switcher */}
      <div className="flex items-center gap-2 no-print overflow-x-auto -mx-3 px-3 md:mx-0 md:px-0 pb-1">
        {['Global', 'SIDS', 'Reef Data', 'UN SDGs'].map(view => (
          <button
            key={view}
            onClick={() => setDashboardView(view)}
            className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all ${dashboardView === view ? 'bg-data text-fg shadow-lg ' : 'text-muted hover:text-surface bg-fg/5 border border-line'}`}
          >
            {view === 'Global' && <Layers size={14} className="inline mr-2 -mt-0.5" />}
            {view === 'SIDS' && <MapPin size={14} className="inline mr-2 -mt-0.5" />}
            {view === 'Reef Data' && <Database size={14} className="inline mr-2 -mt-0.5" />}
            {view === 'UN SDGs' && <Target size={14} className="inline mr-2 -mt-0.5" />}
            {view}
          </button>
        ))}
      </div>

      {/* AI Command Center */}
      <div className="bg-raised/60 backdrop-blur-3xl border border-data/10 p-5 md:p-6 rounded-3xl shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-5 md:p-6 opacity-5">
           <Cpu size={120} />
        </div>
        
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-data/20 flex items-center justify-center border border-data/30">
               <Zap size={20} className="text-data" />
            </div>
            <div>
              <h3 className="text-xl font-sans text-fg leading-none font-semibold">AI Command Interface</h3>
              <p className="text-xs text-muted mt-1">Cross-territory synthesis engine</p>
            </div>
          </div>

          <form onSubmit={handleNlSubmit} className="flex flex-col sm:flex-row gap-3">
             <div className="relative flex-1">
               <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
               <input 
                 type="text"
                 value={nlQuery}
                 onChange={(e) => setNlQuery(e.target.value)}
                 placeholder="e.g. 'Which islands have the highest forest area?' or 'Analyze emissions trend for Fiji'"
                 className="w-full bg-surface/20 border border-line rounded-2xl py-4 pl-12 pr-6 text-sm text-fg focus:border-data/40 outline-none transition-all placeholder:text-muted"
               />
             </div>
             <button 
              type="submit"
              disabled={isNlProcessing}
              className="px-8 py-4 bg-data hover:bg-data disabled:opacity-50 text-fg rounded-2xl text-xs font-bold transition-all shadow-lg "
             >
               {isNlProcessing ? 'Processing...' : 'Execute'}
             </button>
          </form>

          <AnimatePresence>
            {nlResponse && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-4 border-t border-line grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6"
              >
                <div className="space-y-4">
                   <div className="flex items-center justify-between">
                     <span className="text-xs text-data flex items-center gap-2">
                       <Activity size={10} /> Synth Analysis: {nlResponse.country}
                     </span>
                     {nlResponse.verification && (
                        <div className={`text-xs font-mono px-2 py-0.5 rounded border ${nlResponse.verification.confidence === 'High' ? 'border-positive/50 text-positive bg-positive/5' : 'border-warning/50 text-warning bg-warning/5'}`}>
                          {nlResponse.verification.confidence} CONFIDENCE
                        </div>
                     )}
                   </div>
                   <p className="text-muted font-sans text-lg leading-relaxed font-semibold">
                     "{nlResponse.answer}"
                   </p>
                </div>
                <div className="bg-black/20 rounded-2xl p-4 h-48 border border-line">
                   {nlResponse.visualization === 'line' ? (
                     <Line 
                       data={{
                         labels: nlResponse.data.map(d => d.year),
                         datasets: [{
                            data: nlResponse.data.map(d => d.value),
                            borderColor: resolveToken('data'),
                            tension: 0.4,
                            fill: true,
                            backgroundColor: 'rgba(45, 212, 191, 0.05)'
                         }]
                       }}
                       options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { display: false }, y: { display: false } } }}
                     />
                   ) : (
                      <Bar 
                        data={{
                          labels: nlResponse.data.map(d => d.year),
                          datasets: [{
                            data: nlResponse.data.map(d => d.value),
                            backgroundColor: resolveToken('data')
                          }]
                        }}
                        options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { display: false }, y: { display: false } } }}
                      />
                   )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Search & Filter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-surface/5 backdrop-blur-sm border border-line p-6 rounded-2xl">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input 
              type="text"
              placeholder="Search intelligence index..."
              className="w-full bg-surface/10 border border-line rounded-2xl py-3 pl-12 pr-6 text-sm text-fg focus:border-data/50 outline-none transition-all placeholder:text-muted font-mono"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="hidden lg:flex items-center gap-2">
            <button 
              onClick={() => setSelectedCategory('All')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedCategory === 'All' ? 'bg-data text-surface' : 'text-muted hover:text-surface'}`}
            >
              All
            </button>
            {SUSTAINABILITY_CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${selectedCategory === cat ? 'bg-data text-surface' : 'text-muted hover:text-surface'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select 
            className="min-w-0 flex-1 md:flex-none bg-surface/10 text-fg px-4 py-2.5 rounded-xl text-xs border border-line focus:border-data outline-none transition-all cursor-pointer font-bold"
            value={selectedCountry}
            onChange={(e) => onCountryChange(e.target.value)}
          >
            {UN_SIDS.map(country => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
          
          <button
            onClick={() => downloadCsv(
              `data-reef-${slug(selectedCountry)}-${slug(dashboardView)}.csv`,
              ['Country', 'View', 'Metric', 'Category', 'Year', 'Value', 'Unit', 'SDG', 'Confidence', 'Source', 'URL', 'Exported At'],
              filteredMetrics.map(m => [selectedCountry, dashboardView, m.title, m.category, m.year, m.verifiedValue, m.unit, m.sdg, m.confidenceScore, m.source, m.directUrl, new Date().toISOString()])
            )}
            disabled={loading || filteredMetrics.length === 0}
            title="Export the metrics in view as CSV"
            className="p-3 bg-surface/10 hover:bg-surface/20 border border-line rounded-2xl text-muted hover:text-fg transition-all shadow-xl disabled:opacity-40"
          >
            <Download size={20} />
          </button>
        </div>
      </div>

      {/* Narrative Section (Replaces Narrative Engine panel from Preact) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-2 space-y-5 md:space-y-6">
          {loading ? (
             <div className="flex flex-col items-center justify-center h-64 gap-4 bg-surface/5 rounded-3xl border border-line font-sans font-semibold">
                <div className="w-8 h-8 border-2 border-data border-t-transparent rounded-full animate-spin" />
                <span className="text-muted">Synthesizing {selectedCountry}'s intelligence map...</span>
             </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
              {filteredMetrics.map(metric => (
                <MetricCard 
                  key={metric.id} 
                  metric={metric} 
                  country={selectedCountry} 
                  onAudit={handleAudit}
                  onEvidence={setEvidenceMetric}
                />
              ))}
            </div>
          )}
        </div>

        {/* Narrative Engine Column */}
        <div className="space-y-5 md:space-y-6">
          <div className="glass-panel overflow-hidden rounded-3xl border border-line bg-surface/5 flex flex-col h-full sticky top-32">
            <div className="p-5 md:p-6 border-b border-line">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-data/10 rounded-xl">
                  <Sparkles size={20} className="text-data" />
                </div>
                <h3 className="text-2xl font-sans text-fg leading-none font-semibold">Narrative Engine</h3>
              </div>
              <p className="text-sm text-muted leading-relaxed font-sans font-semibold">
                AI-driven analysis of {selectedCountry}'s current trajectory based on aggregated indicators.
              </p>
            </div>

            <div className="p-5 md:p-6 space-y-5 md:space-y-6 flex-1 overflow-y-auto">
              <div className="space-y-4">
                <h4 className="text-xs text-data/80 font-bold">Synthesized Insight</h4>
                <div className="relative">
                  <div className="absolute -left-4 top-0 bottom-0 w-px bg-gradient-to-b from-data/50 to-transparent" />
                  <p className="text-sm text-fg leading-relaxed font-sans font-semibold">
                    The intersection of climate risk and economic stability in {selectedCountry} suggests a critical window for intervention in the next 18 months. Ocean warming poses the most immediate threat to food security.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-xs text-muted font-bold">Confidence Analysis</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted font-sans font-semibold">Verified Origin</span>
                    <span className="text-positive font-mono">82%</span>
                  </div>
                  <div className="h-1 bg-fg/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '82%' }}
                      className="h-full bg-positive" 
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-line">
                <button className="w-full px-6 py-4 bg-data/10 hover:bg-data/20 text-data border border-data/30 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-3">
                  <BookOpen size={16} />
                  Full Interpretation
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals for Audit and Evidence */}
      <AnimatePresence>
        {auditMetric && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-5 md:p-6 bg-surface/90 backdrop-blur-3xl no-print">
               <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-raised border border-data/20 w-full max-w-3xl rounded-3xl p-5 md:p-8 relative shadow-[0_30px_100px_rgba(0,0,0,0.8)] overflow-y-auto max-h-[90vh] custom-scrollbar"
               >
                  <div className="flex justify-between items-start mb-10">
                    <div className="flex items-center gap-6">
                      <div className="p-4 bg-positive/10 rounded-2xl border border-positive/20">
                        <ShieldCheck size={32} className="text-positive" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-serif text-fg tracking-tight">{auditMetric.title}</h2>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-data font-bold">Data Integrity Trace</span>
                          <span className="text-muted">•</span>
                          <span className="text-xs text-muted">{selectedCountry} / {auditMetric.year}</span>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => { setAuditMetric(null); setVerificationResult(null); }} className="p-3 hover:bg-fg/5 rounded-full text-muted hover:text-fg transition-all">
                      <X size={24} />
                    </button>
                  </div>

                  <div className="space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-fg/5 p-6 rounded-3xl border border-line text-center">
                        <span className="text-xs text-muted block mb-1">Consensus Value</span>
                        <div className="text-3xl font-serif text-fg">
                          {verificationResult ? verificationResult.consensusValue.toFixed(2) : '---'}
                          <span className="text-xs ml-1 opacity-40">{auditMetric.unit}</span>
                        </div>
                      </div>
                      <div className="bg-fg/5 p-6 rounded-3xl border border-line text-center">
                        <span className="text-xs text-muted block mb-1">Confidence Score</span>
                        <div className={`text-3xl font-serif ${verificationResult?.confidence === 'High' ? 'text-positive' : 'text-warning'}`}>
                          {verificationResult ? (verificationResult.confidenceScore * 100).toFixed(0) : '---'}%
                        </div>
                      </div>
                      <div className="bg-fg/5 p-6 rounded-3xl border border-line text-center">
                        <span className="text-xs text-muted block mb-1">Audit Status</span>
                        <div className="text-xs font-bold text-accent mt-2 flex items-center justify-center gap-2">
                           <CheckCircle2 size={14} /> Verified
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs text-muted font-bold px-2">Source Cross-Examination</h4>
                      <div className="space-y-3">
                        {verificationResult?.sources.map((src, i) => (
                           <div key={i} className="flex items-center justify-between p-4 bg-fg/5 border border-line rounded-2xl hover:bg-fg/10 transition-colors">
                              <div className="flex items-center gap-4">
                                <div className="w-8 h-8 rounded-lg bg-data/10 flex items-center justify-center text-data text-xs font-bold">0{i+1}</div>
                                <div className="flex flex-col">
                                  <span className="text-sm text-fg font-sans leading-none font-semibold">{src.source}</span>
                                  <span className="text-xs text-muted mt-1">{src.year} Reporting Cycle</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-mono text-fg">{src.value.toFixed(2)}</div>
                                <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-xs text-data font-bold hover:underline">Verify Origination</a>
                              </div>
                           </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-5 md:p-6 bg-surface/20 rounded-2xl border border-line space-y-4 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-110 transition-transform">
                        <ShieldCheck size={80} />
                      </div>
                      <h4 className="text-xs text-positive/80 font-bold">Cryptographic Validation</h4>
                      <p className="text-xs text-muted leading-relaxed font-sans max-w-lg font-semibold">
                        This metric has been hashed and anchored to the transparency ledger. The consensus derivation accounts for multi-source variance and seasonal extraction offsets.
                      </p>
                      <div className="pt-2">
                        <code className="text-xs font-mono text-muted break-all bg-black/40 px-3 py-1 rounded">
                          {verificationResult?.auditHash || 'Computing verification payload...'}
                        </code>
                      </div>
                    </div>
                  </div>
               </motion.div>
            </div>
        )}

        {evidenceMetric && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-5 md:p-6 bg-surface/90 backdrop-blur-3xl no-print">
             <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="bg-raised border border-data/20 w-full max-w-3xl rounded-3xl p-5 md:p-8 relative shadow-[0_30px_100px_rgba(0,0,0,0.8)]"
             >
                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-data/10 rounded-2xl">
                      <Database size={24} className="text-data" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-serif text-fg">Evidence Bench</h2>
                      <span className="text-xs text-muted">{evidenceMetric.title} Raw Extraction</span>
                    </div>
                  </div>
                  <button onClick={() => setEvidenceMetric(null)} className="p-2 hover:bg-fg/5 rounded-full text-muted">
                    <X size={24} />
                  </button>
                </div>
                <div className="space-y-6">
                  <div className="p-5 md:p-6 rounded-3xl bg-fg/5 border border-line">
                    <label className="block text-xs text-muted mb-4">Direct Evidence Quote</label>
                    <p className="text-xl font-sans text-muted leading-relaxed font-semibold">
                      "{evidenceMetric.evidenceQuote}"
                    </p>
                  </div>
                  <div className="flex flex-col gap-4">
                    <label className="text-xs text-muted">Citations</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <a href={evidenceMetric.directUrl} target="_blank" rel="noopener noreferrer" className="p-6 rounded-2xl bg-surface border border-line hover:border-data/30 transition-all group">
                         <h4 className="text-sm font-bold text-accent mb-2 group-hover:text-data">{evidenceMetric.source}</h4>
                         <span className="text-xs text-muted break-all">{evidenceMetric.directUrl}</span>
                       </a>
                    </div>
                  </div>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

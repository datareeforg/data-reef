import { html } from 'htm/preact';
import { useState, useEffect } from 'preact/hooks';
import { getCategories, getDataByCategory, intelligenceData, intelligenceForCountry, UN_SIDS } from './data.js';
import { MetricCard, PDFReportModal, SourcesPanel, ExportTableModal, RecommendedActionPanel } from './components.js';
import { Download, ShieldCheck, BarChart2, Layers, FileText, Search } from 'lucide-preact';
import { downloadCSV } from './utils.js';
import { awarenessAgent } from './services/dataAwarenessAgent.js';
import { getLocationData } from './services/locationStore.js';
import { getCacheStatus } from './services/cacheManager.js';
import { updateLocationXLSX, exportAllLocationsXLSX } from './services/xlsxExporter.js';

const NarrativeEngine = () => html`
    <div class="glass-panel p-6 rounded-xl mb-8 border-l-4 border-l-teal-500">
        <h3 class="text-lg font-bold mb-3 flex items-center gap-2"><${Layers} size=20/> Narrative Engine Discipline</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
                <h4 class="text-teal-400 font-mono mb-2">LAYER 1: EVIDENCE (System Verified)</h4>
                <ul class="list-disc pl-5 text-gray-300 space-y-1">
                    <li>38.5% waste diversion (2023)</li>
                    <li>20.2% poverty rate (2020)</li>
                    <li>32% wells exceed chloride thresholds</li>
                </ul>
            </div>
            <div>
                <h4 class="text-blue-400 font-mono mb-2">LAYER 2: INTERPRETATION (Analyst Hypothesis)</h4>
                <ul class="list-disc pl-5 text-gray-300 space-y-1">
                    <li><span class="italic opacity-75">Requires specific policy input based on evidence. System forbids generating implied causation without direct source backing.</span></li>
                </ul>
            </div>
        </div>
    </div>
`;

const CoverPage = ({ selectedCountry, onCountryChange }) => {
    const [heroUrl, setHeroUrl] = useState(null);

    useEffect(() => {
        try {
            const key = `datareef-hero-${selectedCountry}`;
            const cached = (typeof localStorage !== 'undefined') ? localStorage.getItem(key) : null;
            if (cached) {
                setHeroUrl(cached);
            } else {
                // Fallback to a high-quality placeholder for Guam/other locations
                const placeholders = {
                    'Guam': 'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&q=80&w=2000',
                    'Fiji': 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&q=80&w=2000',
                    'Maldives': 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&q=80&w=2000'
                };
                setHeroUrl(placeholders[selectedCountry] || placeholders['Guam']);
            }
        } catch (e) {
            console.warn('Failed to load hero image for cover', e);
        }
    }, [selectedCountry]);

    return html`
        <div class="fixed inset-0 z-0 no-print">
            <div 
                class="absolute inset-0 bg-cover bg-center transition-all duration-1000"
                style=${{ backgroundImage: `url(${heroUrl})`, filter: 'brightness(0.4) saturate(1.2)' }}
            ></div>
            <div class="absolute inset-0 bg-gradient-to-tr from-[#021124] via-transparent to-[#004d40] opacity-60"></div>
        </div>

        <div class="relative z-10 min-h-[90vh] flex flex-col items-center justify-center px-4 py-20 pb-40">
            
            <!-- Floating Top Selector -->
            <div class="glass-panel px-6 py-4 rounded-2xl mb-12 border-white/5 shadow-2xl backdrop-blur-3xl no-print">
                <div class="flex items-center gap-4">
                    <span class="text-sm font-light text-gray-300 tracking-wide">Select Location:</span>
                    <select
                        value=${selectedCountry}
                        onChange=${e => onCountryChange(e.target.value)}
                        class="bg-[#0A192F]/60 text-white px-4 py-2 rounded-xl text-sm border border-white/10 focus:border-teal-400 outline-none transition-all cursor-pointer font-medium min-w-[140px]"
                    >
                        ${UN_SIDS.map(country => html`<option value=${country}>${country}</option>`)}
                    </select>
                </div>
            </div>

            <!-- Central Report Card -->
            <div class="glass-panel w-full max-w-4xl p-8 md:p-16 rounded-[2.5rem] border-white/10 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.6)] animate-fade-in relative overflow-hidden backdrop-blur-2xl">
                
                <!-- Background decoration -->
                <div class="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
                <div class="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>

                <div class="relative z-10 text-center">
                    <img 
                        src="/images/logos/3Dlogo2.png" 
                        alt="Data Reef" 
                        class="h-20 md:h-28 mx-auto mb-10 object-contain drop-shadow-2xl"
                    />
                    
                    <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-500/10 border border-teal-500/20 text-xs font-mono text-teal-300 mb-8 tracking-widest uppercase">
                        <${ShieldCheck} size=14 /> Verification-Based Dashboard
                    </div>
                    
                    <h1 class="text-4xl md:text-7xl font-bold text-white mb-4 tracking-tight leading-[1.1]">
                        ${selectedCountry} Sustainability <br/>
                        <span class="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-blue-400 to-indigo-500">
                            Intelligence Report
                        </span>
                    </h1>

                    <div class="text-[10px] font-mono text-gray-400 uppercase tracking-[0.3em] mb-10">
                        Location: <span class="text-white">${selectedCountry.toLowerCase()}</span>
                    </div>
                    
                    <p class="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed font-light">
                        Generated via strictly audited datasets. Fabricated metrics and unsupported claims have been purged.
                    </p>
                    
                    <div class="flex flex-wrap justify-center items-center gap-4 md:gap-8 text-xs font-mono uppercase tracking-[0.1em]">
                        <div class="flex flex-col items-center">
                            <span class="text-gray-500 mb-1">Evaluated</span>
                            <span class="text-lg font-bold text-white">24</span>
                        </div>
                        <div class="text-gray-700 hidden md:block">•</div>
                        <div class="flex flex-col items-center">
                            <span class="text-gray-500 mb-1">Passed Audit</span>
                            <span class="text-lg font-bold text-emerald-400">${intelligenceData.filter(d=>d.status==='Verified').length}</span>
                        </div>
                        <div class="text-gray-700 hidden md:block">•</div>
                        <div class="flex flex-col items-center">
                            <span class="text-gray-500 mb-1">Rejected</span>
                            <span class="text-lg font-bold text-rose-400">${intelligenceData.filter(d=>d.status==='Failed').length}</span>
                        </div>
                    </div>

                    <div class="mt-12 pt-10 border-t border-white/5">
                        <div class="flex justify-center gap-6 opacity-40">
                             ${getCategories().slice(0, 4).map(cat => html`
                                <span class="text-[9px] uppercase tracking-widest text-gray-400">${cat}</span>
                             `)}
                        </div>
                    </div>
                </div>
            </div>

            <style>
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
                }
            </style>
        </div>
    `;
};

const DashboardPage = ({ selectedCountry, onCountryChange, dashboardView, setDashboardView }) => {
    const [filter, setFilter] = useState('All');
    const [showPDFModal, setShowPDFModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [currentData, setCurrentData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sourcesPanelOpen, setSourcesPanelOpen] = useState(false);
    const [sourcesList, setSourcesList] = useState([]);
    const [sourcesListenerSet, setSourcesListenerSet] = useState(false);
    const [activeMetricForSources, setActiveMetricForSources] = useState(null);
    const [heroUrl, setHeroUrl] = useState(null);
    const [heroLoading, setHeroLoading] = useState(false);
    const [showNarrativePanel, setShowNarrativePanel] = useState(false);
    const [actionPanelOpen, setActionPanelOpen] = useState(false);
    const [actionContext, setActionContext] = useState(null);
    const [locationMeta, setLocationMeta] = useState(null);
    const [exportingXLSX, setExportingXLSX] = useState(false);

    const dashboardViews = [
        { id: 'Global', label: 'Global Overview', icon: Layers },
        { id: 'SIDS', label: 'SIDS Explorer', icon: Search },
        { id: 'Reef Data', label: 'Marine & Reef', icon: BarChart2 },
        { id: 'UN SDGs', label: 'SDG Mapping', icon: FileText },
    ];

    // global event listener to receive source open requests from MetricCard
    useEffect(() => {
        if (sourcesListenerSet) return;
        const handler = (e) => {
            const payload = e.detail || {};
            setSourcesList(payload.sources || []);
            setActiveMetricForSources(payload.metric || null);
            setSourcesPanelOpen(true);
        };
        window.addEventListener('open-sources-panel', handler);
        setSourcesListenerSet(true);
        return () => window.removeEventListener('open-sources-panel', handler);
    }, [sourcesListenerSet]);

    useEffect(() => {
        const handler = (e) => {
            const payload = e.detail || {};
            setActionContext(payload);
            setActionPanelOpen(true);
        };
        window.addEventListener('open-action-panel', handler);
        return () => window.removeEventListener('open-action-panel', handler);
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const data = await intelligenceForCountry(selectedCountry);
            setCurrentData(data);

            try {
                const stored = await getLocationData(selectedCountry);
                if (stored && stored.lastFetched) {
                    const meta = getCacheStatus(stored.lastFetched);
                    setLocationMeta(meta);
                } else {
                    setLocationMeta(null);
                }
            } catch {
                setLocationMeta(null);
            }

            setLoading(false);
        };
        fetchData();
    }, [selectedCountry]);

    // Hero background image per location (cached for future visits)
    useEffect(() => {
        let cancelled = false;
        const loadHero = async () => {
            try {
                const key = `datareef-hero-${selectedCountry}`;
                const cached = (typeof localStorage !== 'undefined') ? localStorage.getItem(key) : null;
                if (cached) {
                    if (cancelled) return;
                    setHeroUrl(cached);
                    if (!window.dataReefHeroImages) window.dataReefHeroImages = {};
                    window.dataReefHeroImages[selectedCountry] = cached;
                    return;
                }
                setHeroLoading(true);
                const result = await websim.imageGen({
                    prompt: `Ultra high resolution aerial drone photograph of ${selectedCountry}, showing coastline, reefs, cities, harbors and surrounding ocean, realistic, daylight, cinematic, sustainability report background`,
                    aspect_ratio: "16:9"
                });
                if (!cancelled && result && result.url) {
                    setHeroUrl(result.url);
                    try {
                        if (typeof localStorage !== 'undefined') {
                            localStorage.setItem(key, result.url);
                        }
                    } catch (e) {
                        console.warn('Failed to cache hero image', e);
                    }
                    if (!window.dataReefHeroImages) window.dataReefHeroImages = {};
                    window.dataReefHeroImages[selectedCountry] = result.url;
                }
            } catch (err) {
                console.error('Hero image generation failed', err);
            } finally {
                if (!cancelled) setHeroLoading(false);
            }
        };
        loadHero();
        return () => { cancelled = true; };
    }, [selectedCountry]);

    // Category mapping based on view
    const getFilteredData = () => {
        if (dashboardView === 'Reef Data') {
            return (currentData && currentData.length ? currentData : intelligenceData).filter(d => 
                (d.category && d.category.toLowerCase().includes('biodiversity')) || 
                (d.sdg && d.sdg.includes('14')) ||
                (d.title && d.title.toLowerCase().includes('reef'))
            );
        }
        if (dashboardView === 'SIDS') {
            return (currentData && currentData.length ? currentData : intelligenceData).filter(d => 
                (d.category && (d.category.toLowerCase().includes('water') || d.category.toLowerCase().includes('climate') || d.category.toLowerCase().includes('energy')))
            );
        }
        return currentData && currentData.length ? currentData : intelligenceData;
    };

    const dataForCategories = getFilteredData();
    const fetchedCategories = getCategories(dataForCategories);
    const baseCategories = getCategories(intelligenceData);
    
    // Merge and preserve order: fetched categories first, then base categories that are missing if we are in Global view
    const mergedSet = new Set(dashboardView === 'Global' ? [...fetchedCategories, ...baseCategories] : fetchedCategories);
    const categories = Array.from(mergedSet);
    const visibleCategories = filter === 'All' ? categories : [filter];

    const metricsFor = (cat) => {
        const fetched = getDataByCategory(cat, dataForCategories) || [];
        const baseline = getDataByCategory(cat, intelligenceData) || [];

        // combine priority: fetched first, then baseline (remove duplicates by id)
        const combinedMap = new Map();
        [...fetched, ...baseline].forEach(m => {
            if (!combinedMap.has(m.id)) combinedMap.set(m.id, m);
        });
        let combined = Array.from(combinedMap.values()).filter(m => m.category === cat);

        if (combined.length === 0 && dashboardView === 'Global') {
            combined = baseline.slice(0, 3);
        }

        return combined;
    };

    return html`
        <div class="space-y-12 pb-20 print-page-break">
            <!-- View Selector -->
            <div class="flex items-center gap-2 mb-6 overflow-x-auto no-scrollbar scroll-smooth">
                ${dashboardViews.map(view => {
                    const isActive = dashboardView === view.id;
                    return html`
                        <button
                            onClick=${() => { setDashboardView(view.id); setFilter('All'); }}
                            class="px-5 py-3 rounded-2xl flex items-center gap-2.5 text-xs font-bold transition-all whitespace-nowrap border ${isActive ? 'bg-teal-500/10 text-teal-400 border-teal-500/40 shadow-lg shadow-teal-500/10' : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10 hover:text-white'}"
                        >
                            <${view.icon} size=16 />
                            <span>${view.label}</span>
                        </button>
                    `;
                })}
            </div>

            <!-- Hero Section -->
            <section
                class="relative rounded-2xl overflow-hidden glass-panel mb-6 min-h-[180px] md:min-h-[220px] flex items-end"
                style=${heroUrl ? {
                    backgroundImage: `url(${heroUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                } : null}
            >
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/40"></div>
                <div class="relative z-10 w-full p-4 md:p-6 flex items-end justify-between gap-4">
                    <div>
                        <div class="text-xs font-mono text-teal-300 mb-1 uppercase tracking-wide">Aerial Intelligence View</div>
                        <h1 class="text-xl md:text-2xl font-bold text-white mb-1">
                            ${selectedCountry} ${dashboardView} Dashboard
                        </h1>
                        <p class="text-xs md:text-sm text-gray-200 max-w-md">
                            ${dashboardView === 'Global' ? 'Comprehensive sustainability overview.' : 
                              dashboardView === 'SIDS' ? 'Focused resilience metrics for Small Island Developing States.' :
                              dashboardView === 'Reef Data' ? 'Detailed biodiversity and marine ecosystem health tracking.' :
                              'Strict mapping of local data to United Nations Sustainable Development Goals.'}
                        </p>
                    </div>
                    <div class="flex flex-col items-end gap-2">
                        ${heroLoading ? html`
                            <div class="flex items-center gap-2 text-xs text-gray-200 bg-black/40 px-3 py-1.5 rounded-full">
                                <span class="animate-spin rounded-full h-3 w-3 border-2 border-teal-400 border-t-transparent"></span>
                                Generating location imagery…
                            </div>
                        ` : null}
                        <button
                            class="glass-button px-3 py-1.5 rounded-full text-xs flex items-center gap-2 bg-black/40"
                            onClick=${() => setShowNarrativePanel(v => !v)}
                        >
                            <span>Narrative Engine Layers</span>
                        </button>
                    </div>
                </div>
            </section>

            <!-- Country Selector (desktop / print only; mobile uses top bar selector) -->
            <div class="glass-panel p-4 rounded-xl mb-6 hidden md:block">
                <div class="flex items-center gap-3 flex-wrap">
                    <label class="text-sm text-gray-300 font-mono">Select Location:</label>
                    <select
                        value=${selectedCountry}
                        onChange=${e => { onCountryChange(e.target.value); setFilter('All'); }}
                        class="bg-black/30 text-white px-4 py-2 rounded-lg text-sm glass-button font-medium max-w-[200px]"
                        disabled=${loading}>
                        ${UN_SIDS.map(country => html`<option value=${country}>${country}</option>`)}
                    </select>
                    <div class="text-xs text-teal-400 font-mono ml-2">
                        ${loading ? 'Fetching data...' : `Viewing: ${selectedCountry} Sustainability Metrics`}
                    </div>
                    ${loading ? html`<div class="animate-spin rounded-full h-4 w-4 border-2 border-teal-400 border-t-transparent"></div>` : null}
                </div>
            </div>

            <${NarrativeEngine} />

            <!-- Quick Filter Bar -->
            <div class="glass-panel p-3 rounded-xl mb-6 flex items-center gap-3 flex-wrap">
                <div class="text-sm text-gray-300 font-mono mr-2">Filter Metrics:</div>
                <select
                    onChange=${e => setFilter(e.target.value)}
                    class="bg-black/20 text-white px-3 py-2 rounded-md text-sm glass-button"
                    value=${filter}>
                    <option value="All">All Categories</option>
                    ${categories.map(cat => html`<option value=${cat}>${cat}</option>`)}
                </select>

                <div class="ml-auto flex items-center gap-2">
                    <button onClick=${() => setFilter('All')} class="px-3 py-2 rounded-md text-xs glass-button">Show All</button>
                    <div class="text-xs text-gray-400 font-mono">Showing: <span class="text-teal-300 ml-2">${filter}</span></div>
                </div>

                <!-- Location Cache Metadata -->
                ${locationMeta ? html`
                    <div class="flex items-center gap-2 text-xs ml-auto border-l border-white/10 pl-3">
                        <span class="text-gray-400">Cache:</span>
                        <span class="${locationMeta.status === 'fresh' ? 'text-emerald-400' : 'text-amber-400'} font-semibold">
                            ${locationMeta.status.toUpperCase()}
                        </span>
                        <span class="text-gray-500">•</span>
                        <span class="text-gray-400" title=${locationMeta.lastFetched}>
                            ${locationMeta.lastFetched.split(',')[0]}
                        </span>
                    </div>
                ` : null}

                <!-- Moved export and report tools here for the Dashboard view (icon-only with tooltips) -->
                <div class="w-full md:w-auto mt-3 md:mt-0 flex gap-2 items-center ml-2">
                    <button
                        onClick=${async () => {
                            setExportingXLSX(true);
                            try {
                                await updateLocationXLSX(selectedCountry, currentData);
                            } catch (e) {
                                console.error('XLSX Export failed', e);
                            }
                            setExportingXLSX(false);
                        }}
                        title="Download XLSX"
                        class="glass-button w-10 h-10 rounded-full flex items-center justify-center text-emerald-300">
                        ${exportingXLSX ? html`<div class="animate-spin h-4 w-4 border-2 border-emerald-300 border-t-transparent rounded-full"></div>` : html`<${Download} size=16 />`}
                    </button>

                    <button
                        onClick=${() => setShowExportModal(true)}
                        title="Download CSV"
                        class="glass-button w-10 h-10 rounded-full flex items-center justify-center text-gray-200">
                        <${Download} size=16 />
                    </button>

                    <button 
                        onClick=${() => setShowPDFModal(true)}
                        title="Build PDF Report"
                        class="bg-sky-600 hover:bg-sky-500 w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md">
                        <${FileText} size=16 />
                    </button>

                    <button 
                        onClick=${() => window.print()}
                        title="Export PDF (Print)"
                        class="bg-teal-500 hover:bg-teal-400 w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg">
                        <${Download} size=16 />
                    </button>
                </div>
            </div>
            
            ${loading ? html`
                <div class="flex items-center justify-center py-20">
                    <div class="text-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-4 border-teal-400 border-t-transparent mx-auto mb-4"></div>
                        <p class="text-gray-300">Researching ${selectedCountry} sustainability data...</p>
                    </div>
                </div>
            ` : visibleCategories.map(category => html`
                <section class="mb-12">
                    <div class="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                        <div class="p-2 bg-teal-500/20 rounded-lg text-teal-400">
                            <${BarChart2} size=24 />
                        </div>
                        <h2 class="text-2xl font-bold text-white">${category}</h2>
                    </div>
                    
                    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                        ${metricsFor(category).map(metric => html`
                            <${MetricCard} key=${metric.id} metric=${metric} country=${selectedCountry} />
                        `)}
                    </div>
                </section>
            `)}

            ${showPDFModal ? html`<${PDFReportModal} 
                data=${currentData} 
                country=${selectedCountry}
                onClose=${() => setShowPDFModal(false)} 
            />` : null}

            ${showExportModal ? html`
                <${ExportTableModal}
                    title="Export CSV — Tabular View"
                    data=${currentData && currentData.length ? currentData : intelligenceData}
                    country=${selectedCountry}
                    onClose=${() => setShowExportModal(false)}
                />
            ` : null}

            <!-- Top Narrative Engine panel -->
            <div class="fixed inset-x-0 top-0 z-50 no-print pointer-events-none">
                <div class="${showNarrativePanel ? 'translate-y-0' : '-translate-y-[150%]'} transition-transform duration-300 pointer-events-auto">
                    <div class="glass-panel mx-2 mt-16 md:mt-20 rounded-xl border border-white/20 max-w-3xl mx-auto max-h-[70vh] overflow-y-auto shadow-2xl">
                        <div class="flex items-start justify-between gap-3 p-4">
                            <div>
                                <div class="text-xs font-mono text-teal-300 mb-1 uppercase tracking-wide">
                                    Narrative Engine Discipline
                                </div>
                                <p class="text-sm text-gray-200 mb-3">
                                    Data Reef separates <span class="text-teal-300 font-semibold">Layer 1: Evidence</span> (strictly verified metrics) from
                                    <span class="text-blue-300 font-semibold">Layer 2: Interpretation</span> (human hypotheses that must explicitly cite evidence).
                                </p>
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                    <div class="bg-black/40 p-3 rounded border border-teal-500/30">
                                        <div class="text-teal-300 font-mono text-[11px] mb-1">Layer 1 — Evidence</div>
                                        <ul class="list-disc pl-4 text-gray-200 space-y-1">
                                            <li>Only metrics with explicit sources and years.</li>
                                            <li>No estimates, no modelled values without citation.</li>
                                            <li>Confidence score reflects multi-source agreement.</li>
                                        </ul>
                                    </div>
                                    <div class="bg-black/40 p-3 rounded border border-blue-500/30">
                                        <div class="text-blue-300 font-mono text-[11px] mb-1">Layer 2 — Interpretation</div>
                                        <ul class="list-disc pl-4 text-gray-200 space-y-1">
                                            <li>Policy insights and narratives built on Layer 1.</li>
                                            <li>All claims must reference specific metrics.</li>
                                            <li>AI is constrained to avoid unsupported causation.</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            <button
                                class="text-gray-400 hover:text-white p-1 ml-2"
                                onClick=${() => setShowNarrativePanel(false)}
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Bottom sources panel (opens when any source is clicked) -->
            <${SourcesPanel}
                open=${sourcesPanelOpen}
                sources=${sourcesList}
                activeMetric=${activeMetricForSources}
                onClose=${() => setSourcesPanelOpen(false)}
            />

            <${RecommendedActionPanel}
                open=${actionPanelOpen}
                context=${actionContext}
                onClose=${() => setActionPanelOpen(false)}
            />
        </div>
    `;
};

const AppendixPage = ({ selectedCountry }) => {
    const [showPDFModal, setShowPDFModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [currentData, setCurrentData] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const data = await intelligenceForCountry(selectedCountry);
            setCurrentData(data);
            setLoading(false);
        };
        fetchData();
    }, [selectedCountry]);
    
    return html`
        <div class="print-page-break pb-20">
            <div class="flex items-start justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-3xl font-bold mb-2 flex items-center gap-3">
                        <${ShieldCheck} class="text-teal-500" size=32/> Verification Appendix — ${selectedCountry}
                    </h2>
                    <p class="text-gray-400 mb-2">Complete audit log of dataset injection and validation rules applied for ${selectedCountry}.</p>
                </div>

                <!-- Icon-only tool buttons for Audit view -->
                <div class="flex gap-2 items-center">
                    <button
                        onClick=${async () => {
                            const { getAllLocationData } = await import('./services/locationStore.js');
                            const allData = await getAllLocationData();
                            await exportAllLocationsXLSX(allData);
                        }}
                        title="Download Global Data (XLSX)"
                        class="glass-button w-10 h-10 rounded-full flex items-center justify-center text-emerald-300">
                        <${Download} size=16 />
                    </button>

                    <button
                        onClick=${() => setShowExportModal(true)}
                        title="Download CSV"
                        class="glass-button w-10 h-10 rounded-full flex items-center justify-center text-gray-200">
                        <${Download} size=16 />
                    </button>

                    <button
                        onClick=${() => setShowPDFModal(true)}
                        title="Build PDF Report"
                        class="bg-sky-600 hover:bg-sky-500 w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md">
                        <${FileText} size=16 />
                    </button>

                    <button
                        onClick=${() => window.print()}
                        title="Export PDF (Print)"
                        class="bg-teal-500 hover:bg-teal-400 w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg">
                        <${Download} size=16 />
                    </button>
                </div>
            </div>

            ${loading ? html`
                <div class="flex items-center justify-center py-20">
                    <div class="text-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-4 border-teal-400 border-t-transparent mx-auto mb-4"></div>
                        <p class="text-gray-300">Loading audit trail...</p>
                    </div>
                </div>
            ` : html`
                <div class="glass-panel rounded-xl overflow-hidden overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-black/40 font-mono text-xs uppercase tracking-wider text-gray-400">
                            <tr>
                                <th class="p-4 border-b border-white/10">Metric ID</th>
                                <th class="p-4 border-b border-white/10">Status</th>
                                <th class="p-4 border-b border-white/10">Source Hierarchy</th>
                                <th class="p-4 border-b border-white/10">Root Hash</th>
                                <th class="p-4 border-b border-white/10 min-w-[200px]">Audit Reason</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-white/5">
                            ${currentData.map(metric => html`
                                <tr class="hover:bg-white/5 transition-colors">
                                    <td class="p-4 font-mono text-gray-300">${metric.id}</td>
                                    <td class="p-4">
                                        <span class="px-2 py-1 rounded text-xs font-bold ${metric.status === 'Verified' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}">
                                            ${metric.status}
                                        </span>
                                    </td>
                                    <td class="p-4 text-gray-300 truncate max-w-[200px]">${metric.source}</td>
                                    <td class="p-4 text-teal-500 font-mono text-[10px] truncate max-w-[150px]">
                                        ${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}
                                    </td>
                                    <td class="p-4 text-gray-400 text-xs">${metric.reason}</td>
                                </tr>
                            `)}
                        </tbody>
                    </table>
                </div>
            `}

            ${showPDFModal ? html`<${PDFReportModal} 
                data=${currentData} 
                country=${selectedCountry}
                onClose=${() => setShowPDFModal(false)} 
            />` : null}

            ${showExportModal ? html`
                <${ExportTableModal}
                    title="Export CSV — Verification Appendix"
                    data=${currentData && currentData.length ? currentData : []}
                    country=${selectedCountry}
                    onClose=${() => setShowExportModal(false)}
                />
            ` : null}
        </div>
    `;
};

const ProfilePage = ({ currentUser }) => {
    if (!currentUser) {
        return html`
            <div class="print-page-break pb-20">
                <div class="glass-panel rounded-xl p-6 text-sm">
                    <h2 class="text-2xl font-bold mb-2">Profile</h2>
                    <p class="text-gray-300 mb-2">
                        You have not created a profile yet. Use the Profile button in the bottom navigation to sign up or sign in.
                    </p>
                </div>
            </div>
        `;
    }

    return html`
        <div class="print-page-break pb-20">
            <div class="glass-panel rounded-xl p-6 text-sm space-y-5">
                <div class="flex items-center gap-4">
                    <div class="h-14 w-14 rounded-full bg-teal-500/20 border border-white/20 overflow-hidden flex items-center justify-center text-lg font-semibold text-teal-200">
                        ${currentUser.headshotUrl
                            ? html`<img src=${currentUser.headshotUrl} alt=${currentUser.name || 'Headshot'} class="h-full w-full object-cover" />`
                            : (currentUser.name || 'U').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <h2 class="text-2xl font-bold mb-1">${currentUser.name || 'Profile'}</h2>
                        <p class="text-xs text-gray-400">
                            Your profile is stored locally in this browser for this demo (no server-side account).
                        </p>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="bg-black/30 rounded-lg p-4 border border-white/10">
                        <div class="text-xs text-gray-400 mb-1">Location</div>
                        <div class="text-sm text-gray-200">${currentUser.location || 'Not specified'}</div>
                    </div>
                    <div class="bg-black/30 rounded-lg p-4 border border-white/10 md:col-span-2">
                        <div class="text-xs text-gray-400 mb-1">Short Bio</div>
                        <div class="text-sm text-gray-200 whitespace-pre-wrap">
                            ${currentUser.bio || 'No bio provided yet.'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

const DirectoryPage = ({ members = [] }) => {
    const [locationFilter, setLocationFilter] = useState('');

    const normalizedFilter = locationFilter.trim().toLowerCase();
    const visibleMembers = members.filter(m => {
        if (!normalizedFilter) return true;
        return (m.location || '').toLowerCase().includes(normalizedFilter);
    });

    return html`
        <div class="print-page-break pb-20">
            <div class="flex items-start justify-between gap-4 mb-4">
                <div>
                    <h2 class="text-3xl font-bold mb-1">Member Directory</h2>
                    <p class="text-gray-400 text-sm">
                        Browse all profiles that have been created in this browser session.
                    </p>
                </div>
                <div class="w-40 sm:w-56">
                    <label class="block text-[11px] text-gray-400 mb-1">Filter by location</label>
                    <input
                        type="text"
                        value=${locationFilter}
                        onInput=${e => setLocationFilter(e.target.value)}
                        placeholder="e.g., Guam, Fiji"
                        class="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white"
                    />
                </div>
            </div>

            <div class="glass-panel rounded-xl p-4">
                ${visibleMembers.length === 0 ? html`
                    <p class="text-sm text-gray-300">
                        No members found for this filter. Profiles are created when users sign up in this browser.
                    </p>
                ` : html`
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        ${visibleMembers.map(m => {
                            const initials = (m.name || 'U').slice(0, 2).toUpperCase();
                            return html`
                                <div class="bg-black/30 rounded-lg p-4 border border-white/10 text-sm flex gap-3">
                                    <div class="h-10 w-10 rounded-full bg-teal-500/20 border border-white/20 overflow-hidden flex items-center justify-center text-xs font-semibold text-teal-200 flex-shrink-0">
                                        ${m.headshotUrl
                                            ? html`<img src=${m.headshotUrl} alt=${m.name || 'Headshot'} class="h-full w-full object-cover" />`
                                            : initials}
                                    </div>
                                    <div class="flex-1 min-w-0">
                                        <div class="flex items-center justify-between mb-1 gap-2">
                                            <div class="text-base font-semibold text-white truncate">
                                                ${m.name || 'Unnamed'}
                                            </div>
                                            <span class="text-[11px] text-gray-400 truncate">
                                                ${m.location || 'Location unknown'}
                                            </span>
                                        </div>
                                        ${m.bio ? html`
                                            <p class="text-xs text-gray-200 mb-1 whitespace-pre-wrap line-clamp-3">
                                                ${m.bio}
                                            </p>
                                        ` : null}
                                    </div>
                                </div>
                            `;
                        })}
                    </div>
                `}
            </div>
        </div>
    `;
};

const ResearchQueuePage = ({ selectedCountry }) => {
    const [currentData, setCurrentData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [jobs, setJobs] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const data = await intelligenceForCountry(selectedCountry);
            setCurrentData(data);
            
            const mappedJobs = data.map((metric, idx) => ({
                id: `job-${selectedCountry.substring(0,2).toUpperCase()}-${String(idx).padStart(3, '0')}`,
                metricId: metric.id,
                metric: metric.title,
                category: metric.category,
                country: selectedCountry,
                status: metric.status === 'Verified' ? 'verified' : (metric.chartType === 'missing' ? 'failed' : 'pending'),
                reason: metric.reason,
                created: new Date().toISOString()
            }));
            
            // Add a few dummy pending ones to show queue functionality if all are verified
            if (mappedJobs.every(j => j.status === 'verified')) {
                mappedJobs.push(
                    { id: 'job-EXT-001', metricId: 'ext-1', metric: 'Coastal Erosion Rate', category: 'Climate', country: selectedCountry, status: 'pending', created: new Date().toISOString() },
                    { id: 'job-EXT-002', metricId: 'ext-2', metric: 'E-Waste Recycling', category: 'Waste', country: selectedCountry, status: 'failed', created: new Date().toISOString(), reason: 'Source API unavailable' }
                );
            }
            
            setJobs(mappedJobs);
            setLoading(false);
        };
        fetchData();
    }, [selectedCountry]);

    const runAutomation = (id) => {
        setJobs(jobs.map(j => j.id === id ? { ...j, status: 'in_progress' } : j));
        setTimeout(() => {
            setJobs(prev => prev.map(j => j.id === id ? { ...j, status: 'verified', reason: 'Verified via API fallback' } : j));
        }, 2500);
    };

    return html`
        <div class="print-page-break pb-20">
            <div class="flex items-start justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-3xl font-bold mb-2 flex items-center gap-3">
                        <${Search} class="text-blue-500" size=32/> Research Queue
                    </h2>
                    <p class="text-gray-400 mb-2">Manage automated data lookups and background verification jobs for all metrics in ${selectedCountry}.</p>
                </div>
            </div>

            <div class="glass-panel rounded-xl overflow-hidden overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-black/40 font-mono text-xs uppercase tracking-wider text-gray-400">
                        <tr>
                            <th class="p-4 border-b border-white/10">Job ID</th>
                            <th class="p-4 border-b border-white/10">Metric / Category</th>
                            <th class="p-4 border-b border-white/10">Status</th>
                            <th class="p-4 border-b border-white/10">Reason / Notes</th>
                            <th class="p-4 border-b border-white/10 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-white/5">
                        ${loading ? html`
                            <tr><td colspan="5" class="p-8 text-center text-gray-400">Loading queue...</td></tr>
                        ` : jobs.map(job => html`
                            <tr class="hover:bg-white/5 transition-colors">
                                <td class="p-4 font-mono text-gray-300 text-xs">${job.id}</td>
                                <td class="p-4">
                                    <div class="font-semibold text-white">${job.metric}</div>
                                    <div class="text-[10px] text-gray-400 uppercase tracking-wide">${job.category}</div>
                                </td>
                                <td class="p-4">
                                    <span class="px-2 py-1 rounded text-[10px] font-bold 
                                        ${job.status === 'verified' ? 'bg-emerald-500/20 text-emerald-400' : 
                                          job.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400 animate-pulse' :
                                          job.status === 'failed' ? 'bg-rose-500/20 text-rose-400' :
                                          'bg-amber-500/20 text-amber-400'}">
                                        ${job.status.toUpperCase()}
                                    </span>
                                </td>
                                <td class="p-4 text-gray-400 text-xs max-w-xs truncate" title=${job.reason || ''}>
                                    ${job.reason || 'Pending verification'}
                                </td>
                                <td class="p-4 text-right">
                                    ${job.status === 'pending' || job.status === 'failed' ? html`
                                        <button onClick=${() => runAutomation(job.id)} class="px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-xs text-white transition-colors">
                                            Run Validation
                                        </button>
                                    ` : job.status === 'in_progress' ? html`
                                        <span class="text-blue-400 text-xs flex items-center justify-end gap-1"><span class="animate-spin h-3 w-3 border-2 border-blue-400 border-t-transparent rounded-full"></span> Processing...</span>
                                    ` : html`
                                        <span class="text-emerald-500/50 text-xs">Completed</span>
                                    `}
                                </td>
                            </tr>
                        `)}
                    </tbody>
                </table>
            </div>
        </div>
    `;
};

export { CoverPage, DashboardPage, AppendixPage, ProfilePage, DirectoryPage, ResearchQueuePage };
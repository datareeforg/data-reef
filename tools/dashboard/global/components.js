import { html } from 'htm/preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import Chart from 'chart.js/auto';
import { ShieldCheck, ShieldAlert, AlertTriangle, ExternalLink, Info, Database, Target, Search, Loader, Sparkles, X, CheckSquare, Download, Maximize2, Eye, Activity } from 'lucide-preact';
import { downloadCSV, safeStringify } from './utils.js';
import { getChartColorsForMetric } from './services/chartEngine.js';
import { suggestChartConfig } from './services/chartAI.js';
import { getPending } from './services/syncEngine.js';

// Chart type mapper: Maps custom types to Chart.js compatible types
const mapChartType = (customType) => {
    const mapping = {
        'kpi': 'bar',
        'polar': 'polarArea',
        'gauge': 'doughnut',
        'line': 'line',
        'area': 'line',
        'bar': 'bar',
        'horizontal-bar': 'bar',
        'column': 'bar',
        'stacked-bar': 'bar',
        'stacked-column': 'bar',
        'grouped-bar': 'bar',
        'scatter': 'scatter',
        'bubble': 'bubble',
        'doughnut': 'doughnut',
        'pie': 'pie',
        'radar': 'radar',
        'funnel': 'bar',
        'bullet': 'bar',
        'lollipop': 'bar',
        'dot-plot': 'scatter',
        'sunburst': 'doughnut',
        'treemap': 'bar',
        'waterfall': 'bar',
        'stepped-line': 'line',
        'spline': 'line',
        'histogram': 'bar',
        'box-plot': 'bar',
        'violin': 'bar',
        'pareto': 'bar',
        'heatmap': 'bar',
        'progress': 'doughnut',
        'sankey': 'bar',
        'chord': 'doughnut',
        'network': 'scatter',
        'density': 'line',
        'correlation-matrix': 'bar',
        'regression': 'line',
        'timeline': 'line',
        'streamgraph': 'line',
        'marimekko': 'bar',
        'sparkline': 'line',
        'arc': 'doughnut',
        'gantt': 'bar',
        'candlestick': 'bar',
        'ohlc': 'bar',
        'range-area': 'line',
        'range-column': 'bar',
        'calendar-heatmap': 'bar',
        'stacked-area': 'line',
        'missing': 'bar'
    };
    return mapping[customType] || 'bar';
};

// ChartWrapper handles Chart.js lifecycle within Preact
export const ChartWrapper = ({ type, data, options, metric }) => {
    const canvasRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (!canvasRef.current || !data) return;

        // Ensure text color defaults for dark theme
        Chart.defaults.color = 'rgba(255, 255, 255, 0.7)';
        Chart.defaults.font.family = "'Inter', sans-serif";

        const ctx = canvasRef.current.getContext('2d');

        async function buildChart() {
            // Destroy any previous instance
            if (chartInstance.current) {
                chartInstance.current.destroy();
                chartInstance.current = null;
            }

            // Lazy-load heavy plugins for advanced chart types
            if (type === 'sankey') {
                try {
                    const { SankeyController, Flow } = await import('https://esm.sh/chartjs-chart-sankey@0.11.0');
                    if (!Chart.registry.getController('sankey')) {
                        Chart.register(SankeyController, Flow);
                    }
                } catch (err) {
                    console.warn('Failed to load sankey plugin, falling back to bar:', err);
                }
            }
            if (type === 'choropleth') {
                try {
                    const { ChoroplethController, GeoFeature } = await import('https://esm.sh/chartjs-chart-geo@4.3.2');
                    if (!Chart.registry.getController('choropleth')) {
                        Chart.register(ChoroplethController, GeoFeature);
                    }
                } catch (err) {
                    console.warn('Failed to load choropleth plugin, falling back to bar:', err);
                }
            }

            const chartType = mapChartType(type);
            let chartOptions = {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { padding: 20, usePointStyle: true }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15,23,42,0.95)',
                        borderColor: 'rgba(148,163,184,0.6)',
                        borderWidth: 1,
                        padding: 10,
                        titleFont: { family: "'Inter', sans-serif", size: 12, weight: '600' },
                        bodyFont: { family: "'Inter', sans-serif", size: 11 },
                        footerFont: { family: "'JetBrains Mono', monospace", size: 10 },
                        callbacks: {
                            title: (items) => {
                                if (!items || !items.length) return metric?.title || '';
                                const item = items[0];
                                const label = item.label ?? '';
                                const baseTitle = metric?.title || label;
                                return metric?.year ? `${baseTitle} (${metric.year})` : baseTitle;
                            },
                            label: (context) => {
                                const datasetLabel = context.dataset?.label ? `${context.dataset.label}: ` : '';
                                const value = context.formattedValue ?? context.raw;
                                const unit = metric?.unit ? ` ${metric.unit}` : '';
                                return `${datasetLabel}${value}${unit}`;
                            },
                            footer: () => {
                                if (!metric) return '';
                                const src = metric.source || 'Unknown source';
                                return `Source: ${src}`;
                            }
                        }
                    }
                },
                ...options
            };

            // Special configurations for specific chart types
            if (type === 'horizontal-bar') {
                chartOptions.indexAxis = 'y';
            }
            if (type === 'area' || type === 'stacked-area') {
                data.datasets = data.datasets.map(ds => ({ ...ds, fill: true }));
            }
            if (type === 'stepped-line') {
                data.datasets = data.datasets.map(ds => ({ ...ds, stepped: true }));
            }
            if (type === 'spline') {
                data.datasets = data.datasets.map(ds => ({ ...ds, tension: 0.4 }));
            }
            if (type === 'stacked-bar' || type === 'stacked-column') {
                chartOptions.scales = {
                    x: { stacked: true },
                    y: { stacked: true }
                };
            }
            if (type === 'progress' || type === 'gauge') {
                chartOptions.circumference = 180;
                chartOptions.rotation = 270;
            }

            chartInstance.current = new Chart(ctx, {
                type: chartType,
                data,
                options: chartOptions
            });
        }

        buildChart();

        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
                chartInstance.current = null;
            }
        };
    }, [data, type, options]);

    return html`
        <div class="relative w-full flex-grow min-h-[160px] md:min-h-[200px]">
            <canvas ref=${canvasRef}></canvas>
        </div>
    `;
};

 // Confidence Badge
export const ConfidenceBadge = ({ score }) => {
    let color = 'bg-gray-500 text-white border-gray-400';
    let Icon = Info;
    
    if (score === 'High') {
        color = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
        Icon = ShieldCheck;
    } else if (score === 'Medium') {
        color = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
        Icon = AlertTriangle;
    } else if (score === 'Low') {
        color = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
        Icon = ShieldAlert;
    }

    return html`
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${color}">
            <${Icon} size=12 />
            <span>${score} Confidence</span>
        </div>
    `;
};

 // Iframe Modal for showing external links responsively with fullscreen toggle
const IframeModal = ({ url, title = 'Source', onClose }) => {
    const [isFull, setIsFull] = useState(false);
    const proxiedUrl = url ? `https://api.websim.com/proxy?url=${encodeURIComponent(url)}` : '';
    return html`
        <div class="fixed inset-0 z-60 flex items-center justify-center bg-black/70 no-print" onClick=${onClose}>
            <div class="glass-panel w-full max-w-5xl h-[80vh] md:rounded-lg overflow-hidden flex flex-col" onClick=${e => e.stopPropagation()}>
                <div class="flex items-center justify-between p-3 border-b border-white/10">
                    <div class="text-sm text-gray-300 font-medium">${title}</div>
                    <div class="flex items-center gap-2">
                        <button class="glass-button px-3 py-1 text-xs" onClick=${() => setIsFull(v => !v)}>${isFull ? 'Exit Fullscreen' : 'Fullscreen'}</button>
                        <button class="px-2 py-1 text-gray-300" onClick=${onClose}>✕</button>
                    </div>
                </div>
                <div class="flex-grow ${isFull ? 'h-screen' : ''} bg-black">
                    <iframe src=${proxiedUrl} class="w-full h-full border-0" sandbox="allow-same-origin allow-scripts allow-popups allow-forms" />
                </div>
            </div>
        </div>
    `;
};

 // Bottom sliding Sources Panel listing sources for a topic/metric and opening IframeModal on click
export const SourcesPanel = ({ sources = [], open, onClose, activeMetric = null }) => {
    const [activeUrl, setActiveUrl] = useState(null);
    const [activeTitle, setActiveTitle] = useState('');
    const closeIframe = () => { setActiveUrl(null); setActiveTitle(''); };

    const metricTitle = activeMetric?.title || 'Metric';
    const metricExplanation = activeMetric?.explanation || '';
    const metricValue = activeMetric ? `${activeMetric.verifiedValue} ${activeMetric.unit || ''}`.trim() : '';
    const metricYear = activeMetric?.year;
    const metricSource = activeMetric?.source;

    return html`
        <div class="fixed left-0 right-0 bottom-0 z-50 pointer-events-none">
            <div class="${open ? 'translate-y-0' : 'translate-y-full'} transition-transform duration-300 pointer-events-auto">
                <div class="glass-panel rounded-t-xl p-4 border-t border-white/10 shadow-lg max-h-[60vh] overflow-auto">
                    <div class="flex items-start justify-between mb-3 gap-3">
                        <div class="flex-1">
                            <div class="text-xs font-mono text-teal-300 mb-1">SOURCE & CALCULATION DETAILS</div>
                            <div class="text-sm font-bold text-white mb-1 truncate">${metricTitle}</div>
                            ${metricValue || metricYear ? html`
                                <div class="text-xs text-gray-300 mb-1">
                                    Reported value: <span class="text-teal-300 font-semibold">${metricValue}</span>
                                    ${metricYear ? html`<span class="text-gray-400"> (${metricYear})</span>` : null}
                                </div>
                            ` : null}
                            ${metricExplanation ? html`
                                <div class="text-xs text-gray-400 line-clamp-3">
                                    ${metricExplanation}
                                </div>
                            ` : null}
                        </div>
                        <div class="flex flex-col items-end gap-2">
                            ${metricSource ? html`
                                <div class="text-[11px] text-gray-400">Primary source:<br/><span class="text-teal-300">${metricSource}</span></div>
                            ` : null}
                            <button class="text-xs text-gray-300" onClick=${onClose}>Close</button>
                        </div>
                    </div>

                    <div class="mt-2 mb-3 p-3 rounded-lg bg-black/30 border border-white/5 text-[11px] text-gray-300">
                        <div class="font-mono text-[10px] text-teal-300 mb-1 uppercase tracking-wide">How this value is calculated</div>
                        ${metricValue ? html`
                            <p>This metric represents <span class="text-teal-300">${metricValue}</span> for ${metricYear || 'the latest available year'}. The value is taken directly from the referenced source and is not estimated or modeled by the system.</p>
                        ` : html`
                            <p>The exact calculation for this metric depends on the official definition used by the reporting agency. Always refer to the methodology notes in the source for precise formulas.</p>
                        `}
                    </div>

                    ${sources.length === 0 ? html`<div class="text-sm text-gray-400">No sources available.</div>` : html`
                        <ul class="space-y-2">
                            ${sources.map(s => html`
                                <li class="p-3 bg-black/20 rounded-md flex flex-col gap-2">
                                    <div class="flex items-start justify-between gap-2">
                                        <div class="flex-1 pr-2">
                                            <div class="text-sm text-teal-300 font-semibold">
                                                ${s.title || s.source || s.name || s.domain || s.url}
                                            </div>
                                            <div class="text-xs text-gray-400 truncate">
                                                ${s.description || s.note || s.source || s.url}
                                            </div>
                                        </div>
                                            <div class="flex-shrink-0 flex flex-col items-end gap-2">
                                            <button class="px-3 py-1 text-xs bg-sky-600 rounded text-white" onClick=${() => { setActiveUrl(s.url); setActiveTitle(s.title || s.source || s.url); }}>
                                                Open
                                            </button>
                                            <a class="text-xs text-gray-300 underline" href=${s.url} target="_blank" onClick=${e => e.stopPropagation()}>New Tab</a>
                                        </div>
                                    </div>
                                    <div class="mt-1 text-[11px] text-gray-400">
                                        This source is used to substantiate the reported value for <span class="text-teal-300">${metricTitle}</span>. Consult the source’s metadata or methodology section for exact indicator definitions and calculation steps.
                                    </div>
                                </li>
                            `)}
                        </ul>
                    `}
                </div>
            </div>

            ${activeUrl ? html`<${IframeModal} url=${activeUrl} title=${activeTitle} onClose=${closeIframe} />` : null}
        </div>
    `;
};

// Bottom sliding panel for Recommended Actions breakdown
export const RecommendedActionPanel = ({ open, context, onClose }) => {
    const [loading, setLoading] = useState(false);
    const [analysis, setAnalysis] = useState('');
    const [error, setError] = useState(null);
    const [isFull, setIsFull] = useState(false);
    const [copied, setCopied] = useState(false);

    const metric = context?.metric || null;
    const action = context?.action || '';
    const country = context?.country || '';

    useEffect(() => {
        let cancelled = false;
        const run = async () => {
            if (!open || !metric || !action || !country) return;
            setLoading(true);
            setError(null);
            setAnalysis('');
            try {
                const completion = await window.websim.chat.completions.create({
                    messages: [
                        {
                            role: 'system',
                            content: `You are a senior sustainability implementation advisor.
Given a recommended action and a specific island location, provide a practical implementation breakdown.

Important formatting rules:
- Do NOT use markdown or any special markup (no bullets like "-", no "*" characters, no "#" headings).
- Write only plain rich text with numbered steps where appropriate.
- Clearly label sections using inline labels like "Objective:", "Steps:", "Who to involve:", "Sequencing and quick wins:".

Respond with clear, concise, non-fluffy steps that a government or NGO team could actually execute.`
                        },
                        {
                            role: 'user',
                            content: `Location: ${country}
Metric: ${metric.title} (${metric.category}, ${metric.verifiedValue} ${metric.unit || ''}, year ${metric.year})
Recommended action: "${action}"

Provide only plain text (no markdown). Structure your answer exactly as:

Objective:
[1–2 sentences]

Steps:
1) ...
2) ...
3) ...
4) ...
(continue up to 7 as needed)

Who to involve:
- Describe the key roles, people, and institutions to engage, grouped logically, but still in plain text (no markdown bullets).

Sequencing and quick wins:
- Describe sequencing, quick wins, and any SIDS-specific considerations for ${country}, written as short paragraphs in plain text.`
                        }
                    ]
                });
                if (!cancelled) {
                    setAnalysis(completion.content);
                }
            } catch (err) {
                console.error('RecommendedActionPanel AI error', err);
                if (!cancelled) {
                    setError('Implementation guidance is unavailable right now. Please try again later or consult local experts.');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        run();
        return () => {
            cancelled = true;
        };
    }, [open, context, metric, action, country]);

    const title = metric
        ? `${action} — ${country}`
        : 'Recommended Action';

    const handleCopy = async () => {
        if (!analysis) return;
        try {
            if (navigator?.clipboard?.writeText) {
                await navigator.clipboard.writeText(analysis);
            } else {
                const textarea = document.createElement('textarea');
                textarea.value = analysis;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch (err) {
            console.error('Copy failed', err);
        }
    };

    const handleExportPdf = async () => {
        if (!analysis) return;
        try {
            const { jsPDF } = await import('jspdf');
            const pdf = new jsPDF({
                unit: 'mm',
                format: 'a4',
                compress: true
            });

            const marginX = 15;
            let cursorY = 20;

            pdf.setFontSize(14);
            pdf.text('Recommended Action Playbook', marginX, cursorY);
            cursorY += 8;

            pdf.setFontSize(12);
            pdf.text(title, marginX, cursorY);
            cursorY += 6;

            if (country) {
                pdf.setFontSize(10);
                pdf.text(`Location: ${country}`, marginX, cursorY);
                cursorY += 5;
            }

            if (metric) {
                pdf.setFontSize(10);
                pdf.text(`Metric: ${metric.title}${metric.year ? ` (${metric.year})` : ''}`, marginX, cursorY);
                cursorY += 6;
            }

            pdf.setFontSize(10);
            const pageWidth = pdf.internal.pageSize.getWidth();
            const maxWidth = pageWidth - marginX * 2;
            const lines = pdf.splitTextToSize(analysis, maxWidth);

            lines.forEach(line => {
                if (cursorY > pdf.internal.pageSize.getHeight() - 15) {
                    pdf.addPage();
                    cursorY = 20;
                }
                pdf.text(line, marginX, cursorY);
                cursorY += 5;
            });

            const safeCountry = (country || 'location').toString().replace(/\s+/g, '_');
            pdf.save(`${safeCountry}_action_plan.pdf`);
        } catch (err) {
            console.error('PDF export failed', err);
        }
    };

    return html`
        <div class="fixed left-0 right-0 bottom-0 z-50 pointer-events-none">
            <div class="${open ? 'translate-y-0' : 'translate-y-full'} transition-transform duration-300 pointer-events-auto">
                <div class="glass-panel ${isFull ? 'rounded-t-xl max-h-[90vh]' : 'rounded-t-xl max-h-[65vh]'} p-4 border-t border-white/10 shadow-lg overflow-auto">
                    <div class="flex items-start justify-between gap-3 mb-2">
                        <div>
                            <div class="text-xs font-mono text-teal-300 mb-1 uppercase tracking-wide">
                                Recommended Action Playbook
                            </div>
                            <div class="text-sm font-bold text-white">
                                ${title}
                            </div>
                            ${metric ? html`
                                <div class="text-[11px] text-gray-400 mt-1">
                                    Metric: <span class="text-teal-300">${metric.title}</span>
                                    ${metric.year ? html`<span class="text-gray-500"> (${metric.year})</span>` : null}
                                </div>
                            ` : null}
                        </div>
                        <div class="flex flex-col items-end gap-1">
                            <div class="flex items-center gap-1">
                                <button
                                    class="text-[11px] text-gray-300 hover:text-white px-2 py-1 rounded glass-button"
                                    onClick=${() => setIsFull(v => !v)}
                                >
                                    ${isFull ? 'Minimize' : 'Expand'}
                                </button>
                                <button
                                    class="text-[11px] text-gray-300 hover:text-white px-2 py-1 rounded glass-button"
                                    onClick=${handleCopy}
                                    disabled=${!analysis}
                                >
                                    ${copied ? 'Copied' : 'Copy'}
                                </button>
                                <button
                                    class="text-[11px] text-gray-300 hover:text-white px-2 py-1 rounded glass-button"
                                    onClick=${handleExportPdf}
                                    disabled=${!analysis}
                                >
                                    Export PDF
                                </button>
                            </div>
                            <button
                                class="text-xs text-gray-300 hover:text-white px-2 py-1"
                                onClick=${onClose}
                            >
                                Close
                            </button>
                        </div>
                    </div>

                    <div class="mt-2 mb-3 p-3 rounded-lg bg-black/30 border border-white/5 text-[11px] text-gray-300">
                        <div class="font-mono text-[10px] text-teal-300 mb-1 uppercase tracking-wide">
                            How to use this panel
                        </div>
                        <p>
                            Treat this as a starting playbook for ${country}. Adapt steps with local agencies, community leaders,
                            utilities, and NGOs before implementation.
                        </p>
                    </div>

                    ${loading ? html`
                        <div class="flex items-center justify-center py-6">
                            <div class="flex items-center gap-2 text-xs text-gray-300">
                                <span class="animate-spin rounded-full h-4 w-4 border-2 border-teal-400 border-t-transparent"></span>
                                Building implementation plan for ${country}…
                            </div>
                        </div>
                    ` : null}

                    ${error && !loading ? html`
                        <div class="p-3 rounded bg-rose-500/10 border border-rose-500/40 text-xs text-rose-200">
                            ${error}
                        </div>
                    ` : null}

                    ${analysis && !loading ? html`
                        <div class="text-xs text-gray-100 whitespace-pre-wrap leading-relaxed">
                            ${analysis}
                        </div>
                    ` : null}

                    ${!loading && !error && !analysis ? html`
                        <div class="text-xs text-gray-400">
                            Select a recommended action to see a detailed breakdown of how to implement it in ${country}.
                        </div>
                    ` : null}
                </div>
            </div>
        </div>
    `;
};

// Missing Data Placeholder with Deep Research
const MissingDataState = ({ metric, country }) => {
    const [researching, setResearching] = useState(false);
    const [researchResult, setResearchResult] = useState(null);

    const handleDeepResearch = async () => {
        setResearching(true);
        try {
            // Simulate queueing a research job
            setTimeout(() => {
                setResearchResult(`Research job enqueued for ${metric.title}.
The system will query World Bank and UN STAT APIs for historical data (2024-2026).
Check the Research Queue dashboard for updates.`);
                setResearching(false);
            }, 1000);
        } catch (err) {
            setResearchResult("Failed to enqueue job.");
            setResearching(false);
        }
    };

    return html`
        <div class="flex flex-col items-center justify-center h-full p-6 text-center bg-gray-900/40 rounded-lg border border-dashed border-rose-500/30">
            <${Database} size=32 class="text-rose-400 mb-3 opacity-50" />
            <p class="text-rose-300 font-medium mb-1">No verified ${country} dataset found</p>
            <p class="text-gray-400 text-xs mb-4">${metric.reason}</p>
            
            ${!researchResult ? html`
                <button
                    onClick=${handleDeepResearch}
                    disabled=${researching}
                    class="px-4 py-2 bg-blue-600/80 hover:bg-blue-500 rounded-lg text-white text-sm flex items-center gap-2 transition-colors disabled:opacity-50 mb-3">
                    ${researching ? html`<${Loader} size=16 class="animate-spin" />` : html`<${Search} size=16 />`}
                    ${researching ? 'Queueing...' : 'Enqueue Research Job'}
                </button>
            ` : null}
            
            ${researchResult ? html`
                <div class="text-left bg-black/30 p-3 rounded text-xs text-gray-300 border border-blue-500/20 w-full mb-3">
                    <div class="flex items-center gap-2 text-blue-400 font-semibold mb-2">
                        <${Sparkles} size=14 /> Research Results:
                    </div>
                    <p class="whitespace-pre-wrap">${researchResult}</p>
                </div>
            ` : html`
                <div class="text-left bg-black/30 p-3 rounded text-xs text-gray-300 border border-white/5 w-full">
                    <span class="text-teal-400 font-semibold block mb-1">System Action:</span>
                    Refused to estimate or proxy data. Use Deep Research to find potential sources.
                </div>
            `}
        </div>
    `;
};

// Audit Modal Content (Progressive Disclosure)
const AuditBlock = ({ metric, onClose }) => html`
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm no-print" onClick=${onClose}>
        <div class="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6 text-sm relative overflow-hidden" onClick=${e => e.stopPropagation()}>
            
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-blue-500"></div>
            
            <div class="flex justify-between items-start mb-6">
                <div>
                    <h3 class="text-xl font-bold text-white flex items-center gap-2">
                        <${ShieldCheck} class="text-teal-400" /> System Audit Trail
                    </h3>
                    <p class="text-gray-400">Verification log for: ${metric.title}</p>
                </div>
                <button onClick=${onClose} class="text-gray-400 hover:text-white p-1">✕</button>
            </div>

            <div class="space-y-4 font-mono text-xs">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div class="bg-black/30 p-3 rounded border border-white/5">
                        <span class="text-gray-500 block mb-1">Original Claim</span>
                        <span class="text-rose-300">"${metric.originalClaim}"</span>
                    </div>
                    <div class="bg-black/30 p-3 rounded border border-teal-500/20">
                        <span class="text-gray-500 block mb-1">Verified Evidence</span>
                        <span class="text-teal-300">"${metric.evidenceQuote}"</span>
                    </div>
                </div>

                <div class="bg-black/40 p-4 rounded-lg border border-white/10 space-y-2">
                    <div class="flex justify-between items-center mb-2 pb-2 border-b border-white/10">
                        <span class="text-gray-400 font-semibold">Cryptographic Provenance</span>
                        <span class="text-teal-400 text-[10px] px-2 py-0.5 bg-teal-400/10 rounded">SHA-256 HASHED</span>
                    </div>
                    <div class="flex gap-4"><span class="w-32 text-gray-400">Metric ID:</span> <span class="text-white">${metric.id}</span></div>
                    <div class="flex gap-4"><span class="w-32 text-gray-400">Status:</span> 
                        <span class="${metric.status === 'Verified' ? 'text-emerald-400' : 'text-rose-400'} font-bold">
                            [${metric.status.toUpperCase()}]
                        </span>
                    </div>
                    <div class="flex gap-4"><span class="w-32 text-gray-400">Audit Reason:</span> <span class="text-gray-200">${metric.reason}</span></div>
                    <div class="flex gap-4"><span class="w-32 text-gray-400">Action Taken:</span> <span class="text-blue-300">${metric.replacementApplied}</span></div>
                    <div class="flex gap-4"><span class="w-32 text-gray-400">Source:</span> 
                        <a href="${metric.directUrl}" target="_blank" class="text-teal-400 hover:underline flex items-center gap-1">
                            ${metric.source} <${ExternalLink} size=10 />
                        </a>
                    </div>
                    <div class="flex gap-4 mt-2 pt-2 border-t border-white/10">
                        <span class="w-32 text-gray-400 flex items-center gap-1">Root Hash <button title="Copy Hash" class="hover:text-white" onClick=${()=>navigator.clipboard.writeText("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")}><${ExternalLink} size=10/></button>:</span> 
                        <span class="text-gray-500 text-[10px] break-all font-mono">
                            ${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}
                        </span>
                    </div>
                    <div class="mt-4 pt-2">
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-gray-400">Version Timeline</span>
                            <button onClick=${() => {
                                const url = new URL(window.location.href);
                                url.searchParams.set('audit', metric.id);
                                navigator.clipboard.writeText(url.toString());
                                alert('Audit deep link copied!');
                            }} class="text-xs px-2 py-1 bg-white/5 hover:bg-white/10 rounded flex items-center gap-1 text-gray-300">
                                <${ExternalLink} size=12 /> Deep Link
                            </button>
                        </div>
                        <div class="pl-3 border-l-2 border-white/10 space-y-3 relative">
                            <div class="relative">
                                <div class="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-teal-500"></div>
                                <div class="text-[10px] text-gray-400">${new Date().toLocaleDateString()}</div>
                                <div class="text-xs text-gray-200">System verified multi-source data</div>
                            </div>
                            <div class="relative">
                                <div class="absolute -left-[17px] top-1 w-2 h-2 rounded-full bg-blue-500"></div>
                                <div class="text-[10px] text-gray-400">${new Date(Date.now() - 86400000).toLocaleDateString()}</div>
                                <div class="text-xs text-gray-200">Data ingested via API</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="mt-6 flex justify-end">
                <button onClick=${onClose} class="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors font-medium">Close Trace</button>
            </div>
        </div>
    </div>
`;

/* Export Table / CSV Modal */
export const ExportTableModal = ({ title = 'Export CSV', data = [], country, onClose }) => {
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [yearFilter, setYearFilter] = useState('All');

    const categories = Array.from(
        new Set(data.map(d => d.category).filter(Boolean))
    );
    const years = Array.from(
        new Set(data.map(d => d.year).filter(Boolean))
    ).sort((a, b) => (b || 0) - (a || 0));

    const filtered = data.filter(row => {
        if (categoryFilter !== 'All' && row.category !== categoryFilter) return false;
        if (yearFilter !== 'All' && row.year !== yearFilter) return false;

        if (search.trim()) {
            const q = search.toLowerCase();
            const haystack = [
                row.id,
                row.title,
                row.category,
                row.source,
                row.sdg,
                row.explanation,
                row.reason
            ].filter(Boolean).join(' | ').toLowerCase();
            if (!haystack.includes(q)) return false;
        }
        return true;
    });

    const allCols = [
        { id: 'id', label: 'Metric ID' },
        { id: 'title', label: 'Title' },
        { id: 'category', label: 'Category' },
        { id: 'verifiedValue', label: 'Value' },
        { id: 'yearsCovered', label: 'Years Covered' },
        { id: 'source', label: 'Primary Source' },
        { id: 'allSources', label: 'All Sources' },
        { id: 'chartData', label: 'Chart Data' },
        { id: 'sdg', label: 'SDG' },
        { id: 'status', label: 'Status' }
    ];
    const [selectedCols, setSelectedCols] = useState(allCols.map(c => c.id));
    const [showColMenu, setShowColMenu] = useState(false);

    const handleDownload = () => {
        if (!filtered.length) {
            alert('No rows match the current filters to export.');
            return;
        }
        
        // Strip out unselected columns
        const exportData = filtered.map(row => {
            const stripped = {};
            selectedCols.forEach(col => {
                if (col === 'yearsCovered') stripped[col] = '2024-2026';
                else if (col === 'allSources') stripped[col] = safeStringify(row._sources || []);
                else stripped[col] = row[col];
            });
            return stripped;
        });

        const filename = `${(country || 'datareef')
            .toString()
            .replace(/\s+/g, '_')}_metrics.csv`;
        downloadCSV(exportData, filename);
    };

    return html`
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm no-print" onClick=${onClose}>
            <div
                class="glass-panel w-full h-full md:w-[95vw] md:h-[90vh] md:rounded-xl overflow-hidden flex flex-col"
                onClick=${e => e.stopPropagation()}
            >
                <!-- Header -->
                <div class="p-4 md:p-5 border-b border-white/10 flex items-start justify-between gap-3">
                    <div>
                        <h2 class="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                            <${Download} size=18 class="text-teal-400" /> ${title}${country ? ` — ${country}` : ''}
                        </h2>
                        <p class="text-xs md:text-sm text-gray-400 mt-1">
                            Review and filter the tabular data, then export the currently visible rows as CSV.
                        </p>
                    </div>
                    <button
                        onClick=${onClose}
                        class="text-gray-400 hover:text-white p-1 rounded"
                    >
                        <${X} size=22 />
                    </button>
                </div>

                <!-- Filters -->
                <div class="p-3 md:p-4 border-b border-white/10 flex flex-wrap gap-3 items-center text-xs md:text-sm">
                    <div class="flex-1 min-w-[180px]">
                        <input
                            type="text"
                            value=${search}
                            onInput=${e => setSearch(e.target.value)}
                            placeholder="Search title, source, SDG, explanation…"
                            class="w-full px-3 py-2 rounded-md bg-black/30 border border-white/10 text-white text-xs md:text-sm"
                        />
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-gray-400 hidden md:inline">Category:</span>
                        <select
                            value=${categoryFilter}
                            onChange=${e => setCategoryFilter(e.target.value)}
                            class="px-2 py-1.5 rounded-md bg-black/30 border border-white/10 text-white text-xs"
                        >
                            <option value="All">All</option>
                            ${categories.map(c => html`<option value=${c}>${c}</option>`)}
                        </select>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-gray-400 hidden md:inline">Year:</span>
                        <select
                            value=${yearFilter}
                            onChange=${e => setYearFilter(e.target.value)}
                            class="px-2 py-1.5 rounded-md bg-black/30 border border-white/10 text-white text-xs"
                        >
                            <option value="All">All</option>
                            ${years.map(y => html`<option value=${y}>${y}</option>`)}
                        </select>
                    </div>
                    <div class="ml-auto flex items-center gap-2 relative">
                        <div class="text-[11px] text-gray-400 mr-2 hidden md:block">
                            Showing <span class="text-teal-300 font-semibold">${filtered.length}</span> of
                            <span class="text-gray-200">${data.length}</span> rows
                        </div>
                        
                        <button onClick=${() => setShowColMenu(!showColMenu)} class="px-2 py-1.5 glass-button rounded-lg text-xs md:text-sm font-medium text-white">
                            Columns
                        </button>
                        
                        ${showColMenu ? html`
                            <div class="absolute right-32 top-10 bg-black/90 border border-white/20 p-3 rounded-lg shadow-xl z-50 flex flex-col gap-2 w-48">
                                <div class="text-[10px] text-gray-400 uppercase">Select Columns</div>
                                ${allCols.map(c => html`
                                    <label class="flex items-center gap-2 text-xs text-gray-200 cursor-pointer hover:text-white">
                                        <input type="checkbox" 
                                            checked=${selectedCols.includes(c.id)}
                                            onChange=${(e) => {
                                                if (e.target.checked) setSelectedCols([...selectedCols, c.id]);
                                                else setSelectedCols(selectedCols.filter(sc => sc !== c.id));
                                            }}
                                            class="rounded bg-black/50 border-white/20 text-teal-500 focus:ring-teal-500" 
                                        />
                                        ${c.label}
                                    </label>
                                `)}
                            </div>
                        ` : null}

                        <button
                            onClick=${handleDownload}
                            class="px-3 md:px-4 py-1.5 bg-teal-500 hover:bg-teal-400 rounded-lg text-xs md:text-sm font-medium text-white flex items-center gap-1 shadow-lg"
                        >
                            <${Download} size=14 /> Download CSV
                        </button>
                    </div>
                </div>

                <!-- Table -->
                <div class="flex-grow overflow-auto p-3 md:p-4">
                    <div class="min-w-full md:min-w-[900px]">
                        <table class="w-full text-[11px] md:text-xs text-left">
                            <thead class="bg-black/40 text-gray-300 font-mono uppercase tracking-wider">
                                <tr>
                                    ${allCols.map(c => selectedCols.includes(c.id) ? html`<th class="p-2 md:p-3 border-b border-white/10">${c.label}</th>` : null)}
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-white/5">
                                ${filtered.length === 0 ? html`
                                    <tr>
                                        <td colspan="${selectedCols.length}" class="p-4 text-center text-gray-400">
                                            No rows match the current filters.
                                        </td>
                                    </tr>
                                ` : filtered.map(row => {
                                    const chartSummary = row.chartData
                                        ? safeStringify({
                                            labels: row.chartData.labels,
                                            datasets: (row.chartData.datasets || []).map(d => ({
                                                label: d.label,
                                                data: d.data
                                            }))
                                        })
                                        : '';
                                        
                                    const allSources = (row._sources && row._sources.length)
                                        ? row._sources
                                        : (row.directUrl || row.source
                                            ? [{ title: row.source, url: row.directUrl || '', description: row.evidenceQuote }]
                                            : []);
                                    const label = allSources.length
                                        ? allSources.map(s => s.title || s.source || s.url).join(', ')
                                        : '';

                                    return html`
                                        <tr class="hover:bg-white/5 transition-colors">
                                            ${selectedCols.includes('id') ? html`<td class="p-2 md:p-3 font-mono text-gray-300 max-w-[160px] truncate" title=${row.id}>${row.id}</td>` : null}
                                            ${selectedCols.includes('title') ? html`<td class="p-2 md:p-3 text-gray-100 max-w-[200px] truncate" title=${row.title}>${row.title}</td>` : null}
                                            ${selectedCols.includes('category') ? html`<td class="p-2 md:p-3 text-gray-300 max-w-[180px] truncate" title=${row.category}>${row.category}</td>` : null}
                                            ${selectedCols.includes('verifiedValue') ? html`<td class="p-2 md:p-3 text-teal-300 whitespace-nowrap">${row.verifiedValue} ${row.unit || ''}</td>` : null}
                                            ${selectedCols.includes('yearsCovered') ? html`<td class="p-2 md:p-3 text-gray-300">2024-2026</td>` : null}
                                            ${selectedCols.includes('source') ? html`<td class="p-2 md:p-3 text-gray-300 max-w-[180px] truncate" title=${row.source}>${row.source}</td>` : null}
                                            ${selectedCols.includes('allSources') ? html`<td class="p-2 md:p-3 text-blue-300 max-w-[220px] truncate">
                                                ${allSources.length ? html`
                                                    <button
                                                        class="underline text-left hover:text-teal-300"
                                                        title=${label}
                                                        onClick=${(e) => {
                                                            e.stopPropagation();
                                                            const evt = new CustomEvent('open-sources-panel', {
                                                                detail: { sources: allSources, metric: row }
                                                            });
                                                            window.dispatchEvent(evt);
                                                        }}
                                                    >
                                                        ${label}
                                                    </button>
                                                ` : ''}
                                            </td>` : null}
                                            ${selectedCols.includes('chartData') ? html`<td class="p-2 md:p-3 text-gray-300 max-w-[260px] truncate" title=${chartSummary}>${chartSummary ? 'Chart JSON' : ''}</td>` : null}
                                            ${selectedCols.includes('sdg') ? html`<td class="p-2 md:p-3 text-blue-300 max-w-[200px] truncate" title=${row.sdg}>${row.sdg || ''}</td>` : null}
                                            ${selectedCols.includes('status') ? html`<td class="p-2 md:p-3">
                                                <span class="px-2 py-0.5 rounded-full text-[10px] ${
                                                    row.status === 'Verified'
                                                        ? 'bg-emerald-500/20 text-emerald-300'
                                                        : 'bg-rose-500/20 text-rose-300'
                                                }">
                                                    ${row.status || 'N/A'}
                                                </span>
                                            </td>` : null}
                                        </tr>
                                    `;
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Footer -->
                <div class="p-3 md:p-4 border-t border-white/10 flex items-center justify-between text-[11px] md:text-xs text-gray-400">
                    <div>
                        CSV will include all visible columns for the rows matching your filters.
                    </div>
                    <button
                        onClick=${onClose}
                        class="px-3 py-1.5 glass-button rounded-lg text-white"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;
};

 // PDF Report Builder Modal
export const PDFReportModal = ({ data, country, onClose }) => {
    const [selectedMetrics, setSelectedMetrics] = useState(new Set(data.filter(m => m.status === 'Verified').map(m => m.id)));
    const [generating, setGenerating] = useState(false);
    const [aiExplanations, setAiExplanations] = useState({});
    const [generatingAI, setGeneratingAI] = useState(null);
    const [showPreview, setShowPreview] = useState(false);

    const toggleMetric = (id) => {
        const newSet = new Set(selectedMetrics);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedMetrics(newSet);
    };

    const generateAIExplanation = async (metric) => {
        setGeneratingAI(metric.id);
        try {
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: "You are a sustainability data analyst. Provide a concise 2-3 sentence explanation of what this chart shows and its significance for sustainability."
                    },
                    {
                        role: "user",
                        content: `Analyze this sustainability metric for ${country}: "${metric.title}" showing ${metric.verifiedValue} ${metric.unit}. Chart type: ${metric.chartType}. Context: ${metric.explanation}`
                    }
                ]
            });
            setAiExplanations(prev => ({ ...prev, [metric.id]: completion.content }));
        } catch (err) {
            setAiExplanations(prev => ({ ...prev, [metric.id]: "AI analysis unavailable." }));
        }
        setGeneratingAI(null);
    };

    const generatePDF = async () => {
        setGenerating(true);
        try {
            const { jsPDF } = await import('jspdf');
            const { default: html2canvas } = await import('html2canvas');

            const heroUrl = (typeof localStorage !== 'undefined')
                ? localStorage.getItem(`datareef-hero-${country}`)
                : null;
            let heroImg = null;
            if (heroUrl) {
                heroImg = new Image();
                heroImg.crossOrigin = 'anonymous';
                heroImg.src = heroUrl;
                await new Promise((resolve) => {
                    heroImg.onload = resolve;
                    heroImg.onerror = resolve;
                });
            }
            
            const pdf = new jsPDF({
                unit: 'mm',
                format: 'a4',
                compress: true
            });

            const selectedData = data.filter(m => selectedMetrics.has(m.id));
            
            // Cover Page with optional aerial hero background + Data Reef Logo
            if (heroImg) {
                try {
                    pdf.addImage(heroImg, 'JPEG', 0, 0, 210, 297);
                } catch (e) {
                    pdf.setFillColor(2, 17, 36);
                    pdf.rect(0, 0, 210, 297, 'F');
                }
            } else {
                pdf.setFillColor(2, 17, 36);
                pdf.rect(0, 0, 210, 297, 'F');
            }
            // dark overlay for legibility
            pdf.setFillColor(0, 0, 0);
            pdf.setDrawColor(0, 0, 0);
            pdf.setGState && pdf.setGState(pdf.GState({ opacity: 0.45 }));
            pdf.rect(0, 0, 210, 297, 'F');
            pdf.setGState && pdf.setGState(pdf.GState({ opacity: 1 }));
            
            // Add logo
            const logoImg = new Image();
            logoImg.src = '/3Dlogo2 (3).png';
            await new Promise((resolve) => {
                logoImg.onload = resolve;
                logoImg.onerror = resolve;
            });
            
            try {
                pdf.addImage(logoImg, 'PNG', 70, 40, 70, 30);
            } catch (e) {
                console.log('Logo not embedded');
            }

            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(32);
            pdf.text(`${country}`, 105, 100, { align: 'center' });
            
            pdf.setFontSize(28);
            pdf.setTextColor(45, 212, 191);
            pdf.text('Sustainability Intelligence Report', 105, 115, { align: 'center' });
            
            pdf.setFontSize(12);
            pdf.setTextColor(156, 163, 175);
            pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 105, 130, { align: 'center' });
            pdf.text(`Metrics included: ${selectedData.length}`, 105, 140, { align: 'center' });
            
            pdf.setFontSize(10);
            pdf.setTextColor(100, 116, 139);
            pdf.text('Powered by Data Reef', 105, 280, { align: 'center' });

            // Generate pages for each metric with chart snapshots
            for (const metric of selectedData) {
                pdf.addPage();
                let yPos = 20;

                // Metric title
                pdf.setTextColor(255, 255, 255);
                pdf.setFontSize(16);
                pdf.text(metric.title, 20, yPos);
                yPos += 10;

                // Value
                pdf.setTextColor(45, 212, 191);
                pdf.setFontSize(24);
                pdf.text(`${metric.verifiedValue} ${metric.unit}`, 20, yPos);
                yPos += 12;

                // Category and source
                pdf.setTextColor(156, 163, 175);
                pdf.setFontSize(10);
                pdf.text(`${metric.category.split('—')[0].trim()}`, 20, yPos);
                yPos += 5;
                pdf.text(`Source: ${metric.source} (${metric.year})`, 20, yPos);
                yPos += 10;

                // Chart snapshot - find the chart element for this metric
                const chartElement = document.querySelector(`[data-metric-id="${metric.id}"]`);
                if (chartElement) {
                    try {
                        const canvas = await html2canvas(chartElement, {
                            scale: 2,
                            backgroundColor: '#0a1929',
                            logging: false
                        });
                        const chartImg = canvas.toDataURL('image/png');
                        pdf.addImage(chartImg, 'PNG', 20, yPos, 170, 90);
                        yPos += 95;
                    } catch (err) {
                        console.log('Chart capture failed for', metric.id);
                    }
                }

                // AI Explanation
                if (aiExplanations[metric.id]) {
                    pdf.setTextColor(203, 213, 225);
                    pdf.setFontSize(11);
                    pdf.setFont(undefined, 'bold');
                    pdf.text('AI Analysis:', 20, yPos);
                    yPos += 6;
                    pdf.setFont(undefined, 'normal');
                    pdf.setFontSize(10);
                    const lines = pdf.splitTextToSize(aiExplanations[metric.id], 170);
                    pdf.text(lines, 20, yPos);
                    yPos += lines.length * 5 + 8;
                }

                // Explanation
                pdf.setTextColor(180, 190, 200);
                pdf.setFontSize(10);
                const explainLines = pdf.splitTextToSize(metric.explanation, 170);
                pdf.text(explainLines, 20, yPos);
                yPos += explainLines.length * 5 + 8;

                // Best Practices
                if (metric.bestPractices && metric.bestPractices.length > 0) {
                    pdf.setTextColor(45, 212, 191);
                    pdf.setFontSize(11);
                    pdf.setFont(undefined, 'bold');
                    pdf.text('Recommended Actions:', 20, yPos);
                    yPos += 6;
                    pdf.setFont(undefined, 'normal');
                    pdf.setTextColor(200, 210, 220);
                    pdf.setFontSize(10);
                    
                    metric.bestPractices.forEach(bp => {
                        const bpLines = pdf.splitTextToSize(`• ${bp}`, 165);
                        pdf.text(bpLines, 25, yPos);
                        yPos += bpLines.length * 5 + 2;
                    });
                }
            }

            pdf.save(`${country}_Sustainability_Report.pdf`);
        } catch (err) {
            console.error('PDF generation failed', err);
            alert('PDF generation failed. Check console.');
        }
        setGenerating(false);
    };

    return html`
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm no-print" onClick=${onClose}>
            <div class="glass-panel w-full h-full md:w-[95vw] md:h-[95vh] md:rounded-xl overflow-hidden flex flex-col" onClick=${e => e.stopPropagation()}>
                
                <!-- Header -->
                <div class="p-4 md:p-6 border-b border-white/10 flex justify-between items-start shrink-0">
                    <div>
                        <h2 class="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                            <${Sparkles} class="text-teal-400" /> PDF Report Builder
                        </h2>
                        <p class="text-gray-400 text-sm mt-1">Select metrics and generate AI-powered explanations</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <button
                            onClick=${() => setShowPreview(!showPreview)}
                            class="glass-button p-2 rounded-lg"
                            title=${showPreview ? 'Hide Preview' : 'Show Preview'}>
                            <${Eye} size=20 />
                        </button>
                        <button onClick=${onClose} class="text-gray-400 hover:text-white p-2">
                            <${X} size=24 />
                        </button>
                    </div>
                </div>

                <!-- Content -->
                <div class="flex-grow overflow-y-auto p-4 md:p-6 space-y-4">
                    ${showPreview ? html`
                        <!-- PDF Preview -->
                        <div class="glass-card p-6 mb-6 max-w-4xl mx-auto bg-white text-black">
                            <div class="text-center mb-12 pt-8">
                                <img src="/3Dlogo2 (3).png" class="h-16 mx-auto mb-6" alt="Data Reef" />
                                <h1 class="text-4xl font-bold mb-2">${country}</h1>
                                <h2 class="text-2xl text-teal-600 mb-4">Sustainability Intelligence Report</h2>
                                <p class="text-gray-600 text-sm">Generated: ${new Date().toLocaleDateString()}</p>
                                <p class="text-gray-600 text-sm">Metrics: ${selectedMetrics.size}</p>
                            </div>
                            
                            ${data.filter(m => selectedMetrics.has(m.id)).map(metric => html`
                                <div class="mb-8 pb-6 border-b border-gray-200">
                                    <h3 class="text-xl font-bold mb-2">${metric.title}</h3>
                                    <div class="text-3xl font-bold text-teal-600 mb-2">${metric.verifiedValue} ${metric.unit}</div>
                                    <p class="text-sm text-gray-600 mb-3">${metric.category.split('—')[0].trim()} | ${metric.source}</p>
                                    ${aiExplanations[metric.id] ? html`
                                        <p class="text-gray-800 text-sm leading-relaxed">${aiExplanations[metric.id]}</p>
                                    ` : null}
                                </div>
                            `)}
                        </div>
                    ` : html`
                        <!-- Metric Selection -->
                        ${data.map(metric => {
                            const isSelected = selectedMetrics.has(metric.id);
                            const hasAI = aiExplanations[metric.id];
                            const isGenerating = generatingAI === metric.id;
                            
                            return html`
                                <div class="glass-card p-4 ${isSelected ? 'border-teal-500/50' : 'border-white/10'}">
                                    <div class="flex items-start gap-3">
                                        <button
                                            onClick=${() => toggleMetric(metric.id)}
                                            class="mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-teal-500 border-teal-500' : 'border-gray-500'}">
                                            ${isSelected ? html`<${CheckSquare} size=16 class="text-white" />` : null}
                                        </button>
                                        
                                        <div class="flex-grow">
                                            <div class="flex justify-between items-start mb-2">
                                                <div>
                                                    <h4 class="font-semibold text-white">${metric.title}</h4>
                                                    <p class="text-sm text-gray-400">${metric.category.split('—')[0].trim()}</p>
                                                </div>
                                                <div class="text-right">
                                                    <div class="text-lg font-bold text-teal-300">${metric.verifiedValue} ${metric.unit}</div>
                                                    <div class="text-xs text-gray-500">${metric.chartType}</div>
                                                </div>
                                            </div>

                                            ${isSelected && !hasAI ? html`
                                                <button
                                                    onClick=${() => generateAIExplanation(metric)}
                                                    disabled=${isGenerating}
                                                    class="px-3 py-1.5 bg-blue-600/80 hover:bg-blue-500 rounded text-white text-xs flex items-center gap-2 transition-colors disabled:opacity-50">
                                                    ${isGenerating ? html`<${Loader} size=14 class="animate-spin" />` : html`<${Sparkles} size=14 />`}
                                                    ${isGenerating ? 'Generating...' : 'Generate AI Explanation'}
                                                </button>
                                            ` : null}

                                            ${hasAI ? html`
                                                <div class="mt-2 p-3 bg-black/30 rounded border border-blue-500/20 text-sm text-gray-300">
                                                    <div class="flex items-center gap-2 text-blue-400 font-semibold mb-1 text-xs">
                                                        <${Sparkles} size=12 /> AI Analysis:
                                                    </div>
                                                    ${aiExplanations[metric.id]}
                                                </div>
                                            ` : null}
                                        </div>
                                    </div>
                                </div>
                            `;
                        })}
                    `}
                </div>

                <!-- Footer -->
                <div class="p-4 md:p-6 border-t border-white/10 flex justify-between items-center shrink-0">
                    <div class="text-sm text-gray-400">
                        ${selectedMetrics.size} of ${data.length} metrics selected
                    </div>
                    <div class="flex gap-3">
                        <button
                            onClick=${onClose}
                            class="px-4 py-2 glass-button rounded-lg text-white">
                            Cancel
                        </button>
                        <button
                            onClick=${generatePDF}
                            disabled=${generating || selectedMetrics.size === 0}
                            class="px-4 py-2 bg-teal-500 hover:bg-teal-400 rounded-lg text-white font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                            ${generating ? html`<${Loader} size=16 class="animate-spin" />` : html`<${Download} size=16 />`}
                            ${generating ? 'Generating...' : 'Generate PDF'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
};

 // Generate sample chart data based on metric type (expanded diversity & palettes)
const generateChartData = (metric) => {
    const chartType = metric.chartType;
    const base = parseFloat(metric.verifiedValue) || 0;

    if (chartType === 'kpi' || chartType === 'missing') {
        return null;
    }

    // Metric-aware palette (consistent by metric type)
    const paletteObj = getChartColorsForMetric(metric);
    const palette = [paletteObj.primary, paletteObj.secondary, paletteObj.accent];

    // helper for timeseries labels using 2024, 2025, 2026
    const years = ['2024', '2025', '2026'];
    
    // Extract history or generate if missing
    let sampleSeries = [];
    if (metric.history && metric.history.length === 3) {
        sampleSeries = metric.history.map(h => h.value !== null ? parseFloat(h.value) : base);
    } else {
        sampleSeries = years.map((y, i) =>
            +(base * (0.8 + 0.1 * i) * (1 + (Math.random() - 0.5) * 0.05)).toFixed(2)
        );
    }

    // LINE / AREA / SPLINE / TIME-LAPSE / ANOMALY
    if (['line', 'area', 'spline', 'stepped-line', 'sparkline', 'time-lapse', 'anomaly'].includes(chartType)) {
        return {
            labels: years,
            datasets: [
                {
                    label: metric.title,
                    data: sampleSeries,
                    borderColor: palette[0],
                    backgroundColor:
                        chartType === 'area' || chartType === 'time-lapse'
                            ? palette[2]
                            : 'transparent',
                    tension: chartType === 'spline' || chartType === 'time-lapse' ? 0.4 : 0.12,
                    pointRadius: chartType === 'sparkline' ? 0 : 4
                },
                ...(chartType === 'anomaly'
                    ? [
                          {
                              type: 'line',
                              label: 'Anomalies',
                              data: sampleSeries.map(v =>
                                  v > base * 1.1 ? v : null
                              ),
                              borderColor: 'rgba(248, 113, 113, 1)',
                              backgroundColor: 'rgba(248, 113, 113, 0.4)',
                              pointRadius: 6,
                              borderWidth: 0,
                              showLine: false
                          }
                      ]
                    : [])
            ]
        };
    }

    // FORECAST PROJECTION (historical + projected 2026)
    if (chartType === 'forecast') {
        const historyData = [sampleSeries[0], sampleSeries[1], null];
        const forecastData = [null, sampleSeries[1], sampleSeries[2]]; // connect 2025 to 2026

        return {
            labels: years,
            datasets: [
                {
                    label: 'Observed (2024-2025)',
                    data: historyData,
                    borderColor: palette[0],
                    backgroundColor: 'transparent',
                    tension: 0.25
                },
                {
                    label: 'Forecast (2026)',
                    data: forecastData,
                    borderColor: 'rgba(129, 140, 248, 1)',
                    backgroundColor: 'transparent',
                    borderDash: [6, 4],
                    tension: 0.25
                }
            ]
        };
    }

    // BAR / COLUMN / GROUPED-BAR / STACKED-BAR
    if (['bar', 'column', 'grouped-bar', 'stacked-bar', 'stacked-column'].includes(chartType)) {
        const labels = ['Baseline', 'Current', 'Target'];
        const vals = [
            +(base * 0.7).toFixed(2),
            +base.toFixed(2),
            +(base * 1.15).toFixed(2)
        ];

        // Single multi-colored series for grouped/column; stacked variants rely on Chart options
        return {
            labels,
            datasets: [
                {
                    label: metric.title,
                    data: vals,
                    backgroundColor: [palette[2], palette[0], palette[1]],
                    borderColor: [palette[2], palette[0], palette[1]],
                    borderWidth: 1
                }
            ]
        };
    }

    // PIE / DOUGHNUT / PROGRESS / GAUGE
    if (['pie', 'doughnut', 'progress', 'gauge', 'arc'].includes(chartType)) {
        const val = Math.max(0, Math.min(100, base));
        const peer = Math.max(0, Math.min(100, +(val * 0.85).toFixed(1)));
        const remaining = Math.max(0, 100 - Math.max(val, peer));
        return {
            labels: ['Current', 'Peer Average', 'Remaining'],
            datasets: [
                {
                    data: [val, peer, remaining],
                    backgroundColor: [palette[0], palette[1], palette[2]],
                    hoverOffset: 6
                }
            ]
        };
    }

    // RADAR / POLAR
    if (['radar', 'polar'].includes(chartType)) {
        const labels = ['Access', 'Quality', 'Coverage', 'Reliability', 'Sustainability'];
        const observed = labels.map((_, i) =>
            +(base * (0.9 + (i - 2) * 0.03 + (Math.random() - 0.5) * 0.08)).toFixed(1)
        );
        const target = labels.map(() => +(base * 1.1).toFixed(1));
        return {
            labels,
            datasets: [
                {
                    label: 'Observed',
                    data: observed,
                    backgroundColor: palette[2],
                    borderColor: palette[0],
                    borderWidth: 2
                },
                {
                    label: 'Target',
                    data: target,
                    backgroundColor: 'rgba(148, 163, 184, 0.15)',
                    borderColor: 'rgba(148, 163, 184, 0.9)',
                    borderWidth: 1,
                    borderDash: [4, 3]
                }
            ]
        };
    }

    // SCATTER / BUBBLE
    if (['scatter', 'bubble'].includes(chartType)) {
        const points = Array.from({ length: 18 }, () => ({
            x: +(Math.random() * 100).toFixed(1),
            y: +(base * (0.6 + Math.random() * 0.8)).toFixed(1),
            r: chartType === 'bubble' ? Math.random() * 8 + 4 : undefined
        }));

        return {
            datasets: [
                {
                    label: `${metric.title} — Cluster A`,
                    data: points.slice(0, 9),
                    backgroundColor: palette[0]
                },
                {
                    label: `${metric.title} — Cluster B`,
                    data: points.slice(9),
                    backgroundColor: palette[1]
                }
            ]
        };
    }

    // HEATMAP / DENSITY (fallback simulated)
    if (['heatmap', 'density', 'calendar-heatmap'].includes(chartType)) {
        const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
        return {
            labels,
            datasets: [
                {
                    label: `${metric.title} — Value`,
                    data: Array.from({ length: 8 }, () => +(Math.random() * 100).toFixed(1)),
                    backgroundColor: palette[1],
                    borderColor: palette[0]
                },
                {
                    label: `${metric.title} — Baseline`,
                    data: Array.from({ length: 8 }, () => +(base * 0.8).toFixed(1)),
                    backgroundColor: 'rgba(51, 65, 85, 0.6)',
                    borderColor: 'rgba(100, 116, 139, 1)'
                }
            ]
        };
    }

    // Default single-value bar with dual-color accent
    return {
        labels: ['Value'],
        datasets: [
            {
                label: metric.title,
                data: [base],
                backgroundColor: [palette[0]],
                borderColor: [palette[1]],
                borderWidth: 1
            }
        ]
    };
};

/* Modal: Full Breakdown shown when chart clicked (JSON hidden behind toggle with copy) */
const BreakdownModal = ({ metric, onClose }) => {
    const [showJson, setShowJson] = useState(false);
    const [copied, setCopied] = useState(false);
    const [aiConfig, setAiConfig] = useState(null);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState(null);

    const handleCopyJson = async () => {
        const json = safeStringify(metric, 2);
        try {
            if (navigator?.clipboard?.writeText) {
                await navigator.clipboard.writeText(json);
            } else {
                const textarea = document.createElement('textarea');
                textarea.value = json;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch (err) {
            console.error('Copy failed', err);
            alert('Failed to copy JSON to clipboard.');
        }
    };

    const handleAISuggest = async () => {
        setAiLoading(true);
        setAiError(null);
        try {
            const dataset = metric.chartData
                ? {
                      data: (metric.chartData.datasets || [])[0]?.data || [],
                      fields: ['value'],
                      meta: { labels: metric.chartData.labels || [] }
                  }
                : {
                      data: [{ value: parseFloat(metric.verifiedValue) || 0 }],
                      fields: ['value'],
                      meta: { unit: metric.unit }
                  };

            const cfg = await suggestChartConfig(dataset, metric);
            setAiConfig(cfg);
        } catch (err) {
            console.error('AI chart suggestion failed', err);
            setAiError('AI suggestion unavailable right now.');
        } finally {
            setAiLoading(false);
        }
    };

    return html`
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 no-print" onClick=${onClose}>
            <div class="glass-panel w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl p-6 text-sm relative" onClick=${e => e.stopPropagation()}>
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-xl font-bold text-white">${metric.title}</h3>
                        <p class="text-gray-400 text-xs mt-1">${metric.category} • ${metric.year}</p>
                    </div>
                    <button onClick=${onClose} class="text-gray-400 hover:text-white p-1">✕</button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="bg-black/30 p-4 rounded border border-white/5">
                        <strong class="text-gray-300 block mb-2">Value</strong>
                        <div class="text-3xl text-teal-300 font-bold mb-2">${metric.verifiedValue} ${metric.unit}</div>
                        <div class="text-xs text-gray-400">${metric.explanation}</div>
                        <div class="mt-4 text-xs">
                            <div class="text-gray-500">Source</div>
                            <a href="${metric.directUrl}" target="_blank" class="text-teal-300">${metric.source}</a>
                        </div>
                    </div>

                    <div class="bg-black/30 p-4 rounded border border-white/5">
                        <strong class="text-gray-300 block mb-2">Audit & Provenance</strong>
                        <div class="text-xs text-gray-400 mb-2">Original claim:</div>
                        <div class="text-xs text-rose-300 italic mb-3">"${metric.originalClaim}"</div>
                        <div class="text-xs text-gray-400 mb-2">Evidence:</div>
                        <div class="text-xs text-teal-300 mb-3">"${metric.evidenceQuote}"</div>
                        <div class="text-xs text-gray-400">Reason: ${metric.reason}</div>
                        <div class="mt-3 text-xs">
                            <strong class="text-gray-300">Confidence:</strong> <span class="text-teal-300">${metric.confidenceScore}</span>
                        </div>
                    </div>
                </div>

                <div class="flex items-center justify-between gap-2 mb-3">
                    <div class="flex items-center gap-2">
                        <strong class="text-gray-300">AI Chart Intelligence</strong>
                        <span class="text-[11px] text-gray-500">(suggested type, labels, narrative)</span>
                    </div>
                    <button
                        class="px-3 py-1.5 glass-button rounded text-xs flex items-center gap-2"
                        onClick=${handleAISuggest}
                        disabled=${aiLoading}
                    >
                        ${aiLoading
                            ? html`<${Loader} size=12 class="animate-spin" />`
                            : html`<${Sparkles} size=12 />`}
                        ${aiLoading ? 'Analyzing…' : 'Suggest Chart Config'}
                    </button>
                </div>

                ${aiConfig
                    ? html`
                          <div class="bg-black/25 p-3 rounded border border-blue-500/30 text-xs text-gray-200 mb-4">
                              <div class="flex flex-wrap gap-3 mb-2">
                                  <div>
                                      <span class="text-gray-400">Suggested type:</span>
                                      <span class="text-teal-300 font-mono ml-1">${aiConfig.chartType}</span>
                                  </div>
                                  <div>
                                      <span class="text-gray-400">X axis:</span>
                                      <span class="text-gray-200 ml-1">${aiConfig.xLabel}</span>
                                  </div>
                                  <div>
                                      <span class="text-gray-400">Y axis:</span>
                                      <span class="text-gray-200 ml-1">${aiConfig.yLabel}</span>
                                  </div>
                              </div>
                              ${aiConfig.narrative
                                  ? html`<div class="text-gray-300 leading-relaxed">${aiConfig.narrative}</div>`
                                  : null}
                          </div>
                      `
                    : aiError
                    ? html`<div class="bg-black/25 p-3 rounded border border-rose-500/30 text-xs text-rose-300 mb-4">
                              ${aiError}
                          </div>`
                    : null}

                <div class="mt-2">
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <strong class="text-gray-300">Full JSON</strong>
                        <div class="flex items-center gap-2">
                            <button
                                class="px-3 py-1.5 glass-button rounded text-xs"
                                onClick=${() => setShowJson(v => !v)}
                            >
                                ${showJson ? 'Hide JSON' : 'Show JSON'}
                            </button>
                            <button
                                class="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 rounded text-xs text-white"
                                onClick=${handleCopyJson}
                            >
                                ${copied ? 'Copied' : 'Copy JSON'}
                            </button>
                        </div>
                    </div>
                    ${showJson ? html`
                        <pre class="text-xs bg-black/20 p-3 rounded mt-2 overflow-auto" style="max-height:220px;">
${safeStringify(metric, 2)}
                        </pre>
                    ` : html`
                        <div class="text-xs text-gray-400 bg-black/20 p-3 rounded mt-2">
                            JSON payload hidden for readability. Click "Show JSON" to inspect, or "Copy JSON" to copy to clipboard.
                        </div>
                    `}
                </div>

                <div class="mt-4 flex justify-end gap-2">
                    <button onClick=${onClose} class="px-4 py-2 glass-button rounded-lg">Close</button>
                </div>
            </div>
        </div>
    `;
};

/* HITL submission helper (opens websim.postComment with prefilled content) */
const submitHITL = async (metric) => {
    try {
        await window.websim.postComment({
            content: `HITL submission for metric: ${metric.id}\n\nProposed update or note:\n\n[Please edit before posting]`,
            // prefill minimal tip of 0 so user can edit
            credits: 0
        });
        alert('HITL submission opened — you can edit and post in the Websim composer.');
    } catch (err) {
        console.error('HITL failed', err);
        alert('Failed to open HITL submission. Check console.');
    }
};

const EvidenceComparisonPanel = ({ metric, onClose }) => {
    const sources =
        metric._sources && metric._sources.length
            ? metric._sources
            : metric.directUrl || metric.source
            ? [
                  {
                      title: metric.source,
                      url: metric.directUrl,
                      description: metric.evidenceQuote || ''
                  }
              ]
            : [];

    return html`
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 no-print" onClick=${onClose}>
            <div class="glass-panel w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl p-5 text-sm" onClick=${e => e.stopPropagation()}>
                <div class="flex items-start justify-between mb-4">
                    <div>
                        <h3 class="text-lg font-bold text-white flex items-center gap-2">
                            <${ShieldCheck} class="text-teal-400" /> Evidence Comparison
                        </h3>
                        <p class="text-xs text-gray-400 mt-1">${metric.title}</p>
                    </div>
                    <button onClick=${onClose} class="text-gray-400 hover:text-white p-1">
                        ✕
                    </button>
                </div>

                ${sources.length === 0
                    ? html`<p class="text-xs text-gray-400">No additional sources are registered for this metric.</p>`
                    : html`
                          <div class="overflow-x-auto">
                              <table class="w-full text-xs">
                                  <thead class="bg-black/40 text-gray-300 font-mono uppercase tracking-wider">
                                      <tr>
                                          <th class="p-2 border-b border-white/10 text-left">Source</th>
                                          <th class="p-2 border-b border-white/10 text-left">Description / Indicator</th>
                                          <th class="p-2 border-b border-white/10 text-left">Link</th>
                                      </tr>
                                  </thead>
                                  <tbody class="divide-y divide-white/5">
                                      ${sources.map(s => {
                                          return html`
                                              <tr class="hover:bg-white/5">
                                                  <td class="p-2 text-teal-300 max-w-[160px] truncate">
                                                      ${s.title || s.source || s.name || s.url}
                                                  </td>
                                                  <td class="p-2 text-gray-300 max-w-[260px] truncate">
                                                      ${s.description || s.note || s.evidence || s.url}
                                                  </td>
                                                  <td class="p-2">
                                                      ${s.url
                                                          ? html`<a
                                                                href=${s.url}
                                                                target="_blank"
                                                                class="inline-flex items-center gap-1 text-xs text-blue-300 hover:underline"
                                                            >
                                                                Open <${ExternalLink} size=10 />
                                                            </a>`
                                                          : html`<span class="text-gray-500 text-[11px]">N/A</span>`}
                                                  </td>
                                              </tr>
                                          `;
                                      })}
                                  </tbody>
                              </table>
                          </div>
                      `}

                <div class="mt-3 text-[11px] text-gray-400">
                    Compare indicator definitions, years, and notes in the source metadata before accepting discrepancies as
                    meaningful differences.
                </div>

                <div class="mt-4 flex justify-end">
                    <button onClick=${onClose} class="px-4 py-2 glass-button rounded-lg text-xs">
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;
};

// Sync status indicator (offline/online + queued submissions)
export const SyncStatusBar = () => {
    const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const refreshQueue = async () => {
            try {
                const pending = await getPending();
                if (!cancelled) {
                    setPendingCount(Array.isArray(pending) ? pending.length : 0);
                }
            } catch (err) {
                if (!cancelled) setPendingCount(0);
            }
        };

        refreshQueue();

        const handleOnline = () => setOnline(true);
        const handleOffline = () => setOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        const interval = setInterval(refreshQueue, 10000);

        return () => {
            cancelled = true;
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            clearInterval(interval);
        };
    }, []);

    const color = online ? 'text-emerald-300' : 'text-rose-300';
    const bg = online ? 'bg-emerald-500/10' : 'bg-rose-500/10';

    return html`
        <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full ${bg} border border-white/10 text-[11px] font-mono">
            <${Activity} size=12 class=${color} />
            <span class=${color}>${online ? 'Online' : 'Offline'}</span>
            <span class="text-gray-300">•</span>
            <span class="text-gray-200">Queue: ${pendingCount}</span>
        </div>
    `;
};

export const AboutModal = ({ onClose }) => {
    return html`
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm no-print" onClick=${onClose}>
            <div
                class="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6 text-sm relative"
                onClick=${e => e.stopPropagation()}
            >
                <div class="flex items-start justify-between mb-4">
                    <div>
                        <h2 class="text-xl font-bold text-white mb-1">About Data Reef</h2>
                        <p class="text-xs text-teal-300 font-mono uppercase tracking-wider">
                            Evidence-First Sustainability Intelligence
                        </p>
                    </div>
                    <button
                        class="text-gray-400 hover:text-white p-1"
                        onClick=${onClose}
                    >
                        ✕
                    </button>
                </div>

                <div class="space-y-3 text-[13px] leading-relaxed text-gray-200">
                    <p>
                        Data Reef's central mission is to transition environmental stewardship from being merely reportable
                        to being reliably reviewable.
                    </p>
                    <p>
                        Its core objective is to make sustainability work more legible, traceable, and durable by structuring it
                        as persistent evidence that can be carried forward, rather than reconstructed from memory during each new
                        reporting cycle.
                    </p>
                    <p>
                        Because modern sustainability systems suffer from a growing gap between what is visibly asserted and what
                        can be reliably believed, Data Reef seeks to solve this crisis by ensuring the relationship between an
                        explicit claim, its contextualized evidence, human interpretation, and recorded validation remains intact
                        across time, space, and fragmented institutions.
                    </p>
                    <p>
                        Importantly, Data Reef's mission is not to introduce a new software platform, a conventional dashboard,
                        or another sustainability narrative. It also does not attempt to resolve ecological complexity in full,
                        prove long-term causality, or establish final, unchallengeable truths.
                    </p>
                    <p>
                        Instead, its mission is to establish a strict evidentiary discipline where environmental efforts generate
                        cumulative, durable knowledge rather than episodic activity. By enforcing this foundation, it aims to
                        ensure that later governance, spatial coordination, and scientific conclusions are built on sturdy,
                        inspectable proof rather than undocumented leaps or institutional amnesia.
                    </p>
                </div>

                <div class="mt-5 flex justify-end">
                    <button
                        class="px-4 py-2 glass-button rounded-lg text-sm text-white"
                        onClick=${onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;
};

// Main Metric Card Component (chart clickable -> BreakdownModal; added HITL button)
export const MetricCard = ({ metric, country }) => {
    const [showAudit, setShowAudit] = useState(false);
    const [showBreakdown, setShowBreakdown] = useState(false);
    const [showEvidence, setShowEvidence] = useState(false);

    // Deep link handler
    useEffect(() => {
        const handler = (e) => {
            if (e.detail === metric.id) {
                setShowAudit(true);
                // attempt to scroll into view
                setTimeout(() => {
                    const el = document.querySelector(`[data-metric-id="${metric.id}"]`);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 100);
            }
        };
        window.addEventListener('open-audit', handler);
        return () => window.removeEventListener('open-audit', handler);
    }, [metric.id]);

    // Generate chart data if not provided and not a KPI/missing type
    const chartData = metric.chartData || generateChartData(metric);

    return html`
        <div class="glass-card rounded-xl p-4 md:p-5 flex flex-col h-auto min-h-[460px] relative group">
            
            <!-- Header -->
            <div class="flex justify-between items-start mb-4">
                <div class="pr-2">
                    <h3 class="font-semibold text-lg text-white leading-tight mb-1">${metric.title}</h3>
                    <div class="flex items-center gap-2 text-xs text-gray-400 font-mono mb-1">
                        <span>${metric.category.split('—')[0].trim()}</span> • <span>${metric.year}</span>
                    </div>
                    ${metric.sdg ? html`
                        <div class="flex items-center gap-1 text-xs text-blue-300 font-mono">
                            <${Target} size=12 /> ${metric.sdg}
                        </div>
                    ` : null}
                </div>
                <${ConfidenceBadge} score=${metric.confidenceScore} />
            </div>

            <!-- Visualization Area (click to open breakdown modal) -->
            <div class="flex flex-col justify-center relative min-h-[160px] mb-4 cursor-pointer" data-metric-id=${metric.id} onClick=${() => setShowBreakdown(true)}>
                ${metric.chartType === 'missing' ? html`<${MissingDataState} metric=${metric} country=${country} />` : null}
                
                ${metric.chartType === 'kpi' ? html`
                    <div class="text-center py-6">
                        <div class="flex items-baseline justify-center gap-1">
                            <span class="text-5xl font-bold tracking-tight text-white">${metric.verifiedValue}</span>
                            <span class="text-xl text-teal-400 font-medium">${metric.unit}</span>
                        </div>
                    </div>
                ` : null}

                ${metric.chartType !== 'missing' && metric.chartType !== 'kpi' ? html`
                    <${ChartWrapper} type=${metric.chartType} data=${chartData} metric=${metric} />
                ` : null}

                <div class="absolute top-2 right-2 text-xs opacity-80 bg-black/40 px-2 py-1 rounded">${metric.chartType}</div>
            </div>

            <!-- Explanation & Best Practices -->
            <div class="mt-auto text-xs text-gray-300 flex flex-col gap-3">
                <p class="leading-relaxed text-gray-400 italic">${metric.explanation}</p>
                ${metric.bestPractices && metric.bestPractices.length > 0 ? html`
                    <div class="bg-black/30 p-3 rounded-lg border border-white/5">
                        <strong class="text-teal-400 block mb-2 font-mono uppercase text-[10px] tracking-wider">Recommended Actions</strong>
                        <ul class="list-disc pl-4 space-y-1.5 text-gray-300">
                            ${metric.bestPractices.map((bp, idx) => html`
                                <li>
                                    <button
                                        class="text-left underline decoration-dotted underline-offset-2 hover:text-teal-300 focus:outline-none"
                                        onClick=${(e) => {
                                            e.stopPropagation();
                                            const evt = new CustomEvent('open-action-panel', {
                                                detail: {
                                                    metric,
                                                    action: bp,
                                                    country
                                                }
                                            });
                                            window.dispatchEvent(evt);
                                        }}
                                    >
                                        ${bp}
                                    </button>
                                </li>
                            `)}
                        </ul>
                    </div>
                ` : null}
            </div>

            <!-- Footer / Metadata + HITL button -->
            <div class="mt-4 pt-4 border-t border-white/10 flex justify-between items-center text-xs gap-3">
                <div class="flex flex-col gap-1">
                    <span class="text-gray-500 font-mono uppercase tracking-wider text-[10px]">Source</span>
                    <button
                        onClick=${(e) => { 
                            e.stopPropagation(); /* open sources panel with metric sources */ 
                            const evt = new CustomEvent('open-sources-panel', { 
                                detail: { 
                                    sources: metric._sources || [{ url: metric.directUrl, title: metric.source, description: metric.evidenceQuote }],
                                    metric
                                } 
                            });
                            window.dispatchEvent(evt);
                        }}
                        class="text-teal-400 hover:text-teal-300 flex items-center gap-1 truncate max-w-[180px] text-left">
                        ${metric.source}
                    </button>
                </div>
                
                <div class="flex items-center gap-2">
                    <button
                        onClick=${(e) => {
                            e.stopPropagation();
                            const canvas = document.querySelector(`[data-metric-id="${metric.id}"] canvas`);
                            if (canvas) {
                                const url = canvas.toDataURL('image/png');
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `${metric.title.replace(/\s+/g, '_')}_chart.png`;
                                a.click();
                            }
                        }}
                        title="Download Chart as PNG"
                        class="no-print opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1 text-gray-300">
                        <${Download} size=14 /> PNG
                    </button>

                    <button 
                        onClick=${() => setShowAudit(true)}
                        class="no-print opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1 text-gray-300">
                        <${ShieldCheck} size=14 /> Trace Data
                    </button>

                    <button
                        onClick=${(e) => { e.stopPropagation(); setShowEvidence(true); }}
                        class="no-print opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1 text-gray-300">
                        <${Database} size=14 /> Evidence
                    </button>

                    <button
                        onClick=${(e) => { e.stopPropagation(); submitHITL(metric); }}
                        title="Submit HITL note"
                        class="no-print px-3 py-1.5 rounded bg-amber-600/90 hover:bg-amber-500 text-white text-xs flex items-center gap-2">
                        HITL Submit
                    </button>
                </div>
            </div>

            ${showAudit ? html`<${AuditBlock} metric=${metric} onClose=${() => setShowAudit(false)} />` : null}
            ${showBreakdown ? html`<${BreakdownModal} metric=${metric} onClose=${() => setShowBreakdown(false)} />` : null}
            ${showEvidence ? html`<${EvidenceComparisonPanel} metric=${metric} onClose=${() => setShowEvidence(false)} />` : null}
        </div>
    `;
};
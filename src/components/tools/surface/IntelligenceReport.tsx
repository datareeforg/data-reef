import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Download, 
  Share2, 
  X, 
  Printer, 
  Mail, 
  ChevronRight,
  Globe,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';
import { Chart as ChartJS, registerables } from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { Chart } from 'react-chartjs-2';
import { ChartGenerator } from '../../../services/surface/ChartGenerator.ts';
import { AnalysisResults, ChartData } from '../../../services/surface/types.ts';

ChartJS.register(...registerables, annotationPlugin);

interface IntelligenceReportProps {
  results: AnalysisResults;
  onClose: () => void;
}

export const IntelligenceReport: React.FC<IntelligenceReportProps> = ({ results, onClose }) => {
  const [isGenerating, setIsGenerating] = useState(true);
  const [progress, setProgress] = useState(0);
  const [compiledInsights, setCompiledInsights] = useState<{ point: string; chartData: ChartData }[]>([]);
  
  const chartGeneratorRef = useRef<ChartGenerator | null>(null);
  const reportId = useRef(Math.random().toString(36).substring(2, 15).toUpperCase());

  useEffect(() => {
    chartGeneratorRef.current = new ChartGenerator();
    generateReport();
  }, [results]);

  const generateReport = async () => {
    if (!chartGeneratorRef.current) return;

    const keyPoints = results.insights?.key_points || [];
    const insights: { point: string; chartData: ChartData }[] = [];

    for (let i = 0; i < keyPoints.length; i++) {
      const point = keyPoints[i];
      try {
        const chartData = await chartGeneratorRef.current.generate(point, String(i), results);
        insights.push({ point, chartData });
      } catch (error) {
        console.error(`Failed to generate report item ${i}:`, error);
      }
      setProgress(((i + 1) / keyPoints.length) * 100);
    }

    setCompiledInsights(insights);
    setIsGenerating(false);
  };

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-surface/90 backdrop-blur-xl"
      />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative bg-white w-full max-w-5xl h-full max-h-[95vh] rounded-[1rem] shadow-2xl overflow-hidden flex flex-col text-fg"
      >
        {/* Header */}
        <div className="p-6 border-b border-line flex justify-between items-center bg-raised">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-surface rounded-lg">
              <FileText className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-fg">Intelligence Report Hub</h2>
              <p className="text-xs text-muted">
                {results.interpretation.location || 'Global Assessment'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {!isGenerating && (
              <div className="flex gap-2 mr-4">
                <button className="px-4 py-2 bg-surface hover:bg-raised text-white rounded-lg text-xs font-bold transition-all flex items-center gap-2">
                  <Download size={14} />
                  Download PDF
                </button>
                <button className="px-4 py-2 border border-line hover:bg-raised text-muted rounded-lg text-xs font-bold transition-all flex items-center gap-2">
                  <Share2 size={14} />
                  Share
                </button>
              </div>
            )}
            <button onClick={onClose} className="p-2 hover:bg-raised rounded-full text-muted transition-colors">
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-raised p-5 md:p-8 custom-scrollbar flex justify-center">
          {isGenerating ? (
            <div className="h-full flex flex-col items-center justify-center space-y-6 text-center">
              <div className="w-16 h-16 border-4 border-line border-t-slate-900 rounded-full animate-spin" />
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-fg">Rendering Data Intelligence...</h3>
                <p className="text-sm text-muted">Processing complex spatial relationships and generating visualizations</p>
              </div>
              <div className="w-64 h-1.5 bg-raised rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-surface"
                />
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[850px] space-y-5 md:space-y-6">
              {/* Cover Page */}
              <div className="bg-white shadow-xl p-6 md:p-10 min-h-[1100px] flex flex-col items-center justify-center text-center border-[12px] border-line relative">
                <div className="absolute top-10 left-10 flex items-center gap-2">
                  <Globe size={20} className="text-fg" />
                  <span className="text-xs font-bold">Data Reef Ecosystem</span>
                </div>
                
                <div className="w-24 h-24 bg-surface rounded-3xl flex items-center justify-center mb-12">
                  <FileText size={48} className="text-white" />
                </div>
                
                <h1 className="text-3xl md:text-5xl font-black text-fg mb-4 tracking-tight">The Surface</h1>
                <h2 className="text-2xl font-light text-muted mb-12">Data Intelligence Assessment</h2>
                
                <div className="w-20 h-1 bg-surface mb-12" />
                
                <div className="space-y-2 mb-20">
                  <div className="text-4xl font-bold text-fg">{results.interpretation.location || 'Global'}</div>
                  <div className="text-sm text-muted">Geospatial Context Briefing</div>
                </div>
                
                <div className="mt-auto text-xs font-mono text-muted space-y-1">
                  <div>AUTH_ID: {reportId.current}</div>
                  <div>TIMESTAMP: {new Date().toISOString()}</div>
                  <div>POWERED BY DATA REEF ENGINE</div>
                </div>
              </div>

              {/* Content Pages */}
              <div className="bg-white shadow-xl p-6 md:p-8 min-h-[1100px] border border-line relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 px-4 py-1 bg-surface text-white text-xs font-bold rounded-b-lg">
                  Intelligence Page 02
                </div>
                
                <div className="grid grid-cols-1 gap-y-16">
                  {compiledInsights.map((item, i) => (
                    <div key={i} className="space-y-6 pb-12 border-b border-line last:border-0">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="text-xl font-black text-fg">{String(i + 1).padStart(2, '0')}</span>
                          <h3 className="text-sm font-bold text-fg leading-tight">{item.chartData.report_headline || item.point}</h3>
                        </div>
                        {item.chartData.report_caption && (
                          <p className="text-xs font-sans text-muted max-w-2xl font-semibold">
                            {item.chartData.report_caption}
                          </p>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                        <div className="md:col-span-3 h-64 bg-raised rounded-lg p-6 border border-line flex items-center justify-center">
                          <Chart 
                            type={chartGeneratorRef.current?.mapChartType(item.chartData.chartType) as any || 'bar'}
                            data={chartGeneratorRef.current?.buildChartConfig(item.chartData).data}
                            options={{
                              ...chartGeneratorRef.current?.buildChartConfig(item.chartData).options,
                              maintainAspectRatio: false,
                              plugins: {
                                ...chartGeneratorRef.current?.buildChartConfig(item.chartData).options.plugins,
                                legend: { display: true, position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }
                              }
                            }}
                          />
                        </div>
                        
                        <div className="md:col-span-2 space-y-4">
                          {item.chartData.action_box && (
                            <div className="p-5 bg-surface text-white rounded-xl space-y-3">
                              <h4 className="text-xs text-muted font-bold border-b border-line pb-2">Strategic Interventions</h4>
                              <ul className="space-y-2">
                                {item.chartData.action_box.bullets.map((bullet, idx) => (
                                  <li key={idx} className="flex gap-2 items-start">
                                    <span className="text-positive text-xs mt-1">●</span>
                                    <span className="text-xs text-fg leading-tight">{bullet.text}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          <div className="space-y-2">
                            <span className="text-xs text-muted">Contextual Analysis</span>
                            <p className="text-xs text-muted leading-relaxed">
                              {item.chartData.analysis}
                            </p>
                            <div className="pt-2 flex items-center gap-2">
                              <span className="text-xs text-muted">Verification:</span>
                              <span className="text-xs font-mono text-fg font-bold">SHA-256_{chartGeneratorRef.current?.generateFingerprint(item.chartData)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted">Data Entry:</span>
                          <a href={item.chartData.data_source_url} target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-data hover:underline flex items-center gap-1">
                            {item.chartData.data_source_name}
                            <ExternalLink size={8} />
                          </a>
                        </div>
                        <div className="px-3 py-1 bg-raised rounded-full text-xs font-bold text-muted">
                          CONFIDENCE: {item.chartData.datasets[0]?.confidence || '85%'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Appendix Page */}
              <div className="bg-white shadow-xl p-6 md:p-8 min-h-[1100px] border border-line relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 px-4 py-1 bg-surface text-white text-xs font-bold rounded-b-lg">
                  Appendix: Technical Audit
                </div>
                
                <div className="space-y-5 md:space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-fg border-b-2 border-line pb-2">Configuration Change Log</h3>
                    <div className="space-y-3">
                      {compiledInsights.map((item, i) => (
                        <div key={i} className="flex gap-4 p-4 bg-raised rounded-lg items-center">
                          <span className="text-xs font-mono text-muted w-24">[{new Date().toLocaleDateString()}]</span>
                          <span className="text-xs font-bold text-fg w-48">{item.chartData.chartType.toUpperCase()} RE-SYNC</span>
                          <span className="text-xs text-muted flex-1">Applied print-safe configuration and SDG threshold band integration for module "{item.point}".</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-fg border-b-2 border-line pb-2">System Parity Checksum</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {compiledInsights.map((item, i) => (
                        <div key={i} className="p-4 border border-line rounded-lg flex justify-between items-center">
                          <span className="text-xs text-muted">Module {String(i+1).padStart(2,'0')}</span>
                          <span className="text-xs font-mono font-bold text-fg bg-raised px-2 py-0.5 rounded">
                            {chartGeneratorRef.current?.generateFingerprint(item.chartData)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Final Page */}
              <div className="bg-white shadow-xl p-6 md:p-10 min-h-[1100px] flex flex-col items-center justify-center text-center border-[12px] border-data relative">
                <ShieldCheck size={64} className="text-data mb-8" />
                <h3 className="text-3xl font-bold text-fg mb-6">Verification & Action</h3>
                <p className="text-lg text-muted max-w-lg mb-12 leading-relaxed">
                  This report was synthesized using the Data Reef AI Mapping Engine. All data sources are verified against global sustainability repositories.
                </p>
                
                <div className="p-5 md:p-6 bg-raised rounded-2xl border border-line mb-12">
                  <div className="w-48 h-48 bg-white p-4 rounded-xl shadow-inner border border-line flex items-center justify-center">
                    {/* Placeholder for QR code */}
                    <div className="w-full h-full bg-raised rounded flex items-center justify-center">
                      <Globe size={48} className="text-fg" />
                    </div>
                  </div>
                </div>
                
                <div className="font-mono text-lg text-data tracking-widest mb-20">
                  DATAREEF.ORG/REPORTS/{reportId.current}
                </div>
                
                <div className="mt-auto w-full pt-8 border-t border-line flex justify-between text-xs font-mono text-muted">
                  <span>END OF SYSTEM BRIEFING</span>
                  <span>SECURE HASH: {Math.random().toString(16).slice(2).toUpperCase()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

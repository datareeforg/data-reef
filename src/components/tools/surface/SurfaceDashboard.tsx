import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  Download, 
  Share2, 
  FileText, 
  X, 
  Maximize2, 
  TrendingUp, 
  TrendingDown,
  Info,
  Globe,
  ExternalLink,
  Save,
  Code
} from 'lucide-react';
import { Chart as ChartJS, registerables } from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { Chart } from 'react-chartjs-2';
import { ChartGenerator } from '../../../services/surface/ChartGenerator.ts';
import { ChartData } from '../../../services/surface/types.ts';

ChartJS.register(...registerables, annotationPlugin);

interface SurfaceDashboardProps {
  location: string;
  topics: { id: string; name: string }[];
  onClose: () => void;
}

export const SurfaceDashboard: React.FC<SurfaceDashboardProps> = ({ location, topics, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Initializing Dashboard Engine...');
  const [dashboardData, setDashboardData] = useState<ChartData[]>([]);
  const [heroImage, setHeroImage] = useState<string | null>(null);
  
  const chartGeneratorRef = useRef<ChartGenerator | null>(null);

  useEffect(() => {
    chartGeneratorRef.current = new ChartGenerator();
    generateDashboard();
  }, [location, topics]);

  const generateDashboard = async () => {
    if (!chartGeneratorRef.current) return;

    setIsLoading(true);
    setProgress(0);
    setDashboardData([]);

    // Simulate hero image generation (or fetch from API)
    setHeroImage(`https://picsum.photos/seed/${location}/1200/400`);

    const results: ChartData[] = [];
    for (let i = 0; i < topics.length; i++) {
      const topic = topics[i];
      setLoadingText(`Analyzing ${topic.name} in ${location}...`);
      
      try {
        const data = await chartGeneratorRef.current.generate(
          `Analyze ${topic.name} in ${location}`,
          `dash-${i}`,
          { location, topic: topic.name }
        );
        results.push(data);
      } catch (error) {
        console.error(`Failed to generate data for ${topic.name}:`, error);
      }
      
      setProgress(((i + 1) / topics.length) * 100);
    }

    setDashboardData(results);
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-surface/80 backdrop-blur-md"
      />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative bg-surface w-full max-w-7xl h-full max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-line"
      >
        {/* Header */}
        <div className="p-6 border-b border-line flex justify-between items-center bg-surface/50">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-positive/10 rounded-lg">
              <BarChart3 className="text-positive" size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-fg">Sustainability Performance Dashboard</h2>
              <p className="text-xs text-muted">{location}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:flex gap-2 mr-4">
              <button className="px-4 py-2 bg-raised hover:bg-raised text-muted rounded-xl text-xs font-bold transition-all flex items-center gap-2">
                <Save size={14} />
                Save
              </button>
              <button className="px-4 py-2 bg-raised hover:bg-raised text-muted rounded-xl text-xs font-bold transition-all flex items-center gap-2">
                <Code size={14} />
                Embed
              </button>
              <button className="px-4 py-2 bg-positive hover:bg-positive text-fg rounded-xl text-xs font-bold transition-all flex items-center gap-2">
                <Download size={14} />
                Export PDF
              </button>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-raised rounded-full text-muted transition-colors">
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 md:p-6 custom-scrollbar">
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-5 md:space-y-6">
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 border-4 border-positive/20 rounded-full" />
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  className="absolute inset-0 border-4 border-positive border-t-transparent rounded-full"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Globe className="text-positive" size={32} />
                </div>
              </div>
              
              <div className="text-center space-y-4 max-w-md">
                <h3 className="text-xl font-bold text-fg">{loadingText}</h3>
                <div className="w-full h-1.5 bg-raised rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-positive"
                  />
                </div>
                <p className="text-xs text-muted">
                  Synthesizing multi-source intelligence layers...
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5 md:space-y-6">
              {/* Hero Section */}
              {heroImage && (
                <div className="relative h-64 rounded-3xl overflow-hidden border border-line shadow-2xl">
                  <img src={heroImage} alt={location} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
                  <div className="absolute bottom-8 left-8">
                    <h1 className="text-4xl font-bold text-fg mb-2">{location}</h1>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-positive/20 text-positive rounded-full text-xs border border-positive/30">
                        Aerial Intelligence Overview
                      </span>
                      <span className="text-muted text-xs font-sans font-semibold">
                        Real-time environmental synchronization active
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Dashboard Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-auto">
                {dashboardData.map((data, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`bg-surface/40 backdrop-blur-md border border-line rounded-3xl p-6 flex flex-col gap-4 hover:border-positive/30 transition-all group ${
                      data.grid_layout_hints?.is_full_width ? 'lg:col-span-3 md:col-span-2' : ''
                    }`}
                    style={{
                      order: -(data.grid_layout_hints?.importance || 3)
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-fg group-hover:text-positive transition-colors">{topics[i].name}</h3>
                        <p className="text-xs text-muted">Indicator Analysis</p>
                      </div>
                      <div className="p-2 bg-raised rounded-lg">
                        <Maximize2 size={14} className="text-muted" />
                      </div>
                    </div>

                    <div className="h-48 relative">
                      <Chart 
                        type={chartGeneratorRef.current?.mapChartType(data.chartType) as any || 'bar'}
                        data={chartGeneratorRef.current?.buildChartConfig(data).data}
                        options={chartGeneratorRef.current?.buildChartConfig(data).options}
                      />
                    </div>

                    {data.action_box && (
                      <div className="p-4 bg-positive/5 rounded-2xl border border-positive/10 space-y-3">
                        <h4 className="text-xs text-positive font-bold flex items-center gap-2">
                          <TrendingUp size={12} />
                          Action Recommendations
                        </h4>
                        <ul className="space-y-2">
                          {data.action_box.bullets.map((bullet, idx) => (
                            <li key={idx} className="flex gap-3 items-start">
                              <div className="mt-1">
                                {bullet.icon === 'shield' ? <div className="p-1 bg-positive/20 rounded-full"><Save size={8} className="text-positive" /></div> :
                                 bullet.icon === 'wrench' ? <div className="p-1 bg-warning/20 rounded-full"><Code size={8} className="text-warning" /></div> :
                                 <div className="p-1 bg-negative/20 rounded-full"><Info size={8} className="text-negative" /></div>}
                              </div>
                              <span className="text-xs text-muted leading-tight">{bullet.text}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="space-y-3">
                      <p className="text-xs text-muted leading-relaxed line-clamp-3">
                        {data.analysis}
                      </p>
                      <div className="flex items-center justify-between pt-3 border-t border-line/50">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-muted">Source:</span>
                          <a 
                            href={data.data_source_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs font-mono text-positive hover:underline flex items-center gap-1"
                          >
                            {data.data_source_name}
                            <ExternalLink size={8} />
                          </a>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-mono text-positive">94%</span>
                          <TrendingUp size={10} className="text-positive" />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ShieldCheck, 
  Target, 
  Download, 
  Database, 
  ExternalLink,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText
} from 'lucide-react';
import { Metric } from '../../../services/dashboard/globalData.ts';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { resolveToken } from '../../../lib/chartTheme.ts';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const ConfidenceBadge: React.FC<{ score: number; level?: string }> = ({ score, level }) => {
  const displayLevel = level || (score > 0.9 ? 'Verified' : score > 0.7 ? 'Probable' : 'Experimental');
  const color = displayLevel === 'High' || score > 0.9 ? 'text-positive bg-positive/10' : 
                displayLevel === 'Medium' || score > 0.7 ? 'text-warning bg-warning/10' : 
                'text-data bg-data/10';
  
  return (
    <div className={`px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${color} border border-current opacity-70`}>
      <ShieldCheck size={10} />
      {displayLevel} ({(score * 100).toFixed(0)}%)
    </div>
  );
};

export const ChartWrapper: React.FC<{ type: string; data: any; metric: Metric }> = ({ type, data, metric }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: type === 'radar' ? undefined : {
      x: { 
        display: type !== 'gauge',
        grid: { display: false },
        ticks: {}
      },
      y: {
        display: type !== 'gauge',
        grid: {},
        ticks: {}
      }
    }
  };

  const renderChart = () => {
    switch (type) {
      case 'line':
      case 'area':
      case 'forecast':
        return <Line data={data} options={options} />;
      case 'bar':
        return <Bar data={data} options={options} />;
      case 'gauge':
      case 'doughnut':
        return <Doughnut data={data} options={{ ...options, cutout: '70%', rotation: type === 'gauge' ? -90 : 0, circumference: type === 'gauge' ? 180 : 360 }} />;
      default:
        return <div className="flex items-center justify-center h-full text-muted text-xs font-mono">Visualization: {type}</div>;
    }
  };

  return (
    <div className="w-full h-full min-h-[120px] relative">
      {renderChart()}
    </div>
  );
};

export const MetricCard: React.FC<{ 
  metric: Metric; 
  country: string;
  onAudit: (m: Metric) => void;
  onEvidence: (m: Metric) => void;
}> = ({ metric, country, onAudit, onEvidence }) => {
  
  // Chart Data Generation from live history
  const generateChartData = (m: Metric) => {
    const historicalPoints = m.history || [];
    const labels = historicalPoints.map(h => h.year);
    const dataPoints = historicalPoints.map(h => h.value);
    
    const base = parseFloat(m.verifiedValue) || 0;
    
    if (m.chartType === 'gauge') {
        const val = Math.max(0, Math.min(100, base));
        return {
            labels: ['Current', 'Remaining'],
            datasets: [{
                data: [val, 100 - val],
                backgroundColor: [resolveToken('data'), resolveToken('grid')],
                borderWidth: 0
            }]
        };
    }

    return {
      labels: labels.length > 0 ? labels : ['2023', '2024', '2025'],
      datasets: [
        {
          label: m.title,
          data: dataPoints.length > 0 ? dataPoints : [base * 0.9, base, base * 1.05],
          borderColor: resolveToken('data'),
          backgroundColor: 'rgba(20, 184, 166, 0.1)',
          fill: m.chartType === 'area' || m.chartType === 'forecast',
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 5
        }
      ]
    };
  };

  const chartData = generateChartData(metric);

  return (
    <div className="glass-card bg-surface/20 rounded-xl p-5 flex flex-col h-auto relative group border border-line hover:border-data/20 transition-all duration-500">
      <div className="flex justify-between items-start mb-4">
        <div className="pr-2">
          <h3 className="font-sans text-lg text-fg leading-tight mb-1 font-semibold">{metric.title}</h3>
          <div className="flex items-center gap-2 text-xs text-muted mb-1">
            <span>{metric.category}</span> • <span>{metric.year}</span>
          </div>
          {metric.sdg && (
            <div className="flex items-center gap-1 text-xs text-data">
              <Target size={10} /> {metric.sdg}
            </div>
          )}
        </div>
        <ConfidenceBadge score={metric.confidenceScore} />
      </div>

      <div className="flex flex-col justify-center relative min-h-[120px] mb-4">
        <ChartWrapper type={metric.chartType} data={chartData} metric={metric} />
        <div className="absolute top-2 right-2 text-xs opacity-40">{metric.chartType}</div>
      </div>

      <div className="mt-auto text-xs text-muted flex flex-col gap-3">
        <p className="leading-relaxed text-muted italic">"{metric.explanation}"</p>
        
        {metric.bestPractices.length > 0 && (
          <div className="bg-black/20 p-3 rounded-lg border border-line">
            <strong className="text-data block mb-2 text-xs">Strategic Recommendations</strong>
            <ul className="space-y-1.5 text-muted">
              {metric.bestPractices.map((bp, idx) => (
                <li key={idx} className="flex gap-2">
                  <div className="w-1 h-1 rounded-full bg-data/50 mt-1.5 shrink-0" />
                  <span className="text-left font-sans text-muted text-xs leading-tight font-semibold">
                    {bp}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-line flex justify-between items-center text-xs gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-muted text-xs">Primary Source</span>
          <a href={metric.directUrl} target="_blank" rel="noopener noreferrer" className="text-data hover:text-data flex items-center gap-1 truncate max-w-[140px]">
            {metric.source}
            <ExternalLink size={10} />
          </a>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onAudit(metric)}
            className="px-2 py-1.5 rounded bg-fg/5 hover:bg-fg/10 border border-line flex items-center gap-1 text-muted transition-colors"
          >
            <ShieldCheck size={12} /> Trace
          </button>

          <button 
            onClick={() => onEvidence(metric)}
            className="px-2 py-1.5 rounded bg-fg/5 hover:bg-fg/10 border border-line flex items-center gap-1 text-muted transition-colors"
          >
            <Database size={12} /> Data
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';

export const VisionAnalyzer: React.FC = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        
        const res = await fetch('/api/ai/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: "gemini-2.5-flash-image",
            contents: {
              parts: [
                { text: "Analyze this image (receipt, menu, or chart). Extract key data points related to environmental impact, resource usage, or ecological metrics. If it's a chart, summarize the trends. If it's a receipt/menu, estimate the carbon footprint or water usage of the items listed. Return a structured summary." },
                { inlineData: { data: base64Data, mimeType: file.type } }
              ]
            }
          })
        });

        if (!res.ok) throw new Error('Vision analysis request failed');
        const data = await res.json();

        setResult(data.text || "No data extracted.");
        setIsAnalyzing(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Vision Analysis Error:", error);
      setIsAnalyzing(false);
      setResult("Vision analysis currently unavailable.");
    }
  };

  return (
    <div className="fixed top-24 right-4 md:right-8 z-[200] max-w-[calc(100vw-2rem)]">
      <div className="bg-surface/80 backdrop-blur-sm scholarly-border p-4 rounded-xl shadow-xl max-w-xs">
        <label className="flex items-center gap-3 cursor-pointer hover:text-accent transition-colors">
          <Camera size={20} />
          <span className="text-xs">Analyze Field Data</span>
          <input type="file" className="hidden" onChange={handleUpload} accept="image/*" />
        </label>

        {isAnalyzing && (
          <div className="mt-4 flex items-center gap-2 text-accent">
            <Loader2 size={16} className="animate-spin" />
            <span className="text-xs font-mono">Extracting metrics...</span>
          </div>
        )}

        {result && (
          <div className="mt-4 p-3 bg-fg/5 rounded scholarly-border">
            <p className="text-xs text-muted mb-1">Extracted Insights</p>
            <p className="text-xs font-sans leading-relaxed font-semibold">{result}</p>
            <button 
              onClick={() => setResult(null)}
              className="mt-2 text-xs text-muted hover:text-accent"
            >
              Clear
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

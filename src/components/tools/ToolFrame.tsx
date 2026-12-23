import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Maximize2, RefreshCw, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ToolFrameProps {
  url: string;
  title: string;
}

export const ToolFrame: React.FC<ToolFrameProps> = ({ url, title }) => {
  const navigate = useNavigate();
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  const handleReload = () => {
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-surface flex flex-col pt-16">
      {/* Tool Header - The "Ecosystem" Part */}
      <div className="h-14 bg-fg/5 backdrop-blur-md border-b border-line px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/tools')}
            className="flex items-center gap-2 text-xs text-muted hover:text-accent transition-colors group"
          >
            <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
            Registry
          </button>
          <div className="w-px h-4 bg-fg/10" />
          <div className="flex items-center gap-2">
            <Layers size={14} className="text-muted" />
            <span className="font-sans text-lg text-fg font-semibold">{title}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-surface/50 rounded-full px-3 py-1 border border-line">
            <div className="w-1.5 h-1.5 rounded-full bg-positive animate-pulse" />
            <span className="text-xs text-muted">Native Frame Active</span>
          </div>
          <button 
            onClick={handleReload}
            className="p-2 text-muted hover:text-accent transition-colors"
            title="Reload Tool"
          >
            <RefreshCw size={14} />
          </button>
          <button 
            onClick={() => window.open(url, '_blank')}
            className="p-2 text-muted hover:text-accent transition-colors"
            title="Open in New Tab"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>

      {/* The Tool Iframe */}
      <div className="flex-1 w-full relative">
        <iframe 
          ref={iframeRef}
          src={url}
          className="absolute inset-0 w-full h-full border-none"
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
};

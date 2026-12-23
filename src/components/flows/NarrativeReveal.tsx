import React, { useEffect } from 'react';
import { motion, useTransform, useMotionValue } from 'framer-motion';
import { useZoom } from '../../contexts/ZoomContext.tsx';

interface IllustrationProps {
    progress: number;
    sectionId: string;
    children: React.ReactNode;
    threshold: [number, number];
    position?: { top?: string, left?: string, right?: string, bottom?: string };
    title: string;
    description: string;
}

export const NarrativeReveal: React.FC<IllustrationProps> = ({ 
    progress, sectionId, children, threshold, position = {}, title, description 
}) => {
    const mProgress = useMotionValue(progress);
    const { zoomIn } = useZoom();

    useEffect(() => {
        mProgress.set(progress);
    }, [progress, mProgress]);

    // Reveal child elements based on global scroll progress
    const opacity = useTransform(
        mProgress,
        [threshold[0] - 0.05, threshold[0], threshold[1], threshold[1] + 0.05],
        [0, 1, 1, 0]
    );

    const translateY = useTransform(
        mProgress,
        [threshold[0] - 0.05, threshold[0], threshold[1], threshold[1] + 0.05],
        [20, 0, 0, -20]
    );

    const handleZoom = (e: React.MouseEvent) => {
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        zoomIn({
            id: sectionId,
            title,
            content: (
                <div className="space-y-6">
                    <p>{description}</p>
                    <div className="p-6 bg-fg/5 rounded-2xl border border-line space-y-4">
                        <span className="text-xs text-muted">Technical Specs</span>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-sm font-mono tracking-tighter">Lat: -18.28</div>
                            <div className="text-sm font-mono tracking-tighter">Lng: 147.69</div>
                            <div className="text-sm font-mono tracking-tighter">Depth: 12.4m</div>
                            <div className="text-sm font-mono tracking-tighter">Temp: 27.2°C</div>
                        </div>
                    </div>
                </div>
            ),
            element: e.currentTarget as HTMLElement,
            coord: { x: rect.left + rect.width / 2 - window.innerWidth / 2, y: rect.top + rect.height / 2 - window.innerHeight / 2 }
        });
    };

    return (
        <motion.div
            onClick={handleZoom}
            style={{ 
                opacity: opacity, 
                translateY: translateY, 
                position: 'fixed',
                ...position,
                zIndex: 30,
                pointerEvents: 'auto'
            }}
            className="hidden lg:block cursor-zoom-in group"
        >
            <div className="relative">
                {children}
                <motion.div 
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute -top-4 -right-4 bg-accent text-surface p-2 rounded-full shadow-lg"
                >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
                </motion.div>
            </div>
        </motion.div>
    );
};

export const UrbanRunoffSketch = ({ progress }: { progress: number }) => (
    <NarrativeReveal 
        progress={progress} 
        sectionId="city" 
        threshold={[0.08, 0.22]} 
        position={{ top: '25%', right: '8%' }}
        title="Urban Runoff Analysis"
        description="High-resolution mapping of non-point source pollution vectors. This sketch visualizes the primary drainage topology calculated via 2026 lidar data, highlighting the historical nitrogen-pulse pathway into the coastal lagoon."
    >
        <div className="max-w-xs space-y-6 filter drop-shadow-2xl">
            <svg width="240" height="180" viewBox="0 0 240 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-data">
                <motion.path 
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    transition={{ duration: 2 }}
                    d="M30 150C50 140 70 160 90 150S130 130 150 140S190 120 210 130" 
                    stroke="currentColor" 
                    strokeWidth="1.5" 
                    strokeDasharray="6 4" 
                />
                <circle cx="120" cy="110" r="6" fill="currentColor" className=" opacity-50" />
                <path d="M50 120Q80 80 110 120T170 120" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
                <text x="30" y="30" fill="currentColor" className="text-xs">Drainage Topology V4.2</text>
            </svg>
            <div className="bg-raised/90 backdrop-blur-2xl p-6 rounded-2xl border border-data/30 shadow-2xl">
                <p className="text-xs font-sans text-fg/90 leading-relaxed font-semibold">
                    Visualizing urban metabolite pathways. High nitrogen concentrations detected in coastal runoff during 72-hour rain events.
                </p>
            </div>
        </div>
    </NarrativeReveal>
);

export const WastewaterPlumeSketch = ({ progress }: { progress: number }) => (
    <NarrativeReveal 
        progress={progress} 
        sectionId="shoreline" 
        threshold={[0.25, 0.4]} 
        position={{ bottom: '15%', right: '5%' }}
        title="Sub-surface Plume Modeling"
        description="Hydrodynamic dispersion analysis of the primary coastal outfall. Monitoring the transition of effluent from buoyancy-driven local plumes into depth-integrated nutrient fluxes."
    >
        <div className="max-w-xs space-y-4 filter drop-shadow-2xl">
            <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-data">
                <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 4" />
                <path d="M100 20Q140 60 100 100T100 180" stroke="currentColor" strokeWidth="2" className="" />
                <path d="M60 100Q100 140 140 100" stroke="currentColor" strokeWidth="1" opacity="0.3" />
                <text x="110" y="40" fill="currentColor" className="text-xs font-mono tracking-widest rotate-90">Plume Dispersion Mode</text>
            </svg>
            <div className="bg-raised/90 backdrop-blur-2xl p-6 rounded-3xl border border-data/30">
                <p className="text-xs font-sans text-fg/90 leading-relaxed font-semibold">
                    Sub-surface outfall modeling. Tracking the nutrient pulse as it bypasses seagrass filters and impacts deep-water coral colonies.
                </p>
            </div>
        </div>
    </NarrativeReveal>
);

export const ThermalPlumeSketch = ({ progress }: { progress: number }) => (
    <NarrativeReveal 
        progress={progress} 
        sectionId="ocean" 
        threshold={[0.42, 0.6]} 
        position={{ top: '35%', left: '10%' }}
        title="Thermal Mass Topology"
        description="Satellite-derived Sea Surface Temperature (SST) anomalies. This visualization tracks the accumulation of Degree Heating Weeks (DHW) which directly correlates with acute biological stress in coral polyps."
    >
        <div className="max-w-xs space-y-6 filter drop-shadow-2xl">
            <svg width="280" height="220" viewBox="0 0 280 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-warning">
                <circle cx="140" cy="110" r="70" stroke="currentColor" strokeWidth="0.5" strokeDasharray="10 5" className="animate-spin-slow" />
                <path d="M140 50V170M80 110H200" stroke="currentColor" strokeWidth="0.5" opacity="0.2" />
                <motion.path 
                    animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    d="M110 90C120 80 160 80 170 90S200 120 170 130S120 130 110 120S90 100 110 90Z" 
                    fill="currentColor" 
                />
                <text x="150" y="65" fill="currentColor" className="text-xs">Thermal Mass Delta</text>
            </svg>
            <div className="bg-raised/90 backdrop-blur-2xl p-6 rounded-2xl border border-warning/30">
                <p className="text-xs font-sans text-fg/90 leading-relaxed font-semibold">
                    Degree Heating Weeks (DHW) calculation. Sustained stress levels approaching the mass bleaching threshold for shallow Acropora.
                </p>
            </div>
        </div>
    </NarrativeReveal>
);

export const BiodiversityMapSketch = ({ progress }: { progress: number }) => (
    <NarrativeReveal 
        progress={progress} 
        sectionId="biodiversity" 
        threshold={[0.65, 0.8]} 
        position={{ bottom: '20%', left: '8%' }}
        title="Genetic Connectivity Map"
        description="Analysis of functional redundancy and species migration corridors. We track the spatial distribution of herbivorous fish which are critical for the suppression of macroalgal blooms following thermal events."
    >
        <div className="max-w-xs space-y-6 filter drop-shadow-2xl">
            <svg width="220" height="220" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-positive">
                <rect x="25" y="25" width="170" height="170" rx="12" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" />
                <motion.circle 
                    animate={{ r: [15, 18, 15] }}
                    transition={{ duration: 5, repeat: Infinity }}
                    cx="60" cy="60" r="15" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                />
                <circle cx="160" cy="160" r="28" stroke="currentColor" strokeWidth="2" strokeDasharray="1 2" />
                <path d="M60 75V145M75 160H132" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
                <text x="35" y="45" fill="currentColor" className="text-xs tracking-tighter">Genetic Connectivity Core</text>
            </svg>
            <div className="bg-raised/90 backdrop-blur-2xl p-6 rounded-2xl border border-positive/30">
                <p className="text-xs font-sans text-fg/90 leading-relaxed font-semibold">
                    Functional redundancy analysis. Mapping the spatial distribution of herbivorous fish necessary for suppressing macroalgal growth.
                </p>
            </div>
        </div>
    </NarrativeReveal>
);

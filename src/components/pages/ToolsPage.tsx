import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Waves, Layout, Search, Microscope, BookOpen, ArrowRight, Shield, Filter, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LegibilityLayer, ProtectedText } from '../core/LegibilitySystem.tsx';
import { ToolsRegistry, ToolDefinition } from '../../tools/registry.ts';

const ICON_MAP = {
  Waves,
  Layout,
  Microscope,
  Search,
  BookOpen,
  Shield
};

export const ToolsPage: React.FC = () => {
  const allTools = ToolsRegistry.getAllTools();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = useMemo(() => {
    const cats = new Set(allTools.map(t => t.category));
    return ['All', ...Array.from(cats)];
  }, [allTools]);

  const filteredTools = useMemo(() => {
    return allTools.filter(tool => {
      const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
      const matchesSearch = tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            tool.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [allTools, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-fg text-surface pt-32 pb-24 px-6 sm:px-6 lg:px-24 relative overflow-hidden">
      {/* Atmospheric Background Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute inset-0 bg-gradient-to-b from-surface via-raised to-surface" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-10">
        {/* Header Section */}
        <LegibilityLayer theme="dark" intensity="low">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-fg/20" />
              <span className="text-xs text-data font-bold px-4 py-1 bg-data/10 rounded-full border border-data/20">
                Data Reef Monitorium Registry
              </span>
              <div className="h-px flex-1 bg-fg/20" />
            </div>

            <div className="text-center md:text-left space-y-4">
              <h1 className="text-3xl md:text-5xl md:text-6xl font-serif text-surface tracking-tighter">
                Scientific <span className="text-data">Apparatus</span>
              </h1>
              <p className="max-w-3xl text-surface/90 font-sans text-xl leading-relaxed font-semibold">
                Our suite of analytical instruments designed to translate raw environmental streams 
                into actionable intelligence and verifiable policy frameworks.
              </p>
            </div>
          </div>
        </LegibilityLayer>

        {/* Navigation & Search Filters */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 p-6 bg-fg/[0.04] backdrop-blur-xl rounded-2xl border border-line shadow-2xl">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="flex items-center gap-2 mr-4 text-surface/60 text-xs">
              <Filter size={14} /> Categories:
            </div>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-xs transition-all font-bold ${
                  selectedCategory === cat 
                    ? 'bg-data text-fg' 
                    : 'bg-fg/5 text-surface/80 hover:bg-fg/10 hover:text-surface border border-line'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-surface/65" size={16} />
            <input
              type="text"
              placeholder="Search instruments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-fg/80 border border-line rounded-full pl-11 pr-4 py-3 text-surface font-mono text-xs placeholder:text-surface/65 focus:outline-none focus:border-data transition-colors shadow-inner"
            />
          </div>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <AnimatePresence>
            {filteredTools.map((tool: ToolDefinition, idx: number) => {
              const Icon = ICON_MAP[tool.iconName] || Waves;
              return (
                <motion.div
                  key={tool.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group relative"
                >
                  <Link to={tool.path} className="block h-full">
                    <div className="h-full bg-fg/[0.04] backdrop-blur-2xl border border-line rounded-3xl p-5 md:p-6 transition-all duration-300 hover:bg-fg/[0.07] hover:border-data/40 hover:-translate-y-1.5 shadow-2xl flex flex-col justify-between">
                      <div>
                        {/* Top row: Icon & Badges */}
                        <div className="flex items-start justify-between mb-8">
                          <div 
                            className="w-18 h-18 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-lg border border-line"
                            style={{ backgroundColor: `${tool.color}15`, color: tool.color }}
                          >
                            <Icon size={34} strokeWidth={1.5} />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-surface/80 py-1.5 px-4 bg-fg/5 border border-line rounded-full font-bold">
                              {tool.category}
                            </span>
                            <span className="text-xs text-data py-1.5 px-3 bg-data/20 rounded-full font-bold border border-data/30">
                              {tool.version}
                            </span>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <div className="space-y-4">
                          <h3 className="text-3xl md:text-4xl font-serif text-surface group-hover:text-data transition-colors">
                            {tool.title}
                          </h3>
                          <p className="text-surface/90 leading-relaxed font-sans text-lg font-semibold">
                            {tool.description}
                          </p>
                        </div>
                      </div>

                      {/* Footer: Status & Action */}
                      <div className="mt-10 pt-6 border-t border-line flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-2.5 h-2.5 rounded-full ${tool.status === 'Ready' ? 'bg-positive' : 'bg-warning'}`} />
                          <span className="text-xs text-surface/80 font-bold">{tool.status}</span>
                          {tool.authRequired && (
                            <span className="text-xs text-data px-2 py-0.5 bg-data/10 rounded ml-2 border border-data/20">Secured</span>
                          )}
                        </div>
                        <div className="text-xs text-data group-hover:text-data transition-colors flex items-center gap-2 font-bold">
                          Initialize <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filteredTools.length === 0 && (
          <div className="text-center py-12 md:py-16 space-y-4 bg-fg/[0.02] rounded-3xl border border-line">
            <Terminal size={48} className="mx-auto text-surface/55" />
            <h3 className="text-2xl font-sans text-surface font-semibold">No analytical instruments found</h3>
            <p className="text-surface/60 font-mono text-xs">Try adjusting your category filter or search query.</p>
          </div>
        )}

        {/* Bottom Status Bar */}
        <div className="mt-24 pt-12 border-t border-line flex flex-col md:flex-row justify-between items-center gap-8 p-5 md:p-6 bg-fg/[0.03] backdrop-blur-xl rounded-3xl border">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-data/10 text-data rounded-2xl border border-data/20">
              <BookOpen size={20} />
            </div>
            <div>
              <p className="text-xs text-surface font-bold">Encrypted Protocol Active</p>
              <p className="font-mono text-xs text-surface/60">All tools are authenticated via encrypted data-reef protocol.</p>
            </div>
          </div>
          <div className="flex gap-6 lg:gap-8 text-right">
            <div className="space-y-1">
              <p className="text-xs text-surface/60">System Status</p>
              <p className="text-sm text-positive font-sans font-bold">Nominal Operations</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-surface/60">Registry Version</p>
              <p className="text-sm text-data font-sans font-bold">v.2.5.1-Stable</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

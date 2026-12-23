import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Globe, Tag, Check, ArrowRight } from 'lucide-react';

interface DiscoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'location' | 'topic';
  onSelect: (value: string) => void;
  selectedValue?: string;
}

const COUNTRIES = [
  "Australia", "Bahamas", "Belize", "Brazil", "Colombia", "Costa Rica", "Cuba", 
  "Dominican Republic", "Egypt", "Fiji", "France (New Caledonia)", "Honduras", 
  "Indonesia", "Jamaica", "Japan", "Kenya", "Madagascar", "Malaysia", "Maldives", 
  "Mauritius", "Mexico", "Micronesia", "Palau", "Panama", "Papua New Guinea", 
  "Philippines", "Saudi Arabia", "Seychelles", "Solomon Islands", "Sri Lanka", 
  "Tanzania", "Thailand", "Tonga", "Vanuatu", "Vietnam"
];

const TOPICS = [
  { id: 'reef-health', label: 'Reef Health', category: 'Ecological' },
  { id: 'tourism-impact', label: 'Tourism Impact', category: 'Economic' },
  { id: 'carbon-sequestration', label: 'Carbon Sequestration', category: 'Climate' },
  { id: 'water-quality', label: 'Water Quality', category: 'Environmental' },
  { id: 'biodiversity', label: 'Biodiversity', category: 'Ecological' },
  { id: 'coastal-protection', label: 'Coastal Protection', category: 'Infrastructure' },
  { id: 'sustainable-fisheries', label: 'Sustainable Fisheries', category: 'Economic' },
  { id: 'plastic-pollution', label: 'Plastic Pollution', category: 'Environmental' },
];

export const DiscoveryModal: React.FC<DiscoveryModalProps> = ({ 
  isOpen, 
  onClose, 
  type, 
  onSelect,
  selectedValue 
}) => {
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    const list = type === 'location' ? COUNTRIES : TOPICS.map(t => t.label);
    return list.filter(item => item.toLowerCase().includes(search.toLowerCase()));
  }, [type, search]);

  const categories = type === 'topic' ? Array.from(new Set(TOPICS.map(t => t.category))) : [];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-modal-layer flex items-center justify-center p-4 md:p-8">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-fg/60 backdrop-blur-md"
          />
          
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-surface w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
          >
            {/* Header */}
            <div className="p-5 md:p-6 border-b border-line flex justify-between items-center bg-accent/[0.02]">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-fg/5 rounded-2xl text-accent">
                  {type === 'location' ? <Globe size={20} /> : <Tag size={20} />}
                </div>
                <div>
                  <span className="text-xs text-muted">System Discovery</span>
                  <h2 className="text-2xl font-sans text-fg leading-none font-semibold">
                    Select {type === 'location' ? 'Location' : 'Topic'}
                  </h2>
                </div>
              </div>
              <button onClick={onClose} className="p-3 hover:bg-fg/5 rounded-full text-muted transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Search */}
            <div className="p-6 border-b border-line">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                <input 
                  type="text"
                  placeholder={`Search ${type === 'location' ? 'countries' : 'topics'}...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-accent/[0.02] border border-line rounded-2xl py-4 pl-12 pr-6 text-sm font-mono focus:outline-none focus:border-accent/30 transition-all"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {type === 'topic' && search === '' ? (
                <div className="space-y-5 md:space-y-6">
                  {categories.map(cat => (
                    <div key={cat} className="space-y-4">
                      <h4 className="text-xs text-muted pl-2">{cat}</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {TOPICS.filter(t => t.category === cat).map(topic => (
                          <button
                            key={topic.id}
                            onClick={() => {
                              onSelect(topic.label);
                              onClose();
                            }}
                            className={`flex items-center justify-between p-4 rounded-2xl border transition-all text-left group ${
                              selectedValue === topic.label 
                                ? 'bg-accent border-accent text-surface' 
                                : 'bg-accent/[0.02] border-line hover:border-accent/20'
                            }`}
                          >
                            <span className="text-sm font-sans font-semibold">{topic.label}</span>
                            {selectedValue === topic.label ? <Check size={14} /> : <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredItems.map(item => (
                    <button
                      key={item}
                      onClick={() => {
                        onSelect(item);
                        onClose();
                      }}
                      className={`flex items-center justify-between p-4 rounded-2xl border transition-all text-left group ${
                        selectedValue === item 
                          ? 'bg-accent border-accent text-surface' 
                          : 'bg-accent/[0.02] border-line hover:border-accent/20'
                      }`}
                    >
                      <span className="text-sm font-sans font-semibold">{item}</span>
                      {selectedValue === item ? <Check size={14} /> : <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

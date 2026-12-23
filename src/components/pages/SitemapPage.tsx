import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HeroSection } from '../core/HeroSection.tsx';
import { Map, Waves, Anchor, Droplets, Library, Globe, BarChart3, Shield, Info } from 'lucide-react';

export const SitemapPage: React.FC = () => {
  const sections = [
    {
      title: "Core Exploration",
      links: [
        { name: "The Surface", path: "/surface", icon: Waves },
        { name: "The Shoreline", path: "/shoreline", icon: Anchor },
        { name: "The Pulse", path: "/pulse", icon: Droplets },
        { name: "The Library", path: "/library", icon: Library },
        { name: "The Reef", path: "/reef", icon: Globe },
        { name: "Data Reef", path: "/data-reef", icon: BarChart3 },
      ]
    },
    {
      title: "Legal & Information",
      links: [
        { name: "Terms of Service", path: "/terms", icon: Shield },
        { name: "Privacy Protocol", path: "/privacy", icon: Info },
        { name: "Sitemap", path: "/sitemap", icon: Map },
      ]
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-surface"
    >
      <HeroSection title="Sitemap" />
      <div className="max-w-4xl mx-auto py-16 md:py-20 px-4 md:px-8 space-y-12">
        {sections.map((section) => (
          <div key={section.title} className="space-y-5 md:space-y-6">
            <h2 className="text-4xl font-serif text-fg border-b border-line pb-6">{section.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {section.links.map((link) => (
                <Link 
                  key={link.path} 
                  to={link.path}
                  className="flex items-center gap-6 p-5 md:p-6 scholarly-border rounded-3xl bg-accent/[0.02] hover:bg-accent/[0.05] transition-all group"
                >
                  <div className="p-4 bg-fg/5 rounded-2xl text-muted group-hover:text-accent transition-colors">
                    <link.icon size={24} />
                  </div>
                  <span className="text-2xl font-sans text-muted group-hover:text-accent transition-colors font-semibold">{link.name}</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

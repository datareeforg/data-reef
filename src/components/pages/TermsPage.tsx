import React from 'react';
import { motion } from 'framer-motion';
import { HeroSection } from '../core/HeroSection.tsx';

export const TermsPage: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-surface"
    >
      <HeroSection title="Terms of Service" />
      <div className="max-w-4xl mx-auto py-16 md:py-20 px-4 md:px-8 space-y-5 md:space-y-6">
        <section className="space-y-6">
          <h2 className="text-3xl font-serif text-fg">1. Acceptance of Terms</h2>
          <p className="text-muted leading-relaxed font-sans font-semibold">
            By accessing the Data Reef Observatory, you agree to comply with these systemic audit protocols. Our data is provided for scholarly exploration and biological accountability.
          </p>
        </section>
        <section className="space-y-6">
          <h2 className="text-3xl font-serif text-fg">2. Data Usage</h2>
          <p className="text-muted leading-relaxed font-sans font-semibold">
            All datasets retrieved from the Library are subject to the Global Reef Audit Protocol. Users must cite the source authority when utilizing these metabolic records in external research.
          </p>
        </section>
        <section className="space-y-6">
          <h2 className="text-3xl font-serif text-fg">3. Accountability</h2>
          <p className="text-muted leading-relaxed font-sans font-semibold">
            Users are responsible for the ethical interpretation of the biogenic ledger. Misrepresentation of systemic stress levels is strictly prohibited.
          </p>
        </section>
      </div>
    </motion.div>
  );
};

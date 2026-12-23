import React from 'react';
import { motion } from 'framer-motion';
import { HeroSection } from '../core/HeroSection.tsx';

export const PrivacyPage: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-surface"
    >
      <HeroSection title="Privacy Protocol" />
      <div className="max-w-4xl mx-auto py-16 md:py-20 px-4 md:px-8 space-y-5 md:space-y-6">
        <section className="space-y-6">
          <h2 className="text-3xl font-serif text-fg">1. Data Collection</h2>
          <p className="text-muted leading-relaxed font-sans font-semibold">
            We collect minimal personal metadata. Our primary focus is the collection of systemic environmental data. Your interactions with the biogenic ledger are recorded for audit purposes only.
          </p>
        </section>
        <section className="space-y-6">
          <h2 className="text-3xl font-serif text-fg">2. Information Security</h2>
          <p className="text-muted leading-relaxed font-sans font-semibold">
            All user data is encrypted and stored within our decentralized metabolic architecture. We prioritize the integrity of the systemic memory.
          </p>
        </section>
        <section className="space-y-6">
          <h2 className="text-3xl font-serif text-fg">3. Third-Party Access</h2>
          <p className="text-muted leading-relaxed font-sans font-semibold">
            We do not sell your metadata. Data sharing is limited to verified scholarly institutions participating in the Reef Audit Protocol.
          </p>
        </section>
      </div>
    </motion.div>
  );
};

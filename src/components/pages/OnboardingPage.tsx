import React, { Suspense } from 'react';
import { OnboardingGuide } from '../onboarding/OnboardingGuide.tsx';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { TopBar } from '../navigation/TopBar.tsx';
import { useAuth } from '../../hooks/useAuth.ts';
import { useMetricPipeline } from '../../hooks/useMetricPipeline.ts';

export const OnboardingPage: React.FC = () => {
  const { profile } = useAuth();
  const { globalMetrics } = useMetricPipeline();

  return (
    <div className="min-h-screen bg-surface overflow-x-hidden">
      {/* Background elements to match the app aesthetic */}
      <div className="fixed inset-0 pointer-events-none opacity-30">
        <div className="absolute top-0 left-0 w-full h-[1000px] bg-gradient-to-b from-data/10 to-transparent blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-full h-[1000px] bg-gradient-to-t from-accent/5 to-transparent blur-[120px]" />
      </div>

      <main className="relative z-10 pt-32 pb-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <OnboardingGuide />
        </motion.div>
      </main>
    </div>
  );
};

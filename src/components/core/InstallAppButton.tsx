/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Download, Check } from 'lucide-react';

export const InstallAppButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      console.log('[PWA EVENT] beforeinstallprompt received, caching prompt');
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      console.log('[PWA EVENT] appinstalled received, app is now native');
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`[PWA install user outcome]: ${outcome}`);
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  if (isInstalled) {
    return (
      <div 
        className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full bg-positive/10 border border-positive/20 text-positive text-xs leading-none h-10 select-none cursor-help shrink-0"
        title="App active in Standalone mode"
        id="pwa-badge-installed"
      >
        <Check size={11} className="text-positive" />
        <span>PWA Active</span>
      </div>
    );
  }

  if (!deferredPrompt) {
    return null;
  }

  return (
    <button
      onClick={handleInstallClick}
      className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-data/10 hover:bg-data/20 border border-data/30 text-data text-xs leading-none h-10 transition-all select-none cursor-pointer shrink-0 duration-300"
      title="Install Data Reef Workspace as Native Application"
      id="pwa-install-button"
    >
      <Download size={11} className="animate-bounce" />
      <span>Install App</span>
    </button>
  );
};

/**
 * Bell + alert tray for the Global Sustainability hub. New threshold crossings
 * surface as a toast and stay in the tray until read.
 */
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, AlertTriangle, TrendingUp, TrendingDown, X, CheckCheck } from 'lucide-react';
import { MetricState, GlobalMetrics } from '../../../types.ts';
import { Metric } from '../../../services/dashboard/globalData.ts';
import {
  ReefAlert, AlertSeverity, THRESHOLDS, evaluateReefAlerts,
  loadAlerts, saveAlerts, loadBaseline, saveBaseline,
} from '../../../services/dashboard/reefAlerts.ts';

interface Props {
  metrics?: Record<string, MetricState>;
  globalMetrics?: GlobalMetrics;
  country?: { name: string; metrics: Metric[] };
}

const STYLE: Record<AlertSeverity, { ring: string; text: string; bg: string; Icon: any }> = {
  critical: { ring: 'border-negative/40', text: 'text-negative', bg: 'bg-negative/10', Icon: AlertTriangle },
  warning: { ring: 'border-warning/40', text: 'text-warning', bg: 'bg-warning/10', Icon: TrendingDown },
  positive: { ring: 'border-positive/40', text: 'text-positive', bg: 'bg-positive/10', Icon: TrendingUp },
};
const RANK: Record<AlertSeverity, number> = { critical: 0, warning: 1, positive: 2 };

const timeAgo = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
};

export const ReefAlertCenter: React.FC<Props> = ({ metrics, globalMetrics, country }) => {
  const [alerts, setAlerts] = useState<ReefAlert[]>(loadAlerts);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<ReefAlert | null>(null);
  const trayRef = useRef<HTMLDivElement>(null);

  // Evaluate thresholds whenever the data changes
  useEffect(() => {
    if (!metrics || !globalMetrics) return;
    const baseline = loadBaseline();
    const candidates = evaluateReefAlerts(metrics, globalMetrics, baseline, country);
    saveBaseline(globalMetrics.reefHealthIndex);

    setAlerts(prev => {
      // A recovered reef clears the band alert so a future drop alerts again
      let next = globalMetrics.reefHealthIndex >= THRESHOLDS.criticalHealth
        ? prev.filter(a => a.id !== 'rhi-critical-band')
        : prev;
      const known = new Set(next.map(a => a.id));
      const fresh = candidates
        .filter(c => !known.has(c.id))
        .map(c => ({ ...c, at: Date.now(), read: false }));
      if (!fresh.length && next === prev) return prev;
      if (fresh.length) {
        setToast([...fresh].sort((a, b) => RANK[a.severity] - RANK[b.severity])[0]);
      }
      next = [...fresh, ...next];
      saveAlerts(next);
      return next;
    });
  }, [metrics, globalMetrics, country]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 7000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (trayRef.current && !trayRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const update = (fn: (a: ReefAlert[]) => ReefAlert[]) =>
    setAlerts(prev => { const next = fn(prev); saveAlerts(next); return next; });

  const unread = alerts.filter(a => !a.read);
  const hasCritical = unread.some(a => a.severity === 'critical');

  return (
    <div className="relative" ref={trayRef}>
      <button
        onClick={() => { setOpen(o => !o); setToast(null); }}
        className="p-2 text-muted hover:text-fg transition-colors relative"
        aria-label={`Reef alerts (${unread.length} unread)`}
      >
        <Bell size={18} className={hasCritical ? 'text-negative' : ''} />
        {unread.length > 0 && (
          <span className={`absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full text-xs font-bold leading-4 text-center text-surface ${hasCritical ? 'bg-negative animate-pulse' : 'bg-data'}`}>
            {unread.length}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="fixed md:absolute left-3 right-3 md:left-auto md:right-0 top-16 md:top-12 md:w-[380px] max-h-[70vh] flex flex-col bg-raised/95 backdrop-blur-3xl border border-line rounded-3xl shadow-[0_30px_80px_rgba(0,0,0,0.6)] overflow-hidden z-[700]"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-line">
              <div>
                <div className="text-xs text-fg font-bold">Reef Alerts</div>
                <div className="text-xs text-muted mt-1">
                  Thresholds · RHI &lt; {THRESHOLDS.criticalHealth * 100}% · Δ ≥ {THRESHOLDS.metricChange * 100}%
                </div>
              </div>
              {unread.length > 0 && (
                <button
                  onClick={() => update(a => a.map(x => ({ ...x, read: true })))}
                  className="flex items-center gap-1.5 text-xs text-data/70 hover:text-data"
                >
                  <CheckCheck size={12} /> Mark read
                </button>
              )}
            </div>
            <div className="overflow-y-auto custom-scrollbar p-3 space-y-2">
              {alerts.length === 0 && (
                <div className="py-10 text-center text-muted font-sans text-sm font-semibold">No significant reef changes detected.</div>
              )}
              {alerts.map(a => {
                const s = STYLE[a.severity];
                return (
                  <div
                    key={a.id}
                    onClick={() => update(list => list.map(x => x.id === a.id ? { ...x, read: true } : x))}
                    className={`group flex gap-3 p-3 rounded-2xl border cursor-pointer transition-colors ${a.read ? 'border-line opacity-60 hover:opacity-90' : `${s.ring} ${s.bg}`}`}
                  >
                    <s.Icon size={16} className={`${s.text} shrink-0 mt-0.5`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs text-fg font-semibold leading-snug">{a.title}</span>
                        <button
                          onClick={e => { e.stopPropagation(); update(list => list.filter(x => x.id !== a.id)); }}
                          className="opacity-0 group-hover:opacity-100 text-muted hover:text-fg transition-opacity"
                          aria-label="Dismiss"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <p className="text-xs text-muted leading-relaxed mt-1">{a.detail}</p>
                      <span className="text-xs text-muted">{timeAgo(a.at)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast for the most severe new alert */}
      <AnimatePresence>
        {toast && !open && (
          <motion.button
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            onClick={() => { setOpen(true); setToast(null); }}
            className={`fixed top-20 md:top-36 left-3 right-3 md:left-auto md:right-8 z-[700] md:max-w-sm text-left flex gap-3 p-4 rounded-2xl border backdrop-blur-2xl bg-raised/90 shadow-2xl ${STYLE[toast.severity].ring}`}
          >
            {React.createElement(STYLE[toast.severity].Icon, { size: 18, className: `${STYLE[toast.severity].text} shrink-0 mt-0.5` })}
            <div>
              <div className="text-xs text-fg font-semibold">{toast.title}</div>
              <p className="text-xs text-muted leading-relaxed mt-1">{toast.detail}</p>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, Activity, BarChart3, Lock, Github, LayoutDashboard } from 'lucide-react';
import { db, auth } from '../../firebase.ts';
import { collection, query, onSnapshot, getDocs } from 'firebase/firestore';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.ts';
import { useWebsimAdmin } from '../../hooks/useWebsimAdmin.ts';
import { mountGithub } from '../../admin/admin_github.js';

export const AdminDashboard: React.FC = () => {
  const { profile, loading: authLoading } = useAuth();
  const { isAdmin: websimAdmin, loading: adminLoading } = useWebsimAdmin();
  const [stats, setStats] = useState({ users: 0, actions: 0, health: 0 });
  const firebaseAdmin = profile?.role === 'Admin';
  const [tab, setTab] = useState<'overview' | 'github' | null>(null);
  const current = tab ?? (firebaseAdmin ? 'overview' : 'github');

  useEffect(() => {
    if (profile?.role !== 'Admin') return;

    // Simulate fetching platform usage
    const fetchStats = async () => {
      const usersSnap = await getDocs(collection(db, 'users'));
      setStats({
        users: usersSnap.size,
        actions: 1240, // Mocked for engagement metrics
        health: 0.85
      });
    };

    fetchStats();
  }, [profile]);

  if (adminLoading || (authLoading && !websimAdmin)) return null;

  // Security: RBAC Enforcement
  if (!firebaseAdmin && !websimAdmin) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-5 md:p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface p-5 md:p-8 rounded-3xl shadow-2xl max-w-md text-center space-y-6"
        >
          <div className="w-20 h-20 bg-negative/10 rounded-full flex items-center justify-center mx-auto text-negative">
            <Lock size={40} />
          </div>
          <h2 className="text-3xl font-serif text-fg">Access Restricted</h2>
          <p className="text-sm opacity-40">
            This terminal is only accessible to Data Reef Authorities.
          </p>
          <button 
            onClick={() => window.history.back()}
            className="w-full py-4 bg-accent text-surface rounded-2xl"
          >
            Return to Surface
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-fg p-5 md:p-8 pt-32">
      <div className="max-w-7xl mx-auto space-y-5 md:space-y-6">
        <header className="flex justify-between items-end">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-data">
              <Shield size={16} />
              <span className="text-xs">Authority Control Panel</span>
            </div>
            <h1 className="text-4xl font-serif">{current === 'github' ? 'Backend' : 'Platform Intelligence'}</h1>
          </div>
          <div className="bg-fg/5 backdrop-blur-md p-4 rounded-2xl border border-line">
            <span className="block text-xs opacity-40 mb-1">Last Sync</span>
            <span className="font-mono">{new Date().toLocaleTimeString()}</span>
          </div>
        </header>

        <div className="flex gap-2 border-b border-line" role="tablist">
          {firebaseAdmin && <TabButton on={current === 'overview'} onClick={() => setTab('overview')} icon={LayoutDashboard} label="Overview" />}
          {websimAdmin && <TabButton on={current === 'github'} onClick={() => setTab('github')} icon={Github} label="GitHub" />}
        </div>

        {current === 'github' && websimAdmin && <GithubTab />}

        {current === 'overview' && firebaseAdmin && (<>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <StatCard icon={Users} label="Total Researchers" value={stats.users.toString()} color="text-data" />
          <StatCard icon={Activity} label="System Engagements" value={stats.actions.toLocaleString()} color="text-positive" />
          <StatCard icon={BarChart3} label="Observatory Uptime" value="99.98%" color="text-warning" />
        </div>

        <section className="bg-fg/5 rounded-3xl p-5 md:p-8 border border-line space-y-5 md:space-y-6">
          <h2 className="text-2xl font-sans font-semibold">Engagement Trends</h2>
          <div className="h-64 flex items-end gap-2 px-4">
            {[40, 60, 45, 90, 65, 80, 100, 70, 85, 95].map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                className="flex-1 bg-data/20 hover:bg-data/40 transition-colors rounded-t-lg"
              />
            ))}
          </div>
        </section>
        </>)}
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }: any) => (
  <div className="bg-fg/5 p-5 md:p-6 rounded-2xl border border-line space-y-4">
    <div className={`${color} p-3 bg-current/10 w-fit rounded-xl`}>
      <Icon size={24} />
    </div>
    <div>
      <span className="block text-xs opacity-40">{label}</span>
      <span className="text-4xl font-serif">{value}</span>
    </div>
  </div>
);

const TabButton = ({ on, onClick, icon: Icon, label }: any) => (
  <button
    type="button"
    role="tab"
    aria-selected={on}
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2.5 -mb-px border-b-2 text-sm font-semibold transition-colors ${on ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-fg'}`}
  >
    <Icon size={15} />
    {label}
  </button>
);

// Admin → GitHub (src/admin/admin_github.js draws into this element itself).
const GithubTab = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ref.current) mountGithub(ref.current); }, []);
  return <div ref={ref} className="admin-backend" role="tabpanel" />;
};

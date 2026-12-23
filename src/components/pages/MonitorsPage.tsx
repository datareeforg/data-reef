/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase.ts';
import { UserProfile } from '../../types.ts';
import { Users, Building2, Briefcase, Mail, MapPin, Search, Filter } from 'lucide-react';

export const MonitorsPage: React.FC = () => {
  const [monitors, setMonitors] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'Admin' | 'Researcher' | 'Guest'>('all');

  useEffect(() => {
    const fetchMonitors = async () => {
      try {
        const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const usersData = querySnapshot.docs.map(doc => doc.data() as UserProfile);
        setMonitors(usersData);
      } catch (error) {
        console.error("Error fetching monitors:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMonitors();
  }, []);

  const filteredMonitors = monitors.filter(m => {
    const matchesSearch = 
      m.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.title?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === 'all' || m.role === filterRole;
    
    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 md:px-8 max-w-7xl mx-auto">
      <div className="mb-12 space-y-4">
        <div className="flex items-center gap-3 text-muted">
          <Users size={16} />
          <span className="text-xs">System Intelligence</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-serif text-fg leading-none">
          Network <span className="text-muted">Monitors</span>
        </h1>
        <p className="text-muted max-w-2xl font-sans text-lg leading-relaxed font-semibold">
          The distributed human intelligence layer overseeing the Data Reef ecosystem. 
          Verified observers and system administrators.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-6 mb-12 items-center justify-between">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-accent/60 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search monitors, companies, titles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-fg/5 border border-line rounded-2xl py-4 pl-12 pr-6 text-fg font-sans focus:outline-none focus:border-accent/30 transition-all font-semibold"
          />
        </div>

        <div className="flex items-center gap-4 bg-fg/5 p-2 rounded-2xl border border-line">
          {(['all', 'Admin', 'Researcher', 'Guest'] as const).map((role) => (
            <button
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-6 py-2 rounded-xl text-xs transition-all ${
                filterRole === role 
                  ? 'bg-accent text-surface shadow-lg' 
                  : 'text-muted hover:text-accent/60'
              }`}
            >
              {role}s
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 bg-fg/5 rounded-2xl animate-pulse border border-line" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredMonitors.map((monitor) => (
              <motion.div
                layout
                key={monitor.uid}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative bg-surface/40 backdrop-blur-sm scholarly-border rounded-2xl p-5 md:p-6 hover:bg-surface/60 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 overflow-hidden"
              >
                {/* Background Accent */}
                <div className="absolute -right-12 -top-12 w-48 h-48 bg-fg/5 rounded-full blur-3xl group-hover:bg-fg/10 transition-colors" />
                
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-start justify-between mb-6">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-3xl overflow-hidden border-2 border-line group-hover:border-accent/30 transition-colors shadow-xl">
                        {monitor.photoURL ? (
                          <img 
                            src={monitor.photoURL} 
                            alt={monitor.displayName} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full bg-fg/10 flex items-center justify-center text-muted">
                            <Users size={32} />
                          </div>
                        )}
                      </div>
                      <div className={`absolute -bottom-2 -right-2 px-3 py-1 rounded-full text-xs shadow-lg ${
                        monitor.role === 'Admin' ? 'bg-negative text-surface' : 'bg-positive text-surface'
                      }`}>
                        {monitor.role}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 flex-1">
                    <div>
                      <h3 className="text-2xl font-sans text-fg group-hover:text-data transition-colors leading-tight font-semibold">
                        {monitor.displayName}
                      </h3>
                      <div className="flex items-center gap-2 text-muted mt-1">
                        <Briefcase size={12} />
                        <span className="text-xs truncate">
                          {monitor.title || 'Observer'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-4 border-t border-line">
                      {monitor.company && (
                        <div className="flex items-center gap-3 text-muted">
                          <Building2 size={14} className="text-muted" />
                          <span className="font-sans text-sm font-semibold">{monitor.company}</span>
                        </div>
                      )}
                      {monitor.location && (
                        <div className="flex items-center gap-3 text-muted">
                          <MapPin size={14} className="text-muted" />
                          <span className="font-sans text-sm font-semibold">{monitor.location}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 text-muted">
                        <Mail size={14} className="text-muted" />
                        <span className="font-sans text-sm truncate font-semibold">{monitor.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t border-line flex justify-between items-center">
                    <span className="text-xs text-muted">
                      Joined {monitor.createdAt ? new Date(monitor.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Unknown'}
                    </span>
                    <button className="text-xs text-muted hover:text-accent transition-colors">
                      View Profile →
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {!loading && filteredMonitors.length === 0 && (
        <div className="text-center py-16 md:py-20 space-y-4">
          <div className="w-20 h-20 bg-fg/5 rounded-full flex items-center justify-center mx-auto text-muted">
            <Users size={32} />
          </div>
          <h3 className="text-2xl font-sans text-muted font-semibold">No monitors found matching your criteria</h3>
          <button 
            onClick={() => { setSearchTerm(''); setFilterRole('all'); }}
            className="text-accent text-xs hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
};

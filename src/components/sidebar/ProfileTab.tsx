/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Globe, Briefcase, Building2, LogOut, ArrowRight, Loader2, BookOpen } from 'lucide-react';
import { auth, signIn, logOut, sendEmailLink } from '../../firebase.ts';
import { useAuth } from '../../hooks/useAuth.ts';
import { ProtectedText } from '../core/LegibilitySystem.tsx';
import { Link } from 'react-router-dom';

interface ProfileTabProps {
  theme?: 'light' | 'dark';
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ theme }) => {
  const { user, profile, loading } = useAuth();
  const [email, setEmail] = React.useState('');
  const [linkSent, setLinkSent] = React.useState(false);
  const [isSending, setIsSending] = React.useState(false);

  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSending(true);
      await sendEmailLink(email);
      setLinkSent(true);
    } catch (error) {
      console.error('Error sending link:', error);
    } finally {
      setIsSending(false);
    }
  };

  if (loading) {
    return (
      <div className="p-5 md:p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-5 md:p-6 space-y-5 md:space-y-6">
        <div className="space-y-4 text-center">
          <div className="w-20 h-20 bg-fg/5 rounded-full flex items-center justify-center mx-auto border border-line">
            <User size={40} className="text-muted" />
          </div>
          <h2 className="text-4xl font-serif text-fg tracking-tighter">Join the Observatory</h2>
          <p className="font-sans text-muted font-semibold">Connect your identity to contribute to the global reef audit.</p>
        </div>

        {!linkSent ? (
          <form onSubmit={handleSendLink} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs text-muted">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email..."
                  className="w-full bg-fg/5 border border-line rounded-2xl pl-12 pr-4 py-4 font-sans focus:ring-1 focus:ring-accent/20 font-semibold"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isSending}
              className="w-full py-4 bg-accent text-surface rounded-2xl text-xs hover:bg-accent/90 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail size={14} />}
              Send Magic Link
            </button>
          </form>
        ) : (
          <div className="p-5 md:p-6 bg-positive/5 border border-positive/20 rounded-3xl text-center space-y-4">
            <div className="w-12 h-12 bg-positive/10 rounded-full flex items-center justify-center mx-auto">
              <Mail className="text-positive" size={24} />
            </div>
            <h3 className="text-2xl font-sans text-positive font-semibold">Check your inbox</h3>
            <p className="text-sm text-positive/60 font-sans font-semibold">We've sent a magic link to {email}. Click it to sign in instantly.</p>
            <button onClick={() => setLinkSent(false)} className="text-xs text-positive/65 hover:text-positive">
              Try another email
            </button>
          </div>
        )}

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-line" /></div>
          <div className="relative flex justify-center text-xs"><span className="bg-surface px-4 text-muted">or</span></div>
        </div>

        <button 
          onClick={() => signIn()}
          className="w-full py-4 border border-line text-accent rounded-2xl text-xs hover:bg-fg/5 transition-all flex items-center justify-center gap-3"
        >
          <Globe size={14} />
          Continue with Google
        </button>
      </div>
    );
  }

  return (
    <div className="p-5 md:p-6 space-y-5 md:space-y-6">
      {/* Profile Header */}
      <div className="flex items-center gap-6">
        <div className="w-24 h-24 rounded-full bg-fg/10 flex items-center justify-center overflow-hidden border-2 border-line shadow-xl">
          {profile?.photoURL ? (
            <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <User size={48} className="text-muted" />
          )}
        </div>
        <div>
          <h2 className="text-4xl font-serif text-fg tracking-tighter leading-none">{profile?.displayName || 'Observer'}</h2>
          <p className={`text-xs mt-2 ${theme === 'light' ? 'text-data' : 'text-muted'}`}>
            {profile?.title || 'System Observer'}
          </p>
        </div>
      </div>

      <div className="space-y-5 md:space-y-6">
        {/* Stats / Info */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-6 bg-fg/5 rounded-3xl border border-line space-y-2">
            <Globe className="text-muted" size={16} />
            <span className="block text-xs text-muted">Location</span>
            <span className="block font-sans text-lg text-fg truncate font-semibold">{profile?.location || 'Not set'}</span>
          </div>
          <div className="p-6 bg-fg/5 rounded-3xl border border-line space-y-2">
            <Building2 className="text-muted" size={16} />
            <span className="block text-xs text-muted">Organization</span>
            <span className="block font-sans text-lg text-fg truncate font-semibold">{profile?.company || 'Independent'}</span>
          </div>
        </div>

        <div className="space-y-4">
          <Link 
            to="/onboarding"
            className="w-full py-4 border border-data/20 text-data rounded-2xl text-xs hover:bg-data/5 transition-all flex items-center justify-center gap-3"
          >
            <BookOpen size={14} />
            Onboarding Guide
            <ArrowRight size={14} />
          </Link>

          <Link 
            to="/profile"
            className="w-full py-4 bg-accent text-surface rounded-2xl text-xs hover:bg-accent/90 transition-all flex items-center justify-center gap-3"
          >
            <User size={14} />
            Manage Full Profile
            <ArrowRight size={14} />
          </Link>

          <button 
            onClick={() => logOut()}
            className="w-full py-4 border border-negative/20 text-negative rounded-2xl text-xs hover:bg-negative/5 transition-all flex items-center justify-center gap-3"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

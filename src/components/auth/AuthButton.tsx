/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { signIn } from '../../firebase.ts';
import { useAuth } from '../../hooks/useAuth.ts';
import { LogIn, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../core/Avatar.tsx';

export const AuthButton: React.FC = () => {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="w-10 h-10 rounded-full bg-fg/5 animate-pulse" />
    );
  }

  if (user) {
    return (
      <button 
        onClick={() => navigate('/profile')}
        className="flex items-center gap-4 bg-surface/80 backdrop-blur-md border border-line p-2 pr-6 rounded-full shadow-2xl hover:bg-fg/5 transition-all group"
      >
        <Avatar 
          src={profile?.photoURL || user.photoURL} 
          name={profile?.displayName || user.displayName} 
          size="sm"
          className="border-line"
        />
        <div className="text-left">
          <p className="text-xs text-muted leading-none mb-1">Researcher</p>
          <p className="text-xs font-sans text-fg font-semibold">{profile?.displayName || user.displayName || user.email?.split('@')[0]}</p>
        </div>
      </button>
    );
  }

  return (
    <button 
      onClick={signIn}
      className="flex items-center gap-3 bg-accent text-surface px-6 py-3 rounded-full shadow-2xl hover:scale-105 transition-all group"
    >
      <LogIn size={18} className="group-hover:translate-x-1 transition-transform" />
      <span className="text-xs">Sign In</span>
    </button>
  );
};

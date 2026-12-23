/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth.ts';
import { ProtectedText } from '../core/LegibilitySystem.tsx';
import { Camera, MapPin, Briefcase, Building2, User, Save, Loader2, Fish, LogOut, BookOpen, ArrowRight } from 'lucide-react';
import { Avatar } from '../core/Avatar.tsx';
import { AvatarUploader } from '../profile/AvatarUploader.tsx';
import { logOut } from '../../firebase.ts';
import { useNavigate, Link } from 'react-router-dom';

export const ProfilePage: React.FC = () => {
  const { user, profile, loading, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({
    displayName: '',
    location: '',
    title: '',
    company: '',
    bio: '',
  });

  React.useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || '',
        location: profile.location || '',
        title: profile.title || '',
        company: profile.company || '',
        bio: profile.bio || '',
      });
    }
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-surface">
        <Loader2 className="w-8 h-8 animate-spin text-data" />
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-surface">
        <ProtectedText variant="subtitle">Please sign in to view your profile.</ProtectedText>
      </div>
    );
  }

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setSaveStatus('idle');
      await updateProfile(formData);
      setIsEditing(false);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logOut();
    navigate('/');
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || '',
        location: profile.location || '',
        title: profile.title || '',
        company: profile.company || '',
        bio: profile.bio || '',
      });
    }
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center py-12 md:py-16 px-4">
      {/* Video Background */}
      <video 
        autoPlay 
        loop 
        muted 
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="https://storage.ning.com/topology/rest/1.0/file/get/31123660871?profile=original" type="video/mp4" />
      </video>

      {/* Overlay for legibility */}
      <div className="absolute inset-0 bg-black/20 dark:bg-black/40 z-10" />

      <div className="max-w-4xl w-full mx-auto relative z-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5 md:p-6 md:p-8 rounded-2xl shadow-2xl"
        >
          <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start">
            {/* Avatar Section */}
            <div className="w-full md:w-auto">
              <AvatarUploader 
                currentPhotoURL={profile.photoURL} 
                displayName={profile.displayName} 
              />
            </div>

            {/* Info Section */}
            <div className="flex-1 space-y-6 w-full">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  {isEditing ? (
                    <input 
                      type="text"
                      value={formData.displayName}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      className="text-3xl font-serif bg-transparent border-b border-line focus:border-accent outline-none w-full text-fg placeholder:text-data/60"
                      placeholder="Your Name"
                    />
                  ) : (
                    <ProtectedText variant="title" className="text-2xl text-fg md:text-3xl">
                      {profile.displayName || 'Anonymous Explorer'}
                    </ProtectedText>
                  )}
                  <ProtectedText variant="body" className="text-fg/60 font-mono text-sm">
                    {profile.email}
                  </ProtectedText>
                </div>
                
                <div className="flex items-center gap-4">
                  {isEditing && (
                    <button 
                      onClick={handleCancel}
                      disabled={isSaving}
                      className="px-4 py-2 rounded-full border border-line text-muted hover:bg-fg/5 transition-colors disabled:opacity-50 text-xs"
                    >
                      Cancel
                    </button>
                  )}
                  {saveStatus === 'success' && (
                    <motion.span 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-positive text-xs"
                    >
                      Saved!
                    </motion.span>
                  )}
                  {saveStatus === 'error' && (
                    <motion.span 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-negative text-xs"
                    >
                      Error Saving
                    </motion.span>
                  )}
                  <Link 
                    to="/onboarding"
                    className="flex items-center gap-2 px-6 py-2 rounded-full border border-data/20 text-data hover:bg-data/5 transition-colors text-xs"
                  >
                    <BookOpen className="w-4 h-4" />
                    Onboarding Guide
                  </Link>
                  <button 
                    onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-surface hover:bg-accent/90 transition-colors disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : isEditing ? <Save className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    {isEditing ? 'Save Changes' : 'Edit Profile'}
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-full border border-negative/20 text-negative hover:bg-negative/5 transition-colors text-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-center gap-3 group">
                    <MapPin className="w-5 h-5 text-data group-hover:text-fg transition-colors" />
                    {isEditing ? (
                      <input 
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="bg-transparent border-b border-line focus:border-accent outline-none w-full font-sans text-fg placeholder:text-data/60 hover:text-fg transition-colors font-semibold"
                        placeholder="Location"
                      />
                    ) : (
                      <ProtectedText variant="body" className="text-fg hover:text-fg transition-colors">
                        {profile.location || 'Location not set'}
                      </ProtectedText>
                    )}
                  </div>
                  <div className="flex items-center gap-3 group">
                    <Briefcase className="w-5 h-5 text-data group-hover:text-fg transition-colors" />
                    {isEditing ? (
                      <input 
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="bg-transparent border-b border-line focus:border-accent outline-none w-full font-sans text-fg placeholder:text-data/60 hover:text-fg transition-colors font-semibold"
                        placeholder="Job Title"
                      />
                    ) : (
                      <ProtectedText variant="body" className="text-fg hover:text-fg transition-colors">
                        {profile.title || 'Title not set'}
                      </ProtectedText>
                    )}
                  </div>
                  <div className="flex items-center gap-3 group">
                    <Building2 className="w-5 h-5 text-data group-hover:text-fg transition-colors" />
                    {isEditing ? (
                      <input 
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="bg-transparent border-b border-line focus:border-accent outline-none w-full font-sans text-fg placeholder:text-data/60 hover:text-fg transition-colors font-semibold"
                        placeholder="Company / Organization"
                      />
                    ) : (
                      <ProtectedText variant="body" className="text-fg hover:text-fg transition-colors">
                        {profile.company || 'Organization not set'}
                      </ProtectedText>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <ProtectedText variant="body" className="text-xs text-fg/40">
                    Biography
                  </ProtectedText>
                  {isEditing ? (
                    <textarea 
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      className="w-full h-40 bg-transparent border border-line rounded-xl p-4 focus:border-accent outline-none font-sans resize-none text-fg placeholder:text-data/60 hover:text-fg transition-colors font-semibold"
                      placeholder="Tell us about your connection to the ocean..."
                    />
                  ) : (
                    <ProtectedText variant="body" className="leading-relaxed text-fg/80 hover:text-fg transition-colors">
                      {profile.bio || 'No biography provided yet.'}
                    </ProtectedText>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

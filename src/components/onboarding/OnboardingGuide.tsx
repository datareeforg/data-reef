import React, { useState, useEffect, useMemo } from 'react';
import { OnboardingRole, Guides, OnboardingSearchResult } from './onboardingTypes.ts';
import { GUIDE_CONTENT } from './onboardingConstants.ts';
import { Accordion } from './Accordion.tsx';
import { useAuth } from '../../hooks/useAuth.ts';
import { Search, X, BookOpen, User, Shield, Info, ArrowRight, ChevronDown, Award, FileText, CheckCircle2, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const stripHtml = (html: string) => {
  const tmp = document.createElement('DIV');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
};

export const OnboardingGuide: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'guide' | 'monitor-app' | 'sme-app' | 'checklist'>('guide');
  const [selectedRole, setSelectedRole] = useState<OnboardingRole>(OnboardingRole.Stakeholder);
  const [searchQuery, setSearchQuery] = useState('');

  // Monitor application form state
  const [monitorForm, setMonitorForm] = useState({
    fullName: profile?.name || '',
    email: profile?.email || '',
    destination: 'St. Petersburg Coastal Basin',
    affiliation: '',
    experienceYears: '3-5 years',
    statement: '',
    agreedToProtocol: false
  });
  const [monitorSubmitted, setMonitorSubmitted] = useState(false);

  // SME application form state
  const [smeForm, setSmeForm] = useState({
    fullName: profile?.name || '',
    email: profile?.email || '',
    domain: 'Marine Biology & Biogeochemistry',
    credentials: '',
    publicationUrl: '',
    methodologyStatement: '',
    agreedToReview: false
  });
  const [smeSubmitted, setSmeSubmitted] = useState(false);

  // Map main app roles to onboarding roles
  useEffect(() => {
    if (profile?.role) {
      switch (profile.role) {
        case 'Admin':
          setSelectedRole(OnboardingRole.Admin);
          break;
        case 'Researcher':
          setSelectedRole(OnboardingRole.Monitor);
          break;
        case 'Guest':
        default:
          setSelectedRole(OnboardingRole.Stakeholder);
          break;
      }
    }
  }, [profile]);

  const searchResults = useMemo<OnboardingSearchResult[]>(() => {
    if (!searchQuery || searchQuery.length < 2) return [];

    const query = searchQuery.toLowerCase();
    const results: OnboardingSearchResult[] = [];

    (Object.keys(GUIDE_CONTENT) as OnboardingRole[]).forEach((role) => {
      const guide = GUIDE_CONTENT[role];
      if (guide.intro.toLowerCase().includes(query)) {
        results.push({
          role,
          sectionTitle: "Introduction",
          contentSnippet: stripHtml(guide.intro).substring(0, 150) + "...",
          matchType: 'Content'
        });
      }

      guide.sections.forEach((section) => {
        const titleMatch = section.title.toLowerCase().includes(query);
        const contentMatch = section.content.toLowerCase().includes(query);

        if (titleMatch || contentMatch) {
          const cleanContent = stripHtml(section.content);
          const index = cleanContent.toLowerCase().indexOf(query);
          let snippet = "";
          
          if (index > -1) {
            const start = Math.max(0, index - 50);
            const end = Math.min(cleanContent.length, index + 100);
            snippet = "..." + cleanContent.substring(start, end) + "...";
          } else {
            snippet = cleanContent.substring(0, 150) + "...";
          }

          results.push({
            role,
            sectionTitle: section.title,
            contentSnippet: snippet,
            matchType: titleMatch ? 'Title' : 'Content',
          });
        }
      });
    });

    return results;
  }, [searchQuery]);

  const currentGuide = GUIDE_CONTENT[selectedRole];

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-8 space-y-5 md:space-y-6">
      {/* Header Section */}
      <header className="space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-data/10 rounded-2xl flex items-center justify-center border border-data/20">
              <BookOpen className="text-data" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-serif text-fg tracking-tighter">Data Reef Monitorium Academy</h1>
              <p className="text-xs text-muted">Onboarding & Accreditation Portal</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-fg/5 rounded-full border border-line">
              <User size={14} className="text-muted" />
              <span className="text-xs text-muted">Role: <span className="text-accent">{profile?.role || 'Guest'}</span></span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-3 border-b border-line pb-4">
          <button
            onClick={() => setActiveTab('guide')}
            className={`px-6 py-3 rounded-2xl text-xs transition-all flex items-center gap-2 ${
              activeTab === 'guide' ? 'bg-accent text-surface font-bold shadow-lg' : 'bg-fg/5 text-muted hover:bg-fg/10'
            }`}
          >
            <BookOpen size={14} /> Handbook & Guides
          </button>
          <button
            onClick={() => setActiveTab('checklist')}
            className={`px-6 py-3 rounded-2xl text-xs transition-all flex items-center gap-2 ${
              activeTab === 'checklist' ? 'bg-accent text-surface font-bold shadow-lg' : 'bg-fg/5 text-muted hover:bg-fg/10'
            }`}
          >
            <CheckCircle2 size={14} /> Quick Start Workflow
          </button>
          <button
            onClick={() => setActiveTab('monitor-app')}
            className={`px-6 py-3 rounded-2xl text-xs transition-all flex items-center gap-2 ${
              activeTab === 'monitor-app' ? 'bg-accent text-surface font-bold shadow-lg' : 'bg-fg/5 text-muted hover:bg-fg/10'
            }`}
          >
            <Shield size={14} /> Monitor Application
          </button>
          <button
            onClick={() => setActiveTab('sme-app')}
            className={`px-6 py-3 rounded-2xl text-xs transition-all flex items-center gap-2 ${
              activeTab === 'sme-app' ? 'bg-accent text-surface font-bold shadow-lg' : 'bg-fg/5 text-muted hover:bg-fg/10'
            }`}
          >
            <Award size={14} /> SME Application
          </button>
        </div>

        {/* Toolbar (Only for Guide tab) */}
        {activeTab === 'guide' && (
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guides for keywords..."
                className="w-full bg-fg/5 border border-line rounded-2xl pl-12 pr-4 py-4 font-sans text-lg focus:ring-1 focus:ring-accent/20 transition-all placeholder:text-accent/50 font-semibold"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-fg/5 rounded-full text-muted"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="relative group">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as OnboardingRole)}
                className="appearance-none bg-fg/5 border border-line rounded-2xl px-6 py-4 font-sans text-lg pr-12 focus:ring-1 focus:ring-accent/20 transition-all cursor-pointer min-w-[200px] font-semibold"
              >
                <option value={OnboardingRole.Monitor}>Monitor Guide</option>
                <option value={OnboardingRole.Stakeholder}>Stakeholder Guide</option>
                <option value={OnboardingRole.ESGAlignment}>ESG Frameworks</option>
                <option value={OnboardingRole.Admin}>Administrator Handbook</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={20} />
            </div>
          </div>
        )}
      </header>

      {/* Content Area */}
      <div className="min-h-[60vh] relative">
        <AnimatePresence mode="wait">
          {activeTab === 'checklist' && (
            <motion.div
              key="checklist"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-accent/[0.02] border border-line rounded-[2.5pax] p-5 md:p-6 sm:p-6 space-y-5 md:space-y-6"
            >
              <div className="space-y-3">
                <span className="text-xs text-data font-bold">Practical Onboarding Workflow</span>
                <h2 className="text-4xl font-serif text-fg">Your First 24 Hours in Data Reef Monitorium</h2>
                <p className="text-muted font-sans text-lg leading-relaxed max-w-2xl font-semibold">
                  Complete these four core steps to initialize your monitoring credentials, verify baseline telemetry, and establish your evidentiary workflow.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { step: '01', title: 'Authenticate & Select Destination', desc: 'Sign in securely and select your regional coastal basin or municipal watershed boundary.', path: '/tools/observatory' },
                  { step: '02', title: 'Review Metric Evidence Model', desc: 'Inspect confidence scores, data sources, and methodology metadata for baseline indicators.', path: '/tools/observatory' },
                  { step: '03', title: 'Initialize Spatial Analysis', desc: 'Explore "The Surface" spatial intelligence tool to observe wastewater outflows and runoff vectors.', path: '/surface-tool' },
                  { step: '04', title: 'Contribute Verified Observations', desc: 'Use the Annotation Lab to document environmental anomalies with strict evidentiary provenance.', path: '/tools/observatory/reef' }
                ].map((item, idx) => (
                  <div key={idx} className="p-5 md:p-6 bg-accent/[0.03] border border-line rounded-3xl space-y-4 hover:border-accent/20 transition-all flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs px-3 py-1 bg-data/10 text-data rounded-full font-bold">Step {item.step}</span>
                        <CheckCircle2 size={20} className="text-positive" />
                      </div>
                      <h3 className="text-2xl font-sans text-fg font-semibold">{item.title}</h3>
                      <p className="text-muted text-sm leading-relaxed font-sans font-semibold">{item.desc}</p>
                    </div>
                    <button 
                      onClick={() => navigate(item.path)}
                      className="mt-6 pt-4 border-t border-line flex items-center justify-between text-accent text-xs hover:text-data transition-colors"
                    >
                      <span>Launch Instrument</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-8 text-center">
                <button
                  onClick={() => navigate('/tools/observatory')}
                  className="px-4 md:px-6 py-4 bg-accent text-surface text-xs rounded-full hover:bg-accent/90 transition-all shadow-xl"
                >
                  Begin Monitorium Hub Journey
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'monitor-app' && (
            <motion.div
              key="monitor-app"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-accent/[0.02] border border-line rounded-2xl p-5 md:p-6 sm:p-6 space-y-5 md:space-y-6 max-w-3xl mx-auto"
            >
              <div className="space-y-3 text-center">
                <span className="text-xs text-data font-bold">Monitor Accreditation</span>
                <h2 className="text-4xl font-serif text-fg">Application for Environmental Monitor</h2>
                <p className="text-muted font-sans text-base leading-relaxed font-semibold">
                  Monitors are responsible for maintaining local metric accuracy, conducting field audits, and ensuring evidentiary rigor for their designated coastal basin.
                </p>
              </div>

              {monitorSubmitted ? (
                <div className="p-5 md:p-8 text-center space-y-6 bg-positive/5 border border-positive/20 rounded-3xl">
                  <div className="w-16 h-16 bg-positive/10 text-positive rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-3xl font-serif text-fg">Application Received</h3>
                  <p className="text-muted font-sans text-lg leading-relaxed font-semibold">
                    Your Monitor accreditation request for <strong className="text-accent">{monitorForm.destination}</strong> has been logged into the review queue. An administrator will verify your credentials within 48 hours.
                  </p>
                  <button
                    onClick={() => setMonitorSubmitted(false)}
                    className="px-8 py-3 bg-fg/10 text-accent text-xs rounded-full hover:bg-accent/20 transition-all"
                  >
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!monitorForm.fullName || !monitorForm.email || !monitorForm.statement) {
                      alert('Please complete all required fields.');
                      return;
                    }
                    setMonitorSubmitted(true);
                  }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs text-muted">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={monitorForm.fullName}
                        onChange={(e) => setMonitorForm({...monitorForm, fullName: e.target.value})}
                        placeholder="Dr. Eleanor Vance"
                        className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted">Professional Email *</label>
                      <input
                        type="email"
                        required
                        value={monitorForm.email}
                        onChange={(e) => setMonitorForm({...monitorForm, email: e.target.value})}
                        placeholder="evance@coastal-institute.org"
                        className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs text-muted">Target Coastal Basin *</label>
                      <select
                        value={monitorForm.destination}
                        onChange={(e) => setMonitorForm({...monitorForm, destination: e.target.value})}
                        className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                      >
                        <option value="St. Petersburg Coastal Basin">St. Petersburg Coastal Basin</option>
                        <option value="Biscayne Bay Resilience Zone">Biscayne Bay Resilience Zone</option>
                        <option value="Monterey Bay Sanctuary Grid">Monterey Bay Sanctuary Grid</option>
                        <option value="Chesapeake Estuary District">Chesapeake Estuary District</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted">Years of Field Experience</label>
                      <select
                        value={monitorForm.experienceYears}
                        onChange={(e) => setMonitorForm({...monitorForm, experienceYears: e.target.value})}
                        className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                      >
                        <option value="1-3 years">1-3 years</option>
                        <option value="3-5 years">3-5 years</option>
                        <option value="5-10 years">5-10 years</option>
                        <option value="10+ years">10+ years</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-muted">Institutional Affiliation</label>
                    <input
                      type="text"
                      value={monitorForm.affiliation}
                      onChange={(e) => setMonitorForm({...monitorForm, affiliation: e.target.value})}
                      placeholder="Marine Resilience Institute / University Department"
                      className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-muted">Methodology & Stewardship Statement *</label>
                    <textarea
                      required
                      rows={4}
                      value={monitorForm.statement}
                      onChange={(e) => setMonitorForm({...monitorForm, statement: e.target.value})}
                      placeholder="Describe your commitment to evidentiary rigor, data transparency, and local coastal monitoring standards..."
                      className="w-full bg-fg/5 border border-line rounded-2xl p-5 font-sans text-fg font-semibold"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <input
                      type="checkbox"
                      id="monitor-protocol"
                      required
                      checked={monitorForm.agreedToProtocol}
                      onChange={(e) => setMonitorForm({...monitorForm, agreedToProtocol: e.target.checked})}
                      className="rounded border-line bg-fg/5 text-data focus:ring-0 w-4 h-4"
                    />
                    <label htmlFor="monitor-protocol" className="font-sans text-xs text-muted font-semibold">
                      I agree to adhere strictly to the Data Reef Monitorium evidentiary protocol and maintain verifiable source attribution for all submitted metrics.
                    </label>
                  </div>

                  <div className="pt-6 text-center">
                    <button
                      type="submit"
                      className="w-full sm:w-auto px-4 md:px-8 py-4 bg-accent text-surface text-xs rounded-full hover:bg-accent/90 transition-all shadow-xl flex items-center justify-center gap-3 mx-auto"
                    >
                      <Send size={16} /> Submit Monitor Application
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          )}

          {activeTab === 'sme-app' && (
            <motion.div
              key="sme-app"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-accent/[0.02] border border-line rounded-2xl p-5 md:p-6 sm:p-6 space-y-5 md:space-y-6 max-w-3xl mx-auto"
            >
              <div className="space-y-3 text-center">
                <span className="text-xs text-positive font-bold">Expert Verification</span>
                <h2 className="text-4xl font-serif text-fg">Subject Matter Expert (SME) Application</h2>
                <p className="text-muted font-sans text-base leading-relaxed font-semibold">
                  SMEs provide rigorous peer review, validate model confidence scores, and audit complex ecological indicators across aquatic and atmospheric telemetry streams.
                </p>
              </div>

              {smeSubmitted ? (
                <div className="p-5 md:p-8 text-center space-y-6 bg-positive/5 border border-positive/20 rounded-3xl">
                  <div className="w-16 h-16 bg-positive/10 text-positive rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-3xl font-serif text-fg">SME Application Registered</h3>
                  <p className="text-muted font-sans text-lg leading-relaxed font-semibold">
                    Thank you for offering your expertise in <strong className="text-accent">{smeForm.domain}</strong>. Our scientific council will review your credentials and publication record.
                  </p>
                  <button
                    onClick={() => setSmeSubmitted(false)}
                    className="px-8 py-3 bg-fg/10 text-accent text-xs rounded-full hover:bg-accent/20 transition-all"
                  >
                    Submit New Application
                  </button>
                </div>
              ) : (
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!smeForm.fullName || !smeForm.email || !smeForm.credentials) {
                      alert('Please complete all required fields.');
                      return;
                    }
                    setSmeSubmitted(true);
                  }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs text-muted">Full Name & Title *</label>
                      <input
                        type="text"
                        required
                        value={smeForm.fullName}
                        onChange={(e) => setSmeForm({...smeForm, fullName: e.target.value})}
                        placeholder="Dr. Marcus Aurelius"
                        className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted">Institutional Email *</label>
                      <input
                        type="email"
                        required
                        value={smeForm.email}
                        onChange={(e) => setSmeForm({...smeForm, email: e.target.value})}
                        placeholder="maurelius@ocean-research.edu"
                        className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs text-muted">Scientific Domain *</label>
                      <select
                        value={smeForm.domain}
                        onChange={(e) => setSmeForm({...smeForm, domain: e.target.value})}
                        className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                      >
                        <option value="Marine Biology & Biogeochemistry">Marine Biology & Biogeochemistry</option>
                        <option value="Urban Hydrology & Stormwater Runoff">Urban Hydrology & Stormwater Runoff</option>
                        <option value="Atmospheric Carbon Dynamics">Atmospheric Carbon Dynamics</option>
                        <option value="Environmental Policy & SDG Standards">Environmental Policy & SDG Standards</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted">Primary Publication / ORCID Link</label>
                      <input
                        type="text"
                        value={smeForm.publicationUrl}
                        onChange={(e) => setSmeForm({...smeForm, publicationUrl: e.target.value})}
                        placeholder="https://orcid.org/0000-0002-..."
                        className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-muted">Credentials & Academic Background *</label>
                    <input
                      type="text"
                      required
                      value={smeForm.credentials}
                      onChange={(e) => setSmeForm({...smeForm, credentials: e.target.value})}
                      placeholder="Ph.D. in Oceanography, Senior Research Fellow at Coastal Lab"
                      className="w-full bg-fg/5 border border-line rounded-2xl px-5 py-3 font-sans text-fg font-semibold"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-muted">Methodological Audit Statement *</label>
                    <textarea
                      required
                      rows={4}
                      value={smeForm.methodologyStatement}
                      onChange={(e) => setSmeForm({...smeForm, methodologyStatement: e.target.value})}
                      placeholder="Detail your approach to reviewing algorithmic confidence scores, validating telemetry data, and upholding empirical standards..."
                      className="w-full bg-fg/5 border border-line rounded-2xl p-5 font-sans text-fg font-semibold"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <input
                      type="checkbox"
                      id="sme-protocol"
                      required
                      checked={smeForm.agreedToReview}
                      onChange={(e) => setSmeForm({...smeForm, agreedToReview: e.target.checked})}
                      className="rounded border-line bg-fg/5 text-positive focus:ring-0 w-4 h-4"
                    />
                    <label htmlFor="sme-protocol" className="font-sans text-xs text-muted font-semibold">
                      I agree to conduct objective peer reviews and verify metric confidence intervals in accordance with Data Reef Monitorium standards.
                    </label>
                  </div>

                  <div className="pt-6 text-center">
                    <button
                      type="submit"
                      className="w-full sm:w-auto px-4 md:px-8 py-4 bg-accent text-surface text-xs rounded-full hover:bg-accent/90 transition-all shadow-xl flex items-center justify-center gap-3 mx-auto"
                    >
                      <Award size={16} /> Submit SME Application
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          )}

          {activeTab === 'guide' && (
            searchQuery ? (
              <motion.div
                key="search-results"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-accent/[0.02] border border-line rounded-2xl overflow-hidden"
              >
                <div className="p-5 md:p-6 border-b border-line flex justify-between items-center bg-accent/[0.02]">
                  <h2 className="text-xl font-sans text-fg font-semibold">
                    Search Results for <span className="text-data">"{searchQuery}"</span>
                  </h2>
                  <span className="text-xs text-muted">{searchResults.length} matches</span>
                </div>
                
                <div className="divide-y divide-accent/5">
                  {searchResults.length > 0 ? (
                    searchResults.map((result, idx) => (
                      <button 
                        key={idx} 
                        onClick={() => {
                          setSelectedRole(result.role);
                          setSearchQuery('');
                        }}
                        className="w-full p-5 md:p-6 text-left hover:bg-accent/[0.02] transition-colors group flex items-start gap-6"
                      >
                        <div className="mt-1 p-3 rounded-xl bg-fg/5 text-muted group-hover:text-data group-hover:bg-data/5 transition-all">
                          <Info size={20} />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-3">
                            <span className="text-xs px-2 py-0.5 rounded-full bg-fg/10 text-muted">
                              {result.role} Guide
                            </span>
                            <h3 className="text-xl font-sans text-fg group-hover:text-data transition-colors font-semibold">
                              {result.sectionTitle}
                            </h3>
                          </div>
                          <p className="text-muted font-sans leading-relaxed line-clamp-2 font-semibold">
                            {result.contentSnippet}
                          </p>
                        </div>
                        <ArrowRight className="mt-2 text-muted group-hover:text-data transform translate-x-0 group-hover:translate-x-1 transition-all" size={20} />
                      </button>
                    ))
                  ) : (
                    <div className="p-6 md:p-8 text-center space-y-4">
                      <p className="font-sans text-muted text-xl font-semibold">No celestial alignment found for your query.</p>
                      <button onClick={() => setSearchQuery('')} className="text-data text-xs transition-all">
                        Return to Guide
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={selectedRole}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5 md:space-y-6"
              >
                {/* Introduction Card */}
                <div className="bg-accent/[0.02] border border-line rounded-2xl p-5 md:p-6 sm:p-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-5 md:p-6 text-muted pointer-events-none group-hover:text-accent/[0.05] transition-colors">
                    <Shield size={200} />
                  </div>
                  <div className="relative space-y-6 max-w-2xl">
                    <h2 className="text-3xl md:text-5xl sm:text-5xl font-serif text-fg tracking-tighter leading-tight">
                      {currentGuide.title}
                    </h2>
                    <p className="text-xl sm:text-2xl font-sans text-muted leading-relaxed font-semibold">
                      {currentGuide.intro}
                    </p>
                  </div>
                </div>

                {/* Sections Accordion */}
                <div className="bg-accent/[0.02] border border-line rounded-2xl overflow-hidden">
                  {currentGuide.sections.map((section, index) => (
                    <Accordion 
                      key={index} 
                      title={section.title} 
                      content={section.content} 
                      id={`onboard-${selectedRole}-${index}`} 
                    />
                  ))}
                </div>

                {/* Conclusion Card */}
                <div className="p-5 md:p-8 text-center max-w-3xl mx-auto space-y-6">
                  <div className="w-px h-24 bg-gradient-to-b from-accent/20 to-transparent mx-auto" />
                  <p className="text-2xl font-sans text-muted leading-relaxed font-semibold">
                    {currentGuide.conclusion}
                  </p>
                  <div className="flex justify-center gap-4 pt-4">
                    <button 
                      onClick={() => navigate('/tools/observatory')}
                      className="px-8 py-3 bg-accent text-surface text-xs rounded-full hover:bg-accent/90 transition-all shadow-lg"
                    >
                      Begin Journey to Monitorium
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

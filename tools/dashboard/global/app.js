import { html, render } from 'htm/preact';
import { useState, useEffect } from 'preact/hooks';
import { CoverPage, DashboardPage, AppendixPage, ProfilePage, DirectoryPage, ResearchQueuePage } from './pages.js';
import { LayoutDashboard, FileText, List, User, Users, Microscope } from 'lucide-preact';
import { SyncStatusBar, AboutModal } from './components.js';
import { UN_SIDS } from './data.js';
import { awarenessAgent } from './services/dataAwarenessAgent.js';
import { safeStringify } from './utils.js';
import { Bell } from 'lucide-preact';

const generateSlug = (name, suffix = '') => {
    const base = (name || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'user';
    return suffix ? `${base}-${suffix}` : base;
};

const SignInSignUpModal = ({ open, onClose, members, onAuthenticated }) => {
    const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
    const [selectedId, setSelectedId] = useState('');
    const [name, setName] = useState('');
    const [location, setLocation] = useState('');
    const [bio, setBio] = useState('');
    const [headshotDataUrl, setHeadshotDataUrl] = useState('');

    if (!open) return null;

    const handleSignin = () => {
        if (!selectedId) return;
        const user = members.find(m => m.id === selectedId);
        if (user) {
            onAuthenticated(user);
        }
    };

    const handleSignup = (e) => {
        e && e.preventDefault();
        if (!name.trim()) return;
        const id = `u_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const slugSuffix = id.slice(-4);
        const slug = generateSlug(name, slugSuffix);
        const user = {
            id,
            slug,
            name: name.trim(),
            location: location.trim(),
            bio: bio.trim(),
            headshotUrl: headshotDataUrl || null,
            createdAt: new Date().toISOString()
        };
        onAuthenticated(user);
        setName('');
        setLocation('');
        setBio('');
        setHeadshotDataUrl('');
    };

    return html`
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm no-print" onClick=${onClose}>
            <div
                class="glass-panel w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl p-5 text-sm"
                onClick=${e => e.stopPropagation()}
            >
                <div class="flex items-start justify-between mb-3">
                    <div>
                        <h2 class="text-lg font-bold text-white mb-1">
                            ${mode === 'signin' ? 'Sign in to Data Reef' : 'Create your Data Reef profile'}
                        </h2>
                        <p class="text-xs text-gray-400">
                            Profiles are stored locally in this browser for demo purposes (no passwords or servers).
                        </p>
                    </div>
                    <button
                        class="text-gray-400 hover:text-white p-1"
                        onClick=${onClose}
                    >
                        ✕
                    </button>
                </div>

                <div class="flex items-center gap-2 mb-4 text-xs">
                    <button
                        class="px-3 py-1.5 rounded-full glass-button ${mode === 'signin' ? 'active' : ''}"
                        onClick=${() => setMode('signin')}
                    >
                        Sign in
                    </button>
                    <button
                        class="px-3 py-1.5 rounded-full glass-button ${mode === 'signup' ? 'active' : ''}"
                        onClick=${() => setMode('signup')}
                    >
                        Sign up
                    </button>
                </div>

                ${mode === 'signin' ? html`
                    <div class="space-y-3">
                        <label class="block text-xs text-gray-300 mb-1">
                            Choose an existing profile
                        </label>
                        <select
                            class="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm text-white"
                            value=${selectedId}
                            onChange=${e => setSelectedId(e.target.value)}
                        >
                            <option value="">Select profile…</option>
                            ${members && members.length
                                ? members.map(m => html`
                                    <option value=${m.id}>
                                        ${m.name || 'Unnamed'}${m.location ? ` — ${m.location}` : ''}
                                    </option>
                                  `)
                                : html`<option value="">No profiles found</option>`}
                        </select>
                        <button
                            class="mt-2 w-full px-3 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-white text-sm font-medium disabled:opacity-50"
                            disabled=${!selectedId}
                            onClick=${handleSignin}
                        >
                            Continue
                        </button>
                    </div>
                ` : html`
                    <form class="space-y-3" onSubmit=${handleSignup}>
                        <div>
                            <label class="block text-xs text-gray-300 mb-1">Name</label>
                            <input
                                type="text"
                                class="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm text-white"
                                placeholder="Your full name"
                                value=${name}
                                onInput=${e => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label class="block text-xs text-gray-300 mb-1">Location</label>
                            <input
                                type="text"
                                class="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm text-white"
                                placeholder="e.g., Guam, Fiji, Maldives"
                                value=${location}
                                onInput=${e => setLocation(e.target.value)}
                            />
                        </div>
                        <div>
                            <label class="block text-xs text-gray-300 mb-1">Short Bio</label>
                            <textarea
                                class="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-sm text-white min-h-[80px]"
                                placeholder="Briefly describe your role or interest in sustainability."
                                value=${bio}
                                onInput=${e => setBio(e.target.value)}
                            ></textarea>
                        </div>
                        <div>
                            <label class="block text-xs text-gray-300 mb-1">Headshot (optional)</label>
                            <input
                                type="file"
                                accept="image/*"
                                class="w-full text-xs text-gray-300"
                                onChange=${async e => {
                                    const file = e.target.files && e.target.files[0];
                                    if (!file) {
                                        setHeadshotDataUrl('');
                                        return;
                                    }
                                    try {
                                        const reader = new FileReader();
                                        reader.onload = ev => {
                                            setHeadshotDataUrl(ev.target.result || '');
                                        };
                                        reader.readAsDataURL(file);
                                    } catch {
                                        setHeadshotDataUrl('');
                                    }
                                }}
                            />
                            ${headshotDataUrl
                                ? html`<div class="mt-2 flex items-center gap-2">
                                        <img
                                            src=${headshotDataUrl}
                                            alt="Headshot preview"
                                            class="h-10 w-10 rounded-full object-cover border border-white/20"
                                        />
                                        <span class="text-[11px] text-gray-400">Preview</span>
                                    </div>`
                                : null}
                        </div>
                        <button
                            type="submit"
                            class="mt-2 w-full px-3 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-white text-sm font-medium"
                        >
                            Create profile
                        </button>
                    </form>
                `}
            </div>
        </div>
    `;
};

const App = () => {
    const [activeTab, setActiveTab] = useState('cover');
    const [dashboardView, setDashboardView] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('view') || 'Global';
    });
    const [selectedCountry, setSelectedCountry] = useState('Guam');
    const [showAbout, setShowAbout] = useState(false);
    const [members, setMembers] = useState(() => {
        try {
            const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('datareef-members') : null;
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });
    const [currentUserId, setCurrentUserId] = useState(() => {
        try {
            return typeof localStorage !== 'undefined' ? localStorage.getItem('datareef-current-user-id') : null;
        } catch {
            return null;
        }
    });
    const [authOpen, setAuthOpen] = useState(false);

    const currentUser = members.find(m => m.id === currentUserId) || null;
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        awarenessAgent.start(30000); // 30s scan
        const unsubscribe = awarenessAgent.subscribe((newAlerts) => {
            setAlerts(newAlerts);
        });
        return () => {
            unsubscribe();
            awarenessAgent.stop();
        };
    }, []);

    useEffect(() => {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('datareef-members', safeStringify(members));
            }
        } catch {
            /* ignore */
        }
    }, [members]);

    useEffect(() => {
        try {
            if (typeof localStorage !== 'undefined') {
                if (currentUserId) {
                    localStorage.setItem('datareef-current-user-id', currentUserId);
                } else {
                    localStorage.removeItem('datareef-current-user-id');
                }
            }
        } catch {
            /* ignore */
        }
    }, [currentUserId]);

    // Handle Deep Linking for Audit
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const auditId = params.get('audit');
        if (auditId) {
            setActiveTab('dashboard'); // Switch to dashboard
            setTimeout(() => {
                window.dispatchEvent(new CustomEvent('open-audit', { detail: auditId }));
            }, 800);
        }
    }, []);

    const handleAuthenticated = (user) => {
        setMembers(prev => {
            const existing = prev.find(m => m.id === user.id);
            if (existing) {
                return prev.map(m => (m.id === user.id ? { ...existing, ...user } : m));
            }
            return [...prev, user];
        });
        setCurrentUserId(user.id);
        setAuthOpen(false);
        setActiveTab('profile');
    };

    const handlePrint = () => {
        window.print();
    };

    return html`
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pt-28 min-h-screen flex flex-col mt-4">
            
            <!-- Top Navigation Bar (All viewports, with location dropdown) -->
            <nav class="fixed top-0 left-0 right-0 z-40 no-print">
                <div class="mx-6 mt-6 glass-panel rounded-2xl px-6 py-4 flex items-center justify-between border-white/5 shadow-2xl backdrop-blur-3xl">
                    <div class="flex items-center gap-4">
                        <img
                            src="/images/logos/3Dlogo1.png"
                            class="h-8 w-auto object-contain flex-shrink-0"
                            alt="Data Reef"
                        />
                        <div class="flex flex-col">
                            <span class="text-xs text-white font-bold uppercase tracking-[0.2em]">Data Reef</span>
                            <span class="text-[9px] text-gray-400 font-medium uppercase tracking-[0.1em]">Sustainability Intelligence</span>
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-6">
                        <div class="relative group">
                            <button class="p-2 text-gray-400 hover:text-white transition-colors relative" title="Notification Center">
                                <${Bell} size=18 />
                                ${alerts.length > 0 ? html`
                                    <span class="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
                                ` : null}
                            </button>
                        </div>
                        
                        <div class="h-6 w-px bg-white/10"></div>

                        <div class="flex items-center gap-3">
                            <select
                                class="bg-[#0A192F]/60 text-white px-4 py-2 rounded-xl text-xs border border-white/10 focus:border-teal-400 outline-none transition-all cursor-pointer font-medium min-w-[120px]"
                                value=${selectedCountry}
                                onChange=${e => setSelectedCountry(e.target.value)}
                            >
                                ${UN_SIDS.map(country => html`<option value=${country}>${country}</option>`)}
                            </select>
                        </div>
                    </div>
                </div>
            </nav>
            
            <!-- Floating Navigation Bar -->
            <nav class="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 no-print">
                <div class="bg-[#0A192F]/80 backdrop-blur-3xl p-1.5 rounded-[2rem] flex items-center gap-1.5 border border-white/10 shadow-2xl">
                    <button
                        type="button"
                        class="p-2.5 rounded-2xl hover:bg-white/5 transition-all"
                        onClick=${() => setShowAbout(true)}
                    >
                        <img
                            src="/images/logos/3Dlogo2.png"
                            class="h-6 w-6 object-contain"
                            alt="Data Reef"
                        />
                    </button>
                    
                    <button 
                        onClick=${() => setActiveTab('cover')}
                        class="px-5 py-2.5 rounded-2xl flex items-center gap-2.5 text-xs font-bold transition-all ${activeTab === 'cover' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'}">
                        <${FileText} size=16 /> <span>${selectedCountry}</span>
                    </button>

                    <button 
                        onClick=${() => setActiveTab('dashboard')}
                        class="px-5 py-2.5 rounded-2xl flex items-center gap-2.5 text-xs font-bold transition-all ${activeTab === 'dashboard' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'}">
                        <${LayoutDashboard} size=16 /> <span>Intelligence</span>
                    </button>

                    <button 
                        onClick=${() => setActiveTab('appendix')}
                        class="px-5 py-2.5 rounded-2xl flex items-center gap-2.5 text-xs font-bold transition-all ${activeTab === 'appendix' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'}">
                        <${List} size=16 /> <span>Audit Log</span>
                    </button>
                    
                    <div class="h-6 w-px bg-white/10 mx-1"></div>

                    <button
                        type="button"
                        class="p-2.5 rounded-2xl transition-all ${activeTab === 'profile' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'}"
                        onClick=${() => {
                            if (currentUser) {
                                setActiveTab('profile');
                            } else {
                                setAuthOpen(true);
                            }
                        }}
                    >
                        <${User} size=18 />
                    </button>

                    <button
                        type="button"
                        class="p-2.5 rounded-2xl transition-all ${activeTab === 'directory' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'}"
                        onClick=${() => setActiveTab('directory')}
                    >
                        <${Users} size=18 />
                    </button>

                    <button
                        type="button"
                        class="p-2.5 rounded-2xl transition-all ${activeTab === 'research' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'}"
                        onClick=${() => setActiveTab('research')}
                    >
                        <${Microscope} size=18 />
                    </button>
                </div>

                <!-- Status bar beneath the floating nav -->
                <div class="mt-3 flex justify-center">
                    <div class="bg-teal-500/10 border border-teal-500/20 px-3 py-1 rounded-full flex items-center gap-2 text-[9px] font-mono text-teal-400 uppercase tracking-widest shadow-xl">
                        <div class="w-1 h-1 rounded-full bg-teal-400 animate-pulse"></div>
                        <span>Online</span>
                        <span class="text-gray-600">•</span>
                        <span>Queue: 0</span>
                    </div>
                </div>
            </nav>

            <!-- Main Content Area -->
            <main class="flex-grow w-full pb-28">
                <div class="${activeTab === 'cover' ? 'block' : 'hidden md:block print:block'}">
                    ${activeTab === 'cover' ? html`<${CoverPage} selectedCountry=${selectedCountry} onCountryChange=${setSelectedCountry} />` : null}
                </div>
                
                <div class="${activeTab === 'dashboard' ? 'block' : 'hidden print:block'}">
                    ${activeTab === 'dashboard' ? html`<${DashboardPage} selectedCountry=${selectedCountry} onCountryChange=${setSelectedCountry} dashboardView=${dashboardView} setDashboardView=${setDashboardView} />` : null}
                </div>
                
                <div class="${activeTab === 'appendix' ? 'block' : 'hidden print:block'}">
                    ${activeTab === 'appendix' ? html`<${AppendixPage} selectedCountry=${selectedCountry} />` : null}
                </div>

                <div class="${activeTab === 'profile' ? 'block' : 'hidden print:block'}">
                    ${activeTab === 'profile' ? html`<${ProfilePage} currentUser=${currentUser} />` : null}
                </div>

                <div class="${activeTab === 'directory' ? 'block' : 'hidden print:block'}">
                    ${activeTab === 'directory' ? html`<${DirectoryPage} members=${members} />` : null}
                </div>

                <div class="${activeTab === 'research' ? 'block' : 'hidden print:block'}">
                    ${activeTab === 'research' ? html`<${ResearchQueuePage} selectedCountry=${selectedCountry} />` : null}
                </div>

                <!-- Print Only Rendering wrapper (renders everything sequentially when printing) -->
                <div class="hidden print:block">
                    ${activeTab !== 'cover' ? html`<${CoverPage} selectedCountry=${selectedCountry} onCountryChange=${setSelectedCountry} />` : null}
                    ${activeTab !== 'dashboard' ? html`<${DashboardPage} selectedCountry=${selectedCountry} onCountryChange=${setSelectedCountry} />` : null}
                    ${activeTab !== 'appendix' ? html`<${AppendixPage} selectedCountry=${selectedCountry} />` : null}
                </div>
            </main>

            ${showAbout ? html`
                <${AboutModal} onClose=${() => setShowAbout(false)} />
            ` : null}

            <${SignInSignUpModal}
                open=${authOpen}
                onClose=${() => setAuthOpen(false)}
                members=${members}
                onAuthenticated=${handleAuthenticated}
            />
        </div>
    `;
};

render(html`<${App} />`, document.getElementById('app-root'));
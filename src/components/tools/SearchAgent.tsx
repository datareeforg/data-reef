/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import { 
  Search, Send, X, Globe, ExternalLink, Mic, MicOff, 
  Settings, AlertCircle, Coins, Activity, Database, Copy, Check, Info 
} from 'lucide-react';
import { getSDGColors } from '../../constants/colors.ts';
import { semanticSearch } from '../../services/aiService.ts';
import { useMetricPipeline } from '../../hooks/useMetricPipeline.ts';

interface SearchAgentProps {
  isOpen: boolean;
  onClose: () => void;
}

// Rate limiter helper
const useRateLimit = (limitMs: number) => {
  const lastCall = useRef<number>(0);
  return () => {
    const now = Date.now();
    if (now - lastCall.current < limitMs) return false;
    lastCall.current = now;
    return true;
  };
};

export const SearchAgent: React.FC<SearchAgentProps> = ({ isOpen, onClose }) => {
  const { metrics } = useMetricPipeline();
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<{ 
    role: 'user' | 'assistant', 
    content: string, 
    sources?: any[],
    matchedTools?: { id: string; title: string; path: string; category: string; description: string }[]
  }[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatHistoryRef = useRef<{ role: string; parts: { text: string }[] }[]>([]);
  const checkRateLimit = useRateLimit(2000); // 2 second rate limit

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const sdg14Colors = getSDGColors('SDG 14', isDark);
  const sdg14Color = sdg14Colors.main;

  // AI-1: Tuning parameters
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [temp, setTemp] = useState(() => parseFloat(localStorage.getItem('llm_temperature') || '0.7'));
  const [topP, setTopP] = useState(() => parseFloat(localStorage.getItem('llm_top_p') || '0.95'));
  const [maxTokens, setMaxTokens] = useState(() => parseInt(localStorage.getItem('llm_max_tokens') || '2048', 10));

  // APP-3: Token tracker & Cost Counter
  const [inputTokens, setInputTokens] = useState(() => parseInt(localStorage.getItem('llm_input_tokens') || '0', 10));
  const [outputTokens, setOutputTokens] = useState(() => parseInt(localStorage.getItem('llm_output_tokens') || '0', 10));
  const [apiHits, setApiHits] = useState(() => parseInt(localStorage.getItem('llm_api_hits') || '0', 10));

  // AI-2: Validation guard states
  const [apiKeyError, setApiKeyError] = useState(false);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  const [copiedRecord, setCopiedRecord] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setApiKeyMissing(false);
      setApiKeyError(false);
    }
  }, [isOpen]);

  const handleSearch = async (e?: React.FormEvent, voiceQuery?: string) => {
    e?.preventDefault();
    const finalQuery = voiceQuery || query;
    if (!finalQuery.trim()) return;

    if (!checkRateLimit()) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Please wait a moment before sending another query." }]);
      return;
    }

    setMessages(prev => [...prev, { role: 'user', content: finalQuery }]);
    setQuery('');
    setIsTyping(true);

    // APP-3 Track Input Tokens
    const inTokensEst = Math.ceil(finalQuery.length / 4) + 150; // Include system instruction bias
    setInputTokens(prev => {
      const next = prev + inTokensEst;
      localStorage.setItem('llm_input_tokens', next.toString());
      return next;
    });
    setApiHits(prev => {
      const next = prev + 1;
      localStorage.setItem('llm_api_hits', next.toString());
      return next;
    });

    try {
      // 1. Perform Semantic Filtering / Search via Gemini (AI-1 param payload)
      const semanticResult = await semanticSearch(finalQuery, metrics, {
        temperature: temp,
        topP: topP,
        maxOutputTokens: maxTokens
      });
      
      const hasMetricMatches = semanticResult.metricIds && semanticResult.metricIds.length > 0;
      const hasToolMatches = semanticResult.matchedTools && semanticResult.matchedTools.length > 0;
      
      if (hasMetricMatches || hasToolMatches) {
        if (hasMetricMatches) {
          semanticResult.metricIds.forEach(id => {
            const m = Object.values(metrics).find(met => met.id === id);
            if (m) {
              window.dispatchEvent(new CustomEvent('highlight-metric', { detail: m.label }));
            }
          });
        }
        
        const explanation = `Filtering complete. ${semanticResult.explanation}`;
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: explanation,
          matchedTools: semanticResult.matchedTools
        }]);

        // APP-3 Track Output Tokens
        const outTokensEst = Math.ceil(explanation.length / 4);
        setOutputTokens(prev => {
          const next = prev + outTokensEst;
          localStorage.setItem('llm_output_tokens', next.toString());
          return next;
        });

        setIsTyping(false);
        return;
      }

      const history = chatHistoryRef.current;
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: finalQuery,
          history,
          config: {
            systemInstruction: "You are a specialized environmental data agent for Data Reef. Use Google Search to provide real-time information about ocean health, coral reefs, climate change, and coastal ecology. Always cite your sources with URLs. If the user asks about a specific metric like 'Reef Health' or 'Nutrient Load', mention it clearly so the system can highlight it.",
            temperature: temp,
            topP: topP,
            maxOutputTokens: maxTokens
          }
        })
      });
      if (!res.ok) throw new Error('Chat request failed');
      const data = await res.json();
      const text = data.text;

      chatHistoryRef.current.push(
        { role: 'user', parts: [{ text: finalQuery }] },
        { role: 'model', parts: [{ text: text || '' }] }
      );
      
      // Visual Citations: Detect metric names in response and emit event
      const metricNames = ['Reef Health', 'Nutrient Load', 'Ocean Turbidity', 'Algal Bloom', 'Ecosystem Resilience'];
      const mentioned = metricNames.filter(m => text?.toLowerCase().includes(m.toLowerCase()));
      if (mentioned.length > 0) {
        window.dispatchEvent(new CustomEvent('highlight-metric', { detail: mentioned[0] }));
      }

      setMessages(prev => [...prev, { role: 'assistant', content: text || "I couldn't find specific information on that topic." }]);
      
      // APP-3 Track Output Tokens
      const outTokensEst = text ? Math.ceil(text.length / 4) : 20;
      setOutputTokens(prev => {
        const next = prev + outTokensEst;
        localStorage.setItem('llm_output_tokens', next.toString());
        return next;
      });

    } catch (error) {
      console.error('Search error:', error);
      setApiKeyError(true);
      setMessages(prev => [...prev, { role: 'assistant', content: "Authentication or Connection Refused. Please ensure your GEMINI_API_KEY is configured." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const startVoiceRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleSearch(undefined, transcript);
    };

    recognition.start();
  };

  // Save tuning metrics
  const saveParam = (key: string, val: number, setter: (v: number) => void) => {
    setter(val);
    localStorage.setItem(key, val.toString());
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedRecord(id);
    setTimeout(() => setCopiedRecord(null), 2000);
  };

  // Calculations for APP-3 ($0.075 / million input, $0.30 / million output for 3.5-flash)
  const estimatedCostStr = ((inputTokens * 0.000075) / 1000 + (outputTokens * 0.0003) / 1000).toFixed(6);

  return (
    <>
      {/* Search Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-4 md:right-8 z-[250] w-[calc(100%-2rem)] md:w-96 h-[600px] bg-surface scholarly-border rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            style={{ borderColor: `${sdg14Color}20` }}
          >
            {/* Header */}
            <div className="p-6 border-b flex justify-between items-center bg-surface/40" style={{ borderColor: `${sdg14Color}10` }}>
              <div className="flex items-center gap-3">
                <Globe size={18} className="" style={{ color: sdg14Color }} />
                <div>
                  <h3 className="text-lg font-sans leading-none text-fg font-semibold">Global Pulse</h3>
                  <p className="text-xs mt-1" style={{ color: `${sdg14Color}60` }}>
                    {isConsoleOpen ? 'AI Lab Console' : 'Real-time Search Agent'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsConsoleOpen(!isConsoleOpen)} 
                  className={`p-2 rounded-full transition-colors ${isConsoleOpen ? 'bg-primary/20' : 'hover:bg-black/5'}`}
                  title="Config & Diagnostics Panel"
                >
                  <Settings size={18} style={{ color: sdg14Color }} />
                </button>
                <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full opacity-40 hover:opacity-100 transition-opacity">
                  <X size={18} style={{ color: sdg14Color }} />
                </button>
              </div>
            </div>

            {/* AI Lab & Core Console View */}
            {isConsoleOpen ? (
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-surface text-muted custom-scrollbar">
                {/* AI-2 API Guard Banner */}
                {(apiKeyMissing || apiKeyError) ? (
                  <div className="p-4 bg-negative/20 border border-negative/20 rounded-2xl flex items-start gap-3">
                    <AlertCircle className="text-negative mt-0.5 shrink-0" size={16} />
                    <div className="space-y-1">
                      <h4 className="text-xs text-negative">Credentials Refused</h4>
                      <p className="text-xs leading-relaxed text-negative/80">
                        The `GEMINI_API_KEY` is missing or unauthorized. Please open Settings inside the AI Studio dashboard and paste your API key to activate natural language processing.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-positive/20 border border-positive/20 rounded-2xl flex items-start gap-3">
                    <Activity className="text-positive mt-0.5 shrink-0" size={16} />
                    <div className="space-y-1">
                      <h4 className="text-xs text-positive">Pulse Engine Ready</h4>
                      <p className="text-xs leading-relaxed text-positive/80">
                        Gemini 3.5 intelligence pipeline calibrated and actively grounding queries with real-time Google search.
                      </p>
                    </div>
                  </div>
                )}

                {/* AI-1: Temperature, topP, maxTokens Sliders */}
                <div className="space-y-4">
                  <h4 className="text-xs text-data flex items-center gap-1">
                    <SlidersIcon size={12} /> Hyperparameters Tuning (AI-1)
                  </h4>
                  
                  <div className="space-y-3 bg-surface/60 p-4 rounded-2xl border border-line text-xs">
                    <div className="space-y-1">
                      <div className="flex justify-between font-mono text-xs">
                        <span>Temperature</span>
                        <span className="text-data">{temp.toFixed(1)}</span>
                      </div>
                      <input 
                        type="range" min="0" max="2" step="0.1" value={temp}
                        onChange={(e) => saveParam('llm_temperature', parseFloat(e.target.value), setTemp)}
                        className="w-full accent-data bg-raised rounded-lg appearance-none h-1.5 cursor-pointer"
                      />
                      <p className="text-xs text-muted">Lower values are deterministic; higher values yield creative variations.</p>
                    </div>

                    <div className="space-y-1 mt-2">
                      <div className="flex justify-between font-mono text-xs">
                        <span>Top P (Nucleus Sampling)</span>
                        <span className="text-data">{topP.toFixed(2)}</span>
                      </div>
                      <input 
                        type="range" min="0" max="1" step="0.05" value={topP}
                        onChange={(e) => saveParam('llm_top_p', parseFloat(e.target.value), setTopP)}
                        className="w-full accent-data bg-raised rounded-lg appearance-none h-1.5 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1 mt-2">
                      <div className="flex justify-between font-mono text-xs">
                        <span>Max Output Tokens</span>
                        <span className="text-data">{maxTokens}</span>
                      </div>
                      <input 
                        type="range" min="100" max="4096" step="100" value={maxTokens}
                        onChange={(e) => saveParam('llm_max_tokens', parseInt(e.target.value, 10), setMaxTokens)}
                        className="w-full accent-data bg-raised rounded-lg appearance-none h-1.5 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* APP-3: Token tracker & Cost Counter */}
                <div className="space-y-4">
                  <h4 className="text-xs text-warning flex items-center gap-1">
                    <Coins size={12} /> Consumption Diagnostics (APP-3)
                  </h4>
                  <div className="grid grid-cols-2 gap-3 bg-surface/60 p-4 rounded-2xl border border-line text-xs font-mono">
                    <div className="bg-surface p-3 rounded-xl border border-line">
                      <span className="block text-xs text-muted">API Requests</span>
                      <span className="text-lg font-semibold text-fg">{apiHits}</span>
                    </div>
                    <div className="bg-surface p-3 rounded-xl border border-line">
                      <span className="block text-xs text-muted">Est. Total Cost</span>
                      <span className="text-lg font-semibold text-warning font-sans">${estimatedCostStr}</span>
                    </div>
                    <div className="bg-surface p-3 rounded-xl border border-line">
                      <span className="block text-xs text-muted">Input Tokens</span>
                      <span className="text-sm font-semibold text-muted">{inputTokens.toLocaleString()} tkn</span>
                    </div>
                    <div className="bg-surface p-3 rounded-xl border border-line">
                      <span className="block text-xs text-muted">Output Tokens</span>
                      <span className="text-sm font-semibold text-muted">{outputTokens.toLocaleString()} tkn</span>
                    </div>
                  </div>
                  <div className="text-xs text-muted px-2">
                    * Estimated dynamically for Gemini 1.5/3.5-flash standard pricing ($0.075 / 1M input, $0.30 / 1M output).
                  </div>
                </div>

                {/* DOM-1: Registrar Domain Verification Wizard */}
                <div className="space-y-4">
                  <h4 className="text-xs text-data flex items-center gap-1">
                    <Database size={12} /> Registrar Records Wizard (DOM-1)
                  </h4>
                  <div className="bg-surface/60 p-4 rounded-2xl border border-line space-y-3 text-xs">
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-line">
                      <span className="font-sans text-fg font-medium">Domain: datareef.org</span>
                      <span className="font-mono text-xs bg-data/10 text-data px-2 py-0.5 rounded-full border border-data/20">SSL SECURE</span>
                    </div>
                    <p className="text-xs leading-relaxed text-muted">
                      Map the following custom DNS headers at Google Domains, Namecheap, or GoDaddy to bind custom domain names instantly:
                    </p>
                    
                    <div className="space-y-2 font-mono">
                      <div className="bg-surface p-2.5 rounded-xl border border-line flex items-center justify-between">
                        <div>
                          <span className="text-xs text-data block">Type & Host</span>
                          <span className="text-xs text-fg">A @</span>
                        </div>
                        <div className="text-right flex items-center gap-2">
                          <span className="text-xs text-muted">199.36.158.100</span>
                          <button 
                            type="button" onClick={() => copyToClipboard('199.36.158.100', 'a1')} 
                            className="p-1 hover:bg-fg/5 rounded text-muted hover:text-fg transition-colors"
                          >
                            {copiedRecord === 'a1' ? <Check size={12} className="text-positive" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </div>

                      <div className="bg-surface p-2.5 rounded-xl border border-line flex items-center justify-between">
                        <div>
                          <span className="text-xs text-data block">Type & Host</span>
                          <span className="text-xs text-fg">A @</span>
                        </div>
                        <div className="text-right flex items-center gap-2">
                          <span className="text-xs text-muted">199.36.158.105</span>
                          <button 
                            type="button" onClick={() => copyToClipboard('199.36.158.105', 'a2')} 
                            className="p-1 hover:bg-fg/5 rounded text-muted hover:text-fg transition-colors"
                          >
                            {copiedRecord === 'a2' ? <Check size={12} className="text-positive" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </div>

                      <div className="bg-surface p-2.5 rounded-xl border border-line flex items-center justify-between">
                        <div>
                          <span className="text-xs text-data block">Type & Host</span>
                          <span className="text-xs text-fg">TXT _firebase</span>
                        </div>
                        <div className="text-right flex items-center gap-2">
                          <span className="text-xs text-muted">site-verification-9a35c</span>
                          <button 
                            type="button" onClick={() => copyToClipboard('site-verification-9a35c', 'txt')} 
                            className="p-1 hover:bg-fg/5 rounded text-muted hover:text-fg transition-colors"
                          >
                            {copiedRecord === 'txt' ? <Check size={12} className="text-positive" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setIsConsoleOpen(false)}
                  className="w-full py-3 mt-4 bg-fg/10 hover:bg-fg/20 text-fg text-xs rounded-xl transition-colors border border-line"
                >
                  Return to Agent Interface
                </button>
              </div>
            ) : (
              /* Core Chat View */
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                  {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                      <Search size={48} strokeWidth={1} style={{ color: sdg14Color }} />
                      <p className="font-sans text-lg font-semibold" style={{ color: sdg14Color }}>
                        Ask about current reef health, recent oceanic events, or climate studies.
                      </p>
                    </div>
                  )}
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <div 
                        className={`max-w-[85%] p-4 rounded-2xl ${msg.role === 'user' ? 'text-surface' : 'border'}`}
                        style={{ 
                          backgroundColor: msg.role === 'user' ? sdg14Color : `${sdg14Color}05`,
                          borderColor: msg.role === 'user' ? 'transparent' : `${sdg14Color}20`,
                          color: msg.role === 'user' ? 'white' : sdg14Color
                        }}
                      >
                        <p className="text-sm font-sans leading-relaxed font-semibold">{msg.content}</p>
                        
                        {msg.matchedTools && msg.matchedTools.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-line/10 dark:border-line space-y-2">
                            <span className="block text-xs opacity-60">Related System Tools Matched:</span>
                            <div className="space-y-1.5 w-full">
                              {msg.matchedTools.map((tool) => (
                                <Link 
                                  key={tool.id}
                                  to={tool.path}
                                  onClick={onClose}
                                  className="flex items-center justify-between p-2 rounded-xl bg-surface/5 dark:bg-fg/5 hover:bg-surface/10 dark:hover:bg-fg/10 border border-line/5 dark:border-line transition-colors text-left text-xs w-full block"
                                >
                                  <div className="flex-1 min-w-0 pr-2">
                                    <div className="font-sans font-medium text-inherit truncate">{tool.title}</div>
                                    <div className="text-xs opacity-65 leading-tight mt-0.5 truncate">{tool.category} &bull; {tool.description}</div>
                                  </div>
                                  <div className="shrink-0 px-2 py-1 bg-data/10 hover:bg-data/20 text-data rounded text-xs leading-none">
                                    Launch
                                  </div>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {msg.sources.map((s, j) => (
                            <a 
                              key={j} 
                              href={s.uri} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors"
                              style={{ 
                                backgroundColor: `${sdg14Color}10`,
                                color: `${sdg14Color}80`
                              }}
                            >
                              <ExternalLink size={8} />
                              {s.title.slice(0, 20)}...
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex items-center gap-2 font-sans text-sm font-semibold" style={{ color: `${sdg14Color}60` }}>
                      <div className="flex gap-1">
                        <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1 h-1 rounded-full" style={{ backgroundColor: sdg14Color }} />
                        <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1 h-1 rounded-full" style={{ backgroundColor: sdg14Color }} />
                        <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1 h-1 rounded-full" style={{ backgroundColor: sdg14Color }} />
                      </div>
                      Searching global archives...
                    </div>
                  )}
                </div>

                {/* Input Form */}
                <form onSubmit={handleSearch} className="p-6 border-t" style={{ backgroundColor: `${sdg14Color}02`, borderColor: `${sdg14Color}10` }}>
                  <div className="relative flex gap-2">
                    <div className="relative flex-1">
                      <input 
                        type="text" 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Ask about the reef..."
                        className="w-full pl-6 pr-12 py-4 bg-surface border rounded-2xl font-sans text-sm focus:ring-2 transition-all font-semibold"
                        style={{ 
                          borderColor: `${sdg14Color}20`,
                          color: sdg14Color
                        }}
                      />
                      <button 
                        type="button"
                        onClick={startVoiceRecognition}
                        className={`absolute right-12 top-1/2 -translate-y-1/2 p-2 rounded-xl transition-colors ${isListening ? 'animate-pulse' : ''}`}
                        style={{ color: isListening ? 'var(--color-negative)' : sdg14Color }}
                      >
                        {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                      </button>
                      <button 
                        type="submit"
                        disabled={isTyping}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl transition-colors disabled:opacity-50"
                        style={{ color: sdg14Color }}
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Sliders icon SVG helper
const SlidersIcon = ({ size }: { size: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" 
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
  >
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="2" y1="14" x2="6" y2="14" />
    <line x1="10" y1="8" x2="14" y2="8" />
    <line x1="18" y1="16" x2="22" y2="16" />
  </svg>
);

/**
 * Polyfill for Websim environment globals
 * This allows the legacy Surface tool to run in the Data Reef environment.
 */

(function() {
  // Mock WebsimSocket
  window.WebsimSocket = class WebsimSocket {
    constructor() {
      this.id = Math.random().toString(36).substr(2, 9);
    }
    collection(name) {
      return {
        filter: () => ({
          getList: async () => []
        }),
        create: async (data) => ({ id: Math.random().toString(36).substr(2, 9), ...data }),
        update: async (id, data) => ({ id, ...data }),
        delete: async (id) => true,
        on: () => {},
        subscribe: () => () => {}
      };
    }
  };

  // Safe stringify helper for polyfill
  function safeStringify(obj, space = 2) {
    const seen = new WeakSet();
    try {
      return JSON.stringify(obj, (key, value) => {
        if (value instanceof Map) return Object.fromEntries(value.entries());
        if (value instanceof Set) return Array.from(value.values());
        if (typeof Node !== 'undefined' && value instanceof Node) return '[DOM Node]';
        if (typeof value === 'function') return `[Function: ${value.name || 'anonymous'}]`;
        
        if (typeof value === 'object' && value !== null) {
          if (seen.has(value)) return '[Circular]';
          seen.add(value);
        }
        return value;
      }, space);
    } catch (err) {
      console.warn('Polyfill safeStringify failed:', err);
      return '[Unserializable Object]';
    }
  }

  // Mock websimSafe
  window.websimSafe = {
    chat: {
      completions: {
        create: async (options) => {
          console.log('websimSafe.chat.completions.create called', options);
          
          // Try to get Gemini API key from localStorage
          const geminiKey = localStorage.getItem('ws_token_gemini');
          
          if (!geminiKey) {
            throw new Error('Gemini API key not found. Please set it in Settings.');
          }

          try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: safeStringify({
                contents: options.messages.map(m => ({
                  role: m.role === 'assistant' ? 'model' : 'user',
                  parts: [{ text: m.content }]
                })),
                generationConfig: {
                  temperature: options.temperature || 0.7,
                  topP: options.topP || 0.95,
                  topK: options.topK || 40,
                  maxOutputTokens: options.max_tokens || 2048,
                  responseMimeType: options.json ? 'application/json' : 'text/plain',
                }
              })
            });

            if (!response.ok) {
              const error = await response.json();
              throw new Error(error.error?.message || 'Gemini API request failed');
            }

            const data = await response.json();
            let content = data.candidates[0].content.parts[0].text;

            // Strip markdown code blocks if Gemini wraps JSON
            if (options.json) {
              content = content.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
            }

            return {
              content: content,
              usage: {
                total_tokens: 0 // Mock usage
              }
            };
          } catch (err) {
            console.error('Polyfill AI Error:', err);
            throw err;
          }
        }
      }
    }
  };

  // Mock websim
  window.websim = {
    chat: window.websimSafe.chat,
    getUser: async () => ({ id: 'local-user', username: 'DataReefUser' })
  };
})();

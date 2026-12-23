export class TokenManager {
  static KEYS = {
    OPENAI: 'ws_token_openai',
    ANTHROPIC: 'ws_token_anthropic',
    MAPBOX: 'ws_token_mapbox',
    GEMINI: 'ws_token_gemini',
    GOOGLE_MAPS: 'ws_token_google_maps'
  } as const;

  static get(key: string): string | null {
    // Check localStorage first
    const stored = localStorage.getItem(key);
    if (stored) return stored;

    // Fallback to environment variables if applicable
    // Note: In Vite, these must be prefixed with VITE_ to be accessible client-side
    switch (key) {
      case this.KEYS.MAPBOX:
        return null;
      case this.KEYS.GOOGLE_MAPS:
        return null;
      default:
        return null;
    }
  }

  static set(key: string, value: string): void {
    if (value && value.trim()) {
      localStorage.setItem(key, value.trim());
    }
  }

  static remove(key: string): void {
    localStorage.removeItem(key);
  }

  static getAll() {
    return {
      openai: this.get(this.KEYS.OPENAI),
      anthropic: this.get(this.KEYS.ANTHROPIC),
      mapbox: this.get(this.KEYS.MAPBOX),
      gemini: this.get(this.KEYS.GEMINI),
      google_maps: this.get(this.KEYS.GOOGLE_MAPS)
    };
  }

  static hasMapboxToken(): boolean {
    return !!this.get(this.KEYS.MAPBOX);
  }
}

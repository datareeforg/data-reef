export class TokenManager {
  static KEYS = {
    OPENAI: 'ws_token_openai',
    ANTHROPIC: 'ws_token_anthropic',
    MAPBOX: 'ws_token_mapbox',
    GEMINI: 'ws_token_gemini',
    GOOGLE_MAPS: 'ws_token_google_maps'
  };

  static get(key) {
    return localStorage.getItem(key) || null;
  }

  static set(key, value) {
    if (value && value.trim()) {
      localStorage.setItem(key, value.trim());
    }
  }

  static remove(key) {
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

  static hasMapboxToken() {
    return !!this.get(this.KEYS.MAPBOX);
  }
}
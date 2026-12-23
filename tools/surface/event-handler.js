import { TokenManager } from './TokenManager.js';
import { EXAMPLE_QUERIES, SUSTAINABILITY_TOPICS } from './constants.js';

export class EventHandler {
  constructor(app) {
    this.app = app;
  }

  attachAll() {
    const input = document.getElementById('query-input');
    const submitBtn = document.getElementById('submit-btn');
    const enhanceBtn = document.getElementById('enhance-btn');
    const countryDropdown = document.getElementById('country-dropdown');
    const topicDropdown = document.getElementById('topic-dropdown');
    const settingsBtn = document.getElementById('settings-btn');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const mobileSidebarToggle = document.getElementById('mobile-sidebar-toggle');
    const mobileOverlay = document.getElementById('mobile-sidebar-overlay');

    const bottomNavQuery = document.getElementById('bottom-nav-query');
    const bottomNavMap = document.getElementById('bottom-nav-map');
    const bottomNavInsights = document.getElementById('bottom-nav-insights');
    const bottomNavSettings = document.getElementById('bottom-nav-settings');

    submitBtn.addEventListener('click', () => this.app.executeQuery());
    enhanceBtn.addEventListener('click', () => this.app.enhanceQuery());
    settingsBtn.addEventListener('click', () => this.app.modalManager.openSettingsModal(this.app));
    
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.app.executeQuery();
    });

    countryDropdown.addEventListener('change', (e) => {
      this.app.handleCountryChange(e.target.value);
    });

    const topicModeBtn = document.getElementById('mode-topic-btn');
    const dashboardModeBtn = document.getElementById('mode-dashboard-btn');

    if (topicModeBtn) {
      topicModeBtn.addEventListener('click', () => {
        this.app.handleViewModeChange('topic');
      });
    }

    if (dashboardModeBtn) {
      dashboardModeBtn.addEventListener('click', () => {
        this.app.handleViewModeChange('dashboard');
      });
    }

    if (topicDropdown) {
      topicDropdown.addEventListener('change', (e) => {
        this.app.handleTopicChange(e.target.value);
      });
    }

    // Bottom navigation actions (mobile / tablet)
    if (bottomNavQuery) {
      bottomNavQuery.addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('mobile-sidebar-overlay');
        const q = document.getElementById('query-input');
        if (window.innerWidth <= 1024 && sidebar && overlay) {
          sidebar.classList.add('open');
          overlay.classList.add('show');
        }
        if (q) q.focus();
      });
    }

    if (bottomNavMap) {
      bottomNavMap.addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('mobile-sidebar-overlay');
        const footer = document.getElementById('results-footer');
        const mainContainer = document.getElementById('main-container');
        if (sidebar) sidebar.classList.remove('open');
        if (overlay) overlay.classList.remove('show');
        if (footer) footer.classList.remove('show', 'fullscreen', 'minimized');
        if (mainContainer) mainContainer.classList.remove('has-footer');
      });
    }

    if (bottomNavInsights) {
      bottomNavInsights.addEventListener('click', () => {
        const footer = document.getElementById('results-footer');
        const mainContainer = document.getElementById('main-container');
        if (footer) {
          footer.classList.add('show');
          footer.classList.remove('minimized');
        }
        if (mainContainer) mainContainer.classList.add('has-footer');
        const insightsTab = document.querySelector('.footer-tab[data-tab="insights"]');
        if (insightsTab) insightsTab.click();
      });
    }

    if (bottomNavSettings) {
      bottomNavSettings.addEventListener('click', () => {
        this.app.modalManager.openSettingsModal(this.app);
      });
    }

    // Desktop sidebar toggle
    if (sidebarToggle) {
      sidebarToggle.addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('collapsed');
      });
    }

    // Mobile sidebar toggle
    if (mobileSidebarToggle) {
      mobileSidebarToggle.addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.add('open');
        mobileOverlay.classList.add('show');
      });
    }

    // Mobile overlay close
    if (mobileOverlay) {
      mobileOverlay.addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.remove('open');
        mobileOverlay.classList.remove('show');
      });
    }

    this.attachExampleListeners();
  }

  attachExampleListeners() {
    const exampleBtns = document.querySelectorAll('.example-btn');
    exampleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById('query-input');
        input.value = btn.dataset.query;
        this.app.executeQuery();
      });
    });
  }

  async generateCountryExamples(countryName, topicName = null) {
    const container = document.getElementById('example-queries-container');
    
    // Show skeleton and context
    this.app.uiRenderer.showExampleSkeleton();
    
    const researchContext = topicName 
      ? `Analyzing ${topicName} sustainability metrics in ${countryName}...`
      : `Researching sustainability data for ${countryName}...`;
    
    const contextEl = document.createElement('div');
    contextEl.className = 'loading-marquee';
    contextEl.style.marginBottom = '12px';
    contextEl.innerHTML = `<div class="marquee-content">${researchContext}</div>`;
    container.prepend(contextEl);

    try {
      const systemPrompt = topicName 
        ? `You are a sustainability and geospatial expert. Generate 4 highly specific, diverse example queries about ${topicName} in ${countryName}. 
        STRICT REQUIREMENT: Every single query MUST reference ${countryName} by name. Do NOT mention any other locations like the Amazon, Iceland, or Kenya.
        Include relevant UN SDG numbers in your queries (e.g., "SDG 6", "SDG 13"). 
        Return a JSON object: { "queries": [{ "text": "Mapping SDG 13 flood risk in ${countryName}...", "sdgs": [13] }, ...] }`
        : `You are a sustainability and geospatial expert. Generate 4 varied example queries about development and sustainability issues EXCLUSIVELY within ${countryName}. 
        STRICT REQUIREMENT: Every single query MUST reference ${countryName} by name.
        Include relevant UN SDG numbers (e.g., "SDG 1", "SDG 17"). 
        Return a JSON object: { "queries": [{ "text": "Identify SDG 11 housing patterns in ${countryName}...", "sdgs": [11] }, ...] }`;

      const completion = await window.websimSafe.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate 4 ${topicName ? topicName + ' ' : ''}mapping queries for ${countryName}` }
        ],
        json: true
      });

      const result = JSON.parse(completion.content);
      const queryList = result.queries || result;
      
      let finalHtml = '';
      if (Array.isArray(queryList)) {
        finalHtml = queryList.slice(0, 4).map(item => {
          const text = typeof item === 'object' ? (item.text || item.query) : item;
          const sdgs = typeof item === 'object' ? (item.sdgs || []) : [];
          // Double check location is present, if not, force it in
          let safeText = String(text);
          if (!safeText.toLowerCase().includes(countryName.toLowerCase())) {
            safeText += ` in ${countryName}`;
          }
          const highlighted = this.app.uiRenderer.highlightSDGsInText(safeText, sdgs);
          return `<button class="example-btn" data-query="${safeText}">${highlighted}</button>`;
        }).join('');
      }

      if (finalHtml) {
        container.innerHTML = finalHtml;
        this.attachExampleListeners();
        return;
      }
      throw new Error("Malformed AI response");

    } catch (error) {
      console.warn('AI query generation failed, using Smart Fallback:', error);
      
      const sdgPool = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17];
      const getSdgs = () => [sdgPool[Math.floor(Math.random()*sdgPool.length)]];

      const fallbacks = topicName ? [
        { text: `Analyze ${topicName} distribution and SDG impact in ${countryName}`, sdgs: getSdgs() },
        { text: `Map ${topicName} risk zones and community indicators in ${countryName}`, sdgs: getSdgs() },
        { text: `Show SDG 13 climate resilience related to ${topicName} in ${countryName}`, sdgs: getSdgs() },
        { text: `Identify ${topicName} infrastructure gaps and opportunities in ${countryName}`, sdgs: getSdgs() }
      ] : [
        { text: `Map SDG 13 climate vulnerability and adaptation in ${countryName}`, sdgs: [13] },
        { text: `Show SDG 7 renewable energy potential across ${countryName}`, sdgs: [7] },
        { text: `Identify SDG 11 sustainable urban patterns in ${countryName} cities`, sdgs: [11] },
        { text: `Analyze SDG 6 water stress and management in ${countryName}`, sdgs: [6] }
      ];

      container.innerHTML = fallbacks.map(f => {
        const highlighted = this.app.uiRenderer.highlightSDGsInText(f.text, f.sdgs);
        return `<button class="example-btn" data-query="${f.text}">${highlighted}</button>`;
      }).join('');
      
      this.attachExampleListeners();
    }
  }
}
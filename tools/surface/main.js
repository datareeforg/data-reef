/*
  Safe wrapper installer for websim chat completions with client-side timeout, retry/backoff and race-condition protection.
  Usage: window.websimSafe.chat.completions.create(options, timeoutMs, retries)
*/
if (!window.websimSafe) {
  window.websimSafe = {
    chat: {
      completions: {
        create: async (options, timeout = 45000, retries = 2) => {
          const isAvailable = !!(window.websim && window.websim.chat && window.websim.chat.completions && window.websim.chat.completions.create);
          if (!isAvailable) {
            return Promise.reject(new Error('websim.chat.completions.create is not available'));
          }

          const attempt = async (remainingRetries, attemptNum = 1) => {
            try {
              const race = Promise.race([
                (window.websim._originalCreate || window.websim.chat.completions.create).call(window.websim.chat.completions, options),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Request timed out')), timeout))
              ]);
              return await race;
            } catch (err) {
              const normalizedMessage = err && err.message ? String(err.message) : 'websimSafe: unknown error';
              if (remainingRetries > 0 && /timed out|timeout|ECONNRESET|ETIMEDOUT|requestId/i.test(normalizedMessage)) {
                const backoff = 2000 + Math.min(10000, attemptNum * 1500);
                console.warn('websimSafe: transient error, retrying...', { message: normalizedMessage, remainingRetries, backoff });
                await new Promise(r => setTimeout(r, backoff));
                return attempt(remainingRetries - 1, attemptNum + 1);
              }
              throw new Error(normalizedMessage);
            }
          };

          return attempt(retries, 1);
        }
      }
    }
  };
}

import { safeStringify } from './utils.js';
import { AIEngine } from './ai-engine.js';
import { TokenManager } from './TokenManager.js';
import { UIRenderer } from './ui-renderer.js';
import { EventHandler } from './event-handler.js';
import { ModalManager } from './modal-manager.js';
import { MapController } from './map-controller.js';
import { COUNTRIES, EXAMPLE_QUERIES, SUSTAINABILITY_TOPICS } from './constants.js';

/* Global unhandled rejection handler - provide concise UI feedback while avoiding noisy console spam.
   Only display a short, actionable message and include the original error message when available.
   Hardened to safely handle undefined or malformed events. */
window.addEventListener('unhandledrejection', (event) => {
  try {
    // Basic guard: event may be falsy in some environments
    if (!event) {
      console.warn('Unhandled promise rejection: event object unavailable.');
      return;
    }

    // Prevent default browser handling if possible
    try {
      if (typeof event.preventDefault === 'function') event.preventDefault();
    } catch (_) {
      // ignore
    }

    // Safely extract the rejection reason with multiple fallbacks
    let rawReason = null;
    try {
      rawReason = ('reason' in event && event.reason !== undefined) ? event.reason : (event.detail || null);
    } catch (e) {
      rawReason = null;
    }

    // Some environments pass the event itself as the reason; handle that by checking common fields
    if (!rawReason && event && typeof event === 'object') {
      // If event has a message-like shape, treat it as the reason
      if (event.message || event.error || event.stack) rawReason = event;
    }

    let reasonMessage = 'Unknown error';
    let requestId = '';
    let stack = '';

    try {
      if (rawReason === null || typeof rawReason === 'undefined') {
        reasonMessage = 'Unknown (no reason provided)';
      } else if (typeof rawReason === 'string') {
        reasonMessage = rawReason;
      } else if (rawReason && typeof rawReason === 'object') {
        // Prefer common fields
        if (rawReason.message) reasonMessage = rawReason.message;
        else if (rawReason.error) reasonMessage = rawReason.error;
        else if (rawReason.reason && typeof rawReason.reason === 'string') reasonMessage = rawReason.reason;
        else {
          // Last resort: try safeStringify
          try {
            reasonMessage = safeStringify(rawReason);
          } catch (e) {
            reasonMessage = String(rawReason);
          }
        }

        requestId = rawReason.requestId || rawReason.request_id || rawReason.requestID || (rawReason.response && rawReason.response.requestId) || '';
        stack = rawReason.stack || rawReason.stacktrace || '';
      } else {
        reasonMessage = String(rawReason);
      }
    } catch (normalizeErr) {
      reasonMessage = 'Unknown error';
    }

    // Trim extremely long messages for UI safety
    if (typeof reasonMessage === 'string' && reasonMessage.length > 1000) {
      reasonMessage = reasonMessage.slice(0, 1000) + '...';
    }

    console.warn('Unhandled promise rejection (normalized):', { reasonMessage, requestId, stack });

    // Provide lightweight user feedback in UI if available
    const resultsEl = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('results') : null;
    if (resultsEl) {
      const isTimeout = /timed out|timeout|ETIMEDOUT|ECONNRESET|requestId/i.test(reasonMessage);
      const userMsg = isTimeout
        ? 'A request timed out (transient). It will be retried automatically; check API tokens (Settings) or try again in a moment.'
        : 'An internal request failed. See console for details and verify your API tokens in Settings.';

      resultsEl.innerHTML = `
        <div class="agent-result">
          <div class="agent-header">
            <div class="agent-name">Error</div>
            <div class="agent-status" style="color: #ef4444;">Issue</div>
          </div>
          <div class="agent-content" style="color: #ef4444;">
            ${userMsg}
            ${requestId ? `<div style="margin-top:8px; font-size:11px; color:#a3a3a3;">Request ID: ${requestId}</div>` : ''}
            <div style="margin-top:8px; font-size:11px; color:#a3a3a3;">${reasonMessage}</div>
          </div>
        </div>
      `;
    }
  } catch (e) {
    // Ensure this handler never throws
    try { console.error('Secondary error inside unhandledrejection handler', e); } catch (_) { /* ignore */ }
  }
});

class MapHatApp {
  constructor() {
    this.engine = new AIEngine();
    this.isProcessing = false;
    this.selectedCountry = null;
    this.reportModules = [];
    
    this.uiRenderer = new UIRenderer(COUNTRIES, EXAMPLE_QUERIES);
    this.mapController = new MapController();
    this.modalManager = new ModalManager();
    this.eventHandler = new EventHandler(this);
    this.room = new WebsimSocket();
    
    this.init();
  }

  async init() {
    this.uiRenderer.render();
    this.eventHandler.attachAll();
    this.mapController.initialize();
    // Attach 3D camera / FOV controls panel after map + UI are initialized
    this.mapController.attachCameraControls();
    this.refreshVaultUI();

    // Show which API tokens are present / needed on first load
    try {
      const tokens = TokenManager.getAll();
      this.uiRenderer.displayTokenStatus(tokens);
    } catch (e) {
      console.warn('Failed to display token status', e);
    }

    // Check for shared items in URL (The Public Folder Router)
    const urlParams = new URLSearchParams(window.location.search);
    const sharedChartId = urlParams.get('chartId');
    const reportId = urlParams.get('reportId');
    const dashboardId = urlParams.get('dashboardId');

    if (sharedChartId) {
      this.loadSharedChart(sharedChartId);
    } else if (reportId) {
      this.loadSharedReport(reportId);
    } else if (dashboardId) {
      this.loadSharedDashboard(dashboardId);
    }
  }

  async saveToVault(item) {
    const vault = JSON.parse(localStorage.getItem('maphat_vault') || '[]');
    // Generate unique short ID for filename purposes
    const uniqueId = `MH-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const newItem = {
      ...item,
      id: uniqueId,
      timestamp: new Date().toISOString()
    };
    vault.push(newItem);
    localStorage.setItem('maphat_vault', safeStringify(vault));
    this.refreshVaultUI();
  }

  refreshVaultUI() {
    const vault = JSON.parse(localStorage.getItem('maphat_vault') || '[]');
    const container = document.getElementById('vault-list-container');
    const zipBtn = document.getElementById('zip-download-all');
    
    if (vault.length === 0) {
      container.innerHTML = '<div style="font-size: 11px; color: #444; text-align: center; padding: 20px;">No saved reports in vault.</div>';
      zipBtn.style.display = 'none';
      return;
    }

    zipBtn.style.display = 'block';
    zipBtn.onclick = () => this.downloadVaultAsZip();

    container.innerHTML = vault.map(item => `
      <div class="vault-item" id="vault-item-${item.id}">
        <div class="vault-item-info">
          <div class="vault-item-name">${item.location} ${item.type === 'dashboard' ? 'Dash' : 'Insight'}</div>
          <div class="vault-item-meta">${item.id} • ${new Date(item.timestamp).toLocaleDateString()}</div>
        </div>
        <div class="vault-actions">
          <button class="vault-action-btn open" title="Open in viewer" data-id="${item.id}" data-action="open">
            <i class="fa-solid fa-eye"></i>
          </button>
          <button class="vault-action-btn view" title="Download HTML" data-id="${item.id}" data-action="html">
            <i class="fa-solid fa-file-code"></i>
          </button>
          <button class="vault-action-btn csv" title="Download CSV" data-id="${item.id}" data-action="csv">
            <i class="fa-solid fa-file-csv"></i>
          </button>
          <button class="vault-action-btn delete" title="Remove" data-id="${item.id}" data-action="delete">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.vault-action-btn').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        const item = vault.find(v => v.id === id);
        if (!item) return;
        
        if (action === 'open') {
          this.openVaultItem(item);
        } else if (action === 'html') {
          this.downloadFile(`${item.id}.html`, item.html, 'text/html');
        } else if (action === 'csv') {
          this.downloadFile(`${item.id}.csv`, item.csv, 'text/csv');
        } else if (action === 'delete') {
          const newVault = vault.filter(v => v.id !== id);
          localStorage.setItem('maphat_vault', safeStringify(newVault));
          this.refreshVaultUI();
        }
      };
    });
  }

  downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Open a vault item back into the UI so dashboards or insights can be viewed again.
   * For dashboards, this renders the saved HTML snapshot inside a modal viewer.
   */
  openVaultItem(item) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    const title = item.type === 'dashboard'
      ? `Saved Dashboard – ${item.location}`
      : `Saved Insight – ${item.location}`;

    const modalHTML = `
      <div class="modal show" id="vault-open-modal">
        <div class="modal-content" style="max-width: 1100px;">
          <div class="modal-header">
            <div class="modal-title">${title}</div>
            <button class="modal-close" data-modal-close>&times;</button>
          </div>
          <div class="modal-body" style="background:#020617; max-height:70vh; overflow:auto;">
            ${item.html || '<div style="color:#9ca3af;font-size:13px;">No HTML snapshot was saved for this item.</div>'}
          </div>
        </div>
      </div>
    `;
    modalRoot.innerHTML = modalHTML;

    const closeBtn = modalRoot.querySelector('#vault-open-modal [data-modal-close]');
    const modal = modalRoot.querySelector('#vault-open-modal');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (modal) modal.classList.remove('show');
        setTimeout(() => {
          if (modalRoot.contains(modal)) modalRoot.innerHTML = '';
        }, 200);
      });
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
          modal.classList.remove('show');
          setTimeout(() => {
            if (modalRoot.contains(modal)) modalRoot.innerHTML = '';
          }, 200);
        }
      });
    }
  }

  async downloadVaultAsZip() {
    const vault = JSON.parse(localStorage.getItem('maphat_vault') || '[]');
    if (vault.length === 0) return;

    const zip = new JSZip();
    vault.forEach(item => {
      const folder = zip.folder(item.location.replace(/\s+/g, '_'));
      folder.file(`${item.type}.html`, item.html);
      folder.file(`${item.type}.csv`, item.csv);
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MapHat_Intelligence_Export_${new Date().toISOString().slice(0,10)}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async loadSharedChart(id) {
    try {
      const records = await this.room.collection('shared_charts_v1').filter({ id }).getList();
      if (records && records.length > 0) {
        const record = records[0];
        this.modalManager.openKeyPointModal(this, record.keyPoint, 0, record.resultsContext, record.chartData);
      }
    } catch (error) {
      console.error('Error loading shared chart:', error);
    }
  }

  async loadSharedReport(id) {
    try {
      const records = await this.room.collection('published_reports_v1').filter({ id }).getList();
      if (records && records.length > 0) {
        const record = records[0];
        const results = await this.engine.processQuery(record.query);
        this.modalManager.openReportModal(this, results);
      }
    } catch (error) {
      console.error('Error loading shared report:', error);
    }
  }

  async loadSharedDashboard(id) {
    try {
      const records = await this.room.collection('published_dashboards_v1').filter({ id }).getList();
      if (records && records.length > 0) {
        const record = records[0];
        const selectedTopics = SUSTAINABILITY_TOPICS.filter(t => record.topics.includes(t.id));
        this.modalManager.openDashboardModal(this, record.location, selectedTopics);
      }
    } catch (error) {
      console.error('Error loading shared dashboard:', error);
    }
  }

  // Report module registry helpers
  toggleReportModule(modulePayload, enabled) {
    if (!modulePayload || !modulePayload.id) return;
    const existingIndex = this.reportModules.findIndex(m => m.id === modulePayload.id);
    if (enabled) {
      const enriched = { ...modulePayload, enabled: true };
      if (existingIndex >= 0) {
        this.reportModules[existingIndex] = enriched;
      } else {
        this.reportModules.push(enriched);
      }
    } else if (existingIndex >= 0) {
      this.reportModules[existingIndex].enabled = false;
    }
  }

  isModuleInReport(id) {
    return this.reportModules.some(m => m.id === id && m.enabled !== false);
  }

  setReportModuleEnabled(id, enabled) {
    const idx = this.reportModules.findIndex(m => m.id === id);
    if (idx >= 0) {
      this.reportModules[idx].enabled = enabled;
    }
  }

  seedReportModules(list) {
    if (Array.isArray(list)) {
      this.reportModules = list.slice();
    }
  }

  getReportModules() {
    return this.reportModules.slice();
  }

  // Main query execution
  async executeQuery() {
    if (this.isProcessing) return;

    const input = document.getElementById('query-input');
    const query = input.value.trim();
    
    if (!query) return;

    this.isProcessing = true;
    this.uiRenderer.updateSubmitButton(true);
    this.uiRenderer.clearResults();
    this.uiRenderer.showLoadingState(this, query);

    // Add padding to main container for footer
    const mainContainer = document.getElementById('main-container');
    mainContainer.classList.add('has-footer');

    try {
      const results = await this.engine.processQuery(query);
      if (results) {
        this.uiRenderer.displayResults(results, this);
        if (this.mapController.map) {
          this.mapController.visualize(results, (feature, idx, contextQuery) => {
            this.showLocationInfoPanel(feature, idx, results, contextQuery);
          });
        }
      } else {
        throw new Error("Geospatial engine returned no results.");
      }
    } catch (error) {
      console.error("Query Execution Error:", error);
      this.uiRenderer.showError("The agent encountered an error during processing. Please try refining your query or check your API keys.");
    } finally {
      this.isProcessing = false;
      this.uiRenderer.updateSubmitButton(false);
    }
  }

  // Show location info panel
  showLocationInfoPanel(feature, index, results, contextQuery = null) {
    this.modalManager.openLocationInfoPanel(feature, index, results, contextQuery);
  }

  // Country selection handler
  async handleCountryChange(countryName) {
    if (!countryName) {
      this.selectedCountry = null;
      this.uiRenderer.setLocation(null);
      document.getElementById('view-mode-container').style.display = 'none';
      document.getElementById('topic-selector').style.display = 'none';
      return;
    }

    const country = COUNTRIES.find(c => c.name === countryName);
    if (!country) return;

    this.selectedCountry = country;
    this.uiRenderer.setLocation(countryName);
    
    // Show view mode selection
    document.getElementById('view-mode-container').style.display = 'block';
    this.handleViewModeChange('topic'); // Default to topic

    this.mapController.flyToCountry(country);
    
    // Check if a topic is already selected to ensure examples are refined
    const topicDropdown = document.getElementById('topic-dropdown');
    const currentTopicId = topicDropdown ? topicDropdown.value : null;
    const topic = SUSTAINABILITY_TOPICS.find(t => t.id === currentTopicId);
    
    await this.eventHandler.generateCountryExamples(countryName, topic ? topic.name : null);

    // Dynamically update insights if previous results exist
    if (this.lastResults) {
      this.refreshInsightsForLocation(countryName);
    }
  }

  async refreshInsightsForLocation(location) {
    if (!this.lastResults) return;
    
    this.uiRenderer.showFooterLoading(this, `Regenerating insights for ${location}...`);
    
    try {
      const updatedInterpretation = {
        ...this.lastResults.interpretation,
        location: location
      };
      
      const newInsights = await this.engine.generateInsights(
        `Dynamic location pivot to ${location}`, 
        { ...this.lastResults, interpretation: updatedInterpretation }
      );
      
      this.lastResults.insights = newInsights;
      this.lastResults.interpretation.location = location;
      
      this.uiRenderer.populateInsightsTab(this.lastResults, this);
      // Also refresh the primary results view in sidebar
      this.uiRenderer.displayResults(this.lastResults, this);
    } catch (error) {
      console.error("Failed to refresh insights for new location:", error);
    }
  }

  handleViewModeChange(mode) {
    const topicBtn = document.getElementById('mode-topic-btn');
    const dashboardBtn = document.getElementById('mode-dashboard-btn');
    const topicSelector = document.getElementById('topic-selector');

    if (mode === 'topic') {
      topicBtn.classList.add('active');
      dashboardBtn.classList.remove('active');
      topicSelector.style.display = 'block';
    } else {
      topicBtn.classList.remove('active');
      dashboardBtn.classList.add('active');
      topicSelector.style.display = 'none';

      // If a country is selected, open dashboard generator for that country.
      // If no country is selected, fall back to a lightweight prompt and open
      // metric selector with a "Global" default so the dashboard flow always starts.
      if (this.selectedCountry) {
        this.generateFullDashboard();
      } else {
        // Graceful fallback: prompt user to choose a location or default to "Global"
        // Use a browser prompt only as a minimal fallback for the missing selection UI.
        const choice = window.prompt('No country selected. Enter a country name to generate a dashboard (leave blank to use "Global"):', '');
        const targetLocation = (choice && choice.trim()) ? choice.trim() : 'Global';

        // Temporarily set selectedCountry to a minimal placeholder so downstream flows can use it.
        this.selectedCountry = { name: targetLocation };

        // Open metric selector modal immediately for the chosen/default location.
        // If user provided a real country name, UI will adapt when they later pick from the sidebar.
        this.modalManager.openMetricSelectorModal(this, targetLocation, SUSTAINABILITY_TOPICS);
      }
    }
  }

  async generateFullDashboard() {
    if (!this.selectedCountry) return;
    this.modalManager.openMetricSelectorModal(this, this.selectedCountry.name, SUSTAINABILITY_TOPICS);
  }

  // Topic selection handler
  async handleTopicChange(topicId) {
    if (!topicId || !this.selectedCountry) return;

    const topic = SUSTAINABILITY_TOPICS.find(t => t.id === topicId);
    if (!topic) return;

    this.uiRenderer.setTopic(topic.name);
    await this.eventHandler.generateCountryExamples(this.selectedCountry.name, topic.name);
  }

  // Query enhancement
  async enhanceQuery() {
    const input = document.getElementById('query-input');
    const query = input.value.trim();
    
    if (!query) return;

    const enhanceBtn = document.getElementById('enhance-btn');
    enhanceBtn.disabled = true;
    enhanceBtn.textContent = 'Enhancing...';

    try {
      const completion = await window.websimSafe.chat.completions.create(
        {
          messages: [
            {
              role: "system",
              content: "You are a geospatial query enhancement assistant. Take the user's simple query and enhance it with more specific geospatial terms, analysis types, and relevant spatial relationships. Make it more precise and actionable for a mapping platform. Return only the enhanced query text, no explanations."
            },
            {
              role: "user",
              content: query
            }
          ]
        },
        90000,
        5
      );

      input.value = completion.content;
    } catch (error) {
      console.error('Enhancement failed:', error);
    } finally {
      enhanceBtn.disabled = false;
      enhanceBtn.textContent = 'AI Enhance';
    }
  }

  // Show Dataset Preview
  async previewDataset(dataset) {
    this.modalManager.openDatasetPreviewModal(this, dataset);
  }

  async enhanceDataset(dataset, results) {
    return await this.engine.enhanceDataset(dataset, results.interpretation);
  }

  // Dataset download
  downloadDataset(dataset, format = 'json') {
    let content, type, ext;
    
    if (format === 'csv') {
      // If it's a catalog dataset without features, we CSV the metadata
      const headers = Object.keys(dataset).join(',');
      const values = Object.values(dataset).map(v => 
        typeof v === 'object' ? `"${safeStringify(v).replace(/"/g, '""')}"` : `"${v}"`
      ).join(',');
      content = `${headers}\n${values}`;
      type = 'text/csv';
      ext = 'csv';
    } else {
      content = safeStringify(dataset, null, 2);
      type = 'application/json';
      ext = 'json';
    }

    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dataset.id || 'dataset'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

new MapHatApp();

import { SDG_COLORS, SUSTAINABILITY_TOPICS, SDG_INFO } from './constants.js';
import { safeStringify } from './utils.js';

export class UIRenderer {
  constructor(countries, exampleQueries) {
    this.countries = countries;
    this.exampleQueries = exampleQueries;
    this.currentLocation = null;
    this.currentTopic = null;
  }

  render() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="header">
        <div class="logo" id="header-logo" style="display: flex; align-items: center; gap: 10px;">
          <img src="https://storage.ning.com/topology/rest/1.0/file/get/31125434067?profile=original" alt="Data Reef" style="height: 24px; filter: drop-shadow(0 0 8px rgba(74, 222, 128, 0.3));">
          The <span>Surface</span>
        </div>
        <div class="status header-status">
          <div class="status-left">
            <div class="status-item">
              <div class="status-dot"></div>
              <span class="status-label-text">AI Engine Active</span>
            </div>
          </div>
          <div class="status-right">
            <div id="token-status" class="token-status-text"></div>
            <button class="settings-btn" id="settings-btn" title="API Settings">
              <i class="fa-solid fa-gear"></i>
            </button>
          </div>
        </div>
      </div>
      <div class="main-container" id="main-container">
        <div class="sidebar" id="sidebar">
          <button class="sidebar-toggle" id="sidebar-toggle">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 12L6 8L10 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="sidebar-inner">
            <div class="mobile-token-status" id="mobile-token-status"></div>
            <div class="query-section">
              <h2>Natural Language Query</h2>
              <div class="input-row">
                <input 
                  type="text" 
                  class="query-input" 
                  id="query-input"
                  placeholder="e.g., Show flood risk in Miami"
                  autocomplete="off"
                />
                <button class="enhance-btn" id="enhance-btn">AI Enhance</button>
              </div>
              <button class="submit-btn" id="submit-btn">Execute Query</button>
            </div>
            <div class="country-selector">
              <h3>Select Location</h3>
              <select class="country-dropdown" id="country-dropdown">
                <option value="">-- Choose a country --</option>
                ${this.countries.map(country => `
                  <option 
                    value="${country.name}" 
                    class="${country.isSIDS ? 'sids-option' : ''}"
                  >
                    ${country.name}${country.isSIDS ? ' (SIDS)' : ''}
                  </option>
                `).join('')}
              </select>
            </div>
            <div id="view-mode-container" style="display: none; padding: 20px 30px; border-bottom: 1px solid #222;">
              <h3 style="font-family: 'Roboto', sans-serif; font-size: 12px; color: #666; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px;">Analysis View</h3>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <button class="view-mode-btn active" id="mode-topic-btn">Topic</button>
                <button class="view-mode-btn" id="mode-dashboard-btn">Dashboard</button>
              </div>
            </div>
            <div class="topic-selector" id="topic-selector" style="display: none;">
              <h3>Focus Topic</h3>
              <select class="topic-dropdown" id="topic-dropdown">
                <option value="">-- Choose a sustainability topic --</option>
                ${SUSTAINABILITY_TOPICS.map(topic => `
                  <option value="${topic.id}">${topic.name}</option>
                `).join('')}
              </select>
            </div>
            <div class="examples">
              <h3>Example Queries</h3>
              <div id="example-queries-container">
                ${this.getRandomExamples().map(query => `
                  <button class="example-btn" data-query="${query}">
                    ${query}
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="results" id="results">
              <div class="agent-result">
                <div class="agent-header">
                  <div class="agent-name">System Status</div>
                </div>
                <div class="agent-content">
                  AI mapping agents ready. Enter a query to begin geospatial intelligence processing.
                </div>
              </div>
            </div>
            <div class="saved-vault" id="saved-vault">
              <h3>
                Intelligence Vault
                <i class="fa-solid fa-box-archive" style="opacity: 0.5;"></i>
              </h3>
              <div id="vault-list-container" class="vault-list">
                <div style="font-size: 11px; color: #444; text-align: center; padding: 20px;">No saved reports in local storage.</div>
              </div>
              <button class="zip-download-btn" id="zip-download-all" style="display: none;">
                <i class="fa-solid fa-file-zipper"></i> Download All as ZIP
              </button>
            </div>
          </div>
        </div>
        <div class="map-panel">
          <div id="map-container"></div>
          <div id="camera-controls-panel" class="camera-controls-panel" aria-label="3D Camera Controls">
            <div class="camera-controls-header">
              <span class="camera-controls-title">Camera</span>
              <button id="camera-reset-btn" class="camera-reset-btn" type="button" title="Reset view">
                <i class="fa-solid fa-rotate-left"></i>
              </button>
            </div>
            <div class="camera-controls-body">
              <div class="camera-control-row">
                <label for="camera-pitch-slider">Tilt</label>
                <input id="camera-pitch-slider" type="range" min="0" max="60" step="1" value="45" />
                <span class="camera-control-value" id="camera-pitch-value">45°</span>
              </div>
              <div class="camera-control-row">
                <label for="camera-bearing-slider">Heading</label>
                <input id="camera-bearing-slider" type="range" min="-180" max="180" step="1" value="0" />
                <span class="camera-control-value" id="camera-bearing-value">0°</span>
              </div>
              <div class="camera-control-row">
                <label for="camera-zoom-slider">Zoom / FOV</label>
                <input id="camera-zoom-slider" type="range" min="1" max="18" step="0.1" value="10" />
                <span class="camera-control-value" id="camera-zoom-value">10</span>
              </div>
              <div class="camera-control-row camera-control-row-inline">
                <label class="camera-orbit-label">
                  <input id="camera-orbit-toggle" type="checkbox" />
                  <span>Auto‑orbit</span>
                </label>
                <span id="camera-status-text" class="camera-status-text" aria-live="polite">
                  Tilt: 0°, Heading: 0°, Zoom: 0
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <button class="mobile-sidebar-toggle" id="mobile-sidebar-toggle">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <div class="mobile-sidebar-overlay" id="mobile-sidebar-overlay"></div>
      <div class="results-footer" id="results-footer">
        <div class="footer-header">
          <div class="footer-tabs">
            <button class="footer-tab active" data-tab="insights">Insights</button>
            <button class="footer-tab" data-tab="interpreter">Query Analysis</button>
            <button class="footer-tab" data-tab="datasets">Datasets</button>
            <button class="footer-tab" data-tab="layers">Layers</button>
          </div>
          <div class="footer-controls">
            <button class="footer-fullscreen" id="footer-fullscreen" title="Maximize to full screen">
              <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
            </button>
            <button class="footer-toggle" id="footer-toggle" title="Minimize/Maximize">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5 12L10 7L15 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <button class="footer-close" id="footer-close" title="Close Panel">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        <div class="footer-content" id="footer-content">
          <div class="footer-tab-content active" id="tab-insights"></div>
          <div class="footer-tab-content" id="tab-interpreter"></div>
          <div class="footer-tab-content" id="tab-datasets"></div>
          <div class="footer-tab-content" id="tab-layers"></div>
        </div>
      </div>
      <div class="bottom-nav" id="bottom-nav">
        <button class="bottom-nav-item" id="bottom-nav-query" aria-label="Focus query">
          <i class="fa-solid fa-magnifying-glass"></i>
          <span>Query</span>
        </button>
        <button class="bottom-nav-item" id="bottom-nav-map" aria-label="Map view">
          <i class="fa-solid fa-map"></i>
          <span>Map</span>
        </button>
        <button class="bottom-nav-item" id="bottom-nav-insights" aria-label="Insights panel">
          <i class="fa-solid fa-lightbulb"></i>
          <span>Insights</span>
        </button>
        <button class="bottom-nav-item" id="bottom-nav-settings" aria-label="Settings">
          <i class="fa-solid fa-gear"></i>
          <span>Settings</span>
        </button>
      </div>
      <div id="modal-root"></div>
    `;
    // Make footer tabs clickable immediately so they can show loading states
    this.setupFooterTabs();
  }

  getRandomExamples() {
    const shuffled = [...this.exampleQueries].sort(() => Math.random() - 0.5);
    // Show more seeded examples to make SDG-driven prompts more discoverable
    return shuffled.slice(0, 8);
  }

  setLocation(location) {
    this.currentLocation = location;
    document.title = location ? `The Surface - ${location}` : 'The Surface AI Mapping Engine';
    const logoEl = document.getElementById('header-logo');
    if (logoEl) {
      if (location) {
        logoEl.innerHTML = `
          <img src="https://storage.ning.com/topology/rest/1.0/file/get/31125434067?profile=original" alt="Data Reef" style="height: 24px; filter: drop-shadow(0 0 8px rgba(74, 222, 128, 0.3));">
          The <span>Surface</span> - ${location}
        `;
      } else {
        logoEl.innerHTML = `
          <img src="https://storage.ning.com/topology/rest/1.0/file/get/31125434067?profile=original" alt="Data Reef" style="height: 24px; filter: drop-shadow(0 0 8px rgba(74, 222, 128, 0.3));">
          The <span>Surface</span>
        `;
      }
    }
  }

  setTopic(topic) {
    this.currentTopic = topic;
  }

  /**
   * Display a compact token summary showing which keys are present and which are needed.
   * tokens: { openai, anthropic, mapbox, gemini, google_maps }
   */
  displayTokenStatus(tokens = {}) {
    const targets = document.querySelectorAll('#token-status, #mobile-token-status');
    if (!targets.length) return;

    const present = [];
    const needed = [];

    if (tokens.openai) present.push('OpenAI');
    else needed.push('OpenAI');

    if (tokens.anthropic) present.push('Anthropic');
    else needed.push('Anthropic');

    if (tokens.mapbox) present.push('Mapbox');
    else needed.push('Mapbox');

    if (tokens.gemini) present.push('Gemini');
    else if (tokens.google_maps) present.push('GoogleMaps');
    else needed.push('Gemini/GoogleMaps');

    const presentHtml = present.length
      ? `<span style="color:#4ade80;font-weight:700;">Using: ${present.join(', ')}</span>`
      : `<span style="color:#ef4444;">No keys present</span>`;
    const neededHtml = needed.length
      ? `<span style="color:#94a3b8;">Needed: ${needed.join(', ')}</span>`
      : '';

    const content = `${presentHtml} ${neededHtml}`.trim();
    targets.forEach(el => {
      el.innerHTML = content;
    });
  }

  showTopicSelector() {
    const topicSelector = document.getElementById('topic-selector');
    if (topicSelector) {
      topicSelector.style.display = 'block';
    }
  }

  highlightSDGsInText(text, sdgNumbers) {
    if (!sdgNumbers || sdgNumbers.length === 0) return text;
    
    let highlightedText = text;
    sdgNumbers.forEach(num => {
      // Matches "SDG {num}" or "SDG{num}" but not "SDG {num}0" (lookahead for non-digit)
      const regex = new RegExp(`(SDG\\s*${num})(?![0-9])`, 'gi');
      // Use the specific color for each SDG from the palette
      const color = SDG_COLORS[num] || '#4ade80';
      highlightedText = highlightedText.replace(regex, (match) => {
        return `<strong style="color: ${color}; font-weight: 700; text-shadow: 0 0 2px rgba(0,0,0,0.5);">${match}</strong>`;
      });
    });
    return highlightedText;
  }

  updateSubmitButton(loading) {
    const btn = document.getElementById('submit-btn');
    btn.disabled = loading;
    btn.textContent = loading ? 'Processing...' : 'Execute Query';
  }

  clearResults() {
    const results = document.getElementById('results');
    results.innerHTML = '';
  }

  showLoadingState(app, query) {
    const results = document.getElementById('results');
    results.innerHTML = `
      <div class="agent-result">
        <div class="loading">
          <div class="spinner"></div>
          <span>AI agents processing query...</span>
        </div>
      </div>
    `;

    // Show footer with SDG loading animation across all tabs
    this.showFooterLoading(app, query);
  }

  showFooterLoading(app, query) {
    const footer = document.getElementById('results-footer');
    footer.classList.add('show');
    footer.classList.remove('minimized');

    const tabIds = ['insights', 'interpreter', 'datasets', 'layers'];
    tabIds.forEach(id => {
      const tab = document.getElementById(`tab-${id}`);
      if (tab) {
        tab.innerHTML = `
          <div class="sdg-loading-container">
            <div class="sdg-marquee">
              ${this.generateSDGMarquee()}
            </div>
          </div>
        `;
      }
    });

    // Attach click handlers for SDG icons to open explanatory modal
    setTimeout(() => {
      document.querySelectorAll('.sdg-icon').forEach(iconEl => {
        const sdgNumber = parseInt(iconEl.dataset.sdgNumber, 10);
        const sdg = SDG_INFO.find(s => s.number === sdgNumber);
        if (!sdg) return;
        iconEl.addEventListener('click', () => {
          if (app && app.modalManager) {
            app.modalManager.openSDGModal(sdg, query || '');
          }
        });
      });
    }, 0);
  }

  generateSDGMarquee() {
    const sdgIcons = SDG_INFO.map(sdg => `
      <div class="sdg-icon" data-sdg-number="${sdg.number}" style="background: ${SDG_COLORS[sdg.number]};">
        <div class="sdg-number">${sdg.number}</div>
        <div class="sdg-emoji">
          <i class="${sdg.icon}" aria-hidden="true"></i>
        </div>
        <div class="sdg-hover-panel">
          <div style="font-weight: 700; font-size: 11px; color: #4ade80; margin-bottom: 6px;">SDG ${sdg.number}: ${sdg.name}</div>
          <div style="font-size: 10px; color: #94a3b8; line-height: 1.4;">
            Track in communities via: local resource access metrics, policy compliance indicators, and grassroots program participation rates.
          </div>
        </div>
      </div>
    `).join('');

    return `
      <div class="sdg-marquee-track">
        ${sdgIcons}${sdgIcons}${sdgIcons}
      </div>
    `;
  }

  showExampleSkeleton() {
    const container = document.getElementById('example-queries-container');
    if (!container) return;
    
    container.innerHTML = Array(4).fill(0).map(() => `
      <div class="skeleton-btn" style="height: 38px; background: #1a1a1a; border: 1px solid #222; border-radius: 4px; margin-bottom: 8px; position: relative; overflow: hidden;">
        <div class="shimmer" style="position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(74, 222, 128, 0.1), transparent); transform: translateX(-100%); animation: shimmer 2s infinite;"></div>
      </div>
    `).join('');
  }

  displayResults(results, app) {
    const resultsContainer = document.getElementById('results');
    resultsContainer.innerHTML = '';

    // Auto-collapse sidebar on mobile after displaying results
    if (window.innerWidth <= 768) {
      const sidebar = document.getElementById('sidebar');
      const overlay = document.getElementById('mobile-sidebar-overlay');
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    }

    // Show footer panel
    const footer = document.getElementById('results-footer');
    footer.classList.add('show');
    footer.classList.remove('minimized');

    // Store results for later enhancement features
    app.lastResults = results;

    // Populate tabs
    this.populateInsightsTab(results, app);
    this.populateInterpreterTab(results);
    this.populateDatasetsTab(results, app);
    this.populateLayersTab(results, app);

    // Setup tab switching
    this.setupFooterTabs();

    // Display Insight Summarizer result in sidebar
    if (results.insights) {
      resultsContainer.innerHTML += `
        <div class="agent-result">
          <div class="agent-header">
            <div class="agent-name">Insight Summarizer</div>
            <div class="agent-status">Complete</div>
          </div>
          <div class="agent-content">
            <div class="insight-box">
              <h4>Summary</h4>
              <p>${results.insights.summary}</p>
            </div>
            ${results.insights.key_points ? `
              <div class="key-points-list">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                  <strong style="font-family: 'Roboto', sans-serif; font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px;">Key Insights</strong>
                  <button class="download-btn" id="btn-see-report" style="font-size: 10px; padding: 4px 8px;">See Report <i class="fa-solid fa-file-invoice"></i></button>
                </div>
                ${results.insights.key_points.map((point, idx) => `
                  <button class="key-point-btn" data-point-index="${idx}">
                    ${point}
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      `;

      // Attach event listeners to key point buttons
      setTimeout(() => {
        const reportBtn = document.getElementById('btn-see-report');
        if (reportBtn) {
          reportBtn.addEventListener('click', async () => {
            await app.modalManager.openReportEditor(app, results);
          });
        }
        document.querySelectorAll('.key-point-btn').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            const index = parseInt(e.currentTarget.dataset.pointIndex);
            const originalText = btn.textContent;
            btn.classList.add('key-point-loading');
            btn.disabled = true;
            btn.innerHTML = `
              <span class="inline-spinner"></span>
              <span>Loading insight...</span>
            `;
            try {
              await app.modalManager.openKeyPointModal(app, results.insights.key_points[index], index, results);
            } finally {
              btn.classList.remove('key-point-loading');
              btn.disabled = false;
              btn.textContent = originalText;
            }
          });
        });
      }, 0);
    }


  }

  populateInsightsTab(results, app) {
    const tab = document.getElementById('tab-insights');
    if (results.insights) {
      tab.innerHTML = `
        <div class="insight-box">
          <h4>Summary</h4>
          <p>${results.insights.summary}</p>
        </div>
        ${results.insights.key_points ? `
          <div class="key-points-list">
            <strong style="font-family: 'Roboto', sans-serif; font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px;">Key Insights</strong>
            ${results.insights.key_points.map((point, idx) => `
              <button class="key-point-btn" data-point-index="${idx}">
                ${point}
              </button>
            `).join('')}
          </div>
        ` : ''}
      `;

      setTimeout(() => {
        document.querySelectorAll('.key-point-btn').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            const index = parseInt(e.currentTarget.dataset.pointIndex);
            const originalText = btn.textContent;
            btn.classList.add('key-point-loading');
            btn.disabled = true;
            btn.innerHTML = `
              <span class="inline-spinner"></span>
              <span>Loading insight...</span>
            `;
            try {
              await app.modalManager.openKeyPointModal(app, results.insights.key_points[index], index, results);
            } finally {
              btn.classList.remove('key-point-loading');
              btn.disabled = false;
              btn.textContent = originalText;
            }
          });
        });
      }, 0);
    }
  }

  populateInterpreterTab(results) {
    const tab = document.getElementById('tab-interpreter');
    if (results.interpretation) {
      tab.innerHTML = `
        <div class="interpreter-details">
          <div class="detail-row">
            <strong>Intent:</strong>
            <span>${results.interpretation.intent}</span>
          </div>
          <div class="detail-row">
            <strong>Location:</strong>
            <span>${results.interpretation.location}</span>
          </div>
          <div class="detail-row">
            <strong>Analysis Type:</strong>
            <span>${results.interpretation.analysis_type}</span>
          </div>
          <div class="detail-row">
            <strong>Spatial Relationship:</strong>
            <span>${results.interpretation.spatial_relationship || 'N/A'}</span>
          </div>
          <div class="detail-row">
            <strong>Geometry Type:</strong>
            <span>${results.interpretation.geometry_type}</span>
          </div>
          ${results.interpretation.required_datasets ? `
            <div class="detail-row">
              <strong>Required Datasets:</strong>
              <span>${results.interpretation.required_datasets.join(', ')}</span>
            </div>
          ` : ''}
        </div>
      `;
    }
  }

  populateDatasetsTab(results, app) {
    const tab = document.getElementById('tab-datasets');
    if (results.datasets) {
      tab.innerHTML = `
        <div class="datasets-list">
          ${results.datasets.map((ds, idx) => `
            <div class="dataset-card">
              <div class="dataset-card-header">
                <div>
                  <div class="dataset-name">${ds.name}</div>
                  <div class="dataset-meta">${ds.type} • ${ds.coverage}</div>
                </div>
                <div class="dataset-score">${Math.round(ds.relevance_score * 100)}%</div>
              </div>
              <div class="dataset-card-body">
                <p><strong>Description:</strong> ${ds.description}</p>
                <p><strong>Tags:</strong> ${ds.tags.join(', ')}</p>
                <p><strong>Relevance:</strong> ${ds.reasoning}</p>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="chart-embed-btn footer-preview-btn" data-dataset-id="${ds.id}" style="font-size: 10px; padding: 6px 10px;">
                  View Data
                </button>
                <button class="download-btn footer-download-btn" data-dataset-id="${ds.id}" data-format="json" style="font-size: 10px; padding: 6px 10px;">
                  JSON
                </button>
                <button class="download-btn footer-download-btn" data-dataset-id="${ds.id}" data-format="csv" style="font-size: 10px; padding: 6px 10px;">
                  CSV
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      setTimeout(() => {
        document.querySelectorAll('.footer-preview-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const datasetId = e.currentTarget.dataset.datasetId;
            const dataset = results.datasets.find(ds => ds.id === datasetId);
            app.previewDataset(dataset);
          });
        });
        document.querySelectorAll('.footer-download-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const datasetId = e.currentTarget.dataset.datasetId;
            const format = e.currentTarget.dataset.format;
            const dataset = results.datasets.find(ds => ds.id === datasetId);
            app.downloadDataset(dataset, format);
          });
        });
      }, 0);
    }
  }

  populateLayersTab(results, app) {
    const tab = document.getElementById('tab-layers');
    if (results.layers) {
      tab.innerHTML = `
        <div class="layers-details">
          <div class="detail-row">
            <strong>Layer Name:</strong>
            <span>${results.layers.metadata?.layer_name || 'Unnamed Layer'}</span>
          </div>
          <div class="detail-row">
            <strong>Feature Count:</strong>
            <span>${results.layers.features?.length || 0}</span>
          </div>
          <div class="detail-row">
            <strong>Analysis Type:</strong>
            <span>${results.layers.metadata?.analysis_type || 'N/A'}</span>
          </div>
        </div>
        <div class="features-preview">
          <h4>Features Preview:</h4>
          ${results.layers.features?.slice(0, 10).map((feature, idx) => `
            <div class="feature-preview-card feature-clickable" data-feature-index="${idx}" style="cursor: pointer; transition: all 0.2s;">
              <div class="feature-name" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span>${feature.properties.name || `Feature ${idx + 1}`}</span>
                <div style="display: flex; gap: 6px;">
                  <button class="feature-action-btn" data-action="fly" data-feature-index="${idx}" title="Fly to location on map">
                    <i class="fa-solid fa-location-arrow"></i>
                    <span style="font-size: 10px;">Fly To</span>
                  </button>
                  <button class="feature-action-btn" data-action="chart" data-feature-index="${idx}" title="Generate chart" style="border-color: #38bdf8; color: #38bdf8;">
                    <i class="fa-solid fa-chart-line"></i>
                    <span style="font-size: 10px;">Chart</span>
                  </button>
                </div>
              </div>
              <div class="feature-desc">${feature.properties.description?.substring(0, 100)}...</div>
              <div class="feature-coords">${feature.geometry.type}: ${safeStringify(feature.geometry.coordinates).substring(0, 50)}...</div>
            </div>
          `).join('') || '<p>No features available</p>'}
        </div>
      `;

      // Attach click handlers
      setTimeout(() => {
        document.querySelectorAll('.feature-clickable').forEach(card => {
          card.addEventListener('click', (e) => {
            if (e.target.closest('.feature-action-btn')) return;
            const idx = parseInt(card.dataset.featureIndex);
            const feature = results.layers.features[idx];
            app.mapController.flyToFeature(feature);
          });
        });

        document.querySelectorAll('.feature-action-btn').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.dataset.featureIndex);
            const action = btn.dataset.action;
            const feature = results.layers.features[idx];

            if (action === 'fly') {
              app.mapController.flyToFeature(feature);
            } else if (action === 'chart') {
              await app.modalManager.openKeyPointModal(
                app,
                feature.properties.name || `Feature ${idx + 1}`,
                idx,
                results
              );
            }
          });
        });
      }, 0);
    }
  }

  setupFooterTabs() {
    const tabs = document.querySelectorAll('.footer-tab');
    const contents = document.querySelectorAll('.footer-tab-content');
    const toggle = document.getElementById('footer-toggle');
    const close = document.getElementById('footer-close');
    const fullscreenBtn = document.getElementById('footer-fullscreen');
    const footer = document.getElementById('results-footer');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;
        
        tabs.forEach(t => t.classList.remove('active'));
        contents.forEach(c => c.classList.remove('active'));
        
        tab.classList.add('active');
        document.getElementById(`tab-${targetTab}`).classList.add('active');
      });
    });

    if (toggle) {
      toggle.addEventListener('click', () => {
        // Do not allow "minimized" state while fullscreen is active
        if (footer.classList.contains('fullscreen')) return;

        footer.classList.toggle('minimized');
        const svg = toggle.querySelector('svg path');
        if (footer.classList.contains('minimized')) {
          svg.setAttribute('d', 'M5 8L10 13L15 8');
        } else {
          svg.setAttribute('d', 'M5 12L10 7L15 12');
        }
      });
    }

    if (fullscreenBtn && footer) {
      fullscreenBtn.addEventListener('click', () => {
        const icon = fullscreenBtn.querySelector('i');
        const isFullscreen = footer.classList.toggle('fullscreen');
        // Leaving fullscreen should also clear minimized state
        if (isFullscreen) {
          footer.classList.remove('minimized');
        }
        if (icon) {
          if (isFullscreen) {
            fullscreenBtn.title = 'Return to normal size';
            icon.classList.remove('fa-up-right-and-down-left-from-center');
            icon.classList.add('fa-down-left-and-up-right-to-center');
          } else {
            fullscreenBtn.title = 'Maximize to full screen';
            icon.classList.remove('fa-down-left-and-up-right-to-center');
            icon.classList.add('fa-up-right-and-down-left-from-center');
          }
        }
      });
    }

    if (close) {
      close.addEventListener('click', () => {
        footer.classList.remove('show');
        // Also remove the padding from main container
        document.getElementById('main-container').classList.remove('has-footer');
      });
    }
  }

  showError(message) {
    const results = document.getElementById('results');
    results.innerHTML = `
      <div class="agent-result">
        <div class="agent-header">
          <div class="agent-name">Error</div>
          <div class="agent-status" style="color: #ef4444;">Failed</div>
        </div>
        <div class="agent-content" style="color: #ef4444;">
          ${message}
        </div>
      </div>
    `;
  }
}
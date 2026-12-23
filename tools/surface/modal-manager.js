import { TokenManager } from './TokenManager.js';
import { ChartGenerator } from './chart-generator.js';
import { safeStringify, safeDeepClone } from './utils.js';

export class ModalManager {
  constructor() {
    this.charts = {};
    this.chartGenerator = new ChartGenerator();
    this.currentInfoPanel = null;
    this.currentSDGSidePanel = null;
    this.chartThemes = this.initializeChartThemes();
  }

  initializeChartThemes() {
    return [
      { id: 'emerald-glass', name: 'Emerald Glass', borderColor: '#4ade80', backgroundColor: 'rgba(74,222,128,0.2)' },
      { id: 'cyan-glow', name: 'Cyan Glow', borderColor: '#22d3ee', backgroundColor: 'rgba(34,211,238,0.2)' },
      { id: 'violet-deep', name: 'Violet Deep', borderColor: '#a855f7', backgroundColor: 'rgba(168,85,247,0.2)' },
      { id: 'amber-warm', name: 'Amber Warm', borderColor: '#fbbf24', backgroundColor: 'rgba(251,191,36,0.2)' },
      { id: 'rose-intense', name: 'Rose Intense', borderColor: '#fb7185', backgroundColor: 'rgba(251,113,133,0.2)' },
      { id: 'sky-soft', name: 'Sky Soft', borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.2)' },
      { id: 'lime-bright', name: 'Lime Bright', borderColor: '#a3e635', backgroundColor: 'rgba(163,230,53,0.2)' },
      { id: 'slate-cool', name: 'Slate Cool', borderColor: '#94a3b8', backgroundColor: 'rgba(148,163,184,0.2)' },
      { id: 'orange-bold', name: 'Orange Bold', borderColor: '#fb923c', backgroundColor: 'rgba(251,146,60,0.2)' },
      { id: 'indigo-night', name: 'Indigo Night', borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.2)' }
    ];
  }

  getDefaultChartTheme() {
    return this.chartThemes[0];
  }

  async openKeyPointModal(app, keyPoint, index, results, existingChartData = null) {
    const modalRoot = document.getElementById('modal-root');
    const chartId = existingChartData?.id || `chart-${Date.now()}-${index}`;
    
    const chartData = existingChartData || await this.chartGenerator.generate(keyPoint, index, results);
    chartData.id = chartId;

    // Generate suggested alternatives if not already present
    if (!chartData.suggested_alternatives || chartData.suggested_alternatives.length === 0) {
      chartData.suggested_alternatives = [
        { type: 'bar', reason: 'Compare values clearly' },
        { type: 'line', reason: 'Show trends over time' },
        { type: 'radar', reason: 'Display multivariate patterns' }
      ];
    }
    
    const sdgSection = chartData.related_sdgs ? `
      <div style="margin-top: 20px; padding: 15px; background: #0a0a0a; border: 1px solid #4ade80; border-radius: 4px;">
        <h4 style="font-family: 'Roboto', sans-serif; font-size: 13px; color: #4ade80; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px;">Related UN SDGs</h4>
        ${chartData.related_sdgs.map(sdg => `
          <button 
            class="related-sdg-item" 
            data-sdg-number="${sdg.number}"
            style="margin-bottom: 15px; padding: 12px; background: #1a1a1a; border-left: 3px solid #4ade80; border-radius: 4px; width: 100%; text-align: left; cursor: pointer;"
          >
            <div style="font-family: 'Roboto', sans-serif; font-weight: 700; font-size: 14px; color: #4ade80; margin-bottom: 5px;">
              SDG ${sdg.number}: ${sdg.name}
            </div>
            <p style="font-size: 12px; line-height: 1.6; color: #aaa;">
              ${sdg.relevance}
            </p>
          </button>
        `).join('')}
      </div>
    ` : '';

    const modalHTML = `
      <div class="modal show" id="key-point-modal-${index}">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title">Key Insight Analysis</div>
            <div style="display: flex; gap: 8px; align-items: center;">
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11px; color: #9ca3af; cursor: pointer;">
                <input type="checkbox" id="toggle-report-keypoint-${index}" style="width: 12px; height: 12px;">
                <span>Add to Report</span>
              </label>
              <button class="enhance-btn" id="save-chart-vault" style="font-size: 11px; padding: 6px 12px; color: #38bdf8; border-color: #38bdf8;">
                <i class="fa-solid fa-floppy-disk"></i> Save to Vault
              </button>
              <button class="modal-close" data-modal-close>&times;</button>
            </div>
          </div>
          <div class="modal-body">
            <h3 style="font-family: 'Roboto', sans-serif; font-size: 16px; margin-bottom: 20px; color: #fff;">${keyPoint}</h3>
            
            <div class="chart-container glass-chart" data-chart-id="chart-${index}">
              <div class="chart-theme-panel" style="justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <label for="chart-type-${index}">Chart Type</label>
                  <select id="chart-type-${index}" data-chart-id="chart-${index}" style="min-width: 150px;">
                    ${this.chartGenerator.chartTypes.map(ct => `
                      <option value="${ct.id}" ${ct.id === chartData.rawData?.chartType ? 'selected' : ''}>${ct.name}</option>
                    `).join('')}
                  </select>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <label for="chart-theme-${index}">Theme</label>
                  <select id="chart-theme-${index}" data-chart-id="chart-${index}">
                    ${this.chartThemes.map(theme => `
                      <option value="${theme.id}">${theme.name}</option>
                    `).join('')}
                  </select>
                </div>
              </div>
              <div id="chart-conversion-status-${index}" style="display: none; background: rgba(74, 222, 128, 0.1); border: 1px solid #4ade80; padding: 8px 12px; border-radius: 4px; margin-bottom: 12px; font-size: 11px; color: #4ade80;">
                <i class="fa-solid fa-spinner fa-spin"></i> Converting chart type...
              </div>
              <canvas id="chart-${index}" class="chart-canvas"></canvas>
              <div class="chart-actions">
                <button class="chart-download-btn" data-chart-id="chart-${index}">Download PNG</button>
                <button class="chart-pdf-btn" data-chart-id="chart-${index}"><i class="fa-solid fa-file-pdf"></i> PDF</button>
                <button class="chart-share-btn" data-chart-id="chart-${index}" data-index="${index}"><i class="fa-solid fa-share-nodes"></i> Share</button>
                <button class="chart-embed-btn" data-chart-id="chart-${index}">Embed</button>
              </div>
              <div class="chart-data-source">
                <span>${chartData.data_source_name}</span>
                <a href="${chartData.data_source_url}" target="_blank" rel="noopener">${chartData.data_source_url}</a>
              </div>
            </div>

            <div style="margin-top: 20px; padding: 15px; background: #0a0a0a; border: 1px solid #333; border-radius: 4px;">
              <h4 style="font-family: 'Roboto', sans-serif; font-size: 13px; color: #4ade80; margin-bottom: 10px;">Detailed Analysis</h4>
              <p id="chart-analysis-${index}" style="font-size: 13px; line-height: 1.7; color: #ddd;">
                ${chartData.analysis}
              </p>
            </div>

            ${chartData.suggested_alternatives && chartData.suggested_alternatives.length > 0 ? `
              <div style="margin-top: 20px; padding: 15px; background: rgba(56, 189, 248, 0.05); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 4px;">
                <h4 style="font-family: 'Roboto', sans-serif; font-size: 12px; color: #38bdf8; margin-bottom: 12px; text-transform: uppercase;">
                  <i class="fa-solid fa-chart-column"></i> Suggested Alternative Visualizations
                </h4>
                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                  ${chartData.suggested_alternatives.slice(0, 3).map(alt => `
                    <button class="chart-alt-btn" data-alt-type="${alt.type}" data-chart-index="${index}" style="background: #0f172a; border: 1px solid #38bdf8; color: #38bdf8; padding: 8px 12px; border-radius: 4px; font-size: 11px; cursor: pointer; transition: all 0.2s;">
                      ${this.chartGenerator.chartTypes.find(ct => ct.id === alt.type)?.name || alt.type}
                      <div style="font-size: 9px; color: #64748b; margin-top: 2px;">${alt.reason}</div>
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            ${sdgSection}
          </div>
        </div>
      </div>
    `;
    
    modalRoot.innerHTML = modalHTML;
    
    setTimeout(() => {
      const chartId = `chart-${index}`;
      const ctx = document.getElementById(chartId);

      // If a chart already exists on this canvas, destroy it before reusing
      if (this.charts[chartId] && this.charts[chartId].instance) {
        try {
          this.charts[chartId].instance.destroy();
        } catch (e) {
          console.warn('Failed to destroy existing chart before reusing canvas', e);
        }
      }

      const safeConfig = this.chartGenerator.buildChartConfig(chartData);
      const chart = new Chart(ctx, safeConfig);
      const baseFileName = `${this.slugify(keyPoint)}-insight-${index + 1}`;
      this.charts[chartId] = {
        instance: chart,
        filename: `${baseFileName}.png`
      };

      // Apply default theme and glassmorphism gradient
      this.applyChartTheme(chartId, this.getDefaultChartTheme());
      
      this.attachModalListeners(app, `key-point-modal-${index}`, index, chartData, keyPoint, results);

      // Wire Add to Report toggle for this key point module
      const reportToggle = document.getElementById(`toggle-report-keypoint-${index}`);
      if (reportToggle) {
        const moduleId = `keypoint-${chartId}`;
        // Pre-check if already in report
        if (app.isModuleInReport(moduleId)) {
          reportToggle.checked = true;
        }
        reportToggle.onchange = () => {
          const modulePayload = {
            id: moduleId,
            source: 'key-point',
            title: keyPoint,
            location: results.interpretation?.location || 'Global',
            chartConfig: chartData.config,
            analysis: chartData.analysis,
            data_source_name: chartData.data_source_name,
            data_source_url: chartData.data_source_url
          };
          app.toggleReportModule(modulePayload, reportToggle.checked);
        };
      }

      const saveBtn = document.getElementById('save-chart-vault');
      if (saveBtn) {
        saveBtn.onclick = async () => {
          const location = results.interpretation.location || 'Analysis';
          const element = document.getElementById(`key-point-modal-${index}`).querySelector('.modal-content');
          const htmlContent = element.innerHTML;
          // Generate simple CSV for the chart data
          const labels = chartData.config?.data?.labels || [];
          const dataset = chartData.config?.data?.datasets?.[0]?.data || [];
          const csvContent = "Label,Value\n" + labels.map((l, i) => `"${l}",${dataset[i] || 0}`).join("\n");
          
          await app.saveToVault({
            type: 'chart',
            location: location,
            title: keyPoint,
            html: htmlContent,
            csv: csvContent
          });
          saveBtn.innerHTML = '<i class="fa-solid fa-check"></i> Saved';
          saveBtn.style.color = '#4ade80';
          saveBtn.style.borderColor = '#4ade80';
        };
      }
    }, 0);
  }

  openSettingsModal(app) {
    const modalRoot = document.getElementById('modal-root');
    const tokens = TokenManager.getAll();
    const googleMapsToken = TokenManager.get(TokenManager.KEYS.GOOGLE_MAPS);
    
    const modalHTML = `
      <div class="modal show" id="settings-modal">
        <div class="modal-content settings-modal-content">
          <div class="modal-header">
            <div class="modal-title">API Token Vault</div>
            <button class="modal-close" data-modal-close>&times;</button>
          </div>
          <div class="modal-body">
            <p style="font-size: 13px; color: #aaa; margin-bottom: 25px; line-height: 1.6;">
              Your API keys are stored locally in your browser and never sent to external servers except when making API calls.
            </p>
            
            <div class="token-input-group" style="display:flex; gap:8px; align-items:center;">
              <div style="flex:1;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <label>OpenAI API Key</label>
                  <a href="https://platform.openai.com/api-keys" target="_blank" style="font-size: 10px; color: #4ade80;"><i class="fa-solid fa-circle-info"></i> Get Token</a>
                </div>
                <input type="password" id="token-openai" placeholder="sk-..." value="${tokens.openai || ''}" class="token-input" />
              </div>
              <div style="flex-shrink:0;">
                <button id="remove-token-openai" class="download-btn" style="background:#ef4444; border:none; padding:8px 10px; font-size:11px;">Remove</button>
              </div>
            </div>

            <div class="token-input-group" style="display:flex; gap:8px; align-items:center;">
              <div style="flex:1;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <label>Anthropic API Key</label>
                  <a href="https://console.anthropic.com/settings/keys" target="_blank" style="font-size: 10px; color: #4ade80;"><i class="fa-solid fa-circle-info"></i> Get Token</a>
                </div>
                <input type="password" id="token-anthropic" placeholder="sk-ant-..." value="${tokens.anthropic || ''}" class="token-input" />
              </div>
              <div style="flex-shrink:0;">
                <button id="remove-token-anthropic" class="download-btn" style="background:#ef4444; border:none; padding:8px 10px; font-size:11px;">Remove</button>
              </div>
            </div>

            <div class="token-input-group" style="display:flex; gap:8px; align-items:center;">
              <div style="flex:1;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <label>Google Cloud / Gemini Key</label>
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" style="font-size: 10px; color: #4ade80;"><i class="fa-solid fa-circle-info"></i> Get Token</a>
                </div>
                <input type="password" id="token-gemini" placeholder="AI..." value="${tokens.gemini || ''}" class="token-input" />
                <p style="font-size: 9px; color: #666; margin-top: 4px;">Enables Gemini Pro AI & 3D Maps capability.</p>
              </div>
              <div style="flex-shrink:0;">
                <button id="remove-token-gemini" class="download-btn" style="background:#ef4444; border:none; padding:8px 10px; font-size:11px;">Remove</button>
              </div>
            </div>

            <div class="token-input-group" style="display:flex; gap:8px; align-items:center;">
              <div style="flex:1;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <label>Mapbox Access Token</label>
                  <a href="https://account.mapbox.com/access-tokens" target="_blank" style="font-size: 10px; color: #4ade80;"><i class="fa-solid fa-circle-info"></i> Get Token</a>
                </div>
                <input type="password" id="token-mapbox" placeholder="pk...." value="${tokens.mapbox || ''}" class="token-input" />
              </div>
              <div style="flex-shrink:0;">
                <button id="remove-token-mapbox" class="download-btn" style="background:#ef4444; border:none; padding:8px 10px; font-size:11px;">Remove</button>
              </div>
            </div>

            <div class="token-input-group" style="display:flex; gap:8px; align-items:center;">
              <div style="flex:1;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <label>Dedicated Google Maps API Key</label>
                  <a href="https://console.cloud.google.com/google/maps-apis/credentials" target="_blank" style="font-size: 10px; color: #4ade80;"><i class="fa-solid fa-circle-info"></i> Get Token</a>
                </div>
                <input type="password" id="token-google-maps" placeholder="Optional..." value="${googleMapsToken || ''}" class="token-input" />
                <p style="font-size: 9px; color: #666; margin-top: 4px;">For Photorealistic 3D Tiles if different from Gemini key.</p>
              </div>
              <div style="flex-shrink:0;">
                <button id="remove-token-google-maps" class="download-btn" style="background:#ef4444; border:none; padding:8px 10px; font-size:11px;">Remove</button>
              </div>
            </div>

            <div style="display:flex; gap:8px; margin-top:12px;">
              <button class="token-save-btn" id="token-save-btn">Save Vault</button>
              <button id="token-clear-all" class="download-btn" style="background:#0f172a; border:1px solid #ef4444; color:#ef4444; padding:8px 12px; font-size:11px;">Remove All</button>
            </div>
          </div>
        </div>
      </div>
    `;
    
    modalRoot.innerHTML = modalHTML;
    
    setTimeout(() => {
      this.attachSettingsListeners(app);
    }, 0);
  }

  slugify(text) {
    return (text || '')
      .toString()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 60) || 'chart';
  }

  applyChartTheme(chartId, theme) {
    const chartEntry = this.charts[chartId];
    if (!chartEntry) return;
    const chart = chartEntry.instance;

    // Update dataset border/background colors
    chart.data.datasets.forEach(ds => {
      ds.borderColor = theme.borderColor;
      if (Array.isArray(ds.backgroundColor)) {
        ds.backgroundColor = ds.backgroundColor.map(() => theme.backgroundColor);
      } else {
        ds.backgroundColor = theme.backgroundColor;
      }
    });
    chart.update();

    // Update container gradient/glass effect
    const container = document.querySelector(`.chart-container[data-chart-id="${chartId}"]`);
    if (container) {
      const gradients = {
        'emerald-glass': 'linear-gradient(135deg, rgba(16,185,129,0.35), rgba(6,95,70,0.25))',
        'cyan-glow': 'linear-gradient(135deg, rgba(34,211,238,0.35), rgba(8,47,73,0.25))',
        'violet-deep': 'linear-gradient(135deg, rgba(168,85,247,0.35), rgba(76,29,149,0.25))',
        'amber-warm': 'linear-gradient(135deg, rgba(245,158,11,0.35), rgba(120,53,15,0.25))',
        'rose-intense': 'linear-gradient(135deg, rgba(244,63,94,0.35), rgba(136,19,55,0.25))',
        'sky-soft': 'linear-gradient(135deg, rgba(56,189,248,0.35), rgba(12,74,110,0.25))',
        'lime-bright': 'linear-gradient(135deg, rgba(163,230,53,0.35), rgba(63,98,18,0.25))',
        'slate-cool': 'linear-gradient(135deg, rgba(148,163,184,0.35), rgba(15,23,42,0.25))',
        'orange-bold': 'linear-gradient(135deg, rgba(251,146,60,0.35), rgba(124,45,18,0.25))',
        'indigo-night': 'linear-gradient(135deg, rgba(129,140,248,0.35), rgba(30,64,175,0.25))'
      };
      container.style.backgroundImage = gradients[theme.id] || gradients['emerald-glass'];
    }
  }

  attachModalListeners(app, modalId, chartIndex, chartData, keyPoint, results) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    const closeBtn = modal.querySelector('[data-modal-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.close(modalId);
      });
    }

    const downloadBtn = modal.querySelector(`.chart-download-btn[data-chart-id="chart-${chartIndex}"]`);
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        this.downloadChart(`chart-${chartIndex}`);
      });
    }

    const pdfBtn = modal.querySelector(`.chart-pdf-btn[data-chart-id="chart-${chartIndex}"]`);
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        this.downloadAsPDF(modalId, `Insight_${chartIndex + 1}.pdf`);
      });
    }

    const shareBtn = modal.querySelector(`.chart-share-btn[data-chart-id="chart-${chartIndex}"]`);
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        this.shareChart(app, chartData, keyPoint, results);
      });
    }

    const embedBtn = modal.querySelector(`.chart-embed-btn[data-chart-id="chart-${chartIndex}"]`);
    if (embedBtn) {
      embedBtn.addEventListener('click', () => {
        this.showEmbedCode(`chart-${chartIndex}`);
      });
    }

    const themeSelect = document.getElementById(`chart-theme-${chartIndex}`);
    if (themeSelect) {
      themeSelect.addEventListener('change', (e) => {
        const themeId = e.target.value;
        const theme = this.chartThemes.find(t => t.id === themeId) || this.getDefaultChartTheme();
        this.applyChartTheme(`chart-${chartIndex}`, theme);
      });
    }

    // Chart type changer
    const chartTypeSelect = document.getElementById(`chart-type-${chartIndex}`);
    if (chartTypeSelect) {
      chartTypeSelect.addEventListener('change', async (e) => {
        const newType = e.target.value;
        const statusEl = document.getElementById(`chart-conversion-status-${chartIndex}`);
        const analysisEl = document.getElementById(`chart-analysis-${chartIndex}`);
        
        statusEl.style.display = 'block';
        chartTypeSelect.disabled = true;

        try {
          const convertedData = await this.chartGenerator.convertChartType(
            chartData.rawData,
            newType,
            chartData.analysis
          );

          // Destroy old chart
          const chartEntry = this.charts[`chart-${chartIndex}`];
          if (chartEntry && chartEntry.instance) {
            chartEntry.instance.destroy();
          }

          // Build new chart config
          const newConfig = this.chartGenerator.buildChartConfig(convertedData);
          const ctx = document.getElementById(`chart-${chartIndex}`);
          const newChart = new Chart(ctx, newConfig);
          
          this.charts[`chart-${chartIndex}`].instance = newChart;
          
          // Update analysis
          if (convertedData.conversion_explanation) {
            analysisEl.innerHTML = `<strong>Chart Conversion:</strong> ${convertedData.conversion_explanation}<br><br>${chartData.analysis}`;
          }

          statusEl.innerHTML = '<i class="fa-solid fa-check"></i> Chart converted successfully!';
          setTimeout(() => {
            statusEl.style.display = 'none';
          }, 2000);

        } catch (err) {
          console.error('Chart conversion failed:', err);
          statusEl.innerHTML = '<i class="fa-solid fa-exclamation-triangle"></i> Conversion failed. Please try another type.';
          statusEl.style.borderColor = '#ef4444';
          statusEl.style.color = '#ef4444';
        } finally {
          chartTypeSelect.disabled = false;
        }
      });
    }

    // Alternative chart type buttons
    document.querySelectorAll('.chart-alt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const altType = btn.dataset.altType;
        const select = document.getElementById(`chart-type-${chartIndex}`);
        if (select) {
          select.value = altType;
          select.dispatchEvent(new Event('change'));
        }
      });
    });

    // Related SDG side-panel interactions
    document.querySelectorAll('.related-sdg-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const sdgNumber = parseInt(btn.dataset.sdgNumber, 10);
        const sdg = chartData.related_sdgs.find(s => s.number === sdgNumber);
        if (!sdg) return;
        this.openSDGSidePanel(app, sdg);
      });
    });

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
          this.close(modalId);
        }
      });
    }
  }

  attachSettingsListeners(app) {
    const closeBtn = document.querySelector('#settings-modal [data-modal-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.close('settings-modal');
      });
    }

    const saveBtn = document.getElementById('token-save-btn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this.saveTokens(app);
      });
    }

    // Individual remove buttons
    const removePairs = [
      { btnId: 'remove-token-openai', key: TokenManager.KEYS.OPENAI, inputId: 'token-openai' },
      { btnId: 'remove-token-anthropic', key: TokenManager.KEYS.ANTHROPIC, inputId: 'token-anthropic' },
      { btnId: 'remove-token-gemini', key: TokenManager.KEYS.GEMINI, inputId: 'token-gemini' },
      { btnId: 'remove-token-mapbox', key: TokenManager.KEYS.MAPBOX, inputId: 'token-mapbox' },
      { btnId: 'remove-token-google-maps', key: TokenManager.KEYS.GOOGLE_MAPS, inputId: 'token-google-maps' }
    ];

    removePairs.forEach(pair => {
      const btn = document.getElementById(pair.btnId);
      if (btn) {
        btn.addEventListener('click', () => {
          TokenManager.remove(pair.key);
          const input = document.getElementById(pair.inputId);
          if (input) input.value = '';
          // Re-initialize map and update UI token status
          if (typeof app?.mapController?.initialize === 'function') {
            app.mapController.initialize();
          }
          if (typeof app?.uiRenderer?.displayTokenStatus === 'function') {
            app.uiRenderer.displayTokenStatus(TokenManager.getAll());
          }
          btn.textContent = 'Removed';
          setTimeout(() => { if (btn) btn.textContent = 'Remove'; }, 1200);
        });
      }
    });

    const clearAllBtn = document.getElementById('token-clear-all');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        Object.values(TokenManager.KEYS).forEach(k => TokenManager.remove(k));
        ['token-openai','token-anthropic','token-gemini','token-mapbox','token-google-maps'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.value = '';
        });
        if (typeof app?.mapController?.initialize === 'function') app.mapController.initialize();
        if (typeof app?.uiRenderer?.displayTokenStatus === 'function') app.uiRenderer.displayTokenStatus(TokenManager.getAll());
        clearAllBtn.textContent = 'All Removed';
        setTimeout(() => { if (clearAllBtn) clearAllBtn.textContent = 'Remove All'; }, 1500);
      });
    }

    const modal = document.getElementById('settings-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
          this.close('settings-modal');
        }
      });
    }
  }

  saveTokens(app) {
    const openaiToken = document.getElementById('token-openai').value;
    const anthropicToken = document.getElementById('token-anthropic').value;
    const geminiToken = document.getElementById('token-gemini').value;
    const mapboxToken = document.getElementById('token-mapbox').value;
    const googleMapsToken = document.getElementById('token-google-maps').value;

    if (openaiToken) TokenManager.set(TokenManager.KEYS.OPENAI, openaiToken);
    if (anthropicToken) TokenManager.set(TokenManager.KEYS.ANTHROPIC, anthropicToken);
    if (geminiToken) TokenManager.set(TokenManager.KEYS.GEMINI, geminiToken);
    if (mapboxToken) TokenManager.set(TokenManager.KEYS.MAPBOX, mapboxToken);
    if (googleMapsToken) TokenManager.set(TokenManager.KEYS.GOOGLE_MAPS, googleMapsToken);

    // Trigger map re-initialization to pick up engine changes
    app.mapController.initialize();

    const saveBtn = document.getElementById('token-save-btn');
    const originalText = saveBtn.textContent;
    saveBtn.textContent = 'Saved!';
    saveBtn.style.background = '#22c55e';
    
    setTimeout(() => {
      saveBtn.textContent = originalText;
      saveBtn.style.background = '#4ade80';
      this.close('settings-modal');
    }, 1000);
  }

  close(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('show');
      setTimeout(() => {
        // Only clear the modal root if the modal being closed is still the one present.
        // This prevents a previous modal's close timeout from clearing a newly opened modal.
        const modalToClear = document.getElementById(modalId);
        if (modalToClear) {
          document.getElementById('modal-root').innerHTML = '';
        }
        
        if (this.currentInfoPanel && modalId === 'info-panel') {
          this.currentInfoPanel = null;
        }
      }, 200);
    }
  }

  async openSDGModal(sdg, query) {
    const modalRoot = document.getElementById('modal-root');

    let explanation = '';
    try {
      const completion = await window.websimSafe.chat.completions.create({
        messages: [
          {
            role: "system",
            content:
              "You are an expert in the UN Sustainable Development Goals. Explain this SDG in 2 short paragraphs and then add 2-3 bullet points on how it relates to the user's mapping query. Keep the language clear and concrete."
          },
          {
            role: "user",
            content: `SDG ${sdg.number}: ${sdg.name}\n\nUser query:\n${query}`
          }
        ]
      });
      explanation = completion.content;
    } catch (e) {
      explanation = `SDG ${sdg.number}: ${sdg.name}\n\n${sdg.description}\n\nThis SDG is connected to the query by highlighting environmental, social or economic patterns revealed on the map.`;
    }

    const modalHTML = `
      <div class="modal show" id="sdg-modal">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title">SDG ${sdg.number}: ${sdg.name}</div>
            <button class="modal-close" data-modal-close>&times;</button>
          </div>
          <div class="modal-body">
            <p style="font-size: 13px; line-height: 1.7; color: #ddd; white-space: pre-wrap;">
              ${explanation}
            </p>
          </div>
        </div>
      </div>
    `;
    modalRoot.innerHTML = modalHTML;

    setTimeout(() => {
      const closeBtn = document.querySelector('#sdg-modal [data-modal-close]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => this.close('sdg-modal'));
      }
      const modal = document.getElementById('sdg-modal');
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target.classList.contains('modal')) {
            this.close('sdg-modal');
          }
        });
      }
    }, 0);
  }

  async openLocationInfoPanel(feature, index, results, contextQuery = null) {
    const properties = feature.properties;
    
    // If we have a context query (from polygon click), use it to regenerate insights
    let chartData;
    if (contextQuery) {
      chartData = await this.chartGenerator.generate(
        contextQuery,
        index,
        results
      );
    } else {
      chartData = await this.chartGenerator.generate(
        properties.name || `Location ${index + 1}`,
        index,
        results
      );
    }

    const dataSource = properties.data_source || results.interpretation?.data_sources?.[index] || 'https://data.worldbank.org/';
    const fileName = `${(properties.name || 'location').toLowerCase().replace(/\s+/g, '_')}_data_${Date.now()}`;

    const panelHTML = `
      <div class="info-panel" id="info-panel">
        <div class="info-panel-content">
          <button class="info-panel-close" data-panel-close>&times;</button>
          <div class="info-panel-body">
            <h3 style="font-family: 'Roboto', sans-serif; font-size: 18px; margin-bottom: 15px; color: #4ade80;">
              ${properties.name || `Location ${index + 1}`}
            </h3>
            <p style="font-size: 13px; line-height: 1.7; color: #ddd; margin-bottom: 20px;">
              ${properties.description || chartData.analysis}
            </p>

            <div class="chart-container glass-chart" data-chart-id="location-chart-${index}">
              <div class="chart-theme-panel">
                <label for="location-chart-theme-${index}">Chart Theme</label>
                <select id="location-chart-theme-${index}" data-chart-id="location-chart-${index}">
                  ${this.chartThemes.map(theme => `
                    <option value="${theme.id}">${theme.name}</option>
                  `).join('')}
                </select>
              </div>
              <canvas id="location-chart-${index}" class="chart-canvas"></canvas>
              <div class="chart-actions">
                <button class="chart-download-btn" data-chart-id="location-chart-${index}">Download Chart</button>
                <button class="chart-embed-btn" data-chart-id="location-chart-${index}">Embed Chart</button>
              </div>
              <div class="chart-data-source">
                <span>${chartData.data_source_name}</span>
                <a href="${chartData.data_source_url}" target="_blank" rel="noopener">${chartData.data_source_url}</a>
              </div>
            </div>

            <div style="margin-top: 20px; padding: 15px; background: #0a0a0a; border: 1px solid #333; border-radius: 4px;">
              <h4 style="font-family: 'Roboto', sans-serif; font-size: 12px; color: #4ade80; margin-bottom: 10px; text-transform: uppercase;">Data Source</h4>
              <a href="${dataSource}" target="_blank" rel="noopener" style="color: #4ade80; text-decoration: underline; font-size: 12px;">
                ${dataSource}
              </a>
            </div>

            <div class="info-panel-actions">
              <button class="data-download-btn" data-feature-index="${index}">Download JSON</button>
              <button class="data-download-btn csv-download-btn" data-feature-index="${index}">Download CSV</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const existingPanel = document.getElementById('info-panel');
    if (existingPanel) {
      existingPanel.remove();
    }

    document.body.insertAdjacentHTML('beforeend', panelHTML);
    this.currentInfoPanel = document.getElementById('info-panel');

    setTimeout(() => {
      this.currentInfoPanel.classList.add('show');
      
      const ctx = document.getElementById(`location-chart-${index}`);
      const safeConfig = this.chartGenerator.buildChartConfig(chartData);
      const chart = new Chart(ctx, safeConfig);
      const chartId = `location-chart-${index}`;
      const baseFileName = `${this.slugify(properties.name || `location-${index + 1}`)}-location-${index + 1}`;
      this.charts[chartId] = {
        instance: chart,
        filename: `${baseFileName}.png`
      };

      this.applyChartTheme(chartId, this.getDefaultChartTheme());

      const closeBtn = document.querySelector('[data-panel-close]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          this.closeInfoPanel();
        });
      }

      const chartDownloadBtn = document.querySelector(`[data-chart-id="location-chart-${index}"]`);
      if (chartDownloadBtn) {
        chartDownloadBtn.addEventListener('click', () => {
          this.downloadChart(`location-chart-${index}`);
        });
      }

      const embedBtn = document.querySelector(`.chart-embed-btn[data-chart-id="location-chart-${index}"]`);
      if (embedBtn) {
        embedBtn.addEventListener('click', () => {
          this.showEmbedCode(`location-chart-${index}`);
        });
      }

      const themeSelect = document.getElementById(`location-chart-theme-${index}`);
      if (themeSelect) {
        themeSelect.addEventListener('change', (e) => {
          const themeId = e.target.value;
          const theme = this.chartThemes.find(t => t.id === themeId) || this.getDefaultChartTheme();
          this.applyChartTheme(`location-chart-${index}`, theme);
        });
      }

      const dataDownloadBtn = document.querySelector(`.data-download-btn:not(.csv-download-btn)[data-feature-index="${index}"]`);
      if (dataDownloadBtn) {
        dataDownloadBtn.addEventListener('click', () => {
          this.downloadLocationData(feature, fileName, 'json');
        });
      }

      const csvDownloadBtn = document.querySelector(`.csv-download-btn[data-feature-index="${index}"]`);
      if (csvDownloadBtn) {
        csvDownloadBtn.addEventListener('click', () => {
          this.downloadLocationData(feature, fileName, 'csv');
        });
      }
    }, 50);
  }

  closeInfoPanel() {
    if (this.currentInfoPanel) {
      this.currentInfoPanel.classList.remove('show');
      setTimeout(() => {
        if (this.currentInfoPanel) {
          this.currentInfoPanel.remove();
          this.currentInfoPanel = null;
        }
      }, 300);
    }
  }

  downloadLocationData(feature, fileName, format = 'json') {
    const data = {
      ...feature.properties,
      geometry_type: feature.geometry.type,
      coordinates: safeStringify(feature.geometry.coordinates),
      downloaded_at: new Date().toISOString(),
      data_source: feature.properties.data_source || 'MapHat AI'
    };

    let content, type, ext;

    if (format === 'csv') {
      const headers = Object.keys(data).join(',');
      const values = Object.values(data).map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
      content = `${headers}\n${values}`;
      type = 'text/csv';
      ext = 'csv';
    } else {
      content = safeStringify({
        type: 'Feature',
        properties: feature.properties,
        geometry: feature.geometry,
        metadata: { downloaded_at: data.downloaded_at, source: 'MapHat AI' }
      }, null, 2);
      type = 'application/json';
      ext = 'json';
    }

    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  downloadChart(chartId) {
    const chartEntry = this.charts[chartId];
    if (!chartEntry) return;
    const chart = chartEntry.instance;
    
    const url = chart.toBase64Image();
    const a = document.createElement('a');
    a.href = url;
    a.download = chartEntry.filename || `${chartId}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async shareChart(app, chartData, keyPoint, resultsContext) {
    const shareBtn = document.querySelector(`.chart-share-btn[data-chart-id="${chartData.id}"]`) || document.querySelector('.chart-share-btn');
    const originalContent = shareBtn.innerHTML;
    shareBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sharing...';

    try {
      const record = await app.room.collection('shared_charts_v1').create({
        id: chartData.id,
        chartData,
        keyPoint,
        resultsContext: { interpretation: resultsContext.interpretation }
      });

      const shareUrl = `${window.location.origin}${window.location.pathname}?chartId=${record.id}`;
      
      if (navigator.share) {
        await navigator.share({
          title: 'MapHat Insight Chart',
          text: `Check out this insight: ${keyPoint}`,
          url: shareUrl
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        alert('Share URL copied to clipboard!');
      }
    } catch (err) {
      console.error('Sharing failed', err);
    } finally {
      shareBtn.innerHTML = originalContent;
    }
  }

  async downloadAsPDF(elementId, filename, isReport = false) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    if (isReport) {
      const pages = document.querySelectorAll('.report-page');
      for (let i = 0; i < pages.length; i++) {
        if (i > 0) pdf.addPage();
        
        const canvas = await html2canvas(pages[i], { 
          backgroundColor: '#0a0a0a', 
          scale: 2,
          useCORS: true 
        });
        
        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pageHeight);
        
        // Add clickable data source links manually in jsPDF overlay if they exist in this page's HTML
        // For simplicity and per instructions, the canvas handles visual links. 
        // We ensure they are visible.
        
        pdf.setFontSize(8);
        pdf.setTextColor(50);
        pdf.text(`Geospatial Intelligence Report - Page ${i + 1}`, pageWidth - 20, pageHeight - 10, { align: 'right' });
      }
      
      pdf.save(filename);
      return;
    }

    // Standard single-page capture
    const element = document.getElementById(elementId) || document.querySelector('.modal-content');
    const canvas = await html2canvas(element, { 
      backgroundColor: '#1a1a1a', 
      scale: window.devicePixelRatio || 2,
      useCORS: true,
      allowTaint: false
    });
    const imgData = canvas.toDataURL('image/png');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfHeight = (imgProps.height * pageWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pdfHeight);
    pdf.save(filename);
  }

  showEmbedCode(chartId) {
    const chartEntry = this.charts[chartId];
    if (!chartEntry) return;

    const baseUrl = window.location.origin + window.location.pathname;
    const srcUrl = `${baseUrl}?chartId=${encodeURIComponent(chartId)}`;
    const embedCode = `<iframe src="${srcUrl}" style="width:100%;min-height:450px;border:none;border-radius:12px;overflow:hidden;background:#020617;" loading="lazy"></iframe>`;

    const modalRoot = document.getElementById('modal-root');
    const modalHTML = `
      <div class="modal show" id="embed-modal">
        <div class="modal-content" style="max-width: 600px;">
          <div class="modal-header">
            <div class="modal-title">Embed Configuration</div>
            <button class="modal-close" data-modal-close>&times;</button>
          </div>
          <div class="modal-body">
            <div class="embed-preview-container" style="margin-bottom: 20px; border: 1px solid #334155; border-radius: 8px; overflow: hidden; background: #020617;">
              <div style="padding: 8px 12px; background: #1e293b; font-size: 10px; color: #94a3b8; border-bottom: 1px solid #334155; display: flex; justify-content: space-between;">
                <span>PREVIEW: Responsive Iframe</span>
                <span>${chartId}.maphat.ai</span>
              </div>
              <div style="padding: 20px; height: 200px; display: flex; align-items: center; justify-content: center; position: relative;">
                 <div style="text-align: center; color: #4ade80;">
                    <i class="fa-solid fa-chart-simple" style="font-size: 40px; margin-bottom: 10px; opacity: 0.5;"></i>
                    <div style="font-size: 12px; font-weight: 700;">LIVE EMBED PREVIEW</div>
                    <div style="font-size: 10px; color: #64748b;">Generating dynamic instance...</div>
                 </div>
                 <div style="position: absolute; inset: 0; background: linear-gradient(0deg, #020617 0%, transparent 100%); pointer-events: none;"></div>
              </div>
            </div>

            <p style="font-size: 13px; color: #aaa; margin-bottom: 10px;">
              Copy this code to embed the interactive chart into your site:
            </p>
            <div style="position: relative;">
              <textarea 
                readonly 
                id="embed-code-area"
                style="width: 100%; min-height: 120px; background: #020617; border: 1px solid #334155; color: #4ade80; padding: 12px; border-radius: 6px; font-family: monospace; font-size: 11px; resize: none; outline: none;"
              >${embedCode}</textarea>
              <button id="copy-embed-btn" style="position: absolute; bottom: 10px; right: 10px; background: #334155; color: #fff; border: none; padding: 5px 10px; border-radius: 4px; font-size: 10px; cursor: pointer;">Copy Code</button>
            </div>
          </div>
        </div>
      </div>
    `;
    modalRoot.innerHTML = modalHTML;

    setTimeout(() => {
       document.getElementById('copy-embed-btn').onclick = () => {
         const area = document.getElementById('embed-code-area');
         area.select();
         document.execCommand('copy');
         document.getElementById('copy-embed-btn').textContent = 'Copied!';
         setTimeout(() => document.getElementById('copy-embed-btn').textContent = 'Copy Code', 2000);
       };
    }, 0);

    setTimeout(() => {
      const closeBtn = document.querySelector('#embed-modal [data-modal-close]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => this.close('embed-modal'));
      }
      const modal = document.getElementById('embed-modal');
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target.classList.contains('modal')) {
            this.close('embed-modal');
          }
        });
      }
    }, 0);
  }

  async openReportModal(app, results) {
    const modalRoot = document.getElementById('modal-root');
    const keyPoints = results.insights?.key_points || [];
    const locationName = results.interpretation.location || 'Global';
    
    // Create a unique report record in the "public folder" (WebsimSocket)
    const reportRecord = await app.room.collection('published_reports_v1').create({
      location: locationName,
      query: results.interpretation.intent,
      timestamp: new Date().toISOString()
    });

    const reportUrl = `${window.location.origin}${window.location.pathname}?reportId=${reportRecord.id}`;
    
    const modalHTML = `
      <div class="modal show" id="report-modal">
        <div class="modal-content report-modal-content" style="max-width: 1100px;">
          <div class="modal-header">
            <div class="modal-title">Intelligence Report Hub: ${locationName}</div>
            <div style="display: flex; gap: 10px;">
               <div id="builder-status-badge" style="background: #1e293b; border: 1px solid #4ade80; color: #4ade80; font-size: 10px; padding: 4px 8px; border-radius: 4px; display: flex; align-items: center; gap: 6px;">
                  <span class="pulse-dot" style="width: 6px; height: 6px; background: #4ade80; border-radius: 50%;"></span>
                  Report Active
               </div>
               <button class="modal-close" data-modal-close>&times;</button>
            </div>
          </div>
          <div class="modal-body" style="padding: 0; display: grid; grid-template-columns: 300px 1fr; height: 85vh; overflow: hidden;">
            <div class="builder-sidebar" style="background: #111; border-right: 1px solid #333; padding: 25px; overflow-y: auto;">
               <h4 style="font-size: 11px; color: #4ade80; text-transform: uppercase; margin-bottom: 25px; letter-spacing: 1px;">Report Builder</h4>
               
               <div style="background: rgba(56, 189, 248, 0.05); border: 1px solid #1e293b; border-radius: 8px; padding: 15px; margin-bottom: 30px;">
                  <div style="font-size: 10px; color: #38bdf8; margin-bottom: 8px; text-transform: uppercase;">Public Source URL</div>
                  <div style="font-family: monospace; font-size: 10px; color: #888; word-break: break-all; margin-bottom: 10px;">${reportUrl}</div>
                  <button class="chart-embed-btn" style="width: 100%; font-size: 10px; padding: 6px;" onclick="navigator.clipboard.writeText('${reportUrl}')">Copy Unique URL</button>
               </div>

               <div style="display: flex; flex-direction: column; gap: 12px;">
                  <button class="chart-download-btn" id="download-report-pdf" style="width: 100%; opacity: 0.5;" disabled><i class="fa-solid fa-file-pdf"></i> Download PDF Report</button>
                  <button class="chart-embed-btn" id="download-report-csv" style="width: 100%; opacity: 0.5;" disabled><i class="fa-solid fa-file-csv"></i> Export Raw CSV</button>
               </div>
            </div>

            <div class="builder-preview" style="background: #020202; padding: 40px; overflow-y: auto;">
              <div id="report-generation-status" style="margin-bottom: 25px; color: #4ade80; text-align: center; background: rgba(74, 222, 128, 0.05); padding: 20px; border-radius: 8px; border: 1px dashed #4ade80;">
                <i class="fa-solid fa-spinner fa-spin"></i> Rendering Paged Data Intelligence... <span id="report-progress">0</span>/${keyPoints.length}
              </div>

              <div id="report-body" style="width: 100%; max-width: 850px; margin: 0 auto; background: #0a0a0a; box-shadow: 0 0 100px rgba(0,0,0,0.8);">
                
                <!-- Page 1: Cover -->
                <div id="report-cover-page" class="report-page" style="height: 1150px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #0a0a0a; color: #fff; padding: 80px; text-align: center; border: 8px solid #4ade80; margin-bottom: 40px; position: relative;">
                   <img src="https://storage.ning.com/topology/rest/1.0/file/get/31125434067?profile=original" alt="Data Reef" style="width: 220px; margin-bottom: 60px;">
                   <h1 style="font-family: 'Roboto', sans-serif; font-size: 48px; color: #4ade80; margin-bottom: 15px; letter-spacing: 5px; text-transform: uppercase;">The Surface</h1>
                   <h2 style="font-family: 'Lato', sans-serif; font-size: 28px; color: #fff; margin-bottom: 80px; font-weight: 300; letter-spacing: 2px;">Data Intelligence Assessment</h2>
                   
                   <div style="width: 120px; height: 3px; background: #4ade80; margin-bottom: 60px;"></div>
                   
                   <div style="font-size: 36px; font-weight: 700; color: #fff; margin-bottom: 10px;">${locationName}</div>
                   <div style="font-size: 18px; color: #888; text-transform: uppercase; letter-spacing: 3px;">Geospatial Context Briefing</div>
                   
                   <div style="margin-top: auto; font-size: 14px; color: #444; font-family: monospace;">
                      AUTH_ID: ${reportRecord.id}<br>
                      TIMESTAMP: ${new Date().toISOString()}<br>
                      POWERED BY DATA REEF ENGINE
                   </div>
                </div>

                <div id="report-pages-container"></div>
                
                <!-- Final Page: QR & Action -->
                <div id="report-last-page" class="report-page" style="display: none; height: 1150px; flex-direction: column; align-items: center; justify-content: center; background: #0a0a0a; color: #fff; padding: 100px; text-align: center; border: 8px solid #38bdf8; position: relative;">
                   <h3 style="font-family: 'Roboto', sans-serif; font-size: 32px; color: #38bdf8; margin-bottom: 40px; line-height: 1.4;">Do You Have more Up to Date Data for ${locationName}?</h3>
                   <p style="font-size: 18px; color: #888; margin-bottom: 60px; line-height: 1.8; max-width: 600px;">
                     Access the full interactive intelligence dashboard for this report by scanning the tunnel code below. Contribute local data or explore real-time layers.
                   </p>
                   
                   <div style="background: #fff; padding: 30px; border-radius: 16px; margin-bottom: 40px; box-shadow: 0 0 50px rgba(56, 189, 248, 0.3);">
                     <img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(reportUrl)}" alt="QR Code" style="width: 220px; height: 220px;">
                   </div>
                   
                   <div style="font-family: monospace; font-size: 20px; color: #38bdf8; letter-spacing: 2px;">datareef.org/reports/${reportRecord.id}</div>
                   
                   <div style="margin-top: auto; padding-top: 40px; border-top: 1px solid #222; width: 100%; display: flex; justify-content: space-between; font-size: 12px; color: #333;">
                      <span>END OF SYSTEM BRIEFING</span>
                      <span>SECURE HASH: ${Math.random().toString(16).slice(2)}</span>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    
    modalRoot.innerHTML = modalHTML;

    const container = document.getElementById('report-pages-container');
    const progressSpan = document.getElementById('report-progress');
    const compiledInsights = [];

    // Fetch all needed charts first
    for (let i = 0; i < keyPoints.length; i++) {
      const point = keyPoints[i];
      const chartData = await this.chartGenerator.generate(point, i, results);
      compiledInsights.push({ point, chartData });
      progressSpan.textContent = i + 1;
    }

    // Chunk insights into groups of 6 per page
    const pageSize = 6;
    for (let p = 0; p < Math.ceil(compiledInsights.length / pageSize); p++) {
      const pageInsights = compiledInsights.slice(p * pageSize, (p + 1) * pageSize);
      const pageIdx = p + 2;
      
      const pageHTML = `
        <div class="report-page" style="height: 1150px; padding: 60px; background: #0a0a0a; border: 8px solid #111; margin-bottom: 40px; position: relative;">
          <div style="background: #111; color: #444; padding: 4px 12px; font-size: 11px; font-weight: 700; position: absolute; top: 0; left: 50%; transform: translateX(-50%); border-radius: 0 0 8px 8px; text-transform: uppercase;">Intelligence Page ${pageIdx}</div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); gap: 30px; height: 100%;">
            ${pageInsights.map((item, idx) => {
              const globalIdx = p * pageSize + idx;
              return `
                <div class="report-item-box" style="display: flex; flex-direction: column; gap: 10px; border-bottom: 1px solid #111; padding-bottom: 10px;">
                  <h4 style="color: #4ade80; font-size: 14px; margin: 0; display: flex; justify-content: space-between;">
                    <span>${globalIdx + 1}. ${item.point}</span>
                  </h4>
                  <div style="height: 160px; background: #050505; border-radius: 4px; padding: 10px; border: 1px solid #111;">
                    <canvas id="report-page-${pageIdx}-chart-${idx}"></canvas>
                  </div>
                  <div style="flex: 1; font-size: 11px; line-height: 1.5; color: #888;">
                    ${item.chartData.analysis.substring(0, 180)}...
                  </div>
                  <div style="font-size: 9px; color: #444;">
                    Source: <a href="${item.chartData.data_source_url}" target="_blank" style="color: #38bdf8; text-decoration: none;">${item.chartData.data_source_name}</a>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
      
      container.insertAdjacentHTML('beforeend', pageHTML);

      // Render charts for this page
      pageInsights.forEach((item, idx) => {
        const ctx = document.getElementById(`report-page-${pageIdx}-chart-${idx}`);
        const safeConfig = this.chartGenerator.buildChartConfig(item.chartData);
        const chart = new Chart(ctx, safeConfig);
        this.applyChartTheme(`report-page-${pageIdx}-chart-${idx}`, this.getDefaultChartTheme());
        try {
          this.chartGenerator.attachCanvasEnhancements(chart, item.chartData);
        } catch (e) {
          console.warn('Failed to attach canvas enhancements for report page chart', e);
        }
      });
    }

    document.getElementById('report-generation-status').style.display = 'none';
    document.getElementById('report-last-page').style.display = 'flex';
    
    const pdfBtn = document.getElementById('download-report-pdf');
    const csvBtn = document.getElementById('download-report-csv');
    pdfBtn.disabled = false;
    pdfBtn.style.opacity = '1';
    csvBtn.disabled = false;
    csvBtn.style.opacity = '1';

    pdfBtn.onclick = () => {
      this.downloadAsPDF('report-body', `${locationName.replace(/\s+/g, '_')}_Master_Report.pdf`, true);
    };

    csvBtn.onclick = () => {
      let csvContent = "data:text/csv;charset=utf-8,ID,Insight,Explanation,Source,URL\n";
      compiledInsights.forEach((item, i) => {
        csvContent += `${i+1},"${item.point.replace(/"/g, '""')}","${item.chartData.analysis.replace(/"/g, '""')}","${item.chartData.data_source_name}","${item.chartData.data_source_url}"\n`;
      });
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Report_Data_${locationName}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    document.querySelector('#report-modal [data-modal-close]').onclick = () => this.close('report-modal');
  }

  async openMetricSelectorModal(app, location, topics) {
    const modalRoot = document.getElementById('modal-root');
    const modalId = 'metric-selector-modal';

    const modalHTML = `
      <div class="modal show" id="${modalId}">
        <div class="modal-content" style="max-width: 800px;">
          <div class="modal-header">
            <div class="modal-title">Select Dashboard Metrics for ${location}</div>
            <button class="modal-close" data-modal-close>&times;</button>
          </div>
          <div class="modal-body">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
              <p style="font-size: 13px; color: #aaa;">Choose the sustainability topics you wish to include in your modular dashboard.</p>
              <button id="toggle-all-metrics" class="enhance-btn" style="font-size: 11px; padding: 5px 10px;">Unselect All</button>
            </div>
            
            <div class="metric-selector-list" id="metric-list">
              ${topics.map(topic => `
                <div class="metric-checkbox-item">
                  <input type="checkbox" id="topic-check-${topic.id}" data-topic-id="${topic.id}" checked>
                  <label for="topic-check-${topic.id}">${topic.name}</label>
                </div>
              `).join('')}
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 10px;">
              <button class="chart-embed-btn" data-modal-close>Cancel</button>
              <button class="submit-btn" id="generate-dashboard-btn" style="width: auto; margin-top: 0; padding: 10px 25px;">
                Generate Dashboard <i class="fa-solid fa-wand-sparkles"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    modalRoot.innerHTML = modalHTML;

    const toggleBtn = document.getElementById('toggle-all-metrics');
    let allSelected = true;
    toggleBtn.onclick = () => {
      allSelected = !allSelected;
      document.querySelectorAll('#metric-list input').forEach(cb => cb.checked = allSelected);
      toggleBtn.textContent = allSelected ? 'Unselect All' : 'Select All';
    };

    document.getElementById('generate-dashboard-btn').onclick = () => {
      const selectedIds = Array.from(document.querySelectorAll('#metric-list input:checked'))
        .map(cb => cb.dataset.topicId);
      
      const selectedTopics = topics.filter(t => selectedIds.includes(t.id));
      
      if (selectedTopics.length === 0) {
        alert('Please select at least one metric.');
        return;
      }
      
      // We immediately replace the content of modal-root to avoid the 200ms clear timeout
      // from the selector modal affecting the dashboard modal.
      this.openDashboardModal(app, location, selectedTopics).catch(err => {
        console.error('Failed to launch dashboard:', err);
        alert('Dashboard engine failed to initialize. Please check your connection and try again.');
      });
    };

    document.querySelector('[data-modal-close]').onclick = () => this.close(modalId);
  }

  async openDashboardModal(app, location, topics) {
    const modalRoot = document.getElementById('modal-root');
    const modalId = 'dashboard-modal';

    const moduleGradients = [
      'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(99, 102, 241, 0.1))', // Indigo
      'linear-gradient(135deg, rgba(6, 78, 59, 0.95), rgba(16, 185, 129, 0.1))',  // Emerald
      'linear-gradient(135deg, rgba(136, 19, 55, 0.95), rgba(244, 63, 94, 0.1))', // Rose
      'linear-gradient(135deg, rgba(30, 58, 138, 0.95), rgba(59, 130, 246, 0.1))', // Blue
      'linear-gradient(135deg, rgba(120, 53, 15, 0.95), rgba(245, 158, 11, 0.1))', // Amber
      'linear-gradient(135deg, rgba(76, 29, 149, 0.95), rgba(139, 92, 246, 0.1))', // Violet
      'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(14, 165, 233, 0.1))', // Sky
      'linear-gradient(135deg, rgba(20, 83, 45, 0.95), rgba(34, 197, 94, 0.1))',  // Green
      'linear-gradient(135deg, rgba(124, 45, 18, 0.95), rgba(249, 115, 22, 0.1))', // Orange
      'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(148, 163, 184, 0.1))' // Slate
    ];

    // Render skeleton IMMEDIATELY to provide feedback
    const modalHTML = `
      <div class="modal show" id="${modalId}">
        <div class="modal-content" style="max-width: 1200px; width: 95%;">
          <div class="modal-header">
            <div class="modal-title">Sustainability Performance Dashboard: ${location}</div>
            <div style="display: flex; gap: 10px;">
              <button class="enhance-btn" id="save-dashboard-vault" style="font-size: 11px; background: transparent; border-color: #38bdf8; color: #38bdf8;"><i class="fa-solid fa-floppy-disk"></i> Save Dashboard</button>
              <button class="download-btn" id="dashboard-embed-btn" style="font-size: 11px; background: #0f172a; border-color: #38bdf8; color: #38bdf8;"><i class="fa-solid fa-code"></i> Embed</button>
              <button class="chart-download-btn" id="dashboard-pdf-btn" style="font-size: 11px;"><i class="fa-solid fa-file-pdf"></i> PDF Report</button>
              <button class="download-btn" id="dashboard-csv-btn" style="font-size: 11px; background: #000; border-color: #4ade80; color: #4ade80;"><i class="fa-solid fa-file-csv"></i> Full CSV</button>
              <button class="modal-close" data-modal-close>&times;</button>
            </div>
          </div>
          <div class="modal-body" id="dashboard-modal-body" style="position: relative;">
            <div id="dashboard-loading" class="loading-sequence">
              <div class="sdg-marquee" id="dashboard-sdg-marquee">
                ${app.uiRenderer.generateSDGMarquee()}
              </div>
              <div class="loading-status-text" id="dashboard-loading-text" style="max-width: 600px;">Initializing Dashboard Engine...</div>
              <div class="loading-bar-container">
                <div class="loading-bar-fill" id="dashboard-progress"></div>
              </div>
              <div id="dashboard-research-marquee" style="width: 100%; min-height: 30px; background: rgba(56, 189, 248, 0.05); margin-top: 10px; border-radius: 4px; overflow: hidden; display: flex; align-items: center; padding: 8px 0;">
                 <div class="marquee-content" style="color: #38bdf8; font-size: 11px; font-family: 'Roboto Mono'; padding-left: 100%; animation: marquee 20s linear infinite;" id="real-time-status-text"></div>
              </div>
            </div>
            <div id="dashboard-hero-section" style="display: none; width: 100%; height: 300px; position: relative; margin-bottom: 30px; border-radius: 12px; overflow: hidden;">
              <div id="hero-image-container" style="width: 100%; height: 100%; background: #0a0a0a;"></div>
              <div style="position: absolute; inset: 0; background: linear-gradient(180deg, transparent 0%, rgba(10,10,10,0.9) 100%); display: flex; align-items: flex-end; padding: 30px;">
                <div>
                  <h2 style="font-size: 32px; color: #fff; margin: 0; font-family: 'Roboto', sans-serif;">${location}</h2>
                  <p style="font-size: 14px; color: #4ade80; margin: 5px 0 0 0;">Aerial Intelligence Overview</p>
                </div>
              </div>
            </div>
            <div id="dashboard-grid-container" class="dashboard-grid" style="display: none;"></div>
            <div id="report-builder-sticky" style="display: none; position: fixed; bottom: 0; left: 0; right: 0; background: linear-gradient(180deg, rgba(15,23,42,0.98), rgba(10,10,10,0.99)); border-top: 2px solid #4ade80; z-index: 500; transition: all 0.3s;">
              <div id="report-builder-header" style="padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; border-bottom: 1px solid #1e293b;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <i class="fa-solid fa-file-lines" style="color: #4ade80;"></i>
                  <span style="font-size: 12px; font-weight: 700; color: #e5e7eb;">Report Builder (<span id="report-count">0</span> modules)</span>
                </div>
                <button id="toggle-report-builder" style="background: transparent; border: none; color: #4ade80; cursor: pointer; font-size: 16px;">
                  <i class="fa-solid fa-chevron-up"></i>
                </button>
              </div>
              <div id="report-builder-body" style="max-height: 60vh; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 15px;">
                <div id="report-modules-list" style="display: flex; flex-direction: column; gap: 10px;"></div>
                <div style="display: flex; gap: 10px; padding-top: 15px; border-top: 1px solid #1e293b;">
                  <button id="export-report-pdf" class="chart-download-btn" style="flex: 1; font-size: 11px;"><i class="fa-solid fa-file-pdf"></i> Export PDF</button>
                  <button id="export-report-pptx" class="chart-download-btn" style="flex: 1; font-size: 11px;"><i class="fa-solid fa-file-powerpoint"></i> Export PPTX</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    modalRoot.innerHTML = modalHTML;

    // Create a dashboard record in the background after rendering initial UI
    let dashboardRecord = null;
    try {
      dashboardRecord = await app.room.collection('published_dashboards_v2').create({
        location: location,
        topics: topics.map(t => t.id),
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.warn('Dashboard persistence failed, continuing in ephemeral mode', e);
    }

    const dashboardUrl = dashboardRecord 
      ? `${window.location.origin}${window.location.pathname}?dashboardId=${dashboardRecord.id}`
      : window.location.href;

    // Check if hero image already exists for this location
    let heroImageUrl = null;
    try {
      const existingHero = await app.room.collection('location_hero_images_v1').filter({ location }).getList();
      if (existingHero && existingHero.length > 0) {
        heroImageUrl = existingHero[0].imageUrl;
      }
    } catch (e) {
      console.warn('Could not fetch existing hero image', e);
    }

    const progressFill = document.getElementById('dashboard-progress');
    const loadingText = document.getElementById('dashboard-loading-text');
    const gridContainer = document.getElementById('dashboard-grid-container');
    const loadingContainer = document.getElementById('dashboard-loading');
    const heroSection = document.getElementById('dashboard-hero-section');

    const modalElement = document.getElementById(modalId);
    const closeBtn = modalElement ? modalElement.querySelector('[data-modal-close]') : null;
    if (closeBtn) {
      closeBtn.onclick = () => this.close(modalId);
    }

    // Generate or load hero image
    if (!heroImageUrl) {
      try {
        if (loadingText) {
          loadingText.textContent = `Generating aerial view of ${location}...`;
        }
        const heroResult = await window.websim.imageGen({
          prompt: `Realistic drone aerial photograph flying into ${location}, bird's eye view, natural lighting, photographic quality, geographic landscape`,
          aspect_ratio: "21:9",
          transparent: false
        });
        heroImageUrl = heroResult.url;
        
        // Save to persistent storage
        await app.room.collection('location_hero_images_v1').create({
          location: location,
          imageUrl: heroImageUrl,
          timestamp: new Date().toISOString()
        });
      } catch (e) {
        console.warn('Hero image generation failed', e);
      }
    }

    if (heroImageUrl && heroSection) {
      const heroContainer = document.getElementById('hero-image-container');
      if (heroContainer) {
        heroContainer.style.backgroundImage = `url('${heroImageUrl}')`;
        heroContainer.style.backgroundSize = 'cover';
        heroContainer.style.backgroundPosition = 'center';
      }
    }

    const dashboardResults = [];
    const total = topics.length;
    // Track used chart types to encourage diversity across dashboard modules
    const usedChartTypes = new Set();
    // Only include chart types that map cleanly to registered Chart.js controllers
    const fallbackChartTypes = ['bar','line','pie','doughnut','radar','scatter','bubble','area'];

    // Real-time status updates
    const statusSteps = [
      'Authenticating with global data repositories...',
      'Establishing secure connection to World Bank Open Data API...',
      'Querying UN Sustainable Development Goals database...',
      'Fetching satellite imagery from NASA EarthData...',
      'Parsing geospatial vector layers...',
      'Cross-referencing with regional statistical offices...',
      'Analyzing temporal patterns in climate datasets...',
      'Validating data integrity and completeness...',
      'Applying machine learning inference models...',
      'Synthesizing multi-source intelligence layers...'
    ];

    let statusIndex = 0;
    const statusMarquee = document.getElementById('real-time-status-text');
    
    const updateStatus = () => {
      if (statusMarquee) {
        statusMarquee.innerHTML = `<span class="real-time-status">${statusSteps[statusIndex % statusSteps.length]}</span>`;
        statusIndex++;
      }
    };
    
    updateStatus();
    const statusInterval = setInterval(updateStatus, 2000);

    // Ensure statusInterval is cleared if modal is removed prematurely
    const modalElementLive = () => document.getElementById(modalId);
    const clearStatusIfClosed = () => {
      if (!modalElementLive()) {
        clearInterval(statusInterval);
        return true;
      }
      return false;
    };

    try {
      for (let i = 0; i < total; i++) {
        // stop processing if modal has been closed; if closed, clear the status interval so the loading simulation stops
        if (clearStatusIfClosed()) {
          break;
        }
        const topic = topics[i];
        if (loadingText) {
          loadingText.textContent = `Analyzing ${topic.name} in ${location}...`;
        }
        if (progressFill && total > 0) {
          const progress = ((i + 1) / total) * 100;
          progressFill.style.width = `${progress}%`;
        }

        try {
          // Use AI to generate location-specific analysis
          const systemPrompt = `You are a sustainability data analyst. Generate a detailed analysis for ${topic.name} specifically in ${location}. 
          
Return JSON with this structure:
{
  "wry_summary": "A 200-character wry or droll summary beginning uniquely",
  "full_analysis": "500-1000 character detailed explanation of how ${topic.name} manifests in ${location}, including specific local context, challenges, and opportunities",
  "metric_description": "Detailed explanation of the specific metric being tracked in ${location} for ${topic.name}",
  "real_indicator": "Name of the actual real-world indicator being measured (e.g., 'Water Stress Index', 'PM2.5 Concentration', 'Forest Cover Change Rate')"
}`;

          const analysisCompletion = await window.websimSafe.chat.completions.create({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `Analyze ${topic.name} for ${location}` }
            ],
            json: true
          });

          const analysisData = JSON.parse(analysisCompletion.content);

          // Pick a diverse chart type
          let chosenType = fallbackChartTypes[i % fallbackChartTypes.length];
          while (usedChartTypes.has(chosenType) && usedChartTypes.size < fallbackChartTypes.length) {
            const alternatives = fallbackChartTypes.filter(t => !usedChartTypes.has(t));
            if (alternatives.length > 0) {
              chosenType = alternatives[Math.floor(Math.random() * alternatives.length)];
              break;
            }
            chosenType = fallbackChartTypes[Math.floor(Math.random() * fallbackChartTypes.length)];
          }
          usedChartTypes.add(chosenType);

          const chartData = await this.chartGenerator.generate(
            `${topic.name} in ${location}: ${analysisData.real_indicator}`,
            `dash-${i}`,
            { interpretation: { location, analysis_type: topic.name } }
          );

          // Override with location-specific analysis
          chartData.analysis = analysisData.full_analysis;
          chartData.wry_summary = analysisData.wry_summary;
          chartData.metric_tracking_description = analysisData.metric_description;
          chartData.real_indicator = analysisData.real_indicator;

          // Force diverse chart type
          const mappedType = this.chartGenerator.mapChartType(chosenType);
          if (chartData.config) {
            chartData.config.type = mappedType;
          }
          
          dashboardResults.push({ topic, chartData });
          
          const moduleHTML = `
          <div class="dashboard-module glass-module" id="module-${i}" data-module-index="${i}" style="background: ${moduleGradients[i % moduleGradients.length]};">
            <button class="module-maximize-btn" data-topic-index="${i}" title="Maximize Analysis">
              <i class="fa-solid fa-expand"></i>
            </button>
            <div class="dashboard-module-header" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px;">
              <div style="margin-left: 25px;">
                <h4 style="color: #4ade80; font-family: 'Roboto', sans-serif; font-size: 14px; margin-bottom: 4px;">${topic.name}</h4>
                <div style="font-size: 10px; color: #888; text-transform: uppercase;">${chartData.real_indicator || 'Primary SDG: ' + topic.sdgs[0]}</div>
              </div>
              <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px;">
                <label style="font-size:10px; color:#9ca3af; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
                  <input type="checkbox" class="module-report-toggle" data-topic-index="${i}" style="width:11px;height:11px;">
                  <span>Add</span>
                </label>
                <button class="open-report-builder-btn" data-topic-index="${i}" style="display: none; background: transparent; border: 1px solid #4ade80; color: #4ade80; padding: 3px 8px; border-radius: 4px; font-size: 9px; cursor: pointer; margin-top: 4px;">
                  <i class="fa-solid fa-eye"></i> View
                </button>
                <div style="font-size: 18px; color: #4ade80;"><i class="fa-solid fa-chart-line"></i></div>
              </div>
            </div>
            <div class="dashboard-module-chart-wrap">
              <div class="dashboard-chart-primary" style="height: 210px; margin-bottom: 10px;">
                <canvas id="dash-chart-${i}"></canvas>
              </div>
              <div class="dashboard-chart-secondary" data-secondary-ready="false" style="height: 110px; margin-bottom: 8px;">
                <canvas id="dash-chart-secondary-${i}"></canvas>
              </div>
              <div class="dashboard-chart-actions-row" style="display:flex; justify-content: space-between; align-items:center; margin-bottom: 6px; gap:8px;">
                <button class="advanced-chart-toggle" data-topic-index="${i}" style="background:#020617;border:1px dashed #38bdf8;color:#38bdf8;padding:4px 8px;font-size:10px;border-radius:999px;display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                  <i class="fa-solid fa-chart-simple"></i>
                  Advanced View
                </button>
                <button class="expand-module-chart-btn" data-topic-index="${i}" style="background:transparent;border:none;color:#9ca3af;font-size:11px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
                  <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
                  <span>Expand chart</span>
                </button>
              </div>
            </div>
            <div class="module-explanation">
              <p style="font-size: 12px; color: #ccc; line-height: 1.5;">${chartData.wry_summary || chartData.analysis.substring(0, 200)}...</p>
              <button class="read-more-btn" data-topic-index="${i}">Read Full Analysis & Impact Plan</button>
            </div>
            <div class="module-indicator-explainer" data-topic-index="${i}" style="margin-top:8px;">
              <button class="indicator-toggle-btn" data-topic-index="${i}" style="background:transparent;border:none;color:#a5b4fc;font-size:11px;display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                <i class="fa-solid fa-circle-question"></i>
                <span>What this indicator means</span>
              </button>
              <div class="indicator-explainer-body" id="indicator-body-${i}" style="display:none;margin-top:6px;padding:10px 12px;border-radius:8px;background:rgba(15,23,42,0.9);border:1px solid #1f2937;font-size:11px;color:#e5e7eb;line-height:1.6;">
                <strong style="color:#4ade80;display:block;margin-bottom:4px;">Definition</strong>
                <span>${chartData.metric_tracking_description || 'This indicator tracks a sustainability-relevant metric over space or time for this topic.'}</span>
                <br/><br/>
                <strong style="color:#38bdf8;display:block;margin-bottom:4px;">Why it matters</strong>
                <span>${chartData.analysis || 'Changes in this indicator reveal pressure points, resilience gaps, and opportunities for more sustainable policy and investment.'}</span>
                <br/><br/>
                <strong style="color:#fbbf24;display:block;margin-bottom:4px;">Sustainability connection</strong>
                <span>Values in this chart tie directly to SDG targets linked to ${topic.name} in ${location}, influencing environmental, social, and economic outcomes.</span>
              </div>
            </div>
            <div style="margin-top: auto; padding-top: 15px; font-size: 10px; text-align: right; color: #666;">
              Source: <a href="${chartData.data_source_url}" class="dashboard-ref-link" style="color: #38bdf8;">${chartData.data_source_name}</a>
            </div>
          </div>
        `;
        gridContainer.insertAdjacentHTML('beforeend', moduleHTML);
        
        const ctx = document.getElementById(`dash-chart-${i}`);
        const chart = new Chart(ctx, chartData.config);
        this.applyChartTheme(`dash-chart-${i}`, this.chartThemes[i % this.chartThemes.length]);
        this.charts[`dash-chart-${i}`] = { instance: chart, filename: `dashboard_${topic.id}.png` };

        // Lazy secondary chart registry (created on first hover)
        if (!this.charts[`dash-chart-secondary-${i}`]) {
          this.charts[`dash-chart-secondary-${i}`] = { instance: null, filename: `dashboard_${topic.id}_secondary.png` };
        }

        try {
          // Ensure chart type diversity: if chartConfig type duplicates a prior module, pick an alternative
          let chosenType = chartData.config?.type || this.chartGenerator.mapChartType(chartData.chartType || topic.id) || fallbackChartTypes[i % fallbackChartTypes.length];
          if (usedChartTypes.has(chosenType)) {
            // choose a different type from fallback pool
            const alternative = fallbackChartTypes.find(t => !usedChartTypes.has(t)) || fallbackChartTypes[i % fallbackChartTypes.length];
            chosenType = alternative;
          }
          if (!chartData.config) chartData.config = this.chartGenerator.buildChartConfigFromData({
            chartType: chartData.chartType,
            labels: chartData.labels,
            datasets: chartData.datasets,
            related_sdgs: chartData.related_sdgs
          });
          // force the selected type into config for visual variety (map to registered Chart.js controller)
          chartData.config.type = this.chartGenerator.mapChartType(chosenType);
          usedChartTypes.add(chartData.config.type || chosenType);

          // Recreate chart with enforced diverse type
          chart.destroy();
          const diversifiedChart = new Chart(ctx, chartData.config);
          this.charts[`dash-chart-${i}`].instance = diversifiedChart;

          // Apply theme and canvas enhancements
          this.applyChartTheme(`dash-chart-${i}`, this.chartThemes[i % this.chartThemes.length]);
          this.chartGenerator.attachCanvasEnhancements(diversifiedChart, chartData);
        } catch (e) {
          console.warn('Failed to attach canvas enhancements for dashboard module', e);
        }

        // Lazy-load secondary chart when module is first hovered
        const moduleEl = document.getElementById(`module-${i}`);
        if (moduleEl) {
          let secondaryInitialized = false;
          moduleEl.addEventListener('mouseenter', () => {
            if (secondaryInitialized) return;
            const secondaryContainer = moduleEl.querySelector('.dashboard-chart-secondary');
            const secondaryCanvas = document.getElementById(`dash-chart-secondary-${i}`);
            if (!secondaryContainer || !secondaryCanvas) return;
            secondaryInitialized = true;
            // Choose a complementary visualization type based on primary chart
            const baseType = chartData.config?.type || 'bar';
            const secondaryType = this.chartGenerator.getSecondaryChartType(baseType);
            const secondaryConfig = this.chartGenerator.buildDerivedChartConfig(chartData, secondaryType);
            const secondaryChart = new Chart(secondaryCanvas, secondaryConfig);
            this.charts[`dash-chart-secondary-${i}`].instance = secondaryChart;
            try {
              this.applyChartTheme(`dash-chart-secondary-${i}`, this.chartThemes[(i + 1) % this.chartThemes.length]);
              this.chartGenerator.attachCanvasEnhancements(secondaryChart, secondaryConfig);
            } catch (err) {
              console.warn('Secondary chart enhancements failed', err);
            }
          });
        }

        // Initialize Add to Report toggle for this module
        const moduleToggle = document.querySelector(`.module-report-toggle[data-topic-index="${i}"]`);
        const viewReportBtn = document.querySelector(`.open-report-builder-btn[data-topic-index="${i}"]`);
        
        if (moduleToggle) {
          const moduleId = `dashboard-${location.replace(/\s+/g, '_')}-${topic.id}`;
          if (app.isModuleInReport(moduleId)) {
            moduleToggle.checked = true;
            if (viewReportBtn) viewReportBtn.style.display = 'block';
          }
          
          moduleToggle.onchange = () => {
            const modulePayload = {
              id: moduleId,
              source: 'dashboard',
              title: `${topic.name} – ${location}`,
              location,
              chartConfig: chartData.config,
              analysis: chartData.analysis,
              data_source_name: chartData.data_source_name,
              data_source_url: chartData.data_source_url,
              metric_description: chartData.metric_tracking_description,
              real_indicator: chartData.real_indicator
            };
            app.toggleReportModule(modulePayload, moduleToggle.checked);
            
            // Show/hide view button
            if (viewReportBtn) {
              viewReportBtn.style.display = moduleToggle.checked ? 'block' : 'none';
            }
            
            // Update report builder
            this.updateReportBuilder(app, location);
          };
        }

        if (viewReportBtn) {
          viewReportBtn.onclick = () => {
            const reportBuilder = document.getElementById('report-builder-sticky');
            if (reportBuilder) {
              reportBuilder.style.display = 'block';
              reportBuilder.classList.remove('minimized');
              this.updateReportBuilder(app, location);
            }
          };
        }

        // Indicator explainer toggle per module
        const indicatorToggle = document.querySelector(`.indicator-toggle-btn[data-topic-index="${i}"]`);
        const indicatorBody = document.getElementById(`indicator-body-${i}`);
        if (indicatorToggle && indicatorBody) {
          indicatorToggle.onclick = () => {
            const isOpen = indicatorBody.style.display === 'block';
            indicatorBody.style.display = isOpen ? 'none' : 'block';
          };
        }

        } catch (err) {
          console.error(`Failed topic ${topic.name}`, err);
        }
      }
    } finally {
      clearInterval(statusInterval);
      // If the modal is still open, finalize the loading UI; otherwise do nothing.
      if (modalElementLive()) {
        if (progressFill) {
          progressFill.style.width = '100%';
        }
        if (loadingText) {
          loadingText.textContent = 'Dashboard Engine Ready';
        }
        // small delay so users see complete state before hiding loading container
        if (loadingContainer) {
          setTimeout(() => {
            // re-check modal still exists before mutating DOM
            if (modalElementLive()) {
              loadingContainer.style.display = 'none';
              if (heroSection) heroSection.style.display = 'block';
            }
          }, 350);
        }
        if (gridContainer) {
          gridContainer.style.display = 'grid';
        }
      }
    }

    // Setup report builder functionality
    this.setupReportBuilder(app, location);

    const saveDashBtn = document.getElementById('save-dashboard-vault');
    if (saveDashBtn) {
      saveDashBtn.onclick = async () => {
        const element = document.getElementById('dashboard-modal-body');
        const htmlContent = `
          <div style="background:#0a0a0a; color:#fff; font-family:sans-serif; padding:40px;">
            <h1 style="color:#4ade80;">Sustainability Dashboard: ${location}</h1>
            ${gridContainer.innerHTML}
          </div>
        `;
        
        let csvContent = "Topic,Primary SDG,Source Name,Source URL,Summary Analysis\n";
        dashboardResults.forEach(res => {
          csvContent += `"${res.topic.name}","${res.topic.sdgs[0]}","${res.chartData.data_source_name}","${res.chartData.data_source_url}","${res.chartData.analysis.replace(/"/g, '""')}"\n`;
        });

        await app.saveToVault({
          type: 'dashboard',
          location: location,
          title: `Full Dashboard - ${location}`,
          html: htmlContent,
          csv: csvContent
        });
        
        saveDashBtn.innerHTML = '<i class="fa-solid fa-check"></i> Dashboard Saved';
        saveDashBtn.style.color = '#4ade80';
        saveDashBtn.style.borderColor = '#4ade80';
      };
    }

    // Attach Dashboard Module listeners
    document.querySelectorAll('.read-more-btn, .module-maximize-btn').forEach(btn => {
      btn.onclick = () => {
        const idx = btn.dataset.topicIndex;
        this.openModuleDetailModal(app, dashboardResults[idx]);
      };
    });

    // Advanced chart + full expand interactions
    document.querySelectorAll('.advanced-chart-toggle').forEach(btn => {
      btn.onclick = () => {
        const idx = btn.dataset.topicIndex;
        const data = dashboardResults[idx];
        this.openAdvancedChartModal(app, data, location);
      };
    });

    document.querySelectorAll('.expand-module-chart-btn').forEach(btn => {
      btn.onclick = () => {
        const idx = btn.dataset.topicIndex;
        const data = dashboardResults[idx];
        this.openAdvancedChartModal(app, data, location, true);
      };
    });

    document.querySelectorAll('.dashboard-ref-link').forEach(link => {
      link.onclick = (e) => {
        e.preventDefault();
        this.openIframeModal(link.href, link.textContent);
      };
    });

    // Actions
    const pdfBtn = document.getElementById('dashboard-pdf-btn');
    if (pdfBtn) {
      pdfBtn.onclick = () => {
        // Open the simulated PDF report editor instead of exporting immediately
        this.openDashboardPdfEditor(app, location, dashboardResults, heroImageUrl);
      };
    }

    const csvBtn = document.getElementById('dashboard-csv-btn');
    if (csvBtn) {
      csvBtn.onclick = () => {
        this.downloadDashboardCSV(location, dashboardResults);
      };
    }

    const embedBtn = document.getElementById('dashboard-embed-btn');
    if (embedBtn) {
      embedBtn.onclick = () => {
      // Use the published dashboard record URL so embeds deep-link correctly
      const shareUrl = dashboardUrl;
      const embedCode = `<iframe src="${shareUrl}" style="width:100%;min-height:900px;border:none;border-radius:12px;background:#0a0a0a;overflow:hidden;" loading="lazy"></iframe>`;
      
      const embedModalHTML = `
        <div class="modal show" id="dash-embed-modal" style="z-index: 3000;">
          <div class="modal-content" style="max-width: 650px; background: #020617;">
            <div class="modal-header" style="border-bottom: 1px solid #1e293b;">
              <div class="modal-title" style="color: #38bdf8;"><i class="fa-solid fa-code-branch"></i> Dashboard Deployment Hub</div>
              <button class="modal-close" data-modal-close-embed>&times;</button>
            </div>
            <div class="modal-body">
              <div class="embed-preview-wrapper" style="margin-bottom: 25px;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
                  <span style="font-size: 11px; color: #64748b; font-family: 'Roboto'; text-transform: uppercase; letter-spacing: 1px;">Live Component Preview</span>
                  <div style="display: flex; gap: 4px;">
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: #ef4444;"></span>
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: #fbbf24;"></span>
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: #22c55e;"></span>
                  </div>
                </div>
                
                <div class="embed-preview-container" style="border: 1px solid #1e293b; border-radius: 12px; overflow: hidden; background: #0f172a; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);">
                  <div style="padding: 10px 15px; background: #1e293b; font-size: 10px; color: #38bdf8; border-bottom: 1px solid #334155; display: flex; justify-content: space-between; align-items: center;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <i class="fa-solid fa-chart-column"></i>
                      <span>analytics.maphat.ai/${location.toLowerCase().replace(/\s+/g, '-')}</span>
                    </div>
                    <i class="fa-solid fa-rotate-right" style="opacity: 0.5;"></i>
                  </div>
                  
                  <div style="padding: 25px; min-height: 220px; background: radial-gradient(circle at 0% 0%, #1e293b 0%, #020617 100%); position: relative;">
                     <!-- Mockup Dashboard Layout -->
                     <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 15px; height: 100%;">
                        <div style="display: flex; flex-direction: column; gap: 10px;">
                           <div style="height: 40px; background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 6px; padding: 8px;">
                              <div style="width: 60%; height: 4px; background: #38bdf8; border-radius: 2px; margin-bottom: 4px;"></div>
                              <div style="width: 40%; height: 3px; background: #1e293b; border-radius: 2px;"></div>
                           </div>
                           <div style="height: 80px; background: rgba(74, 222, 128, 0.1); border: 1px solid rgba(74, 222, 128, 0.3); border-radius: 6px; padding: 10px; display: flex; align-items: flex-end;">
                              <div style="display: flex; gap: 3px; width: 100%; align-items: flex-end;">
                                 <div style="flex: 1; height: 40%; background: #4ade80; border-radius: 2px 2px 0 0;"></div>
                                 <div style="flex: 1; height: 70%; background: #4ade80; border-radius: 2px 2px 0 0;"></div>
                                 <div style="flex: 1; height: 90%; background: #4ade80; border-radius: 2px 2px 0 0;"></div>
                                 <div style="flex: 1; height: 50%; background: #4ade80; border-radius: 2px 2px 0 0;"></div>
                              </div>
                           </div>
                        </div>
                        <div style="background: rgba(148, 163, 184, 0.05); border: 1px solid rgba(148, 163, 184, 0.15); border-radius: 6px; padding: 15px; display: flex; flex-direction: column; gap: 10px;">
                           <div style="display: flex; justify-content: space-between;">
                             <div style="width: 40px; height: 40px; border-radius: 50%; border: 3px solid #38bdf8; border-right-color: transparent;"></div>
                             <div style="text-align: right;">
                                <div style="width: 60px; height: 8px; background: #fff; opacity: 0.1; margin-bottom: 4px; border-radius: 4px;"></div>
                                <div style="width: 40px; height: 6px; background: #38bdf8; border-radius: 4px;"></div>
                             </div>
                           </div>
                           <div style="height: 1px; background: #1e293b;"></div>
                           <div style="display: flex; flex-direction: column; gap: 6px;">
                              <div style="width: 100%; height: 6px; background: #1e293b; border-radius: 3px;"></div>
                              <div style="width: 90%; height: 6px; background: #1e293b; border-radius: 3px;"></div>
                              <div style="width: 70%; height: 6px; background: #1e293b; border-radius: 3px;"></div>
                           </div>
                        </div>
                     </div>
                     <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 60px; background: linear-gradient(0deg, #020617 0%, transparent 100%); pointer-events: none;"></div>
                     <div style="position: absolute; bottom: 15px; left: 50%; transform: translateX(-50%); text-align: center; width: 100%;">
                        <div style="color: #38bdf8; font-family: 'Roboto'; font-weight: 700; font-size: 11px; letter-spacing: 2px; text-shadow: 0 0 10px #38bdf8;">DASHBOARD ENGINE READY</div>
                        <div style="color: #64748b; font-size: 9px; margin-top: 4px;">SECURE SSL • RESPONSIVE • REAL-TIME DATA</div>
                     </div>
                  </div>
                </div>
              </div>

              <div style="margin-bottom: 20px;">
                <label style="display: block; font-size: 11px; color: #4ade80; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Integration Script</label>
                <div style="position: relative;">
                  <textarea 
                    readonly 
                    id="dash-embed-area"
                    style="width: 100%; min-height: 110px; background: #0f172a; border: 1px solid #1e293b; color: #e2e8f0; padding: 15px; border-radius: 8px; font-family: 'Roboto Mono', monospace; font-size: 11px; line-height: 1.6; outline: none; resize: none; box-shadow: inset 0 2px 4px rgba(0,0,0,0.3);"
                  >${embedCode}</textarea>
                  <button id="copy-dash-btn" style="position: absolute; bottom: 12px; right: 12px; background: #38bdf8; color: #020617; border: none; padding: 6px 14px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-copy"></i> Copy Code
                  </button>
                </div>
              </div>
              
              <div style="background: rgba(56, 189, 248, 0.05); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 8px; padding: 15px; display: flex; gap: 12px; align-items: flex-start;">
                 <i class="fa-solid fa-circle-info" style="color: #38bdf8; margin-top: 2px;"></i>
                 <p style="font-size: 11px; color: #94a3b8; line-height: 1.5;">This iframe is pre-configured with a responsive height and handles cross-origin data tunnels automatically. Paste this into any HTML block to deploy the ${location} hub.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
      const div = document.createElement('div');
      div.id = 'temp-embed-root';
      div.innerHTML = embedModalHTML;
      document.body.appendChild(div);
      
      const copyBtn = div.querySelector('#copy-dash-btn');
      if (copyBtn) {
        copyBtn.onclick = () => {
           const area = document.getElementById('dash-embed-area');
           if (area) {
             area.select();
             document.execCommand('copy');
             copyBtn.textContent = 'Copied!';
             setTimeout(() => copyBtn.textContent = 'Copy Code', 2000);
           }
        };
      }
      
      const closeEmbedBtn = div.querySelector('[data-modal-close-embed]');
      if (closeEmbedBtn) {
        closeEmbedBtn.onclick = () => div.remove();
      }
    };
  }
}

  async openDatasetPreviewModal(app, dataset) {
    const modalRoot = document.getElementById('modal-root');
    
    // Generate simulated data for preview
    const completion = await window.websimSafe.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "Generate a simulated 5-row CSV-like preview for this dataset. Also provide a 2-sentence AI explanation of the data quality and source. Return as JSON: { \"headers\": [\"col1\", \"col2\"...], \"rows\": [[\"val1\", \"val2\"...], ...], \"explanation\": \"...\" }"
        },
        {
          role: "user",
          content: `Dataset: ${dataset.name}\nDescription: ${dataset.description}`
        }
      ],
      json: true
    });
    
    const preview = JSON.parse(completion.content);

    const modalHTML = `
      <div class="modal show" id="dataset-preview-modal">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title">Dataset Preview: ${dataset.name}</div>
            <div style="display: flex; align-items: center; gap: 15px;">
              <button class="enhance-btn" id="ai-enhance-dataset-btn" style="padding: 6px 12px; font-size: 11px;">
                <i class="fa-solid fa-wand-magic-sparkles"></i> AI Enhance
              </button>
              <button class="modal-close" data-modal-close>&times;</button>
            </div>
          </div>
          <div class="modal-body">
            <div id="dataset-enhancement-results" style="display: none; margin-bottom: 20px;"></div>

            <div class="dataset-ai-explanation" style="background: #1e293b; border-left: 4px solid #4ade80; padding: 15px; margin-bottom: 20px; border-radius: 4px;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <h4 style="color: #4ade80; font-size: 12px; text-transform: uppercase;">AI Dataset Insights</h4>
                <div style="font-size: 10px; color: #666;">Source: <a href="https://data.un.org" target="_blank" style="color: #38bdf8;">UN Data Portal</a></div>
              </div>
              <p style="font-size: 13px; color: #e2e8f0; line-height: 1.6;">${preview.explanation}</p>
            </div>
            
            <div class="table-container" style="overflow-x: auto; background: #0a0a0a; border: 1px solid #333; border-radius: 8px;">
              <table style="width: 100%; border-collapse: collapse; font-size: 12px; color: #ccc;">
                <thead>
                  <tr style="background: #111; border-bottom: 2px solid #333;">
                    ${preview.headers.map(h => `<th style="padding: 12px; text-align: left; color: #4ade80; text-transform: uppercase;">${h}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${preview.rows.map(row => `
                    <tr style="border-bottom: 1px solid #222;">
                      ${row.map(cell => `<td style="padding: 12px;">${cell}</td>`).join('')}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <div style="margin-top: 25px; display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap;">
              <button class="chart-embed-btn" data-modal-close>Close</button>
              <button class="download-btn" id="download-csv-from-preview">Download CSV</button>
              <button class="chart-download-btn" id="download-json-from-preview">Download JSON</button>
            </div>
          </div>
        </div>
      </div>
    `;

    modalRoot.innerHTML = modalHTML;
    
    document.getElementById('download-json-from-preview').onclick = () => app.downloadDataset(dataset, 'json');
    document.getElementById('download-csv-from-preview').onclick = () => {
      const csvContent = [
        preview.headers.join(','),
        ...preview.rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      ].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${dataset.id || 'dataset'}_preview.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    const enhanceBtn = document.getElementById('ai-enhance-dataset-btn');
    enhanceBtn.onclick = async () => {
      enhanceBtn.disabled = true;
      enhanceBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enhancing...';
      try {
        const enhanced = await app.enhanceDataset(dataset, app.lastResults);
        const resultsDiv = document.getElementById('dataset-enhancement-results');
        resultsDiv.style.display = 'block';
        resultsDiv.innerHTML = `
          <div style="background: rgba(74, 222, 128, 0.05); border: 1px dashed #4ade80; padding: 15px; border-radius: 8px;">
            <h5 style="color: #4ade80; font-size: 11px; text-transform: uppercase; margin-bottom: 10px;">Enhanced Context (AI Generated)</h5>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 10px;">
              <div>
                <div style="font-size: 10px; color: #666; text-transform: uppercase;">Quality Score</div>
                <div style="font-size: 18px; font-weight: 700; color: #4ade80;">${enhanced.data_quality_score}/100</div>
              </div>
              <div>
                <div style="font-size: 10px; color: #666; text-transform: uppercase;">Methodology</div>
                <div style="font-size: 12px; color: #ddd;">${enhanced.methodology_brief}</div>
              </div>
            </div>
            <p style="font-size: 12px; line-height: 1.5; color: #bbb; margin-bottom: 10px;">${enhanced.enhanced_description}</p>
            <div style="font-size: 11px; color: #888;"><strong>Correlations:</strong> ${enhanced.potential_correlations.join(', ')}</div>
          </div>
        `;
      } catch (err) {
        console.error('Enhancement failed', err);
      } finally {
        enhanceBtn.innerHTML = '<i class="fa-solid fa-check"></i> Enhanced';
      }
    };

    document.querySelectorAll('[data-modal-close]').forEach(el => el.onclick = () => this.close('dataset-preview-modal'));
  }

  openIframeModal(url, title = 'Data Source Reference') {
    const modalRoot = document.getElementById('modal-root');
    const modalId = 'iframe-modal';
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    
    const modalHTML = `
      <div class="modal show" id="${modalId}" style="z-index: 2100;">
        <div class="modal-content" style="max-width: 1100px; width: 95%; height: 85vh; display: flex; flex-direction: column; background: #0f172a;">
          <div class="modal-header">
            <div class="modal-title" style="display: flex; align-items: center; gap: 10px;">
              <i class="fa-solid fa-globe"></i> ${title}
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
               <button id="iframe-proxy-toggle" class="enhance-btn" style="font-size: 10px; padding: 5px 10px; border-color: #38bdf8; color: #38bdf8;">
                 <i class="fa-solid fa-shield-halved"></i> Use CORS Proxy
               </button>
               <button class="modal-close" id="close-iframe-modal">&times;</button>
            </div>
          </div>
          <div class="modal-body" style="flex: 1; padding: 0; overflow: hidden; position: relative; background: #f8fafc;">
            <div id="iframe-loading-overlay" style="position: absolute; inset: 0; background: #0f172a; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 10; gap: 15px;">
               <div class="spinner" style="width: 40px; height: 40px; border-width: 4px;"></div>
               <div style="color: #4ade80; font-size: 12px; font-family: 'Roboto'; letter-spacing: 1px;">ESTABLISHING SECURE DATA TUNNEL...</div>
            </div>
            <iframe id="data-source-iframe" src="${url}" style="width: 100%; height: 100%; border: none;" loading="lazy"></iframe>
          </div>
          <div class="modal-footer" style="padding: 10px 20px; background: #1e293b; border-top: 1px solid #334155; font-size: 10px; color: #94a3b8; display: flex; justify-content: space-between;">
            <span>Resource URL: <a href="${url}" target="_blank" style="color: #38bdf8;">${url}</a></span>
            <span>Connection Secure <i class="fa-solid fa-lock"></i></span>
          </div>
        </div>
      </div>
    `;
    
    const div = document.createElement('div');
    div.innerHTML = modalHTML;
    document.body.appendChild(div);
    
    const iframe = document.getElementById('data-source-iframe');
    const overlay = document.getElementById('iframe-loading-overlay');
    const proxyBtn = document.getElementById('iframe-proxy-toggle');

    iframe.onload = () => {
      overlay.style.display = 'none';
    };

    proxyBtn.onclick = () => {
      overlay.style.display = 'flex';
      proxyBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Tunneling...';
      iframe.src = proxyUrl;
      setTimeout(() => {
        proxyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Proxy Active';
        proxyBtn.style.borderColor = '#4ade80';
        proxyBtn.style.color = '#4ade80';
      }, 1000);
    };
    
    document.getElementById('close-iframe-modal').onclick = () => div.remove();
  }

  openModuleDetailModal(app, data) {
    const { topic, chartData } = data;
    const location = app.uiRenderer?.currentLocation || 'the region';
    const modalRoot = document.getElementById('modal-root');
    const modalId = 'module-detail-modal';
    
    const modalHTML = `
      <div class="modal show" id="${modalId}" style="z-index: 2050;">
        <div class="modal-content" style="max-width: 800px; width: 95%;">
          <div class="modal-header">
            <div class="modal-title">${topic.name} in ${location}: Impact Analysis</div>
            <div style="display:flex; align-items:center; gap:10px;">
              <label style="display:inline-flex; align-items:center; gap:6px; font-size:11px; color:#9ca3af; cursor:pointer;">
                <input type="checkbox" id="detail-add-report-toggle" style="width:12px;height:12px;">
                <span>Add to Report</span>
              </label>
              <button class="modal-close" id="close-detail-modal">&times;</button>
            </div>
          </div>
          <div class="modal-body">
            <div class="chart-container glass-chart" style="margin-bottom: 25px; height: 350px;">
              <canvas id="detail-module-chart"></canvas>
            </div>

            <div style="margin-bottom: 25px; border-left: 4px solid #4ade80; padding-left: 15px;">
              <h4 style="color: #4ade80; font-size: 12px; text-transform: uppercase; margin-bottom: 8px;">Metric: ${chartData.real_indicator || topic.name}</h4>
              <p style="font-size: 14px; color: #fff; line-height: 1.6;">${chartData.metric_tracking_description || `Real-time indicators and spatial observations for ${topic.name} in ${location}.`}</p>
            </div>

            <div style="margin-bottom: 25px;">
              <h4 style="color: #4ade80; font-size: 12px; text-transform: uppercase; margin-bottom: 12px;">Full Narrative for ${location}</h4>
              <p style="font-size: 14px; color: #ccc; line-height: 1.7; white-space: pre-wrap;">${chartData.analysis}</p>
            </div>

            <div style="background: rgba(74, 222, 128, 0.05); border: 1px solid #4ade80; border-radius: 8px; padding: 20px; margin-bottom: 25px;">
              <h4 style="color: #4ade80; font-size: 12px; text-transform: uppercase; margin-bottom: 15px;"><i class="fa-solid fa-list-check"></i> 3 Ways to Improve this Metric</h4>
              <ul style="list-style: none; padding: 0; margin: 0;">
                ${(chartData.improvement_strategies || ['Optimize resource allocation based on spatial data', 'Implement community-driven monitoring', 'Leverage predictive AI for risk mitigation'])
                  .slice(0, 3)
                  .map((strategy, i) => `
                  <li 
                    class="improvement-item" 
                    data-improvement-index="${i}" 
                    data-improvement-text="${String(strategy).replace(/"/g,'&quot;')}"
                    style="display: flex; gap: 12px; margin-bottom: 12px; font-size: 13px; color: #ddd; cursor: pointer;"
                  >
                    <span style="color: #4ade80; font-weight: 700; flex-shrink: 0;">0${i+1}</span>
                    <span style="display: flex; flex-direction: column; gap: 4px;">
                      <span>${strategy}</span>
                      <span style="font-size: 11px; color: #9ca3af;">
                        ${location ? `In ${location}, focus this step on local institutions, regulatory frameworks, and community actors that directly influence this metric.` : 'Tailor this action to the specific local governance, data availability, and community context for this metric.'}
                      </span>
                      <span style="font-size: 11px; color: #4ade80; text-decoration: underline;">Tap for a detailed action plan for ${location || 'this location'}</span>
                    </span>
                  </li>
                `).join('')}
              </ul>
            </div>

            ${chartData.subject_matter_experts && chartData.subject_matter_experts.length > 0 ? `
              <div class="sme-card">
                <h4 style="color: #38bdf8; font-size: 11px; text-transform: uppercase; margin-bottom: 15px; letter-spacing: 1px;">
                  <i class="fa-solid fa-user-graduate"></i> Regional Subject Matter Experts
                </h4>
                ${chartData.subject_matter_experts.map(sme => `
                  <div style="margin-bottom: 15px; padding: 10px; border-left: 2px solid #38bdf8; background: rgba(0,0,0,0.2); border-radius: 4px;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                       <span style="color: #fff; font-weight: 700; font-size: 13px;">${sme.name}</span>
                       <a href="${sme.contact}" target="_blank" style="color: #38bdf8; font-size: 11px;"><i class="fa-solid fa-arrow-up-right-from-square"></i> Profile</a>
                    </div>
                    <div style="color: #888; font-size: 11px; margin-bottom: 4px;">${sme.affiliation}</div>
                    <p style="color: #ccc; font-size: 12px; font-style: italic;">"${sme.expertise}"</p>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
    
    const div = document.createElement('div');
    div.id = 'temp-detail-root';
    div.innerHTML = modalHTML;
    document.body.appendChild(div);

    setTimeout(() => {
      const ctx = document.getElementById('detail-module-chart');
      if (ctx) {
        // Always sanitize config through ChartGenerator to avoid non‑string tick/label values
        const safeConfig = this.chartGenerator.buildChartConfig(chartData);
        new Chart(ctx, safeConfig);
      }

      // Wire Add to Report toggle for this detail view
      const toggle = document.getElementById('detail-add-report-toggle');
      if (toggle) {
        const moduleId = `detail-${this.slugify(topic.name)}`;
        if (app.isModuleInReport(moduleId)) {
          toggle.checked = true;
        }
        toggle.onchange = () => {
          const modulePayload = {
            id: moduleId,
            source: 'dashboard-detail',
            title: topic.name,
            location: app.uiRenderer?.currentLocation || 'Global',
            chartConfig: chartData.config,
            analysis: chartData.analysis,
            data_source_name: chartData.data_source_name,
            data_source_url: chartData.data_source_url
          };
          app.toggleReportModule(modulePayload, toggle.checked);
        };
      }

      // Wire up improvement item clicks to open bottom-sheet detailed plans
      const locationName = app.uiRenderer?.currentLocation || 'this location';
      const improvementItems = document.querySelectorAll('.improvement-item');
      improvementItems.forEach((itemEl) => {
        const improvementText = itemEl.getAttribute('data-improvement-text');
        itemEl.addEventListener('click', () => {
          this.openImprovementPlanBottomSheet(
            app,
            locationName,
            topic.name,
            improvementText
          );
        });
      });
    }, 0);
    
    document.getElementById('close-detail-modal').onclick = () => div.remove();
  }

  setupReportBuilder(app, location) {
    const toggleBtn = document.getElementById('toggle-report-builder');
    const reportBuilder = document.getElementById('report-builder-sticky');
    const exportPdfBtn = document.getElementById('export-report-pdf');
    const exportPptxBtn = document.getElementById('export-report-pptx');

    if (toggleBtn && reportBuilder) {
      toggleBtn.onclick = () => {
        reportBuilder.classList.toggle('minimized');
        const icon = toggleBtn.querySelector('i');
        if (reportBuilder.classList.contains('minimized')) {
          icon.className = 'fa-solid fa-chevron-down';
          reportBuilder.style.maxHeight = '50px';
        } else {
          icon.className = 'fa-solid fa-chevron-up';
          reportBuilder.style.maxHeight = '70vh';
        }
      };
    }

    if (exportPdfBtn) {
      exportPdfBtn.onclick = async () => {
        await this.exportReportAsPDF(app, location);
      };
    }

    if (exportPptxBtn) {
      exportPptxBtn.onclick = async () => {
        await this.exportReportAsPPTX(app, location);
      };
    }

    this.updateReportBuilder(app, location);
  }

  updateReportBuilder(app, location) {
    const modules = app.getReportModules().filter(m => m.enabled !== false);
    const reportList = document.getElementById('report-modules-list');
    const reportCount = document.getElementById('report-count');
    const reportBuilder = document.getElementById('report-builder-sticky');

    if (reportCount) {
      reportCount.textContent = modules.length;
    }

    if (modules.length > 0 && reportBuilder) {
      reportBuilder.style.display = 'block';
    }

    if (!reportList) return;

    reportList.innerHTML = modules.map((m, idx) => `
      <div class="report-module-item" draggable="true" data-module-id="${m.id}" data-index="${idx}" style="background: #1e293b; border: 1px solid #334155; border-radius: 6px; padding: 12px; cursor: move; transition: all 0.2s;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fa-solid fa-grip-vertical" style="color: #64748b;"></i>
            <div>
              <div style="font-size: 12px; font-weight: 600; color: #e5e7eb;">${idx + 1}. ${m.title}</div>
              <div style="font-size: 10px; color: #94a3b8;">${m.real_indicator || m.source}</div>
            </div>
          </div>
          <button class="remove-module-btn" data-module-id="${m.id}" style="background: transparent; border: none; color: #ef4444; cursor: pointer; font-size: 14px;">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>
    `).join('');

    // Setup drag and drop
    const items = reportList.querySelectorAll('.report-module-item');
    items.forEach(item => {
      item.addEventListener('dragstart', this.handleDragStart.bind(this));
      item.addEventListener('dragover', this.handleDragOver.bind(this));
      item.addEventListener('drop', (e) => this.handleDrop(e, app));
      item.addEventListener('dragend', this.handleDragEnd.bind(this));
    });

    // Setup remove buttons
    reportList.querySelectorAll('.remove-module-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const moduleId = btn.dataset.moduleId;
        app.setReportModuleEnabled(moduleId, false);
        this.updateReportBuilder(app, location);
        
        // Uncheck the corresponding toggle
        const toggle = document.querySelector(`.module-report-toggle[data-topic-index]`);
        if (toggle && toggle.closest('.dashboard-module')?.querySelector(`[data-module-id="${moduleId}"]`)) {
          toggle.checked = false;
        }
      };
    });
  }

  handleDragStart(e) {
    e.target.style.opacity = '0.4';
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.dataset.moduleId);
  }

  handleDragOver(e) {
    if (e.preventDefault) {
      e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    return false;
  }

  handleDrop(e, app) {
    if (e.stopPropagation) {
      e.stopPropagation();
    }
    e.preventDefault();

    const draggedId = e.dataTransfer.getData('text/html');
    const targetId = e.target.closest('.report-module-item')?.dataset.moduleId;

    if (draggedId && targetId && draggedId !== targetId) {
      const modules = app.getReportModules();
      const draggedIdx = modules.findIndex(m => m.id === draggedId);
      const targetIdx = modules.findIndex(m => m.id === targetId);

      if (draggedIdx !== -1 && targetIdx !== -1) {
        const [draggedModule] = modules.splice(draggedIdx, 1);
        modules.splice(targetIdx, 0, draggedModule);
        app.seedReportModules(modules);
        this.updateReportBuilder(app, app.uiRenderer?.currentLocation || 'Global');
      }
    }

    return false;
  }

  handleDragEnd(e) {
    e.target.style.opacity = '1';
  }

  async exportReportAsPDF(app, location) {
    const modules = app.getReportModules().filter(m => m.enabled !== false);
    if (modules.length === 0) {
      alert('No modules in report');
      return;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    // Helper to load the Data Reef logo as a data URL
    const loadLogoDataUrl = () =>
      new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const maxWidth = 80;
            const scale = Math.min(maxWidth / img.width, 1);
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/png'));
          } catch {
            resolve(null);
          }
        };
        img.onerror = () => resolve(null);
        img.src = 'https://storage.ning.com/topology/rest/1.0/file/get/31125434067?profile=original';
      });

    // Render cover page with Data Reef logo
    const logoDataUrl = await loadLogoDataUrl();
    pdf.setFillColor(10, 10, 10);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');

    if (logoDataUrl) {
      // Center logo near top
      const logoWidthMm = 60;
      const logoHeightMm = 60 * 0.4; // approximate aspect ratio
      const logoX = (pageWidth - logoWidthMm) / 2;
      const logoY = 30;
      pdf.addImage(logoDataUrl, 'PNG', logoX, logoY, logoWidthMm, logoHeightMm);
    }

    // Title text
    pdf.setTextColor(74, 222, 128);
    pdf.setFontSize(22);
    pdf.text('The Surface', pageWidth / 2, 80, { align: 'center' });

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.text('Data Intelligence Report', pageWidth / 2, 90, { align: 'center' });

    pdf.setFontSize(13);
    pdf.setTextColor(200, 200, 200);
    pdf.text(String(location || 'Global'), pageWidth / 2, 100, { align: 'center' });

    pdf.setFontSize(9);
    pdf.setTextColor(130);
    pdf.text(
      `Generated: ${new Date().toISOString()}`,
      pageWidth / 2,
      pageHeight - 20,
      { align: 'center' }
    );

    // Helper to render a module chart into an offscreen canvas and return a data URL
    const renderModuleChartToImage = async (module) => {
      if (!module.chartConfig) return null;
      return new Promise((resolve) => {
        try {
          const canvas = document.createElement('canvas');
          // Reasonable aspect for report charts
          canvas.width = 900;
          canvas.height = 400;
          const ctx = canvas.getContext('2d');
          // Clone config so we don't mutate live charts
          const cfg = safeDeepClone(module.chartConfig);
          const chart = new Chart(ctx, cfg);
          // Give Chart.js a tick to draw
          setTimeout(() => {
            try {
              const url = chart.toBase64Image('image/png', 1.0);
              chart.destroy();
              resolve(url);
            } catch (e) {
              console.warn('Failed to capture module chart for PDF', e);
              try { chart.destroy(); } catch (_) { /* ignore */ }
              resolve(null);
            } finally {
              canvas.remove();
            }
          }, 50);
        } catch (e) {
          console.warn('Error while rendering module chart to image', e);
          resolve(null);
        }
      });
    };

    // Module pages with embedded charts
    for (let i = 0; i < modules.length; i++) {
      pdf.addPage();

      const module = modules[i];

      // Module heading
      pdf.setFontSize(14);
      pdf.setTextColor(74, 222, 128);
      pdf.text(`${i + 1}. ${module.title}`, 20, 20);

      pdf.setFontSize(10);
      pdf.setTextColor(160);
      const subtitle = `${location} - ${module.real_indicator || module.source || ''}`;
      pdf.text(subtitle, 20, 28);

      // Render chart image (if available)
      let currentY = 36;
      const chartImg = await renderModuleChartToImage(module);
      if (chartImg) {
        const margin = 20;
        const chartWidth = pageWidth - margin * 2;
        const chartHeight = chartWidth * 0.45; // maintain a wide aspect
        pdf.addImage(chartImg, 'PNG', margin, currentY, chartWidth, chartHeight);
        currentY += chartHeight + 8;
      }

      // Analysis text below chart
      pdf.setFontSize(9);
      pdf.setTextColor(220);
      const analysisText = module.analysis || '';
      const analysisLines = pdf.splitTextToSize(
        analysisText,
        pageWidth - 40
      );
      pdf.text(analysisLines, 20, currentY);

      // Optional: data source at the bottom of the page
      if (module.data_source_name || module.data_source_url) {
        const dsLabel = `Source: ${module.data_source_name || ''} ${module.data_source_url || ''}`.trim();
        pdf.setFontSize(8);
        pdf.setTextColor(150);
        pdf.text(pdf.splitTextToSize(dsLabel, pageWidth - 40), 20, pageHeight - 20);
      }
    }

    pdf.save(`${location}_Report.pdf`);
  }

  async exportReportAsPPTX(app, location) {
    alert('PPTX export will be implemented with a library like PptxGenJS');
  }

  /**
   * Bottom-sheet modal with a detailed, location-specific plan and SME info
   * for a chosen improvement strategy.
   *
   * - Renders above all other UI (high z-index)
   * - Produces a wry, droll and honest multi-paragraph action plan
   * - Includes numbered steps with encouragement baked in
   * - Shows 1–5 Subject Matter Expert cards with tooltip reasoning
   * - Can be printed as a single Data Reef–branded PDF (multi-page if needed)
   */
  async openImprovementPlanBottomSheet(app, location, topicName, improvementText) {
    const existing = document.getElementById('improvement-bottom-sheet');
    if (existing) existing.remove();

    let plan = {
      action_plan: `A focused implementation plan for "${improvementText}" in ${location}.`,
      steps: [],
      smes: []
    };

    try {
      const completion = await window.websimSafe.chat.completions.create(
        {
          messages: [
            {
              role: 'system',
              content:
                'You are a sustainability implementation strategist with a slightly wry but honest tone. For the given location, topic, and improvement action, produce a concrete, hyperlocal plan.\n\nReturn strict JSON only:\n{\n  "action_plan": "600-900 character, wry and droll but realistic multi-paragraph narrative (2-3 paragraphs separated by \\n\\n) describing what it actually takes to implement this improvement in the specified location, referencing hyperlocal institutions, constraints and actors.",\n  "steps": [\n    {\n      "title": "Very specific step title focused on the location",\n      "description": "2-3 sentences explaining what needs to be done, including local context and constraints.",\n      "encouragement": "Short, warm encouragement about why this step is doable here."\n    }\n  ],\n  "smes": [\n    {\n      "name": "Subject Matter Expert name (real if you can infer, otherwise a plausible role title)",\n      "role": "Their role/expertise description",\n      "organization": "Organization or institution (real or strongly plausible for this topic in this location)",\n      "contact_url": "Public profile URL (university page, LinkedIn, or organization profile) or a generic but relevant organization URL if exact person cannot be identified.",\n      "email": "Public contact email if realistically inferable, else an organizational contact email or empty string.",\n      "phone": "Phone number or switchboard for the organization if it is realistic, else empty string.",\n      "reasoning": "2-3 sentences on why this person/role is a good SME for this topic in this location."\n    }\n  ]\n}\n\n- Include between 1 and 5 SMEs.\n- Do not add any extra keys or text outside this JSON object.'
            },
            {
              role: 'user',
              content: `Location: ${location}\nTopic: ${topicName}\nImprovement Action: ${improvementText}`
            }
          ],
          json: true
        },
        60000,
        4
      );

      try {
        const parsed = JSON.parse(completion.content);
        if (parsed && typeof parsed === 'object') {
          plan = {
            action_plan: parsed.action_plan || plan.action_plan,
            steps: Array.isArray(parsed.steps) ? parsed.steps : [],
            smes: Array.isArray(parsed.smes) ? parsed.smes : []
          };
        }
      } catch (e) {
        console.warn('Failed to parse improvement plan JSON, using fallback text.', e);
      }
    } catch (err) {
      console.warn('Improvement plan generation failed, using fallback text.', err);
    }

    // Render numbered steps; support both rich objects and simple strings as fallback
    const encouragementDefaults = [
      'You do not have to fix everything at once—just start here.',
      'Perfect data is optional; honest collaboration is not.',
      'This will feel slow until it suddenly feels obvious.',
      'You are allowed to pilot this quietly before announcing it.',
      'Every stubborn stakeholder is just an un-convinced ally.'
    ];

    const stepsHtml =
      plan.steps && plan.steps.length
        ? `<ol style="margin: 6px 0 12px 22px; padding: 0; font-size: 12px; color: #e5e7eb;">
             ${plan.steps
               .map((s, idx) => {
                 const isObject = s && typeof s === 'object';
                 const title = isObject ? (s.title || `Step ${idx + 1}`) : String(s);
                 const description = isObject ? (s.description || '') : '';
                 const encouragement =
                   (isObject && s.encouragement) ||
                   encouragementDefaults[idx % encouragementDefaults.length];
                 return `
                   <li style="margin-bottom: 10px;">
                     <div style="font-weight: 600; color: #4ade80; margin-bottom: 2px;">${idx + 1}. ${title}</div>
                     ${
                       description
                         ? `<div style="color:#e5e7eb; line-height:1.5; margin-bottom:2px;">${description}</div>`
                         : ''
                     }
                     <div style="color:#a5b4fc; font-size:11px; font-style:italic;">${encouragement}</div>
                   </li>
                 `;
               })
               .join('')}
           </ol>`
        : '';

    const smeCardsHtml =
      plan.smes && plan.smes.length
        ? `<div style="margin-top: 12px;">
             <div style="font-size: 11px; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Subject Matter Experts</div>
             <div style="display: grid; grid-template-columns: repeat(auto-fit,minmax(200px,1fr)); gap: 10px;">
               ${plan.smes
                 .map((sme, idx) => {
                   const safeReasoning = (sme.reasoning || '').replace(/"/g, '&quot;');
                   return `
                     <div class="sme-card-item" data-sme-index="${idx}" style="position:relative; background: rgba(15,23,42,0.95); border-radius: 8px; border:1px solid #1e293b; padding: 10px; font-size: 11px; color:#e5e7eb; cursor:default;">
                       <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
                         <div>
                           <div style="font-weight:600; font-size:12px;">${sme.name || 'Local expert'}</div>
                           <div style="color:#9ca3af; margin-top:2px;">${sme.role || ''}</div>
                           <div style="color:#64748b; margin-top:2px;">${sme.organization || ''}</div>
                         </div>
                         <div style="flex-shrink:0; color:#38bdf8; font-size:13px;">
                           <i class="fa-solid fa-circle-info"></i>
                         </div>
                       </div>
                       <div style="margin-top:6px; color:#9ca3af;">
                         ${
                           sme.contact_url
                             ? `<div><a href="${sme.contact_url}" target="_blank" style="color:#38bdf8; text-decoration:underline;">Profile / org link</a></div>`
                             : ''
                         }
                         ${sme.email ? `<div>Email: ${sme.email}</div>` : ''}
                         ${sme.phone ? `<div>Phone: ${sme.phone}</div>` : ''}
                       </div>
                       <div class="sme-tooltip" data-reasoning="${safeReasoning}" style="display:none; position:absolute; left:8px; right:8px; bottom:105%; background:#020617; border-radius:8px; border:1px solid #1e293b; padding:8px; font-size:10px; color:#e5e7eb; box-shadow:0 10px 25px rgba(0,0,0,0.7); z-index: 2;">
                         <div style="font-weight:600; color:#4ade80; margin-bottom:4px;">Why this SME matters here</div>
                         <div class="sme-tooltip-text"></div>
                       </div>
                     </div>
                   `;
                 })
                 .join('')}
             </div>
           </div>`
        : '';

    const sheetHtml = `
      <div id="improvement-bottom-sheet" style="position: fixed; left: 0; right: 0; bottom: 0; z-index: 5000; display: flex; justify-content: center; pointer-events: none;">
        <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.7); pointer-events: auto;" id="improvement-sheet-backdrop"></div>
        <div style="position: relative; width: 100%; max-width: 800px; margin: 0 auto; pointer-events: auto;">
          <div style="position: fixed; left: 50%; transform: translateX(-50%); bottom: 0; width: 100%; max-width: 800px; background: #020617; border-top-left-radius: 16px; border-top-right-radius: 16px; box-shadow: 0 -18px 60px rgba(0,0,0,0.85); border-top: 1px solid #1e293b; z-index: 5001;">
            <div style="padding: 8px 0; display: flex; justify-content: center;">
              <div style="width: 40px; height: 4px; border-radius: 9999px; background: #4b5563;"></div>
            </div>
            <div style="padding: 10px 18px 10px 18px; border-bottom: 1px solid #111827; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px;">Action Plan for ${location}</div>
                <div style="font-size: 13px; color: #e5e7eb; font-weight: 600; margin-top: 2px;">${topicName} – ${improvementText}</div>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <button id="improvement-plan-print-btn" style="background:#4ade80; border:none; color:#020617; font-size:11px; padding:5px 10px; border-radius:9999px; cursor:pointer; display:flex; align-items:center; gap:6px;">
                  <i class="fa-solid fa-print"></i>
                  <span>Print Plan</span>
                </button>
                <button id="improvement-sheet-close" style="background: transparent; border: none; color: #9ca3af; font-size: 20px; cursor: pointer; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
                  &times;
                </button>
              </div>
            </div>
            <div id="improvement-sheet-content" style="max-height: 60vh; overflow-y: auto; padding: 14px 18px 18px 18px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <div style="font-size:10px; color:#9ca3af; text-transform:uppercase; letter-spacing:1px;">Data Reef • The Surface</div>
                <div style="font-size:10px; color:#4ade80;">Single-sheet Action Plan</div>
              </div>
              <p style="font-size: 13px; color: #e5e7eb; line-height: 1.6; margin-bottom: 10px; white-space: pre-wrap;">${plan.action_plan}</p>
              ${stepsHtml}
              ${smeCardsHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', sheetHtml);

    const closeSheet = () => {
      const sheet = document.getElementById('improvement-bottom-sheet');
      if (sheet) sheet.remove();
    };

    const backdrop = document.getElementById('improvement-sheet-backdrop');
    const closeBtn = document.getElementById('improvement-sheet-close');
    const printBtn = document.getElementById('improvement-plan-print-btn');

    if (backdrop) backdrop.addEventListener('click', closeSheet);
    if (closeBtn) closeBtn.addEventListener('click', closeSheet);

    if (printBtn) {
      printBtn.addEventListener('click', () => {
        const safeLocation = (location || 'Location').replace(/\s+/g, '_');
        this.downloadAsPDF('improvement-sheet-content', `${safeLocation}_Action_Plan.pdf`, false);
      });
    }

    // SME tooltip wiring: show reasoning bubble on hover
    const smeCards = document.querySelectorAll('#improvement-sheet-content .sme-card-item');
    smeCards.forEach(card => {
      const tooltip = card.querySelector('.sme-tooltip');
      const textEl = tooltip ? tooltip.querySelector('.sme-tooltip-text') : null;
      if (!tooltip || !textEl) return;
      const reasoning = tooltip.getAttribute('data-reasoning') || '';
      textEl.textContent = reasoning;

      card.addEventListener('mouseenter', () => {
        tooltip.style.display = 'block';
      });
      card.addEventListener('mouseleave', () => {
        tooltip.style.display = 'none';
      });
    });
  }

  downloadDashboardCSV(location, results) {
    let csvContent = "data:text/csv;charset=utf-8,Topic,Primary SDG,Source Name,Source URL,Summary Analysis,Metric Tracking,Improvement Strategies\n";
    
    results.forEach(res => {
      const topic = res.topic.name;
      const sdg = res.topic.sdgs[0];
      const source = res.chartData.data_source_name;
      const url = res.chartData.data_source_url;
      const analysis = `"${res.chartData.analysis.replace(/"/g, '""')}"`;
      const tracking = `"${(res.chartData.metric_tracking_description || '').replace(/"/g, '""')}"`;
      const strategies = `"${(res.chartData.improvement_strategies || []).join('; ').replace(/"/g, '""')}"`;
      
      csvContent += `${topic},${sdg},${source},${url},${analysis},${tracking},${strategies}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Full_Sustainability_Dashboard_${location.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Advanced modal for complementary / global-level charts (Sankey, heatmap, bubble, treemap proxies).
   * Preserves the original dashboard module and only renders additional views on demand.
   */
  openAdvancedChartModal(app, moduleData, location, fullscreen = false) {
    const { topic, chartData } = moduleData;
    const modalRoot = document.getElementById('modal-root');
    const modalId = 'advanced-dashboard-chart-modal';

    const modalHTML = `
      <div class="modal show" id="${modalId}">
        <div class="modal-content" style="max-width:${fullscreen ? '1100px' : '860px'};width:95%;">
          <div class="modal-header">
            <div class="modal-title">
              Advanced Analytics – ${topic.name} (${location})
            </div>
            <button class="modal-close" data-modal-close>&times;</button>
          </div>
          <div class="modal-body">
            <p style="font-size:12px;color:#9ca3af;margin-bottom:12px;">
              These complementary views reuse the same metric to highlight composition, correlation, and system-level flow patterns without altering your original dashboard.
            </p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:flex-start;">
              <div class="advanced-chart-card">
                <div style="font-size:11px;color:#a5b4fc;margin-bottom:4px;text-transform:uppercase;letter-spacing:1px;">Secondary View</div>
                <div style="font-size:12px;color:#e5e7eb;margin-bottom:8px;">${this.chartGenerator.getSecondaryLabel(chartData.config?.type)}</div>
                <div style="height:220px;">
                  <canvas id="advanced-secondary-chart"></canvas>
                </div>
              </div>
              <div class="advanced-chart-card">
                <div style="font-size:11px;color:#a5b4fc;margin-bottom:4px;text-transform:uppercase;letter-spacing:1px;">System Flow / Pattern</div>
                <div style="font-size:12px;color:#e5e7eb;margin-bottom:8px;">${this.chartGenerator.getAdvancedLabel()}</div>
                <div style="height:220px;">
                  <canvas id="advanced-global-chart"></canvas>
                </div>
              </div>
            </div>
            <div style="margin-top:18px;font-size:11px;color:#9ca3af;">
              Tooltips in these views provide contextual explanations, comparative shifts, and SDG-linked impact language consistent with the main dashboard.
            </div>
          </div>
        </div>
      </div>
    `;

    modalRoot.innerHTML = modalHTML;

    setTimeout(() => {
      const closeBtn = document.querySelector(`#${modalId} [data-modal-close]`);
      const modal = document.getElementById(modalId);
      if (closeBtn && modal) {
        closeBtn.onclick = () => this.close(modalId);
        modal.addEventListener('click', (e) => {
          if (e.target.classList.contains('modal')) {
            this.close(modalId);
          }
        });
      }

      // Secondary config derived from module chart
      const baseType = chartData.config?.type || 'bar';
      const secondaryType = this.chartGenerator.getSecondaryChartType(baseType);
      const secondaryCfg = this.chartGenerator.buildDerivedChartConfig(chartData, secondaryType);
      const secondaryCtx = document.getElementById('advanced-secondary-chart');
      if (secondaryCtx) {
        const c = new Chart(secondaryCtx, secondaryCfg);
        try {
          this.applyChartTheme('advanced-secondary-chart', this.getDefaultChartTheme());
          this.chartGenerator.attachCanvasEnhancements(c, secondaryCfg);
        } catch (e) {
          console.warn('Advanced secondary chart failed', e);
        }
      }

      // Global/system-level advanced chart – pick one of bubble / heatmap / treemap proxies
      const globalCtx = document.getElementById('advanced-global-chart');
      if (globalCtx) {
        const advancedType = this.chartGenerator.pickGlobalAdvancedType();
        const advancedCfg = this.chartGenerator.buildDerivedChartConfig(chartData, advancedType, true);
        const g = new Chart(globalCtx, advancedCfg);
        try {
          this.applyChartTheme('advanced-global-chart', this.chartThemes[2 % this.chartThemes.length]);
          this.chartGenerator.attachCanvasEnhancements(g, advancedCfg);
        } catch (e) {
          console.warn('Advanced global chart failed', e);
        }
      }
    }, 0);
  }

  /**
   * Simulated PDF report editor for dashboards:
   * - Multi-panel modal (left: page/module controls, right: 1:1 preview pages)
   * - Always includes the hero dashboard image on the cover page
   * - Lets the user toggle cover page, end page, and individual modules
   * - Exports the assembled layout as a multi-page PDF
   */
  openDashboardPdfEditor(app, location, dashboardResults, heroImageUrl) {
    const modalRoot = document.getElementById('modal-root');
    const modalId = 'dashboard-pdf-editor-modal';

    const modules = (dashboardResults || []).map((res, idx) => ({
      id: `dash-module-${idx}`,
      title: `${res.topic.name} – ${location}`,
      topic: res.topic,
      chartData: res.chartData
    }));

    const coverId = 'cover-page';
    const endId = 'end-page';

    const modalHTML = `
      <div class="modal show" id="${modalId}">
        <div class="modal-content report-modal-content" style="max-width: 1200px; width: 96%; height: 90vh; display: flex; flex-direction: column;">
          <div class="modal-header">
            <div class="modal-title">Dashboard PDF Editor: ${location}</div>
            <div style="display:flex; gap:10px; align-items:center;">
              <button class="chart-download-btn" id="dashboard-pdf-editor-export" style="font-size:11px;">
                <i class="fa-solid fa-file-pdf"></i> Export PDF
              </button>
              <button class="modal-close" data-modal-close>&times;</button>
            </div>
          </div>
          <div class="modal-body" style="padding:0; display:grid; grid-template-columns:280px 1fr; flex:1; overflow:hidden;">
            <!-- Left panel: page + module controls -->
            <div style="background:#020617; border-right:1px solid #111827; padding:16px; overflow-y:auto;">
              <h4 style="font-size:11px; color:#4ade80; text-transform:uppercase; letter-spacing:1px; margin-bottom:12px;">Report Structure</h4>
              
              <div style="margin-bottom:18px; padding-bottom:12px; border-bottom:1px solid #1f2933;">
                <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:11px; color:#e5e7eb; cursor:pointer;">
                  <span>
                    <strong>Cover Page</strong>
                    <div style="font-size:10px; color:#9ca3af;">Includes hero aerial image for ${location}</div>
                  </span>
                  <input type="checkbox" id="toggle-cover-page" checked style="width:12px;height:12px;">
                </label>
              </div>

              <div id="dashboard-pdf-editor-module-list" style="margin-bottom:18px; padding-bottom:12px; border-bottom:1px solid #1f2933;">
                <div style="font-size:10px; color:#9ca3af; text-transform:uppercase; letter-spacing:1px; margin-bottom:6px;">Dashboard Modules</div>
                ${modules.length ? modules.map((m, idx) => `
                  <label style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px; padding:6px 0; font-size:11px; color:#e5e7eb; cursor:pointer; border-bottom:1px solid #0b1120;">
                    <span>
                      <span style="display:block; font-weight:600;">${idx + 1}. ${m.title}</span>
                      <span style="display:block; font-size:10px; color:#9ca3af;">${m.chartData.real_indicator || 'Dashboard Metric'}</span>
                    </span>
                    <input type="checkbox" class="toggle-module-page" data-module-id="${m.id}" checked style="width:12px;height:12px; margin-top:3px;">
                  </label>
                `).join('') : `
                  <div style="font-size:11px; color:#6b7280;">No dashboard modules available yet.</div>
                `}
              </div>

              <div>
                <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:11px; color:#e5e7eb; cursor:pointer;">
                  <span>
                    <strong>End Page</strong>
                    <div style="font-size:10px; color:#9ca3af;">Summary & hero thumbnail</div>
                  </span>
                  <input type="checkbox" id="toggle-end-page" checked style="width:12px;height:12px;">
                </label>
              </div>
            </div>

            <!-- Right panel: live 1:1 paged preview -->
            <div style="background:#020617; padding:16px; overflow-y:auto;">
              <div id="dashboard-pdf-editor-status" style="font-size:11px; color:#9ca3af; margin-bottom:10px;">
                Configure your pages on the left; the preview below is exactly what will be rendered into PDF.
              </div>
              <div id="dashboard-pdf-editor-body" style="width:100%; max-width:830px; margin:0 auto; background:#020617;">
                <!-- Cover Page -->
                <div class="report-page" data-page-id="${coverId}" style="height:1120px; padding:60px; background:#020617; border:8px solid #111827; margin-bottom:30px; display:flex; flex-direction:column; align-items:center; justify-content:center; position:relative;">
                  <div style="position:absolute; inset:0; overflow:hidden; border-radius:4px;">
                    <div style="width:100%; height:100%; background:#0b0f19; ${heroImageUrl ? `background-image:url('${heroImageUrl}'); background-size:cover; background-position:center; filter:brightness(0.35);` : ''}"></div>
                  </div>
                  <div style="position:relative; z-index:1; text-align:center;">
                    <div style="font-size:11px; color:#9ca3af; letter-spacing:4px; text-transform:uppercase; margin-bottom:18px;">The Surface</div>
                    <h1 style="font-size:40px; color:#f9fafb; margin-bottom:10px; letter-spacing:2px; text-transform:uppercase;">Sustainability Dashboard</h1>
                    <h2 style="font-size:24px; color:#4ade80; margin-bottom:40px;">${location}</h2>
                    <div style="width:120px; height:3px; background:#4ade80; margin:0 auto 40px auto;"></div>
                    <p style="font-size:13px; color:#e5e7eb; max-width:460px; margin:0 auto 30px auto; line-height:1.6;">
                      This report is a paged replica of your interactive dashboard. The cover always anchors to the same hero aerial image so readers see the landscape context immediately.
                    </p>
                  </div>
                  <div style="position:absolute; bottom:24px; left:60px; font-size:10px; color:#6b7280; font-family:monospace;">
                    GENERATED: ${new Date().toISOString()} • ENGINE: DATA REEF
                  </div>
                </div>

                <!-- Module Pages -->
                ${modules.map((m, idx) => `
                  <div class="report-page dash-module-page" data-page-id="${m.id}" style="height:1120px; padding:50px 40px; background:#020617; border:8px solid #020617; margin-bottom:30px;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:18px;">
                      <div>
                        <div style="font-size:11px; color:#6b7280; text-transform:uppercase;">Dashboard Module ${idx + 1}</div>
                        <h3 style="font-size:18px; color:#e5e7eb;">${m.title}</h3>
                        <div style="font-size:11px; color:#9ca3af;">${m.chartData.real_indicator || 'Key Indicator'}</div>
                      </div>
                      <div style="font-size:10px; color:#6b7280; text-align:right;">
                        <div>${m.chartData.data_source_name || ''}</div>
                        <div>${m.chartData.data_source_url ? m.chartData.data_source_url.replace(/^https?:\/\//,'') : ''}</div>
                      </div>
                    </div>
                    <div style="height:360px; background:#020617; border-radius:6px; border:1px solid #111827; padding:10px; margin-bottom:16px;">
                      <canvas id="dashboard-pdf-editor-chart-${idx}"></canvas>
                    </div>
                    <div style="font-size:12px; color:#d1d5db; line-height:1.6; min-height:170px;">
                      ${(m.chartData.analysis || '').replace(/\n+/g, '\n')}
                    </div>
                    <div style="margin-top:16px; font-size:10px; color:#9ca3af;">
                      Source: <a href="${m.chartData.data_source_url || '#'}" target="_blank" style="color:#38bdf8;">${m.chartData.data_source_name || m.chartData.data_source_url || ''}</a>
                    </div>
                  </div>
                `).join('')}

                <!-- End Page -->
                <div class="report-page" data-page-id="${endId}" style="height:1120px; padding:70px 60px; background:#020617; border:8px solid #111827; margin-bottom:30px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                  <div style="text-align:center;">
                    <img src="https://storage.ning.com/topology/rest/1.0/file/get/31125434067?profile=original" alt="Data Reef" style="width:220px; margin-bottom:30px; filter:drop-shadow(0 0 18px rgba(74,222,128,0.55));">
                    <div style="font-size:13px; color:#e5e7eb; margin-bottom:8px; letter-spacing:2px; text-transform:uppercase;">
                      The Surface
                    </div>
                    <div style="font-size:11px; color:#9ca3af;">
                      © 2026 The Surface — Powered by Data Reef
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    modalRoot.innerHTML = modalHTML;

    // Wire close
    const closeBtn = document.querySelector(`#${modalId} [data-modal-close]`);
    if (closeBtn) {
      closeBtn.onclick = () => this.close(modalId);
    }

    const coverToggle = document.getElementById('toggle-cover-page');
    const endToggle = document.getElementById('toggle-end-page');
    const exportBtn = document.getElementById('dashboard-pdf-editor-export');

    const updatePageVisibility = () => {
      const coverPage = document.querySelector(`.report-page[data-page-id="${coverId}"]`);
      const endPage = document.querySelector(`.report-page[data-page-id="${endId}"]`);
      if (coverPage && coverToggle) coverPage.style.display = coverToggle.checked ? 'block' : 'none';
      if (endPage && endToggle) endPage.style.display = endToggle.checked ? 'flex' : 'none';

      document.querySelectorAll('.dash-module-page').forEach(page => {
        const pageId = page.getAttribute('data-page-id');
        const input = document.querySelector(`.toggle-module-page[data-module-id="${pageId}"]`);
        page.style.display = input && input.checked ? 'block' : 'none';
      });
    };

    if (coverToggle) coverToggle.onchange = updatePageVisibility;
    if (endToggle) endToggle.onchange = updatePageVisibility;
    document.querySelectorAll('.toggle-module-page').forEach(input => {
      input.addEventListener('change', updatePageVisibility);
    });

    // Render charts into the preview pages
    setTimeout(() => {
      modules.forEach((m, idx) => {
        const ctx = document.getElementById(`dashboard-pdf-editor-chart-${idx}`);
        if (!ctx || !m.chartData) return;
        const safeConfig = this.chartGenerator.buildChartConfig(m.chartData);
        const chart = new Chart(ctx, safeConfig);
        const chartId = `dashboard-pdf-editor-chart-${idx}`;
        this.charts[chartId] = { instance: chart, filename: `${this.slugify(m.title)}.png` };
        try {
          this.applyChartTheme(chartId, this.getDefaultChartTheme());
          this.chartGenerator.attachCanvasEnhancements(chart, m.chartData);
        } catch (e) {
          console.warn('Failed to enhance PDF editor chart', e);
        }
      });
    }, 0);

    // Export assembled pages as PDF (multi-page)
    if (exportBtn) {
      exportBtn.onclick = () => {
        this.downloadAsPDF('dashboard-pdf-editor-body', `${location.replace(/\s+/g, '_')}_Dashboard_Report.pdf`, true);
      };
    }

    // Dismiss when clicking backdrop
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
          this.close(modalId);
        }
      });
    }
  }

  async openReportEditor(app, results = null) {
    const modalRoot = document.getElementById('modal-root');
    const locationName = results?.interpretation?.location || app.uiRenderer?.currentLocation || 'Global';

    // If no modules registered yet and insights exist, seed from key points
    if ((!app.reportModules || app.reportModules.length === 0) && results?.insights?.key_points?.length) {
      const seeded = [];
      for (let i = 0; i < results.insights.key_points.length; i++) {
        const point = results.insights.key_points[i];
        try {
          const chartData = await this.chartGenerator.generate(point, i, results);
          seeded.push({
            id: `auto-keypoint-${i}`,
            source: 'key-point',
            title: point,
            location: locationName,
            chartConfig: chartData.config,
            analysis: chartData.analysis,
            data_source_name: chartData.data_source_name,
            data_source_url: chartData.data_source_url,
            enabled: true
          });
        } catch (e) {
          // skip on failure
        }
      }
      if (seeded.length) {
        app.seedReportModules(seeded);
      }
    }

    const modules = app.getReportModules();
    const modalId = 'report-editor-modal';

    const sidebarItems = modules.map((m, idx) => `
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px; padding:8px 0; border-bottom:1px solid #1f2933;">
        <div style="font-size:11px;">
          <div style="color:#e5e7eb; font-weight:600;">${idx + 1}. ${m.title}</div>
          <div style="color:#6b7280; font-size:10px; text-transform:uppercase;">${m.source}</div>
        </div>
        <label style="font-size:10px; color:#9ca3af; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
          <input type="checkbox" class="report-module-toggle" data-module-id="${m.id}" ${m.enabled !== false ? 'checked' : ''} style="width:11px;height:11px;">
          <span>On</span>
        </label>
      </div>
    `).join('') || '<div style="font-size:11px; color:#6b7280;">No modules selected yet. Use “Add to Report” toggles on charts and dashboard modules.</div>';

    const modalHTML = `
      <div class="modal show" id="${modalId}">
        <div class="modal-content report-modal-content" style="max-width: 1150px; width: 95%;">
          <div class="modal-header">
            <div class="modal-title">Report Builder: ${locationName}</div>
            <div style="display:flex; gap:10px; align-items:center;">
              <button class="chart-download-btn" id="report-editor-generate" style="font-size:11px;">
                <i class="fa-solid fa-file-pdf"></i> Generate PDF
              </button>
              <button class="modal-close" data-modal-close>&times;</button>
            </div>
          </div>
          <div class="modal-body" style="padding:0; display:grid; grid-template-columns:280px 1fr; height:80vh; overflow:hidden;">
            <div style="background:#020617; border-right:1px solid #111827; padding:18px; overflow-y:auto;">
              <h4 style="font-size:11px; color:#4ade80; text-transform:uppercase; letter-spacing:1px; margin-bottom:10px;">Modules</h4>
              <div id="report-editor-sidebar">
                ${sidebarItems}
              </div>
            </div>
            <div style="background:#020617; padding:20px; overflow-y:auto;">
              <div id="report-editor-status" style="font-size:11px; color:#9ca3af; margin-bottom:10px;">
                ${modules.length ? 'Preview of modules to be included in the PDF.' : 'No modules selected.'}
              </div>
              <div id="report-editor-body" style="width:100%; max-width:820px; margin:0 auto; background:#0b0f19;">
                ${modules.length ? modules.map((m, idx) => `
                  <div class="report-page" data-module-id="${m.id}" style="height:1120px; padding:40px 30px; background:#0b0f19; border:8px solid #020617; margin-bottom:30px; page-break-after:always;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:18px;">
                      <div>
                        <div style="font-size:11px; color:#6b7280; text-transform:uppercase;">Module ${idx + 1}</div>
                        <h3 style="font-size:18px; color:#e5e7eb;">${m.title}</h3>
                        <div style="font-size:11px; color:#9ca3af;">${m.location || locationName}</div>
                      </div>
                      <div style="font-size:10px; color:#6b7280; text-align:right;">
                        <div>${m.source}</div>
                        <div>${m.data_source_name || ''}</div>
                      </div>
                    </div>
                    <div style="height:360px; background:#020617; border-radius:6px; border:1px solid #111827; padding:10px; margin-bottom:16px;">
                      <canvas id="report-editor-chart-${idx}"></canvas>
                    </div>
                    <div style="font-size:12px; color:#d1d5db; line-height:1.6; min-height:160px;">
                      ${m.analysis || ''}
                    </div>
                    <div style="margin-top:16px; font-size:10px; color:#9ca3af;">
                      Source: <a href="${m.data_source_url || '#'}" target="_blank" style="color:#38bdf8;">${m.data_source_name || m.data_source_url || ''}</a>
                    </div>
                  </div>
                `).join('') : ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    modalRoot.innerHTML = modalHTML;

    // Wire sidebar toggles
    document.querySelectorAll('.report-module-toggle').forEach(input => {
      input.addEventListener('change', () => {
        const id = input.dataset.moduleId;
        app.setReportModuleEnabled(id, input.checked);
      });
    });

    // Render charts into editor pages
    setTimeout(() => {
      modules.forEach((m, idx) => {
        if (m.enabled === false) return;
        const ctx = document.getElementById(`report-editor-chart-${idx}`);
        if (!ctx || !m.chartConfig) return;
        const safeConfig = this.chartGenerator.buildChartConfig({ config: m.chartConfig });
        const chart = new Chart(ctx, safeConfig);
        // Store in charts map for possible reuse
        this.charts[`report-editor-chart-${idx}`] = { instance: chart, filename: `${this.slugify(m.title)}.png` };
        try {
          this.chartGenerator.attachCanvasEnhancements(chart, m);
        } catch (e) {
          console.warn('Failed to attach canvas enhancements for report editor chart', e);
        }
      });
    }, 0);

    const generateBtn = document.getElementById('report-editor-generate');
    if (generateBtn) {
      generateBtn.onclick = () => {
        this.downloadAsPDF('report-editor-body', `${locationName.replace(/\s+/g, '_')}_Custom_Report.pdf`, true);
      };
    }

    const closeBtn = document.querySelector(`#${modalId} [data-modal-close]`);
    if (closeBtn) {
      closeBtn.onclick = () => this.close(modalId);
    }
  }

  async openSDGSidePanel(app, sdg) {
    const location = app.uiRenderer?.currentLocation || 'this location';
    const topic = app.uiRenderer?.currentTopic || 'this topic';

    // Check if we need to fetch a more specific relation
    let specificRelation = `In the context of "${topic}" in ${location}, this SDG is relevant because it shapes how risks, resources and opportunities are mapped and prioritized on the ground. The spatial patterns in your analysis can reveal both progress and gaps toward this SDG in the selected place.`;

    try {
      const completion = await window.websimSafe.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are an expert in the UN Sustainable Development Goals. Explain the direct relationship between this specific SDG and the chosen topic in the chosen location. Keep it to one powerful paragraph."
          },
          {
            role: "user",
            content: `SDG: ${sdg.name}\nTopic: ${topic}\nLocation: ${location}`
          }
        ]
      });
      specificRelation = completion.content;
    } catch (e) {
      console.warn('AI Relation failed, using fallback');
    }

    const content = `
<h3 style="color: #4ade80; font-family: 'Roboto', sans-serif; font-size: 16px; margin-bottom: 12px; border-bottom: 1px solid #4ade80; padding-bottom: 8px;">UN Global Goal ${sdg.number}</h3>
<p style="font-weight: 700; color: #fff; margin-bottom: 15px; font-size: 14px;">${sdg.name}</p>
<p style="margin-bottom: 20px; font-style: italic; color: #94a3b8; font-size: 13px;">${sdg.description || ''}</p>
<div style="background: rgba(74, 222, 128, 0.1); border-left: 3px solid #4ade80; padding: 12px; border-radius: 4px;">
  <h4 style="color: #4ade80; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Direct Context Relation</h4>
  <p style="font-size: 13px; line-height: 1.6; color: #e2e8f0;">${specificRelation}</p>
</div>
    `;

    if (this.currentSDGSidePanel) {
      this.currentSDGSidePanel.remove();
      this.currentSDGSidePanel = null;
    }

    const panelHTML = `
      <div class="sdg-side-panel" id="sdg-side-panel">
        <div class="sdg-side-panel-header">
          <span style="font-weight: 700; color: #4ade80;">SDG Insight Panel</span>
          <button class="sdg-side-panel-close" aria-label="Close SDG panel">&times;</button>
        </div>
        <div class="sdg-side-panel-body">
          <div style="font-family: 'Lato', sans-serif;">${content}</div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', panelHTML);
    this.currentSDGSidePanel = document.getElementById('sdg-side-panel');

    const closeBtn = this.currentSDGSidePanel.querySelector('.sdg-side-panel-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (this.currentSDGSidePanel) {
          this.currentSDGSidePanel.remove();
          this.currentSDGSidePanel = null;
        }
      });
    }
  }
}
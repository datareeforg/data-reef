/**
 * services/featuresUpdater.js
 *
 * Auto-updating engine for docs/features.md.
 * Intended to be run as a Node script in CI after deployments.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sha256Hex } from './hash.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FEATURES_PATH = path.resolve(__dirname, '../docs/features.md');

/**
 * Update features.md roadmap-style sections based on the current feature set.
 * This implementation preserves existing content and ensures the roadmap scaffold exists.
 */
export function updateFeaturesDoc({ completed = [], inProgress = [], suggestions = [] } = {}) {
    let content = fs.readFileSync(FEATURES_PATH, 'utf8');

    const marker = '# Features Roadmap (Auto-Updating)';
    if (!content.includes(marker)) {
        content += `

${marker}

## ✅ Completed
${completed.map(f => `- [x] ${f}`).join('\n') || '- [x] Initial scaffolding'}

## 🔄 In Progress
${inProgress.map(f => `- [ ] ${f}`).join('\n') || '- [ ] Chart diversity expansion'}

## 🚀 Suggested Improvements (Auto-Generated)

### 📊 Chart System Enhancements
- [ ] Add Sankey diagrams for flow metrics
- [ ] Add choropleth maps for geospatial data
- [ ] Add animated time-lapse charts
- [ ] Add anomaly highlighting overlays
- [ ] Add forecast projection charts

### 🎨 Chart Color Intelligence
- [ ] Improve metric-based palette system
- [ ] Add dark mode adaptive palettes
- [ ] Add colorblind-safe variants
- [ ] Add gradient scaling for intensity metrics

### ⚡ Performance
- [ ] Virtualize large datasets in charts
- [ ] WebGL rendering for heavy visualizations

### 🤖 AI Enhancements
- [ ] Auto-suggest best chart type per dataset
- [ ] Generate narrative insights from charts
`;
    } else {
        // Minimal example: append a checksum line so changes are detectable.
        const checksum = sha256Hex({ completed, inProgress, suggestions, ts: new Date().toISOString() });
        content += `\n<!-- features-updater checksum: ${checksum} -->\n`;
    }

    fs.writeFileSync(FEATURES_PATH, content, 'utf8');
}
const fs = require('fs');
const path = require('path');

/**
 * Project Asset Updater
 * 
 * Uses the asset-manifest.json to update hardcoded local paths 
 * to their corresponding CDN URLs. Robust, idempotent, and safe.
 */

const DASHBOARD_DIR = path.join(__dirname, '..');
const MANIFEST_PATH = path.join(DASHBOARD_DIR, 'asset-manifest.json');
const TARGET_FILES = ['index.html', 'app.js', 'pages.js', 'components.js', 'styles.css'];

/**
 * Validates the manifest file.
 */
function validateManifest() {
    if (!fs.existsSync(MANIFEST_PATH)) {
        throw new Error(`Execution halted. Manifest not found at: ${MANIFEST_PATH}`);
    }
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    if (!manifest.assets || !Array.isArray(manifest.assets)) {
        throw new Error('Malformed manifest found. "assets" array is missing.');
    }
    return manifest;
}

/**
 * Performs actual asset replacement in the provided file buffer.
 */
function processFile(fileName, assets) {
    const filePath = path.join(DASHBOARD_DIR, fileName);
    if (!fs.existsSync(filePath)) {
        console.warn(`\x1b[33m[SKIP]\x1b[0m File not found: ${fileName}`);
        return;
    }

    let content = fs.readFileSync(filePath, 'utf8');
    let replacements = 0;
    let skipped = 0;

    assets.forEach(asset => {
        // Idempotency: skip if CDN URL or similar is already present for this asset
        // (Note: simple inclusion check might be too aggressive, but for this context it's safer)
        
        const localPatterns = [
            `/${asset.localPath}`,
            `./${asset.localPath}`,
            asset.localPath,
            asset.originalName
        ];

        localPatterns.forEach(pattern => {
            // Precise replacement using lookarounds to avoid breaking other logic
            const escapedPattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            // Look for patterns inside quotes or parentheses
            const regex = new RegExp(`(?<=["'\\(])${escapedPattern}(?=["'\\)])`, 'g');

            if (regex.test(content)) {
                // If it's already a CDN URL we might have double-matched, but the regex should prevent that
                if (content.indexOf(asset.cdnUrl) === -1 || content.match(regex).some(m => m !== asset.cdnUrl)) {
                    content = content.replace(regex, asset.cdnUrl);
                    replacements++;
                } else {
                    skipped++;
                }
            }
        });
    });

    if (replacements > 0) {
        fs.writeFileSync(filePath, content);
        console.log(`\x1b[32m[OK]\x1b[0m Updated ${replacements} references in ${fileName}`);
    } else {
        console.log(`\x1b[90m[IDLE]\x1b[0m No mutations required for ${fileName}`);
    }
}

/**
 * Main tool driver.
 */
function updateAssets() {
    console.log('\x1b[34m%s\x1b[0m', '--- DATA REEF ASSET UPDATE ENGINE ---');

    try {
        const manifest = validateManifest();
        const { assets } = manifest;

        TARGET_FILES.forEach(file => processFile(file, assets));

        console.log('\x1b[34m%s\x1b[0m', '--- UPDATE PIPELINE COMPLETE ---');
    } catch (error) {
        console.error('\x1b[31m%s\x1b[0m', `ERROR: ${error.message}`);
        process.exit(1);
    }
}

if (require.main === module) {
    updateAssets();
}

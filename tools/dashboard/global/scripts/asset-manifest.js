const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/**
 * Asset Manifest & Migration Utility for Data Reef
 * 
 * This script scans the global dashboard directory for static assets,
 * calculates their SHA-256 integrity hashes, and generates a manifest
 * for CDN migration.
 */

const DASHBOARD_DIR = path.join(__dirname, '..');
const ASSET_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.svg', '.mp4', '.woff2', '.css', '.js'];
const CDN_BASE_URL = 'https://cdn.datareef.org/assets';

/**
 * Safely stringifies an object even if it contains circular references.
 */
function safeStringify(obj, space = 2) {
    const seen = new WeakSet();
    return JSON.stringify(obj, (key, value) => {
        if (typeof value === 'object' && value !== null) {
            if (seen.has(value)) return '[Circular]';
            seen.add(value);
        }
        return value;
    }, space);
}

/**
 * Validates the existence and accessibility of the target directory.
 */
function validateDirectory(dir) {
    if (!fs.existsSync(dir)) {
        throw new Error(`Directory does not exist: ${dir}`);
    }
    const stat = fs.statSync(dir);
    if (!stat.isDirectory()) {
        throw new Error(`Path is not a directory: ${dir}`);
    }
}

/**
 * Calculates SHA-256 hash for a file buffer.
 */
function getFileHash(filePath) {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        const hashSum = crypto.createHash('sha256');
        hashSum.update(fileBuffer);
        return hashSum.digest('hex');
    } catch (error) {
        throw new Error(`Failed to calculate hash for ${filePath}: ${error.message}`);
    }
}

/**
 * Recursively scans for assets and builds metadata.
 */
function scanAssets(dir, baseDir = dir) {
    const results = [];
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        // Exclude systemic folders
        if (stat.isDirectory()) {
            if (!['node_modules', '.git', 'scripts'].includes(file)) {
                results.push(...scanAssets(filePath, baseDir));
            }
        } else {
            const ext = path.extname(file).toLowerCase();
            if (ASSET_EXTENSIONS.includes(ext)) {
                const relativePath = path.relative(baseDir, filePath);
                const hash = getFileHash(filePath);
                const size = stat.size;
                
                results.push({
                    localPath: relativePath,
                    originalName: file,
                    extension: ext,
                    sizeBytes: size,
                    hash: hash,
                    cdnUrl: `${CDN_BASE_URL}/${hash}${ext}`,
                    integrity: `sha256-${Buffer.from(hash, 'hex').toString('base64')}`
                });
            }
        }
    }
    return results;
}

/**
 * Main entry point for manifest generation.
 */
function generateManifest() {
    console.log('\x1b[36m%s\x1b[0m', '--- DATA REEF ASSET MANIFEST PIPELINE ---');
    console.log(`Scan Root: ${DASHBOARD_DIR}`);

    try {
        validateDirectory(DASHBOARD_DIR);
        const assets = scanAssets(DASHBOARD_DIR);
        
        const manifest = {
            metadata: {
                projectName: 'Data Reef - Global Dashboard',
                generatedAt: new Date().toISOString(),
                generator: 'AssetPipeline/v1.1',
                assetCount: assets.length,
                totalSizeBytes: assets.reduce((sum, a) => sum + a.sizeBytes, 0)
            },
            assets: assets
        };

        const manifestPath = path.join(DASHBOARD_DIR, 'asset-manifest.json');
        fs.writeFileSync(manifestPath, safeStringify(manifest, 4));

        console.log('\x1b[32m%s\x1b[0m', `✓ Successfully cataloged ${assets.length} assets.`);
        console.log(`Manifest Path: ${manifestPath}`);
        
        return manifest;
    } catch (error) {
        console.error('\x1b[31m%s\x1b[0m', `CRITICAL ERROR: ${error.message}`);
        process.exit(1);
    }
}

// Run if called directly
if (require.main === module) {
    generateManifest();
}

module.exports = { generateManifest };

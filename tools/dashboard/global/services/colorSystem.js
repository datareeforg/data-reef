/**
 * services/colorSystem.js
 *
 * Metric-based color system ensuring consistent, accessible palettes across charts.
 * Supports:
 *  - metric-type palettes
 *  - dark/light variants
 *  - colorblind-safe variants
 */

const basePalettes = {
    economic: {
        primary: 'rgba(37, 99, 235, 0.9)',      // blue-600
        secondary: 'rgba(79, 70, 229, 0.7)',    // indigo-600
        accent: 'rgba(59, 130, 246, 0.2)'
    },
    environmental: {
        primary: 'rgba(16, 185, 129, 0.95)',    // emerald-500
        secondary: 'rgba(45, 212, 191, 0.7)',   // teal-400
        accent: 'rgba(52, 211, 153, 0.25)'
    },
    social: {
        primary: 'rgba(249, 115, 22, 0.95)',    // orange-500
        secondary: 'rgba(245, 158, 11, 0.8)',   // amber-500
        accent: 'rgba(251, 191, 36, 0.3)'
    },
    infrastructure: {
        primary: 'rgba(147, 51, 234, 0.9)',     // purple-600
        secondary: 'rgba(107, 114, 128, 0.9)',  // gray-600
        accent: 'rgba(156, 163, 175, 0.3)'
    },
    risk: {
        primary: 'rgba(220, 38, 38, 0.95)',     // red-600
        secondary: 'rgba(248, 113, 113, 0.8)',  // red-400
        accent: 'rgba(254, 202, 202, 0.3)'
    },
    generic: {
        primary: 'rgba(148, 163, 184, 0.9)',    // slate-400
        secondary: 'rgba(100, 116, 139, 0.9)',  // slate-500
        accent: 'rgba(148, 163, 184, 0.3)'
    }
};

// Simple colorblind-safe adjustments (avoid red/green collisions, increase contrast)
const colorblindPalettes = {
    economic: {
        primary: 'rgba(56, 189, 248, 0.95)',    // sky-400
        secondary: 'rgba(59, 130, 246, 0.8)',   // blue-500
        accent: 'rgba(56, 189, 248, 0.25)'
    },
    environmental: {
        primary: 'rgba(45, 212, 191, 0.95)',    // teal-400
        secondary: 'rgba(14, 165, 233, 0.85)',  // sky-500
        accent: 'rgba(45, 212, 191, 0.25)'
    },
    social: {
        primary: 'rgba(251, 146, 60, 0.95)',    // orange-400
        secondary: 'rgba(250, 204, 21, 0.85)',  // yellow-400
        accent: 'rgba(251, 191, 36, 0.35)'
    },
    infrastructure: {
        primary: 'rgba(168, 85, 247, 0.9)',     // purple-500
        secondary: 'rgba(148, 163, 184, 0.9)',  // slate-400
        accent: 'rgba(148, 163, 184, 0.35)'
    },
    risk: {
        primary: 'rgba(248, 150, 30, 0.95)',    // orange-ish to avoid pure red-green issues
        secondary: 'rgba(249, 115, 22, 0.85)',
        accent: 'rgba(248, 171, 80, 0.35)'
    },
    generic: {
        primary: 'rgba(148, 163, 184, 0.95)',
        secondary: 'rgba(107, 114, 128, 0.9)',
        accent: 'rgba(148, 163, 184, 0.35)'
    }
};

/**
 * Adjust alpha for dark / light variants.
 */
function adjustForMode(palette, mode = 'dark') {
    if (mode === 'light') {
        const transform = v => v.replace(/0\.\d+\)/g, '0.8)');
        return {
            primary: transform(palette.primary),
            secondary: transform(palette.secondary),
            accent: transform(palette.accent)
        };
    }
    return palette;
}

/**
 * Metric type: 'economic' | 'environmental' | 'social' | 'infrastructure' | 'risk' | 'generic'
 * options: { mode?: 'dark'|'light', colorblindSafe?: boolean }
 */
export function getMetricPalette(metricType = 'generic', options = {}) {
    const type = basePalettes[metricType] ? metricType : 'generic';
    const base = options.colorblindSafe
        ? (colorblindPalettes[type] || colorblindPalettes.generic)
        : (basePalettes[type] || basePalettes.generic);
    return adjustForMode(base, options.mode || 'dark');
}

/**
 * Convenience helper for callers that want a specific variant.
 */
export function getMetricPaletteVariant(metricType = 'generic', variant = 'default') {
    if (variant === 'colorblind') {
        return getMetricPalette(metricType, { colorblindSafe: true, mode: 'dark' });
    }
    if (variant === 'light') {
        return getMetricPalette(metricType, { colorblindSafe: false, mode: 'light' });
    }
    return getMetricPalette(metricType, { colorblindSafe: false, mode: 'dark' });
}
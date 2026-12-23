/*
 Utility exports: downloadCSV and buildPdfReport
 These are extracted from app.js and adapted to import intelligenceData.
*/

import { intelligenceData } from './data.js';

/**
 * Safely stringifies an object even if it contains circular references.
 * Handles DOM nodes, functions, Maps, Sets, and providing fallback for unexpected types.
 */
export function safeStringify(obj, space = 2) {
    const seen = new WeakSet();

    try {
        return JSON.stringify(obj, (key, value) => {
            // Handle Map
            if (value instanceof Map) {
                return Object.fromEntries(value.entries());
            }

            // Handle Set
            if (value instanceof Set) {
                return Array.from(value.values());
            }

            // Skip DOM nodes
            if (typeof Node !== 'undefined' && value instanceof Node) {
                return '[DOM Node]';
            }

            // Skip functions
            if (typeof value === 'function') {
                return `[Function: ${value.name || 'anonymous'}]`;
            }

            // Handle circular refs
            if (typeof value === 'object' && value !== null) {
                if (seen.has(value)) {
                    return '[Circular]';
                }
                seen.add(value);
            }

            return value;
        }, space);
    } catch (err) {
        console.warn('safeStringify failed:', err);
        return '[Unserializable Object]';
    }
}

// Minimal SHA-256 implementation (sync, browser-safe) adapted from public domain reference
function sha256(ascii) {
    function rightRotate(value, amount) {
        return (value >>> amount) | (value << (32 - amount));
    }

    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';

    const words = [];
    const asciiBitLength = ascii.length * 8;

    const hash = sha256.h || [];
    const k = sha256.k || [];
    let primeCounter = k.length;

    if (hash.length === 0) {
        let candidate = 2;
        while (primeCounter < 64) {
            let isPrime = true;
            for (let factor = 2; factor * factor <= candidate; factor++) {
                if (candidate % factor === 0) {
                    isPrime = false;
                    break;
                }
            }
            if (isPrime) {
                hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
                k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
                primeCounter++;
            }
            candidate++;
        }
        sha256.h = hash;
        sha256.k = k;
    }

    ascii += '\x80';
    while ((ascii.length * 8) % 512 !== 448) {
        ascii += '\x00';
    }

    for (let i = 0; i < ascii.length; i++) {
        const j = ascii.charCodeAt(i);
        if (j >> 8) return; // ASCII only
        words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }

    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length;) {
        const w = words.slice(j, (j += 16));
        const oldHash = hash.slice(0);

        for (let i = 16; i < 64; i++) {
            const a = w[i - 15];
            const b = w[i - 2];
            w[i] =
                ((rightRotate(a, 7) ^ rightRotate(a, 18) ^ (a >>> 3)) +
                    (w[i - 7] | 0) +
                    (rightRotate(b, 17) ^ rightRotate(b, 19) ^ (b >>> 10)) +
                    (w[i - 16] | 0)) |
                0;
        }

        for (let i = 0; i < 64; i++) {
            const w15 = hash[0];
            const w2 = hash[1];
            const w3 = hash[2];
            const w4 = hash[3];
            const w5 = hash[4];
            const w6 = hash[5];
            const w7 = hash[6];
            const w8 = hash[7];

            const t1 =
                (w8 +
                    (rightRotate(w5, 6) ^ rightRotate(w5, 11) ^ rightRotate(w5, 25)) +
                    ((w5 & w6) ^ (~w5 & w7)) +
                    k[i] +
                    w[i]) |
                0;
            const t2 =
                ((rightRotate(w15, 2) ^ rightRotate(w15, 13) ^ rightRotate(w15, 22)) +
                    ((w15 & w2) ^ (w15 & w3) ^ (w2 & w3))) |
                0;

            hash[7] = w7;
            hash[6] = w6;
            hash[5] = w5;
            hash[4] = (w4 + t1) | 0;
            hash[3] = w3;
            hash[2] = w2;
            hash[1] = w15;
            hash[0] = (t1 + t2) | 0;
        }

        for (let i = 0; i < 8; i++) {
            hash[i] = (hash[i] + oldHash[i]) | 0;
        }
    }

    for (let i = 0; i < 8; i++) {
        for (let j = 3; j + 1; j--) {
            const b = (hash[i] >> (j * 8)) & 255;
            result += (b < 16 ? '0' : '') + b.toString(16);
        }
    }
    return result;
}

/*
  downloadCSV(data, filename)
  Accepts a dataset array to export so callers can provide the currently selected country's data.
  Includes a provenance metadata header with hash and confidence summary.
*/
export const downloadCSV = (data = null, filename = 'intelligence_data.csv') => {
    if (!data) data = intelligenceData;
    if (!data || data.length === 0) {
        alert('No data available to export.');
        return;
    }
    const keys = Object.keys(data[0]);
    const rows = data.map(row => keys.map(k => {
        let v = row[k];
        if (v === null || v === undefined) {
            v = '';
        } else if (typeof v === 'object') {
            v = safeStringify(v);
        } else {
            v = String(v);
        }
        v = v.replace(/"/g, '""');
        return `"${v}"`;
    }).join(','));
    const coreCsv = [keys.join(','), ...rows].join('\n');

    // Compute provenance metadata
    const exported_at = new Date().toISOString();
    const distinctSources = new Set(data.map(r => r.source).filter(Boolean));
    const source_count = distinctSources.size;

    const scoreMap = { High: 1.0, Medium: 0.7, Low: 0.4 };
    const scores = data
        .map(r => scoreMap[r.confidenceScore] ?? null)
        .filter(v => typeof v === 'number');
    const confidence_score = scores.length
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : null;

    const hash = sha256(coreCsv);

    const metadata = {
        exported_at,
        row_count: data.length,
        source_count,
        confidence_score,
        hash
    };

    // Prepend metadata as a commented JSON header line for compatibility.
    const csv = `# metadata: ${safeStringify(metadata)}\n${coreCsv}`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
};

export const buildPdfReport = async () => {
    try {
        const { default: html2canvas } = await import('html2canvas');
        const { jsPDF } = await import('jspdf');

        // capture the main content area (print-friendly wrapper)
        const target = document.querySelector('main') || document.body;
        // temporarily expand content so everything is visible for capture (non-scrolling)
        const originalOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'visible';

        const canvas = await html2canvas(target, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: null
        });

        document.documentElement.style.overflow = originalOverflow;

        const imgData = canvas.toDataURL('image/jpeg', 0.92);
        const pdf = new jsPDF({
            unit: 'mm',
            format: 'a4',
            compress: true
        });

        // Calculate image size to fit A4 while preserving aspect
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = pageWidth;
        const imgHeight = (canvas.height * pageWidth) / canvas.width;

        let position = 0;
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);

        // If content overflows one page, add new pages iteratively
        let remainingHeight = imgHeight - pageHeight;
        let srcY = pageHeight * (canvas.width / pageWidth);

        while (remainingHeight > -1) {
            // create a new canvas slice for the next page
            const sliceCanvas = document.createElement('canvas');
            const sliceCtx = sliceCanvas.getContext('2d');
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = Math.min(canvas.height - Math.round(srcY), Math.round((pageHeight * canvas.width) / pageWidth));

            sliceCtx.drawImage(canvas, 0, Math.round(srcY), canvas.width, sliceCanvas.height, 0, 0, canvas.width, sliceCanvas.height);
            const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.92);
            pdf.addPage();
            pdf.addImage(sliceData, 'JPEG', 0, 0, imgWidth, (sliceCanvas.height * pageWidth) / canvas.width);

            srcY += sliceCanvas.height;
            remainingHeight -= pageHeight;
        }

        pdf.save('Guam_Sustainability_Report.pdf');
    } catch (err) {
        console.error('PDF build failed', err);
        alert('Failed to build PDF. Open console for details.');
    }
};
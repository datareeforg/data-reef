/**
 * services/pdfGenerator.js
 *
 * Server-side PDF generator wrapper using Puppeteer.
 * This is intended to be used in a Cloud Function (Node) or server container.
 * Accepts HTML + assets or a route to render and returns a Buffer (PDF).
 *
 * NOTE: Puppeteer requires Chrome binaries on the host. In Firebase Functions, use chrome-aws-lambda or puppeteer-core with the correct binary.
 */

import puppeteer from 'puppeteer';

export async function renderPdfFromUrl(url, options = {}) {
    const browser = await puppeteer.launch({
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        headless: true,
    });
    try {
        const page = await browser.newPage();
        await page.setViewport({ width: options.width || 1200, height: options.height || 800 });
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
        const pdfBuffer = await page.pdf({
            format: options.format || 'A4',
            printBackground: true,
            margin: options.margin || { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' }
        });
        return pdfBuffer;
    } finally {
        await browser.close();
    }
}
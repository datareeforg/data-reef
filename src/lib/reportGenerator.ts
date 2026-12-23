/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { MetricState } from '../types.ts';
import { summarizeReport } from '../services/aiService.ts';

export async function generateReefReport(
  metrics: MetricState[], 
  reefHealth: number,
  elementId: string = 'root'
) {
  // 1. Get AI Summary
  const summary = await summarizeReport(metrics, reefHealth);

  // 2. Capture Visual State
  const element = document.getElementById(elementId);
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#0a0502'
  });

  const imgData = canvas.toDataURL('image/png');
  
  // 3. Construct PDF
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Header
  pdf.setFillColor(10, 5, 2);
  pdf.rect(0, 0, pageWidth, 40, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(24);
  pdf.text('DATA REEF OBSERVATORY', 10, 20);
  pdf.setFontSize(12);
  pdf.text(`REPORT GENERATED: ${new Date().toLocaleString()}`, 10, 30);

  // Health Score
  pdf.setTextColor(10, 5, 2);
  pdf.setFontSize(16);
  pdf.text(`REEF HEALTH INDEX: ${(reefHealth * 100).toFixed(1)}%`, 10, 55);

  // AI Summary
  pdf.setFontSize(12);
  pdf.text('AI EXECUTIVE SUMMARY', 10, 70);
  const splitSummary = pdf.splitTextToSize(summary, pageWidth - 20);
  pdf.setFontSize(10);
  pdf.text(splitSummary, 10, 80);

  // Visual Context
  const imgWidth = pageWidth - 20;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  pdf.addImage(imgData, 'PNG', 10, 140, imgWidth, imgHeight);

  // Footer
  pdf.setFontSize(8);
  pdf.text('Confidential - Data Reef Ecosystem Intel', 10, pageHeight - 10);

  pdf.save(`DataReef_Report_${Date.now()}.pdf`);
}

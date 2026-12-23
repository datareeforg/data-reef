/**
 * Builds a CSV of exactly what the Dashboard hub is showing: the global overview
 * cards, the selected country's assessment dossier, and the active dossier tab.
 */
import { downloadCsv, slug, CsvCell } from '../../lib/csvExport.ts';

interface OverviewStat { label: string; value: number; trend: string | null; sub: string }

interface ExportContext {
  assessmentDate: string;
  location: string;
  topic: string;
  activeTab: string;
  overview: OverviewStat[];
  countryDetail: any | null;
  historyData: Record<string, string | number>[];
}

const HEADER = ['Section', 'Metric', 'Value', 'Unit', 'Detail', 'Source', 'Snapshot', 'Exported At'];

export function exportDashboardCsv(ctx: ExportContext) {
  const exportedAt = new Date().toISOString();
  const rows: CsvCell[][] = [];
  const push = (section: string, metric: string, value: CsvCell, unit = '', detail = '', source = '') =>
    rows.push([section, metric, value, unit, detail, source, ctx.assessmentDate, exportedAt]);

  push('Filters', 'Location', ctx.location);
  push('Filters', 'Topic', ctx.topic);

  for (const s of ctx.overview) {
    push('Global Overview', s.label, (s.value * 100).toFixed(1), '%', s.trend ? `${s.sub} (trend ${s.trend})` : s.sub, 'Data Reef metric pipeline');
  }

  const d = ctx.countryDetail;
  if (d) {
    const e = d.entry;
    const country = `Country: ${e.name}`;
    const extent = `${e.extentSource} ${e.extentVersion}`;
    push(country, 'Reef Presence', e.reefPresence, '', e.assessmentState, extent);
    push(country, 'Raw RHI', d.rhi, '1-5', '', 'HRI Regional Thresholds v3.2');
    push(country, 'Rescaled RHI', d.rescaled, '0-100', '', 'HRI Regional Thresholds v3.2');
    if (e.coralCover != null) push(country, 'Coral Cover', e.coralCover, '%', '', extent);
    if (e.macroalgae != null) push(country, 'Macroalgae', e.macroalgae, '%', '', extent);
    if (e.herbivoreBiomass != null) push(country, 'Herbivore Biomass', e.herbivoreBiomass, 'g/m²', '', extent);
    if (e.commercialFish != null) push(country, 'Commercial Fish Biomass', e.commercialFish, 'g/m²', '', extent);
    if (e.pressureIndex != null) push(country, 'Pressure Index', e.pressureIndex, '0-100', '', extent);
    if (e.evidenceConfidence) push(country, 'Evidence Confidence', e.evidenceConfidence, '', '', extent);
    for (const [k, v] of Object.entries(d.domains || {})) {
      push(`${country} / Domains`, k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()), v as number, '0-100');
    }

    const tab = `${country} / ${ctx.activeTab}`;
    switch (ctx.activeTab) {
      case 'trends':
        for (const row of ctx.historyData) {
          for (const [series, value] of Object.entries(row)) {
            if (series !== 'name') push(tab, `${series} ${row.name}`, value, '%', '', 'World Bank Open Data');
          }
        }
        break;
      case 'gaps':
        for (const g of d.evidenceGaps || []) push(tab, g.indicator, g.status, '', `Priority: ${g.priority}`);
        break;
      case 'intelligence':
        for (const m of d.intelligence || []) push(tab, m.title, m.verifiedValue, m.unit, `${m.sdg || ''} · ${m.year}`, m.directUrl || m.source);
        break;
      case 'missions':
        for (const m of d.fieldMissions || []) push(tab, m.site, m.status, '', `${m.date} · ${m.vessel} · ${m.lead}`);
        break;
      case 'methods':
        for (const s of d.sources || []) push(tab, s.title, s.version, '', s.date, s.authority);
        break;
    }
  }

  const name = d ? `${slug(d.entry.name)}-${ctx.activeTab}` : 'global';
  downloadCsv(`data-reef-${name}-${ctx.assessmentDate}.csv`, HEADER, rows);
}

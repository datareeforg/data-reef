/**
 * Field journal entries shown by the FieldNotes panel as the reader descends.
 * `section` is the NarrativeSection id; `depth` (0-1) is how far through that
 * section the reader must scroll before the entry is logged.
 */

export interface FieldNote {
  id: string;
  section: string;
  layer: string;       // the Data Reef layer name shown in the panel
  depth: number;
  station: string;     // where/when the observation was logged
  text: string;
}

export const FIELD_RESEARCHER = 'Dr. Elena Vance · Benthic Ecologist';

export const FIELD_NOTES: FieldNote[] = [
  {
    id: 'city-1', section: 'city', layer: 'Urban Production', depth: 0.2,
    station: 'Outfall 3 · 05:50 · ebb tide',
    text: 'The storm drain smells of detergent before it smells of sea. Nitrate strips turn violet in seconds. Every rainfall here becomes a fertiliser delivery to the reef twelve kilometres out.',
  },
  {
    id: 'city-2', section: 'city', layer: 'Urban Production', depth: 0.6,
    station: 'Treatment plant fence line · 07:15',
    text: 'Secondary treatment is running at half capacity again. What the city does not process, the lagoon digests: slowly, and at the expense of the corals.',
  },
  {
    id: 'shoreline-1', section: 'shoreline', layer: 'Shoreline Paradox', depth: 0.2,
    station: 'Mangrove transect M-2 · 09:40',
    text: 'Prop roots thick with trapped silt, exactly as designed. This fringe is doing the filtering the drainage plan forgot to budget for. Where it was cleared for the jetty, the water runs brown straight through.',
  },
  {
    id: 'shoreline-2', section: 'shoreline', layer: 'Shoreline Paradox', depth: 0.6,
    station: 'High-tide wrack line · 11:05',
    text: 'Counted 214 plastic fragments in one quadrat of sand. Half are smaller than a lentil. The beach is an accounting ledger, and the entries are getting smaller and harder to see.',
  },
  {
    id: 'ocean-1', section: 'ocean', layer: 'The Pulse', depth: 0.25,
    station: 'Buoy DR-07 · 13:30 · 29.8 °C',
    text: 'Surface water 1.4 °C above the monthly mean for the ninth straight day. The plankton tow comes up green and slick: a bloom feeding on the same nutrients we tracked leaving the outfall.',
  },
  {
    id: 'ocean-2', section: 'ocean', layer: 'The Pulse', depth: 0.65,
    station: 'Buoy DR-07 · 16:10',
    text: 'pH probe reads 7.94. Small numbers, large consequences: every hundredth of a unit makes it harder for larvae to build their first skeleton.',
  },
  {
    id: 'biodiversity-1', section: 'biodiversity', layer: 'Living Library', depth: 0.3,
    station: 'Fore-reef survey · 10 m · 08:20',
    text: 'Parrotfish counts down by a third since the spring census. Fewer grazers means turf algae win the open space, and the reef loses the room it needs to recover.',
  },
  {
    id: 'reef-1', section: 'reef', layer: 'The Living Reef', depth: 0.2,
    station: 'Patch reef P-4 · 6 m · 09:00',
    text: 'First bleached colonies along the reef crest: pale Acropora tips, polyps still extended and still feeding. They have expelled their algae but not yet given up. We have weeks, not months.',
  },
  {
    id: 'reef-2', section: 'reef', layer: 'The Living Reef', depth: 0.6,
    station: 'Patch reef P-4 · 8 m · 10:30',
    text: 'Calcification tiles show net erosion for the first time. Bioeroders are now removing carbonate faster than the corals deposit it. The reef is, quite literally, shrinking.',
  },
  {
    id: 'echo-1', section: 'echo', layer: 'Human Consequences', depth: 0.15,
    station: 'Fish landing site · 06:30',
    text: 'The morning catch is half what the fishers remember from ten years ago, and the fish are smaller. Nobody here talks about nitrogen or degree-heating weeks. They talk about school fees.',
  },
  {
    id: 'echo-2', section: 'echo', layer: 'Human Consequences', depth: 0.45,
    station: 'Village seawall · 14:00',
    text: 'A healthy reef crest absorbs most of a wave\'s energy before it reaches shore. With the crest flattened, storm swell now overtops the wall twice a season. The concrete is being asked to do the reef\'s job, and failing.',
  },
  {
    id: 'echo-3', section: 'echo', layer: 'Human Consequences', depth: 0.75,
    station: 'Field station · 21:15 · log close',
    text: 'The loop closes here. Runoff from the city reaches the reef, the reef fails to protect the coast, and the coast pays for it in food, income and safety. The data are clear. What the data need now is someone willing to act on them.',
  },
];

/**
 * High-resolution "microscope" sub-views for each Data Reef section illustration.
 * Annotation x/y are percentages of the specimen image.
 * Sections with two specimens pick by click position: left half → first, right half → second.
 */

export interface SpecimenAnnotation {
  x: number;
  y: number;
  label: string;
  note: string;
}

export interface Specimen {
  id: string;
  image: string;
  title: string;
  kind: 'Organic' | 'Infrastructure' | 'Mixed';
  magnification: string;
  scale: string;
  annotations: SpecimenAnnotation[];
}

export const SPECIMENS: Record<string, Specimen[]> = {
  city: [
    {
      id: 'city-outfall', image: 'images/microscope/city-outfall.jpg',
      title: 'Storm Drain Outfall', kind: 'Infrastructure', magnification: '×4', scale: '50 cm',
      annotations: [
        { x: 55, y: 50, label: 'Effluent jet', note: 'Untreated runoff leaves the pipe carrying nitrate and phosphate loads after every rainfall.' },
        { x: 66, y: 76, label: 'Surfactant foam', note: 'Detergent residues lower surface tension and carry fine particles out to sea.' },
        { x: 28, y: 32, label: 'Biofilm', note: 'Algal slime thrives on the constant nutrient supply. An early sign of eutrophication.' },
        { x: 30, y: 80, label: 'Turbid plume', note: 'Suspended sediment cuts the light that reaches the reef downstream.' },
      ],
    },
    {
      id: 'city-effluent', image: 'images/microscope/city-effluent.jpg',
      title: 'Wastewater Droplet', kind: 'Organic', magnification: '×400', scale: '50 µm',
      annotations: [
        { x: 42, y: 40, label: 'Organic floc', note: 'Clumped organic matter that consumes oxygen as it decays in the lagoon.' },
        { x: 74, y: 28, label: 'Microbial cell', note: 'Faecal and heterotrophic bacteria, a pathogen pathway for coral disease.' },
        { x: 14, y: 28, label: 'Synthetic microfibre', note: 'Laundry fibres pass straight through secondary treatment.' },
        { x: 62, y: 66, label: 'Gas bubbles', note: 'Anaerobic decomposition releases gases as oxygen runs out.' },
      ],
    },
  ],
  shoreline: [
    {
      id: 'shoreline-roots', image: 'images/microscope/shoreline-roots.jpg',
      title: 'Mangrove Prop Roots', kind: 'Organic', magnification: '×2', scale: '1 m',
      annotations: [
        { x: 50, y: 55, label: 'Prop root lattice', note: 'Slows the current so suspended sediment settles before it reaches the reef.' },
        { x: 62, y: 26, label: 'Oyster & barnacle crust', note: 'Filter feeders strip particles and nutrients from every tide.' },
        { x: 46, y: 84, label: 'Juvenile fish', note: 'A nursery habitat: many reef fish spend their first months here.' },
        { x: 78, y: 92, label: 'Trapped silt', note: 'Up to 80% of incoming sediment is retained in a healthy fringe.' },
      ],
    },
    {
      id: 'shoreline-sand', image: 'images/microscope/shoreline-sand.jpg',
      title: 'Beach Sand Quadrat', kind: 'Mixed', magnification: '×20', scale: '1 mm',
      annotations: [
        { x: 24, y: 22, label: 'Microfibres', note: 'Synthetic threads from textiles and fishing gear, now part of the sediment.' },
        { x: 52, y: 26, label: 'Plastic fragment', note: 'Weathered polymer shards break down further but never disappear.' },
        { x: 74, y: 80, label: 'Foraminifera', note: 'Single-celled shell builders that make much of tropical sand.' },
        { x: 82, y: 34, label: 'Shell fragment', note: 'Carbonate debris from molluscs and coral rubble.' },
      ],
    },
  ],
  ocean: [
    {
      id: 'ocean-bloom', image: 'images/microscope/ocean-bloom.jpg',
      title: 'Phytoplankton Bloom', kind: 'Organic', magnification: '×200', scale: '100 µm',
      annotations: [
        { x: 68, y: 18, label: 'Dinoflagellate', note: 'Some bloom-forming species release toxins harmful to fish and people.' },
        { x: 32, y: 70, label: 'Pennate diatom', note: 'Fast-growing silica cells that respond first to nutrient pulses.' },
        { x: 86, y: 56, label: 'Cyanobacterial filament', note: 'Thrives in warm, nutrient-rich water and smothers reef surfaces.' },
        { x: 50, y: 49, label: 'Bloom nucleus', note: 'Dense aggregations block light and deplete oxygen at night.' },
      ],
    },
  ],
  biodiversity: [
    {
      id: 'biodiversity-grazer', image: 'images/microscope/biodiversity-grazer.jpg',
      title: 'Parrotfish Grazing', kind: 'Organic', magnification: '×3', scale: '5 cm',
      annotations: [
        { x: 50, y: 22, label: 'Fused beak', note: 'Fused teeth scrape algae and bite coral rock, producing sand.' },
        { x: 55, y: 42, label: 'Turf algae', note: 'Unchecked turf blocks coral larvae from settling.' },
        { x: 73, y: 16, label: 'Amphipod', note: 'Tiny grazers also help keep algae in check.' },
        { x: 76, y: 62, label: 'Dead coral substrate', note: 'Open space where recovery can begin, if grazers keep it clear.' },
      ],
    },
  ],
  reef: [
    {
      id: 'reef-polyps', image: 'images/microscope/reef-polyps.jpg',
      title: 'Living Coral Polyp', kind: 'Organic', magnification: '×60', scale: '1 mm',
      annotations: [
        { x: 50, y: 50, label: 'Polyp mouth', note: 'Captures plankton at night, a backup food source when symbionts fail.' },
        { x: 24, y: 28, label: 'Tentacle', note: 'Armed with stinging nematocysts for feeding and defence.' },
        { x: 70, y: 62, label: 'Zooxanthellae', note: 'Symbiotic algae supplying up to 90% of the coral\'s energy, and its colour.' },
        { x: 82, y: 22, label: 'Coenosarc tissue', note: 'Connective tissue linking polyps into a single colony.' },
      ],
    },
    {
      id: 'reef-bleached', image: 'images/microscope/reef-bleached.jpg',
      title: 'Bleached Branch Tip', kind: 'Organic', magnification: '×30', scale: '2 mm',
      annotations: [
        { x: 60, y: 22, label: 'Pale polyp tip', note: 'Heat stress has expelled the symbionts. The tissue is alive but starving.' },
        { x: 56, y: 60, label: 'Exposed skeleton', note: 'White aragonite visible through translucent tissue.' },
        { x: 52, y: 47, label: 'Bioeroder boreholes', note: 'Sponges and worms dissolve the weakened skeleton from within.' },
        { x: 30, y: 52, label: 'Thinning tissue', note: 'Recovery is possible if temperatures fall within weeks.' },
      ],
    },
  ],
  echo: [
    {
      id: 'echo-seawall', image: 'images/microscope/echo-seawall.jpg',
      title: 'Failing Seawall', kind: 'Infrastructure', magnification: '×1', scale: '1 m',
      annotations: [
        { x: 42, y: 28, label: 'Reduced catch', note: 'Fewer, smaller fish as reef habitat declines. Food security follows reef health.' },
        { x: 42, y: 60, label: 'Corroding rebar', note: 'Salt spray and overtopping waves rust the reinforcement and split the concrete.' },
        { x: 80, y: 46, label: 'Structural crack', note: 'Without a reef crest to break swell, wave energy hits the wall directly.' },
        { x: 20, y: 80, label: 'Wave scour', note: 'Undercutting at the toe removes the sand the wall stands on.' },
      ],
    },
  ],
};

export function pickSpecimen(section: string, xFraction: number): Specimen | null {
  const list = SPECIMENS[section];
  if (!list?.length) return null;
  return list.length > 1 && xFraction >= 0.5 ? list[1] : list[0];
}

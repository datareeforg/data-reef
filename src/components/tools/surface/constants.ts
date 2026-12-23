import { Dataset } from '../../../services/surface/types.ts';

export const SURFACE_DATASETS: Dataset[] = [
  {
    id: 'global-elevation',
    name: 'Global Elevation Data',
    type: 'Raster',
    coverage: 'Global',
    tags: ['elevation', 'terrain', 'topography'],
    description: 'High-resolution global elevation data'
  },
  {
    id: 'flood-risk-2025',
    name: 'Flood Risk Assessment 2025',
    type: 'Vector',
    coverage: 'US Coastal Cities',
    tags: ['flood', 'climate', 'risk', 'water'],
    description: 'Climate-adjusted flood risk zones'
  },
  {
    id: 'zoning-austin',
    name: 'Zoning - Austin, TX',
    type: 'Vector',
    coverage: 'Austin, TX',
    tags: ['zoning', 'planning', 'land-use', 'austin'],
    description: 'Current zoning classifications'
  },
  {
    id: 'parcels-phoenix',
    name: 'Tax Parcels - Phoenix, AZ',
    type: 'Vector',
    coverage: 'Phoenix, AZ',
    tags: ['parcels', 'property', 'phoenix', 'tax'],
    description: 'Property parcel boundaries and attributes'
  },
  {
    id: 'rail-network-us',
    name: 'US Rail Network',
    type: 'Vector',
    coverage: 'United States',
    tags: ['rail', 'transit', 'transportation'],
    description: 'Active rail lines and stations'
  },
  {
    id: 'brownfields-national',
    name: 'EPA Brownfield Sites',
    type: 'Point',
    coverage: 'United States',
    tags: ['brownfield', 'contamination', 'epa', 'environmental'],
    description: 'Registered brownfield locations'
  },
  {
    id: 'schools-us',
    name: 'US Schools Database',
    type: 'Point',
    coverage: 'United States',
    tags: ['schools', 'education', 'poi'],
    description: 'Public and private school locations'
  },
  {
    id: 'census-demographics',
    name: 'US Census Demographics',
    type: 'Vector',
    coverage: 'United States',
    tags: ['census', 'demographics', 'population'],
    description: 'Population and demographic data by tract'
  }
];

import { EventData } from '../types/events.ts';

export const NARRATIVE_EVENTS: Record<string, EventData[]> = {
  city: [
    {
      id: 'urban-flux-01',
      title: 'Nutrient Surge',
      description: 'Heavy rainfall in the urban sector has triggered a significant bypass of the primary treatment facility, increasing nitrogen loading by 40%.',
      detailedDescription: 'The combined sewer overflow (CSO) event was triggered by a 50mm rainfall event over 6 hours. This bypasses the secondary treatment stages, releasing untreated municipal wastewater directly into the estuary. The resulting nitrogen spike is expected to trigger localized algal blooms within 48-72 hours.',
      type: 'ecological',
      scrollOffset: [0.2, 0.4],
      relatedMetrics: ['freshwaterWithdrawal', 'urbanWater']
    },
    {
      id: 'policy-01',
      title: 'Zoning Reform',
      description: 'New municipal guidelines mandate permeable surfaces for all new developments, aiming to reduce stormwater runoff by 2030.',
      detailedDescription: 'The "Sponge City" initiative requires all new construction to manage 80% of its own stormwater on-site through rain gardens, permeable pavers, and green roofs. This systemic intervention aims to decouple urban growth from hydrological degradation.',
      type: 'intervention',
      scrollOffset: [0.6, 0.8],
      relatedMetrics: ['urbanWater']
    }
  ],
  shoreline: [
    {
      id: 'mangrove-01',
      title: 'Rhizophora Expansion',
      description: 'Community-led restoration has successfully established 5 hectares of new mangrove forest, creating a vital biological filter.',
      detailedDescription: 'Restoration efforts focused on the intertidal zone, using a mix of Rhizophora and Avicennia species. These forests act as "kidneys" for the reef, trapping terrestrial sediment and processing excess nutrients before they reach the sensitive coral colonies.',
      type: 'transformation',
      scrollOffset: [0.3, 0.5],
      relatedMetrics: ['runoff', 'sedimentation']
    },
    {
      id: 'erosion-01',
      title: 'Coastal Erosion',
      description: 'Sea level rise and increased storm frequency have accelerated shoreline erosion, threatening local infrastructure.',
      detailedDescription: 'The shoreline has retreated by an average of 1.5 meters this year. Without the buffering effect of healthy reefs and mangroves, the energy from wave action is directly impacting the coastal shelf, leading to significant loss of land and habitat.',
      type: 'ecological',
      scrollOffset: [0.7, 0.9],
      relatedMetrics: ['seaLevel', 'stormFrequency']
    }
  ],
  ocean: [
    {
      id: 'heatwave-01',
      title: 'Thermal Anomaly',
      description: 'A localized marine heatwave is currently passing through the sector, with temperatures 2.5°C above the seasonal average.',
      detailedDescription: 'This anomaly is part of a larger regional warming trend. Prolonged exposure to these temperatures (Degree Heating Weeks > 4) is the primary driver of mass coral bleaching events. The current trajectory suggests a high risk of systemic collapse if temperatures do not subside.',
      type: 'ecological',
      scrollOffset: [0.4, 0.6],
      relatedMetrics: ['oceanTemp', 'reefStress']
    },
    {
      id: 'current-01',
      title: 'Upwelling Shift',
      description: 'Changes in deep-water currents are bringing nutrient-rich, cooler water to the surface, temporarily buffering thermal stress.',
      detailedDescription: 'A shift in the subtropical gyre has intensified localized upwelling. While this provides temporary relief from the heatwave, the increased nutrient load can also stimulate macroalgal growth, which competes with corals for space.',
      type: 'transformation',
      scrollOffset: [0.1, 0.3],
      relatedMetrics: ['oceanTemp', 'nutrientLoad']
    },
    {
      id: 'turbidity-01',
      title: 'Ocean Turbidity',
      description: 'Increased particulate matter in the water column is reducing light penetration to the benthic layers.',
      detailedDescription: 'Elevated turbidity levels are primarily driven by terrestrial sediment runoff and localized algal blooms. This reduction in water clarity directly impacts the photosynthetic capacity of coral-hosted zooxanthellae, potentially leading to starvation and increased stress in deeper reef zones.',
      type: 'ecological',
      scrollOffset: [0.7, 0.9],
      relatedMetrics: ['sedimentation', 'lightPenetration', 'algalBloom']
    }
  ],
  biodiversity: [
    {
      id: 'species-01',
      title: 'Apex Predator Return',
      description: 'Acoustic monitoring confirms the return of blacktip reef sharks to the inner lagoon, indicating a recovery in the trophic web.',
      detailedDescription: 'Sharks are vital indicators of reef health. Their return suggests that the intermediate trophic levels—parrotfish, groupers, and snappers—have reached a density capable of supporting apex predators. This top-down control is essential for preventing herbivore overgrazing or outbreaks of coral-eating species.',
      type: 'transformation',
      scrollOffset: [0.5, 0.7],
      relatedMetrics: ['fishBiomass', 'speciesRichness']
    }
  ],
  reef: [
    {
      id: 'bleaching-01',
      title: 'Bleaching Alert',
      description: 'Early signs of thermal stress observed in Acropora colonies. Systemic resilience is being tested by prolonged high irradiance.',
      detailedDescription: 'Symbiotic zooxanthellae are being expelled due to oxidative stress. If the thermal anomaly persists for more than 4 weeks, the bleaching will become irreversible, leading to widespread coral mortality and the eventual collapse of the reef structure.',
      type: 'ecological',
      scrollOffset: [0.2, 0.4],
      relatedMetrics: ['reefStress', 'coralCover']
    },
    {
      id: 'restoration-01',
      title: 'Biorock Deployment',
      description: 'Experimental electrolytic mineral accretion (Biorock) structures have been installed to accelerate coral growth.',
      detailedDescription: 'By passing a low-voltage current through a submerged metal frame, calcium carbonate is precipitated from seawater, creating a substrate that corals can colonize up to 3-5 times faster than natural surfaces. This intervention aims to rebuild structural complexity in degraded zones.',
      type: 'intervention',
      scrollOffset: [0.6, 0.8],
      relatedMetrics: ['coralCover', 'structuralComplexity']
    }
  ]
};

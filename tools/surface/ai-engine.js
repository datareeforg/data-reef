import { safeStringify } from './utils.js';

export class AIEngine {
  constructor() {
    this.datasets = this.initializeDatasets();
  }

  initializeDatasets() {
    return [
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
  }

  async processQuery(query) {
    const results = {
      interpretation: null,
      datasets: [],
      layers: { type: "FeatureCollection", features: [] },
      insights: null
    };

    try {
      // Step 1: Interpret the query
      results.interpretation = await this.interpretQuery(query);
    } catch (e) {
      console.error("Interpretation failed", e);
      results.interpretation = { intent: query, location: "Global", analysis_type: "General Research", geometry_type: "Point" };
    }

    try {
      // Step 2: Match datasets
      results.datasets = await this.matchDatasets(results.interpretation);
    } catch (e) {
      console.error("Dataset matching failed", e);
    }

    try {
      // Step 3: Compose layers
      results.layers = await this.composeLayers(results.interpretation, results.datasets);
    } catch (e) {
      console.error("Layer composition failed", e);
    }

    try {
      // Step 4: Generate insights
      results.insights = await this.generateInsights(query, results);
    } catch (e) {
      console.error("Insights generation failed", e);
      results.insights = { summary: "Analysis complete, but detailed insight summary was unavailable.", key_points: [] };
    }

    return results;
  }

  async enhanceDataset(dataset, interpretation) {
    const systemPrompt = `You are the Dataset Enhancer for MapHat. 
Your goal is to enrich the metadata and provide deeper context for a specific dataset based on a user's mapping query.

Analyze the dataset and return an enhanced JSON object:
{
  "enhanced_description": "A deeper, more technical description of the dataset's relevance to the query.",
  "data_quality_score": number (0-100),
  "methodology_brief": "Short explanation of how this data is typically collected/processed.",
  "potential_correlations": ["list of other data types this might correlate with"],
  "suggested_visualizations": ["list of chart types"]
}`;

    const completion = await window.websimSafe.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { 
          role: "user", 
          content: `Dataset: ${safeStringify(dataset)}\n\nQuery Context: ${safeStringify(interpretation)}` 
        }
      ],
      json: true
    });

    return JSON.parse(completion.content);
  }

  async interpretQuery(query) {
    const systemPrompt = `You are the Map Query Interpreter for MapHat, an AI-native geospatial intelligence platform.

Your role is to convert natural language queries into structured spatial query objects.

Output a JSON object with this exact structure:
{
  "intent": "string describing the user's goal",
  "location": "specific place name or region",
  "analysis_type": "string describing the type of spatial analysis needed",
  "spatial_relationship": "string describing any spatial relationships (near, within, intersecting, etc.)",
  "filters": {
    "distance": "number or null (in meters)",
    "properties": {}
  },
  "required_datasets": ["array of dataset types needed"],
  "geometry_type": "point | line | polygon | raster"
}

Example input: "Show flood risk in Miami"
Example output:
{
  "intent": "Display flood risk zones",
  "location": "Miami, FL",
  "analysis_type": "risk_visualization",
  "spatial_relationship": "within",
  "filters": {
    "distance": null,
    "properties": {}
  },
  "required_datasets": ["flood_risk", "boundaries"],
  "geometry_type": "polygon"
}`;

    const completion = await window.websimSafe.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: query }
      ],
      json: true
    });

    return JSON.parse(completion.content);
  }

  async matchDatasets(interpretation) {
    const systemPrompt = `You are the Dataset Matcher for MapHat.

Given a spatial query interpretation, find the most relevant datasets from the available catalog.

Score each dataset from 0-1 based on:
- Tag relevance to required datasets
- Location/coverage match
- Analysis type compatibility

Return a JSON array of matched datasets, sorted by relevance score (highest first):
[
  {
    "id": "dataset-id",
    "relevance_score": 0.95,
    "reasoning": "why this dataset is relevant"
  }
]

Available datasets:
${safeStringify(this.datasets, null, 2)}`;

    const completion = await window.websimSafe.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: safeStringify(interpretation) }
      ],
      json: true
    });

    const matches = JSON.parse(completion.content);
    
    // Enrich with full dataset info
    return matches.map(match => {
      const dataset = this.datasets.find(ds => ds.id === match.id);
      return {
        ...dataset,
        relevance_score: match.relevance_score,
        reasoning: match.reasoning
      };
    }).slice(0, 4); // Top 4 datasets
  }

  async composeLayers(interpretation, datasets) {
    const systemPrompt = `You are the Layer Composer for MapHat, an advanced geospatial AI system.

Your role is to generate precise, geographically accurate GeoJSON layers based on spatial query interpretations.

CRITICAL COORDINATE ACCURACY REQUIREMENTS:
1. You MUST use accurate real-world coordinates for the specified location
2. For cities/regions, research typical lat/lng ranges:
   - Miami, FL: approximately 25.7617°N, -80.1918°W
   - New York: approximately 40.7128°N, -74.0060°W
   - London: approximately 51.5074°N, -0.1278°W
   - Tokyo: approximately 35.6762°N, 139.6503°E
3. Points should be within the actual geographic bounds of the named location
4. Polygons should represent realistic boundaries
5. NEVER place features in the ocean unless explicitly about ocean/marine topics

Generate a GeoJSON FeatureCollection following this structure:
{
  "type": "FeatureCollection",
  "metadata": {
    "layer_name": "descriptive name",
    "created_by": "layer_composer_agent",
    "analysis_type": "type of analysis performed",
    "coordinate_reference_system": "WGS84",
    "spatial_extent": {
      "min_lat": number,
      "max_lat": number,
      "min_lng": number,
      "max_lng": number
    }
  },
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point | Polygon | LineString",
        "coordinates": [lng, lat] // LONGITUDE FIRST, then LATITUDE
      },
      "properties": {
        "name": "feature name",
        "description": "detailed description of this location and its relevance",
        "data_source": "real URL to credible data source",
        "metrics": {
          // quantitative data relevant to the analysis
        },
        ... additional context
      }
    }
  ]
}

COORDINATE FORMAT: [longitude, latitude] - longitude is FIRST (east-west), latitude is SECOND (north-south)

Create 5-10 representative features with:
- Accurate coordinates within the specified location's bounds
- Realistic spatial distribution
- Meaningful quantitative metrics
- Real data source URLs (World Bank, UN, government open data portals)
- Rich contextual properties`;

    const completion = await window.websimSafe.chat.completions.create({
      messages: [
        { 
          role: "system", 
          content: systemPrompt 
        },
        { 
          role: "user", 
          content: `Query Interpretation:\n${safeStringify(interpretation, null, 2)}\n\nAvailable Datasets:\n${safeStringify(datasets, null, 2)}` 
        }
      ],
      json: true
    });

    return JSON.parse(completion.content);
  }

  async generateInsights(originalQuery, results) {
    const systemPrompt = `You are the Insight Summarizer for MapHat.

Your role is to provide clear, concise, plain-English explanations of map analysis results.

Given the original query and the AI processing results, generate an insight summary that:
- Explains what the map shows in simple terms
- Highlights key data points and patterns
- Provides actionable insights
- Is accessible to non-technical users

Output JSON in this format:
{
  "summary": "2-3 sentence plain-English explanation of the map",
  "key_points": [
    "bullet point insight 1",
    "bullet point insight 2",
    "bullet point insight 3"
  ],
  "data_highlights": {
    "feature_count": number,
    "coverage_area": "description",
    "notable_patterns": "any patterns observed"
  }
}`;

    const completion = await window.websimSafe.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { 
          role: "user", 
          content: `Original Query: "${originalQuery}"\n\nProcessing Results:\n${safeStringify(results, null, 2)}` 
        }
      ],
      json: true
    });

    return JSON.parse(completion.content);
  }
}
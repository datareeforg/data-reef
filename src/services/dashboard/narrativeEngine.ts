export interface NarrativeSnippet {
  title: string;
  subtitle: string;
  narrative: string;
  ecologicalImplication: string;
  policyRecommendation: string;
  methodology: string;
  sourceUrl: string;
  date: string;
  unit: string;
}

class NarrativeEngineClass {
  public getNarrative(metricLabel: string, region: string = 'Global'): NarrativeSnippet {
    const cleanLabel = metricLabel.toLowerCase();

    if (cleanLabel.includes('reef') || cleanLabel.includes('health')) {
      return {
        title: `Reef Health Dynamics in ${region}`,
        subtitle: "Benthic Calcification & Symbiotic Stability",
        narrative: `In the ${region} marine sector, coral reef health is evaluated through multi-spectral benthic imagery and acoustic calcification monitoring. The current trajectory indicates sensitivity to nearshore thermal anomalies and nutrient loading. When structural calcification rates drop below threshold values, branching scleractinian corals experience reduced zooxanthellae retention, manifesting as localized bleaching stress.`,
        ecologicalImplication: "Decline in structural complexity leads to diminished juvenile fish recruitment and accelerated wave-energy erosion along coastal barriers.",
        policyRecommendation: "Enforce strict runoff buffers and deploy sediment retention basins within 5 kilometers of river mouth estuaries.",
        methodology: "Multispectral satellite reflectance calibrated against in-situ SCUBA benthic transect counts.",
        sourceUrl: "https://globalcoralreefmonitoringnetwork.org/data-stream",
        date: "2026-10-07",
        unit: "% Normalized Health Index"
      };
    }

    if (cleanLabel.includes('confidence') || cleanLabel.includes('data')) {
      return {
        title: `Evidentiary Confidence & Telemetry Reliability (${region})`,
        subtitle: "Cross-Validating Algorithmic Inferences with Human Field Audits",
        narrative: `The Data Confidence Index for ${region} aggregates verification timestamps across IoT water quality sensors, satellite turbidity feeds, and human expert annotations. High confidence ratings signify complete audit trails where automated sensor readings are independently corroborated by peer-reviewed field reports.`,
        ecologicalImplication: "Robust evidentiary provenance eliminates institutional amnesia, ensuring long-term policy adjustments are anchored in verified reality.",
        policyRecommendation: "Mandate quarterly cross-audit protocols for all municipal wastewater discharge sensors.",
        methodology: "Bayesian belief network synthesis combining sensor uptime, calibration logs, and expert review scores.",
        sourceUrl: "https://datareef.org/standards/evidence-protocol-v2",
        date: "2026-10-07",
        unit: "Confidence Score (0-1)"
      };
    }

    if (cleanLabel.includes('resilience') || cleanLabel.includes('system')) {
      return {
        title: `Systemic Resilience & Urban-Marine Coupling (${region})`,
        subtitle: "Balancing Anthropogenic Extraction with Ecological Regeneration",
        narrative: `System Resilience in ${region} measures the capacity of the coastal basin to absorb urban runoff shocks without collapsing into an algal-dominated state. Urban growth without adequate permeable stormwater infrastructure places chronic stress on seagrass and coral habitats alike.`,
        ecologicalImplication: "Coupled urban-marine systems require proactive watershed management to prevent nutrient saturation and hypoxic dead zones.",
        policyRecommendation: "Implement a tiered stormwater surcharge on impervious commercial surfaces to fund wetland restoration.",
        methodology: "System dynamics simulation modeling nitrogen flux, hydrological retention, and benthic recovery curves.",
        sourceUrl: "https://unep.org/coastal-resilience-framework",
        date: "2026-10-07",
        unit: "Resilience Index"
      };
    }

    // Default general narrative
    return {
      title: `Environmental Telemetry Analysis: ${metricLabel} (${region})`,
      subtitle: "Multi-Source Sensor Stream & Impact Evaluation",
      narrative: `This metric monitors key ecological and metabolic parameters within the ${region} environmental grid. Continuous telemetry collection allows rapid detection of anomalies, empowering local monitors and researchers to take preemptive corrective action.`,
      ecologicalImplication: "Early anomaly detection prevents cumulative environmental degradation across sensitive littoral zones.",
      policyRecommendation: "Maintain active monitoring schedules and report monthly status updates to the Data Reef Monitorium registry.",
      methodology: "Standardized environmental sensing protocols integrated with automated anomaly detection algorithms.",
      sourceUrl: "https://datareef.org/telemetry/standards",
      date: "2026-10-07",
      unit: "Standardized Units"
    };
  }
}

export const NarrativeEngine = new NarrativeEngineClass();

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LandmarkInfo {
  name: string;
  description: string;
  locationDetails: string;
}

export interface VisionSpec {
  prompt: string;
  landmark: string;
}

/**
 * Researches recognizable landmarks for a given location using Gemini via secure server endpoint.
 */
export async function researchLandmarks(location: string): Promise<LandmarkInfo[]> {
  try {
    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: "gemini-3.5-flash",
        contents: `Identify the top 3 most visually recognizable landmarks or local monuments for ${location}. Return a JSON array of objects with 'name', 'description', and 'locationDetails'.`,
        config: {
          responseMimeType: "application/json"
        }
      })
    });

    if (!res.ok) throw new Error("Landmark request failed");
    const data = await res.json();
    return JSON.parse(data.text?.trim() || '[]');
  } catch (error) {
    console.error("Failed to parse landmarks:", error);
    return [];
  }
}

/**
 * Generates a high-fidelity image prompt (Vision Spec) for a specific landmark via secure server endpoint.
 */
export async function generateVisionSpec(location: string, landmark: string): Promise<VisionSpec> {
  try {
    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: "gemini-3.5-flash",
        contents: `Create a professional cinematic image generation prompt for an ultra-realistic 8k panoramic aerial shot of ${landmark} in ${location}. 
            Focus on: aerial perspective, golden hour lighting, cinematic depth, and high-fidelity textures. shot on Phase One XF. 
            Return the prompt only.`
      })
    });

    if (!res.ok) throw new Error("Vision spec request failed");
    const data = await res.json();

    return {
      prompt: data.text?.trim() || '',
      landmark
    };
  } catch (error) {
    console.error("Failed to generate vision spec:", error);
    return {
      prompt: `Cinematic panoramic aerial shot of ${landmark} in ${location}`,
      landmark
    };
  }
}

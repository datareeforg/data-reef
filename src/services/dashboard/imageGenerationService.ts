/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GeneratedImageResponse {
  imageUrl: string;
  source: 'ai' | 'fallback';
}

/**
 * Generates a high-quality panoramic image using Gemini via secure server endpoint.
 */
export async function generatePanoramicHero(prompt: string): Promise<GeneratedImageResponse> {
  try {
    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gemini-2.0-flash-exp',
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: "4:1", // Wide panoramic
            imageSize: "2K"    // High quality
          }
        }
      })
    });

    if (!res.ok) throw new Error("Image generation request failed");
    const data = await res.json();

    if (data.imageUrl) {
      return { imageUrl: data.imageUrl, source: 'ai' };
    }

    if (data.candidates && data.candidates[0]?.content?.parts) {
      for (const part of data.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          return {
            imageUrl: `data:image/png;base64,${base64Data}`,
            source: 'ai'
          };
        }
      }
    }

    throw new Error("No image data returned from model");
  } catch (error) {
    console.error("AI Image Generation failed, using fallback:", error);
    // Fallback to high-quality picsum with matching keywords
    const seed = prompt.split(' ').slice(0, 5).join('-');
    return {
      imageUrl: `https://picsum.photos/seed/${seed}/2000/500?blur=1`,
      source: 'fallback'
    };
  }
}

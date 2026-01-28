/**
 * Gemini API Service for VibeGen Recommendations
 * Optimized for Realism, Speed, and Cost
 */

import { getLocationPhotos } from "@/utils/geocoding";
import { sanitizeErrorMessage } from "@/utils/inputValidator";
import Constants from "expo-constants";

export interface GeminiRecommendation {
  name: string;
  vibeSummary: string;
  address: string;
  tags: string[];
  category: string;
  images?: string[];
  website?: string;
  openHours?: string;
  phoneNumber?: string;
}

export interface GeminiResponse {
  recommendations: GeminiRecommendation[];
}

// System Instruction: Updated to force usage of real data
const SYSTEM_INSTRUCTION = `
You are a local travel expert. 
1. You MUST use Google Search to find REAL, EXISTING places. 
2. Verify the address, website, and phone number are currently valid.
3. If a website or phone number is not found, leave it empty. DO NOT INVENT DATA.
4. Return ONLY valid JSON in this exact format (no markdown, no code blocks, just raw JSON):
{
  "recommendations": [
    {
      "name": "Place Name",
      "vibeSummary": "Short description",
      "address": "Full address",
      "tags": ["tag1", "tag2"],
      "category": "Category",
      "website": "URL or empty string",
      "openHours": "Hours or empty string",
      "phoneNumber": "Phone or empty string"
    }
  ]
}
`;

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    recommendations: {
      type: "ARRAY",
      description: "List of recommended places",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING", description: "Official Place Name" },
          vibeSummary: {
            type: "STRING",
            description: "Short vibe description",
          },
          address: { type: "STRING", description: "Real physical address" },
          tags: { type: "ARRAY", items: { type: "STRING" } },
          category: { type: "STRING" },
          website: { type: "STRING" },
          openHours: { type: "STRING" },
          phoneNumber: { type: "STRING" },
        },
        required: ["name", "vibeSummary", "address", "tags", "category"],
      },
    },
  },
  required: ["recommendations"],
};

function buildUserQuery(
  categories: string[],
  styles: string[],
  numberOfSpots: number,
  location: string,
  excludedItems?: Array<{ name: string; address: string }>
): string {
  // Simplified query to save tokens
  let query = `Find ${numberOfSpots} ${styles.join(
    " or "
  )} style places in ${location}.`;

  if (categories.length > 0) {
    query += ` Focus on categories: ${categories.join(", ")}.`;
  }

  if (excludedItems && excludedItems.length > 0) {
    const names = excludedItems
      .map((i) => i.name)
      .slice(0, 10)
      .join(", "); // Limit exclusion to save tokens
    query += ` Do not include: ${names}.`;
  }

  // Explicitly request JSON format (since we can't use responseMimeType with search tool)
  query += ` Return the results as valid JSON only, following the exact format specified in the system instructions.`;

  return query;
}

export async function generateVibeRecommendations(
  categories: string[],
  styles: string[],
  numberOfSpots: number,
  location: string,
  excludedItems?: Array<{ name: string; address: string }>
): Promise<GeminiRecommendation[]> {
  // Safe access to prevent Hermes crashes
  let apiKey: string | undefined;
  
  try {
    const extra = Constants.expoConfig?.extra;
    if (extra && typeof extra === 'object' && 'geminiApiKey' in extra) {
      const value = (extra as any).geminiApiKey;
      if (typeof value === 'string' && value.length > 0) {
        apiKey = value;
      }
    }
    
    if (!apiKey && typeof process !== 'undefined' && process.env) {
      apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    }
  } catch (error) {
    console.error("Error accessing Gemini API key:", error);
  }

  if (!apiKey) {
    // Don't expose API key configuration details in production
    throw new Error("Service configuration error");
  }

  // CHANGED: Use the fastest, cheapest model that supports Search
  // gemini-2.0-flash is currently the best balance for this
  const modelName = "gemini-2.0-flash";

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: buildUserQuery(
              categories,
              styles,
              numberOfSpots,
              location,
              excludedItems
            ),
          },
        ],
      },
    ],

    // CRITICAL FIX: Enable Google Search Grounding
    // This connects the AI to real-time maps/search data to prevent fake places
    tools: [{ google_search: {} }],

    generationConfig: {
      // NOTE: responseMimeType and responseSchema cannot be used with google_search tool
      // We request JSON format in the prompt and parse manually instead
      temperature: 0.7, // Slightly higher to allow diversity in recommendations
      maxOutputTokens: 2000,
    },
    systemInstruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }],
    },
  };

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API Error:", errorText);
      throw new Error(`API request failed: ${response.status}`);
    }

    const result = await response.json();

    let parsedData: GeminiResponse;

    // Parsing Logic
    // Since we can't use responseMimeType/responseSchema with google_search tool,
    // we need to manually parse and validate the JSON response
    // The response might be wrapped in markdown code blocks, so we extract JSON
    if (result.candidates?.[0]?.content?.parts?.[0]?.text) {
      let jsonText = result.candidates[0].content.parts[0].text.trim();
      
      // Remove markdown code blocks if present (```json ... ``` or ``` ... ```)
      jsonText = jsonText.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '');
      
      try {
        parsedData = JSON.parse(jsonText);
        // Validate that we have the expected structure
        if (!parsedData.recommendations || !Array.isArray(parsedData.recommendations)) {
          if (__DEV__) {
            console.warn("Invalid response structure, using empty recommendations");
          }
          parsedData = { recommendations: [] };
        }
      } catch (parseError) {
        console.error("Failed to parse JSON response:", parseError);
        console.error("Response text:", jsonText.substring(0, 500)); // Log first 500 chars for debugging
        parsedData = { recommendations: [] };
      }
    } else {
      // Fallback if structure varies
      parsedData = { recommendations: [] };
    }

    // Filter Logic
    let recommendations = parsedData.recommendations || [];
    if (excludedItems?.length) {
      const excludedSet = new Set(
        excludedItems.map((i) => i.name.toLowerCase())
      );
      recommendations = recommendations.filter(
        (r) => !excludedSet.has(r.name.toLowerCase())
      );
    }

    // IMAGE FIX:
    // Now that names/addresses are REAL (thanks to Google Search tool),
    // getLocationPhotos will actually work.
    const enrichedRecommendations = await Promise.all(
      recommendations.slice(0, numberOfSpots).map(async (rec) => {
        let images: string[] = [];
        try {
          // Ensure your utils/geocoding uses Google Places API (Text Search or Place Details)
          images = await getLocationPhotos(rec.name, rec.address, 3);
        } catch (e) {
          if (__DEV__) {
            console.warn(`Photo fetch failed for ${rec.name}`);
          }
        }

        // Fallback: If no photos found, use a placeholder based on category
        // This prevents the "no image" UI issue
        if (images.length === 0) {
          // You can replace this with a local asset or a generic Unsplash URL
          images = [
            `https://source.unsplash.com/800x600/?${encodeURIComponent(
              rec.category
            )}`,
          ];
        }

        return { ...rec, images };
      })
    );

    return enrichedRecommendations;
  } catch (error) {
    // Sanitize error messages for production
    const sanitizedError = sanitizeErrorMessage(error);
    console.error("AI Recommendation Error:", error);
    throw new Error(sanitizedError);
  }
}

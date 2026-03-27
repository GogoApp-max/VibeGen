/**
 * Gemini API Service — date spot recommendations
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
  perfectFor?: string[];
  bestTime?: string;
  atmosphere?: string;
  vibeMatch?: number;
  whyThisVibe?: string;
  crowdLevel?: "Quiet" | "Moderate" | "Busy" | "Very Busy";
  moodBoosters?: string[];
  photoSpots?: string[];
  distanceFromLocation?: string;
  estimatedCost?: string;
  conversationStarters?: string[];
  reservationNeeded?: string;
  dressvibe?: string;
  signatureItem?: string;
  backupSpot?: {
    name: string;
    description: string;
    distance: string;
    address?: string;
  };
}

interface GeminiResponse {
  recommendations: GeminiRecommendation[];
}

const SYSTEM_INSTRUCTION = `
You are a local date-spot expert. Rules:
1. Use Google Search to find REAL, currently OPEN venues only. NEVER recommend a permanently closed place.
2. Verify each venue is still operating before including it. Skip any place marked "permanently closed".
3. Only include venues with a public rating of 3.8 or higher. Skip lower-rated places.
4. Leave website/phone empty if not found. DO NOT invent data.
5. Return ONLY raw JSON — no markdown, no code blocks:
{
  "recommendations": [
    {
      "name": "Place Name",
      "vibeSummary": "One sentence emotional description",
      "address": "Full address",
      "tags": ["tag1", "tag2"],
      "category": "Category",
      "website": "URL or empty string",
      "openHours": "Hours or empty string",
      "phoneNumber": "Phone or empty string",
      "vibeMatch": 85,
      "whyThisVibe": "Why this place fits the date scenario (2-3 sentences)",
      "crowdLevel": "Quiet" or "Moderate" or "Busy" or "Very Busy",
      "distanceFromLocation": "0.5 km",
      "estimatedCost": "$" or "$$" or "$$$",
      "conversationStarters": ["Scenario-specific question 1", "Question 2"],
      "reservationNeeded": "Recommended" or "Required" or "Walk-in OK",
      "dressvibe": "Smart Casual" or "Casual" or "Formal",
      "signatureItem": "Signature dish or activity",
      "backupSpot": {"name": "Nearby backup name", "description": "One sentence", "distance": "3 min walk", "address": "Full address of the backup spot"}
    }
  ]
}
`;

function buildUserQuery(
  categories: string[],
  styles: string[],
  numberOfSpots: number,
  location: string,
): string {
  let query = `Find ${numberOfSpots} ${styles.join(" or ")} style places in ${location}.`;

  if (categories.length > 0) {
    query += ` Focus on categories: ${categories.join(", ")}.`;
  }

  query += ` Only include venues that are currently open and operating — skip permanently closed places. Return raw JSON only, following the system instruction format exactly.`;

  return query;
}

export async function generateVibeRecommendations(
  categories: string[],
  styles: string[],
  numberOfSpots: number,
  location: string,
): Promise<GeminiRecommendation[]> {
  let apiKey: string | undefined;

  try {
    const extra = Constants.expoConfig?.extra;
    if (extra && typeof extra === "object" && "geminiApiKey" in extra) {
      const value = (extra as Record<string, unknown>).geminiApiKey;
      if (typeof value === "string" && value.length > 0) {
        apiKey = value;
      }
    }

    if (!apiKey && typeof process !== "undefined" && process.env) {
      apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    }
  } catch (error) {
    console.error("Error accessing Gemini API key:", error);
  }

  if (!apiKey) {
    throw new Error("Service configuration error");
  }

  const modelName = "gemini-2.0-flash";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: buildUserQuery(categories, styles, numberOfSpots, location),
          },
        ],
      },
    ],
    tools: [{ google_search: {} }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2500,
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

    let parsedData: GeminiResponse = { recommendations: [] };

    if (result.candidates?.[0]?.content?.parts?.[0]?.text) {
      let jsonText = result.candidates[0].content.parts[0].text.trim();
      jsonText = jsonText
        .replace(/^```(?:json)?\s*\n?/i, "")
        .replace(/\n?```\s*$/i, "");

      try {
        const parsed = JSON.parse(jsonText) as GeminiResponse;
        if (parsed.recommendations && Array.isArray(parsed.recommendations)) {
          parsedData = parsed;
        } else if (__DEV__) {
          console.warn("Invalid response structure, using empty recommendations");
        }
      } catch (parseError) {
        console.error("Failed to parse JSON response:", parseError);
        if (__DEV__) {
          console.error("Response text:", jsonText.substring(0, 500));
        }
      }
    }

    const recommendations = parsedData.recommendations.slice(0, numberOfSpots);

    const enriched = await Promise.all(
      recommendations.map(async (rec) => {
        let images: string[] = [];
        try {
          images = await getLocationPhotos(rec.name, rec.address, 5);
        } catch {
          if (__DEV__) {
            console.warn(`Photo fetch failed for ${rec.name}`);
          }
        }

        if (images.length === 0) {
          images = [
            `https://source.unsplash.com/800x600/?${encodeURIComponent(rec.category)}`,
          ];
        }

        return { ...rec, images };
      }),
    );

    return enriched;
  } catch (error) {
    const sanitizedError = sanitizeErrorMessage(error);
    console.error("AI Recommendation Error:", error);
    throw new Error(sanitizedError);
  }
}

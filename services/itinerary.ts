/**
 * Itinerary generation service — multi-stop date plans via Gemini AI
 */

import { getStopType } from "@/constants/stopTypes";
import { getLocationPhotos } from "@/utils/geocoding";
import { sanitizeErrorMessage } from "@/utils/inputValidator";
import Constants from "expo-constants";

export interface ItineraryVenue {
  name: string;
  vibeSummary: string;
  address: string;
  tags: string[];
  category: string;
  images?: string[];
  website?: string;
  openHours?: string;
  phoneNumber?: string;
  vibeMatch?: number;
  whyThisVibe?: string;
  crowdLevel?: "Quiet" | "Moderate" | "Busy" | "Very Busy";
  distanceFromLocation?: string;
  estimatedCost?: string;
  reservationNeeded?: string;
  dressvibe?: string;
  signatureItem?: string;
  conversationStarters?: string[];
}

export interface TransitToNext {
  mode: "walk" | "taxi" | "subway" | "bus" | "tram" | "other";
  duration: string;
  description?: string;
}

export interface ItineraryStop {
  stopType: string;
  primary: ItineraryVenue;
  backup: {
    name: string;
    description: string;
    address: string;
  };
  transitToNext?: TransitToNext;
}

interface ItineraryResponse {
  stops: Array<{
    stopType: string;
    primary: ItineraryVenue;
    backup: { name: string; description: string; address: string };
    transitToNext?: TransitToNext;
  }>;
}

const ITINERARY_SYSTEM_INSTRUCTION = `
You are an expert date itinerary planner. Rules:
1. Use Google Search to find REAL, currently OPEN venues only. NEVER recommend a permanently closed place.
2. Verify each venue is still operating. Skip any place marked "permanently closed".
3. Only include venues with a public rating of 3.8 or higher.
4. All venues MUST be in the same neighborhood or within 15 minutes travel of each other.
5. The stops follow logical time-of-day progression (e.g. cafe before dinner, bar after dinner).
6. Each stop must have a backup venue (different name, same neighborhood, same category) as a fallback.
7. Leave website/phone empty if not found. DO NOT invent data.
8. For transitToNext: choose mode realistically — "walk" if ≤15 min on foot, otherwise "subway", "bus", "taxi", or "tram". Set transitToNext to null for the last stop.
9. Return ONLY raw JSON — no markdown, no code blocks:
{
  "stops": [
    {
      "stopType": "Cafe",
      "primary": {
        "name": "Place Name",
        "vibeSummary": "One sentence emotional description",
        "address": "Full address",
        "tags": ["tag1", "tag2"],
        "category": "Cafe",
        "website": "URL or empty string",
        "openHours": "Hours or empty string",
        "phoneNumber": "Phone or empty string",
        "vibeMatch": 85,
        "whyThisVibe": "Why this fits the date (2 sentences)",
        "crowdLevel": "Quiet",
        "distanceFromLocation": "0.5 km",
        "estimatedCost": "$",
        "reservationNeeded": "Walk-in OK",
        "dressvibe": "Casual",
        "signatureItem": "Signature item",
        "conversationStarters": ["Question 1", "Question 2"]
      },
      "backup": {
        "name": "Backup venue name",
        "description": "One sentence about the backup",
        "address": "Full address of the backup"
      },
      "transitToNext": {
        "mode": "walk",
        "duration": "8 min walk",
        "description": "Head east along Omotesando-dori"
      }
    }
  ]
}
`;

function buildItineraryQuery(
  stopTypeIds: string[],
  budget: string,
  location: string,
  templateName: string,
): string {
  const stopLabels = stopTypeIds
    .map((id) => getStopType(id)?.label ?? id)
    .join(" → ");

  return (
    `Plan a ${budget} date itinerary in ${location} called "${templateName}". ` +
    `The sequence of stops is: ${stopLabels}. ` +
    `All venues must be close to each other (same neighborhood or within 15 minutes). ` +
    `Return exactly ${stopTypeIds.length} stops in the JSON, one per stop type listed. ` +
    `Include realistic transit directions between consecutive stops (mode, duration, brief direction hint). ` +
    `Only include currently open venues rated 3.8 or higher. Return raw JSON only.`
  );
}

function getGeminiApiKey(): string | null {
  try {
    const extra = Constants.expoConfig?.extra;
    if (extra && typeof extra === "object" && "geminiApiKey" in extra) {
      const value = (extra as Record<string, unknown>).geminiApiKey;
      if (typeof value === "string" && value.length > 0) return value;
    }
    if (typeof process !== "undefined" && process.env) {
      const key = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
      if (key && key.length > 0) return key;
    }
  } catch {
    // silent
  }
  return null;
}

export async function generateItinerary(
  stopTypeIds: string[],
  budget: string,
  location: string,
  templateName: string,
): Promise<ItineraryStop[]> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) throw new Error("Service configuration error");

  const modelName = "gemini-2.0-flash";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: buildItineraryQuery(
              stopTypeIds,
              budget,
              location,
              templateName,
            ),
          },
        ],
      },
    ],
    tools: [{ google_search: {} }],
    generationConfig: {
      temperature: 0.65,
      maxOutputTokens: 5000,
    },
    systemInstruction: {
      parts: [{ text: ITINERARY_SYSTEM_INSTRUCTION }],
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
      console.error("Gemini Itinerary API Error:", errorText);
      throw new Error(`API request failed: ${response.status}`);
    }

    const result = await response.json();
    let parsedData: ItineraryResponse = { stops: [] };

    if (result.candidates?.[0]?.content?.parts?.[0]?.text) {
      let jsonText = result.candidates[0].content.parts[0].text.trim();
      jsonText = jsonText
        .replace(/^```(?:json)?\s*\n?/i, "")
        .replace(/\n?```\s*$/i, "");

      try {
        const parsed = JSON.parse(jsonText) as ItineraryResponse;
        if (parsed.stops && Array.isArray(parsed.stops)) {
          parsedData = parsed;
        }
      } catch (parseError) {
        console.error("Failed to parse itinerary JSON:", parseError);
      }
    }

    // Enrich primary venues with photos
    const enriched = await Promise.all(
      parsedData.stops.map(async (stop) => {
        let images: string[] = [];
        try {
          images = await getLocationPhotos(
            stop.primary.name,
            stop.primary.address,
            4,
          );
        } catch {
          if (__DEV__) {
            console.warn(`Photo fetch failed for ${stop.primary.name}`);
          }
        }
        if (images.length === 0) {
          images = [
            `https://source.unsplash.com/800x600/?${encodeURIComponent(stop.primary.category)}`,
          ];
        }
        return { ...stop, primary: { ...stop.primary, images } };
      }),
    );

    return enriched;
  } catch (error) {
    const sanitizedError = sanitizeErrorMessage(error);
    console.error("Itinerary Generation Error:", error);
    throw new Error(sanitizedError);
  }
}

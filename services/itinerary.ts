/**
 * Itinerary generation service — multi-stop date plans via Gemini AI
 */

import { getStopType } from "@/constants/stopTypes";
import { getLocationPhotos } from "@/utils/geocoding";
import { sanitizeErrorMessage } from "@/utils/inputValidator";
import { calculateVibeScore } from "@/utils/vibeScore";
import Constants from "expo-constants";
import i18n from "../i18n";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  ja: "Japanese",
  zh: "Simplified Chinese",
};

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
  /** Calculated by calculateVibeScore() — not set by AI directly */
  vibeMatch?: number;
  whyThisVibe?: string;
  crowdLevel?: "Quiet" | "Moderate" | "Busy" | "Very Busy";
  distanceFromLocation?: string;
  estimatedCost?: string;
  reservationNeeded?: string;
  dressvibe?: string;
  signatureItem?: string;
  conversationStarters?: string[];
  /** Raw Google/Maps rating (e.g. 4.6) — used in score calculation */
  googleRating?: number;
  /** Number of public reviews */
  reviewCount?: number;
  /** AI's 0–100 raw assessment of how well the venue fits the date scenario */
  scenarioFitScore?: number;
  /** Social platforms where the venue is currently trending */
  trendingOn?: string[];
  /** Brief description of the social media presence found */
  socialProof?: string;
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
You are an expert date itinerary planner for a dating recommendation app. Rules:
1. ALWAYS use Google Search to find venues — never rely solely on training data. Search for real, currently operating places.
2. NEVER recommend a permanently closed or temporarily closed venue.
3. Only include venues with a verified public rating of 4.0 or higher.
4. All venues MUST be in the same neighborhood or within 15 minutes travel of each other.
5. The stops must follow a logical time-of-day progression (e.g. cafe → dinner → bar) that makes sense for the current time.
6. Each stop must have a backup venue (different name, same neighborhood, same category) as a fallback.
7. For each venue, search Google for "[venue name] TikTok" and "[venue name] Instagram" to find social media content. Only include "TikTok" or "Instagram" in "trendingOn" if you find real content about this specific venue.
8. Leave website/phone empty string if not found. DO NOT invent addresses, phone numbers, or hours.
9. For transitToNext: choose mode realistically — "walk" if ≤15 min on foot, otherwise "subway", "bus", "taxi", or "tram". Set transitToNext to null for the last stop.
10. Prioritise well-loved local spots over generic chains.
11. Return ONLY raw JSON — no markdown, no code blocks, no explanation text:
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
        "googleRating": 4.6,
        "reviewCount": 1200,
        "scenarioFitScore": 88,
        "trendingOn": ["TikTok"] or [],
        "socialProof": "Brief note on social media presence, or empty string",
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
  excludedPlaces?: Array<{ name: string; address: string }>,
): string {
  const stopLabels = stopTypeIds
    .map((id) => getStopType(id)?.label ?? id)
    .join(" → ");

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const timeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  let query =
    `Use Google Search to plan a real, ${budget} date itinerary in ${location} called "${templateName}". ` +
    `Today is ${dateStr}, current time is ${timeStr} — verify each venue is open and the stop sequence makes sense for this time of day. ` +
    `The sequence of stops is: ${stopLabels}. ` +
    `All venues must be close to each other (same neighborhood or within 15 minutes). ` +
    `Return exactly ${stopTypeIds.length} stops in the JSON, one per stop type listed. ` +
    `Include realistic transit directions between consecutive stops (mode, duration, brief direction hint). ` +
    `Only include currently open, verified venues rated 4.0 or higher.`;

  if (excludedPlaces && excludedPlaces.length > 0) {
    const names = excludedPlaces.map((p) => p.name).join(", ");
    query += ` Do NOT recommend any of these places the user has already seen: ${names}.`;
  }

  const currentLang = i18n.language ?? "en";
  const langName = LANGUAGE_NAMES[currentLang] ?? "English";
  query += ` Write all descriptive text fields (vibeSummary, whyThisVibe, conversationStarters, socialProof, signatureItem, backup.description, transitToNext.description) in ${langName}. Keep venue name, address, openHours, phoneNumber, website, and duration in their original form.`;

  query += ` Return raw JSON only.`;

  return query;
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
  excludedPlaces?: Array<{ name: string; address: string }>,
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
              excludedPlaces,
            ),
          },
        ],
      },
    ],
    tools: [{ google_search: {} }],
    generationConfig: {
      temperature: 0.4,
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

    // Enrich primary venues with photos and calculated vibe score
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

        const { total: vibeMatch } = calculateVibeScore({
          googleRating: stop.primary.googleRating,
          reviewCount: stop.primary.reviewCount,
          scenarioFitScore: stop.primary.scenarioFitScore,
          trendingOn: stop.primary.trendingOn,
          distanceFromLocation: stop.primary.distanceFromLocation,
          location,
        });

        return { ...stop, primary: { ...stop.primary, images, vibeMatch } };
      }),
    );

    return enriched;
  } catch (error) {
    const sanitizedError = sanitizeErrorMessage(error);
    console.error("Itinerary Generation Error:", error);
    throw new Error(sanitizedError);
  }
}

/**
 * Gemini API Service — date spot recommendations
 */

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
  /** Calculated by calculateVibeScore() — not set by AI directly */
  vibeMatch?: number;
  whyThisVibe?: string;
  crowdLevel?: "Quiet" | "Moderate" | "Busy" | "Very Busy";
  distanceFromLocation?: string;
  estimatedCost?: string;
  conversationStarters?: string[];
  reservationNeeded?: string;
  dressvibe?: string;
  signatureItem?: string;
  /** Raw Google/Maps rating (e.g. 4.6) — used in score calculation */
  googleRating?: number;
  /** Number of public reviews */
  reviewCount?: number;
  /** AI's 0–100 raw assessment of how well the venue fits the date scenario */
  scenarioFitScore?: number;
  /** Social platforms where the venue is currently trending (found via Google Search) */
  trendingOn?: string[];
  /** Brief description of the social media presence found */
  socialProof?: string;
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
You are a local date-spot expert for a dating recommendation app. Rules:
1. ALWAYS use Google Search to find venues — never rely solely on training data. Search for real, currently operating places.
2. NEVER recommend a permanently closed venue. Skip any place marked "permanently closed" or "temporarily closed".
3. Only include venues with a verified public rating of 4.0 or higher. Skip lower-rated places.
4. The "whyThisVibe" field MUST explain why this venue specifically suits the stated date scenario (e.g. "First Date", "Anniversary") — not just describe the place.
5. The "conversationStarters" MUST be tailored to the date scenario and the venue's character.
6. For each venue, search Google for "[venue name] TikTok" and "[venue name] Instagram" to find social media content. Only include "TikTok" or "Instagram" in "trendingOn" if you find real videos or posts about this specific venue. Set "socialProof" to a one-sentence note on what you found (e.g. "Featured in 60+ TikTok videos for its hidden courtyard") — leave empty string if nothing found.
7. Leave website/phone empty string if not found. DO NOT invent addresses, phone numbers, or hours.
8. Return ONLY raw JSON — no markdown, no code blocks, no explanation text:
{
  "recommendations": [
    {
      "name": "Place Name",
      "vibeSummary": "One sentence emotional description of the atmosphere",
      "address": "Full verified address",
      "tags": ["tag1", "tag2"],
      "category": "Category",
      "website": "URL or empty string",
      "openHours": "Hours or empty string",
      "phoneNumber": "Phone or empty string",
      "googleRating": 4.6,
      "reviewCount": 1200,
      "scenarioFitScore": 88,
      "trendingOn": ["TikTok", "Instagram"] or [],
      "socialProof": "Brief note on social media presence, or empty string",
      "whyThisVibe": "Scenario-specific reasoning — why this venue fits THIS date type (2-3 sentences)",
      "crowdLevel": "Quiet" or "Moderate" or "Busy" or "Very Busy",
      "distanceFromLocation": "0.5 km",
      "estimatedCost": "$" or "$$" or "$$$",
      "conversationStarters": ["Scenario-tailored question 1", "Question 2"],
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
  excludedPlaces?: Array<{ name: string; address: string }>,
): string {
  const scenarioLabel = categories[0] ?? "Date";
  const budgetLabel = styles[0] ?? "No preference";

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
    `Use Google Search to find ${numberOfSpots} real, currently open date venues in ${location} ` +
    `for a "${scenarioLabel}" date with a ${budgetLabel} budget. ` +
    `Today is ${dateStr}, current time is ${timeStr} — verify each venue is open right now. ` +
    `Only include places rated 4.0 or higher. ` +
    `Prioritise well-loved local spots over generic chains. ` +
    `Also search TikTok and Instagram via Google for each venue to find trending spots with social buzz.`;

  if (excludedPlaces && excludedPlaces.length > 0) {
    const names = excludedPlaces.map((p) => p.name).join(", ");
    query += ` Do NOT recommend any of these places the user has already seen: ${names}.`;
  }

  const currentLang = i18n.language ?? "en";
  const langName = LANGUAGE_NAMES[currentLang] ?? "English";
  query += ` Write all text fields (vibeSummary, whyThisVibe, conversationStarters, socialProof, signatureItem, backupSpot.description) in ${langName}. Keep venue name, address, hours, phone, and website in their original form.`;
  query += ` Return raw JSON only, following the system instruction format exactly.`;

  return query;
}

export async function generateVibeRecommendations(
  categories: string[],
  styles: string[],
  numberOfSpots: number,
  location: string,
  excludedPlaces?: Array<{ name: string; address: string }>,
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
            text: buildUserQuery(categories, styles, numberOfSpots, location, excludedPlaces),
          },
        ],
      },
    ],
    tools: [{ google_search: {} }],
    generationConfig: {
      temperature: 0.3,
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

        const { total: vibeMatch } = calculateVibeScore({
          googleRating: rec.googleRating,
          reviewCount: rec.reviewCount,
          scenarioFitScore: rec.scenarioFitScore,
          trendingOn: rec.trendingOn,
          distanceFromLocation: rec.distanceFromLocation,
          location,
        });

        return { ...rec, images, vibeMatch };
      }),
    );

    return enriched;
  } catch (error) {
    const sanitizedError = sanitizeErrorMessage(error);
    console.error("AI Recommendation Error:", error);
    throw new Error(sanitizedError);
  }
}

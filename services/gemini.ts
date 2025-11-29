/**
 * Gemini API Service for VibeGen Recommendations
 * Uses structured output with JSON Schema and Google Search grounding
 */

import { getLocationPhotos } from "@/utils/geocoding";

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

// System Instruction: Defines AI role and behavior
const SYSTEM_INSTRUCTION = `You are a destination expert. Recommend real locations matching user criteria. Return ONLY valid JSON. Keep responses concise. Do not include images field.`;

// JSON Schema for structured output
// Note: Gemini API uses uppercase type names (STRING, ARRAY, OBJECT)
const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    recommendations: {
      type: "ARRAY",
      description: "An array of the recommended destinations.",
      items: {
        type: "OBJECT",
        properties: {
          name: {
            type: "STRING",
            description: "Location name",
          },
          vibeSummary: {
            type: "STRING",
            description: "One sentence description",
          },
          address: {
            type: "STRING",
            description: "Full address",
          },
          tags: {
            type: "ARRAY",
            description: "3-5 keywords",
            items: { type: "STRING" },
          },
          category: {
            type: "STRING",
            description: "Category",
          },
          images: {
            type: "ARRAY",
            description: "Omit this field",
            items: { type: "STRING" },
          },
          website: {
            type: "STRING",
            description: "Website URL if available",
          },
          openHours: {
            type: "STRING",
            description: "Hours if available",
          },
          phoneNumber: {
            type: "STRING",
            description: "Phone if available",
          },
        },
        required: ["name", "vibeSummary", "address", "tags", "category"],
      },
    },
  },
  required: ["recommendations"],
};

/**
 * Build user query from app parameters
 */
function buildUserQuery(
  categories: string[],
  styles: string[],
  numberOfSpots: number,
  location: string,
  excludedItems?: Array<{ name: string; address: string }>
): string {
  const parts: string[] = [];

  parts.push(
    `Recommend ${numberOfSpots} location${numberOfSpots > 1 ? "s" : ""}.`
  );

  if (location && location.trim() !== "") {
    parts.push(`Location: ${location}`);
  }

  if (categories.length > 0) {
    const categoriesText = categories.join(", ");
    parts.push(`Categories: ${categoriesText}`);
    if (categories.length > 1) {
      parts.push(`Return at least one per category.`);
    }
  }

  if (styles.length > 0) {
    parts.push(`Style: ${styles.join(", ")}`);
  }

  if (excludedItems && excludedItems.length > 0) {
    const excludedList = excludedItems.map((item) => `${item.name}`).join(", ");
    parts.push(`Exclude: ${excludedList}`);
  }

  parts.push(
    `Include: name, vibeSummary (1 sentence), address, tags (3-5), category, website, openHours, phoneNumber if available.`
  );

  return parts.join("\n");
}

export type GeminiModel = "flash" | "pro";

/**
 * Generate Vibe recommendations using Gemini API
 */
export async function generateVibeRecommendations(
  categories: string[],
  styles: string[],
  numberOfSpots: number,
  location: string,
  model: GeminiModel = "pro",
  excludedItems?: Array<{ name: string; address: string }>
): Promise<GeminiRecommendation[]> {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  if (!apiKey) {
    console.warn(
      "Gemini API key not found. Please set EXPO_PUBLIC_GEMINI_API_KEY in your environment variables."
    );
    throw new Error("API key not configured");
  }

  // Select model based on user choice
  // Flash: gemini-2.0-flash-exp (fast, cost-effective)
  // Pro: gemini-3-pro-preview (better quality, more personalized)
  const modelName =
    model === "flash" ? "gemini-2.0-flash-exp" : "gemini-3-pro-preview";

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  const userQuery = buildUserQuery(
    categories,
    styles,
    numberOfSpots,
    location,
    excludedItems
  );

  const payload = {
    contents: [{ parts: [{ text: userQuery }] }],

    // Google Search grounding disabled for faster responses
    // The model can use its knowledge base to provide image URLs
    // tools: [{ googleSearch: {} }], // Disabled to improve speed and reliability

    // Force model to return JSON following our Schema
    // Note: responseSchema requires gemini-1.5-pro or newer models
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.5, // Lower temperature for more focused responses
      topP: 0.8, // Lower topP for less randomness
      topK: 20, // Lower topK for more focused token selection
      maxOutputTokens: Math.max(700, numberOfSpots * 300), // ~300 tokens per recommendation
    } as any, // Type assertion needed for responseSchema

    // Set AI role and behavior rules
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
      console.error("Gemini API Error:", response.status, errorText);
      let errorMessage = `API request failed: ${response.status}`;
      try {
        const errorData = JSON.parse(errorText);
        errorMessage =
          errorData.error?.message || errorData.errorMessage || errorMessage;
        if (errorData.error?.details) {
          console.error("Error details:", errorData.error.details);
        }
      } catch {
        // If error text is not JSON, use the text as is
        if (errorText) {
          errorMessage = errorText.substring(0, 200); // Limit error message length
        }
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();

    // Handle different response formats
    let parsedData: GeminiResponse;

    // Check if response is already JSON (when using responseMimeType: "application/json")
    if (result.recommendations && Array.isArray(result.recommendations)) {
      parsedData = result as GeminiResponse;
    } else {
      // Try to get text from candidates (legacy format)
      const jsonText = result.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!jsonText) {
        console.error("No text in response:", JSON.stringify(result, null, 2));
        throw new Error(
          `No response text from API. Response structure: ${JSON.stringify(
            result,
            null,
            2
          )}`
        );
      }

      // Parse the JSON text response
      try {
        parsedData = JSON.parse(jsonText);
      } catch (parseError) {
        console.error("Failed to parse JSON:", jsonText);
        throw new Error(
          `Failed to parse JSON response: ${
            parseError instanceof Error ? parseError.message : "Unknown error"
          }`
        );
      }
    }

    if (
      !parsedData.recommendations ||
      !Array.isArray(parsedData.recommendations)
    ) {
      console.error("Invalid response structure:", parsedData);
      throw new Error("Invalid response structure");
    }

    // Filter out recommendations that match saved items (by name and address)
    let filteredRecommendations = parsedData.recommendations;
    if (excludedItems && excludedItems.length > 0) {
      const excludedSet = new Set(
        excludedItems.map(
          (item) =>
            `${item.name.toLowerCase().trim()}|${item.address
              .toLowerCase()
              .trim()}`
        )
      );

      filteredRecommendations = parsedData.recommendations.filter((rec) => {
        const recKey = `${rec.name.toLowerCase().trim()}|${rec.address
          .toLowerCase()
          .trim()}`;
        return !excludedSet.has(recKey);
      });
    }

    // Always fetch images from Google Places Photos (faster and more reliable)
    const enrichedRecommendations = await Promise.all(
      filteredRecommendations.slice(0, numberOfSpots).map(async (rec) => {
        try {
          // Always fetch from Google Places for consistent, location-specific photos
          const photos = await getLocationPhotos(rec.name, rec.address, 5);
          if (photos.length > 0) {
            console.log(`✓ Fetched ${photos.length} photos for ${rec.name}`);
            return { ...rec, images: photos };
          } else {
            console.warn(`⚠ No photos found for ${rec.name} at ${rec.address}`);
          }
        } catch (error) {
          console.error(
            `✗ Failed to fetch photos for ${rec.name}:`,
            error instanceof Error ? error.message : error
          );
        }

        // Return without images if fetch fails
        return { ...rec, images: [] };
      })
    );

    // Return exactly the requested number of spots
    return enrichedRecommendations;
  } catch (error) {
    console.error("AI Recommendation Error:", error);
    throw error;
  }
}

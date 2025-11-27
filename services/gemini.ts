/**
 * Gemini API Service for VibeGen Recommendations
 * Uses structured output with JSON Schema and Google Search grounding
 */

export interface GeminiRecommendation {
  name: string;
  vibeSummary: string;
  address: string;
  tags: string[];
  category: string;
  images: string[];
  website?: string;
  openHours?: string;
  phoneNumber?: string;
}

export interface GeminiResponse {
  recommendations: GeminiRecommendation[];
}

// System Instruction: Defines AI role and behavior
const SYSTEM_INSTRUCTION = `
You are 'VibeGen AI', a world-class, local destination expert specializing in personalized recommendations.
Your task is to analyze user-specified categories, styles (vibe), and a location, and recommend exactly the requested number of spots.

CRITICAL RULES:
1. Use real, existing locations. If uncertain, you must use the Google Search tool to verify.
2. The recommendation must be a genuine match for the requested 'styles/vibe'.
3. Respond strictly in the required JSON format. DO NOT include any introductory text, apologies, or explanations outside the JSON block.
4. Each recommendation must have a vivid, engaging vibeSummary that captures the essence of the place.
5. Tags should be specific and relevant (3-5 tags per recommendation).
6. Ensure addresses are complete and verifiable.
`;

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
            description: "The official name of the destination.",
          },
          vibeSummary: {
            type: "STRING",
            description:
              "A one-sentence, vivid description of the destination's Vibe, tailored to the user's requested styles.",
          },
          address: {
            type: "STRING",
            description: "The full, verifiable address of the location.",
          },
          tags: {
            type: "ARRAY",
            description:
              "3 to 5 core Vibe keywords (e.g., 'Pet-Friendly', 'Minimalist Design').",
            items: { type: "STRING" },
          },
          category: {
            type: "STRING",
            description:
              "The primary category of the spot (e.g., Coffee Shop, Park).",
          },
          images: {
            type: "ARRAY",
            description:
              "An array of exactly 3 image URLs for this location. Use real image URLs from Google Places Photos API, Unsplash, or other reliable sources. If images are not available, use placeholder URLs.",
            items: { type: "STRING" },
          },
          website: {
            type: "STRING",
            description:
              "The official website URL of the location, if available. Leave empty if not available.",
          },
          openHours: {
            type: "STRING",
            description:
              "The opening hours of the location (e.g., 'Mon-Fri: 9AM-6PM, Sat-Sun: 10AM-8PM'), if available. Leave empty if not available.",
          },
          phoneNumber: {
            type: "STRING",
            description:
              "The phone number of the location, if available. Leave empty if not available.",
          },
        },
        required: [
          "name",
          "vibeSummary",
          "address",
          "tags",
          "category",
          "images",
        ],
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
  location: string
): string {
  let query = `Please recommend exactly ${numberOfSpots} location${
    numberOfSpots > 1 ? "s" : ""
  }.\n`;

  if (location && location.trim() !== "") {
    query += `The destinations MUST be located in or very near **${location}**.\n`;
  } else {
    query += `The destinations can be anywhere.\n`;
  }

  if (categories.length > 0) {
    const categoriesText =
      categories.length === 1
        ? categories[0]
        : categories.slice(0, -1).join(", ") +
          " and " +
          categories[categories.length - 1];
    query += `The primary categories I am looking for are: ${categoriesText}.\n`;
  }

  if (styles.length > 0) {
    const stylesText =
      styles.length === 1
        ? styles[0]
        : styles.slice(0, -1).join(", ") + " and " + styles[styles.length - 1];
    query += `The required style/vibe for these spots is: ${stylesText}.\n`;
  }

  query += "\nFor each recommendation, please provide:\n";
  query +=
    "- Exactly 3 image URLs (use real photos from Google Places, Unsplash, or similar sources)\n";
  query += "- Website URL (if available)\n";
  query += "- Opening hours (if available)\n";
  query += "- Phone number (if available)\n";
  query += "\nEnsure your response adheres to the JSON schema.";

  return query.trim();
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
  model: GeminiModel = "pro"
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

  const userQuery = buildUserQuery(categories, styles, numberOfSpots, location);

  const payload = {
    contents: [{ parts: [{ text: userQuery }] }],

    // Force model to use Google Search tool for information verification
    // Note: googleSearch grounding may not be available in all models/regions
    // tools: [{ googleSearch: {} }], // Commented out - may cause errors if not supported

    // Force model to return JSON following our Schema
    // Note: responseSchema requires gemini-1.5-pro or newer models
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.7,
      topP: 0.95,
      topK: 40,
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
        errorMessage = errorData.error?.message || errorMessage;
      } catch {
        // If error text is not JSON, use the text as is
        if (errorText) {
          errorMessage = errorText.substring(0, 200); // Limit error message length
        }
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();

    // Parse JSON text result
    const jsonText = result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!jsonText) {
      console.error("No text in response:", result);
      throw new Error("No response text from API");
    }

    // Parse the JSON response
    const parsedData: GeminiResponse = JSON.parse(jsonText);

    if (
      !parsedData.recommendations ||
      !Array.isArray(parsedData.recommendations)
    ) {
      console.error("Invalid response structure:", parsedData);
      throw new Error("Invalid response structure");
    }

    // Return exactly the requested number of spots
    return parsedData.recommendations.slice(0, numberOfSpots);
  } catch (error) {
    console.error("AI Recommendation Error:", error);
    throw error;
  }
}

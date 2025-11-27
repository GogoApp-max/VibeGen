interface GeocodeResult {
  name: string;
  address: string;
}

/**
 * Reverse geocode coordinates to get place name
 * Uses Google Geocoding API if API key is available, otherwise returns coordinates
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<GeocodeResult> {
  const API_KEY =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  // Try to use Google Geocoding API if API key is available
  if (API_KEY) {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`
      );
      const data = await response.json();

      if (data.status === "OK" && data.results && data.results.length > 0) {
        const formattedAddress = data.results[0].formatted_address;
        // Try to get a shorter name (street address or neighborhood)
        const shortName =
          data.results.find(
            (r: any) =>
              r.types.includes("street_address") ||
              r.types.includes("route") ||
              r.types.includes("neighborhood")
          )?.formatted_address || formattedAddress;

        return {
          name: shortName || formattedAddress,
          address: formattedAddress,
        };
      } else {
        console.warn(
          "Geocoding API response:",
          data.status,
          data.error_message
        );
      }
    } catch (error) {
      console.error("Geocoding API error:", error);
      // Fall through to coordinate-based fallback
    }
  } else {
    console.warn(
      "No Google Maps API key found. Using coordinate-based fallback."
    );
  }

  // Fallback: return formatted coordinates
  return {
    name: `Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
    address: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
  };
}

/**
 * Geocode an address/place name to get coordinates
 */
export async function geocodeAddress(address: string): Promise<{
  latitude: number;
  longitude: number;
} | null> {
  const API_KEY =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  if (!API_KEY) {
    console.warn("No Google Maps API key found for geocoding.");
    return null;
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        address
      )}&key=${API_KEY}`
    );
    const data = await response.json();

    if (data.status === "OK" && data.results && data.results.length > 0) {
      const location = data.results[0].geometry.location;
      return {
        latitude: location.lat,
        longitude: location.lng,
      };
    } else {
      console.warn("Geocoding API response:", data.status, data.error_message);
    }
  } catch (error) {
    console.error("Geocoding error:", error);
  }

  return null;
}

export interface PlaceSuggestion {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

/**
 * Search for place suggestions using Google Places Autocomplete API
 */
export async function searchPlaces(query: string): Promise<PlaceSuggestion[]> {
  const API_KEY =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  if (!API_KEY || !query || query.trim().length === 0) {
    if (!API_KEY) {
      console.warn("No Google Maps API key found for places search.");
    }
    return [];
  }

  try {
    // Remove types restriction to include all place types (addresses, establishments, etc.)
    // This allows users to find specific locations like "Shibuya 109" (establishment)
    // as well as addresses and areas (geocode)
    // Omitting types parameter returns all types: geocode, establishment, route, etc.
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
        query
      )}&key=${API_KEY}`
    );
    const data = await response.json();

    // Log API response for debugging
    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      const errorMsg = data.error_message || data.errorMessage;
      console.warn("Places API response:", data.status, errorMsg);

      if (data.status === "REQUEST_DENIED") {
        console.error(
          "❌ Places API Error: API key is not authorized.\n" +
            "📋 To fix this:\n" +
            "1. Go to https://console.cloud.google.com/apis/library\n" +
            "2. Search for 'Places API' and enable it\n" +
            "3. Also enable 'Places API (New)' if available\n" +
            "4. Make sure billing is enabled for your project\n" +
            "5. Check API key restrictions allow Places API"
        );
      }
    }

    if (data.status === "OK" && data.predictions) {
      return data.predictions.map((prediction: any) => ({
        placeId: prediction.place_id,
        description: prediction.description,
        mainText:
          prediction.structured_formatting?.main_text || prediction.description,
        secondaryText: prediction.structured_formatting?.secondary_text || "",
      }));
    }

    return [];
  } catch (error) {
    console.error("Places search error:", error);
    return [];
  }
}

/**
 * Get place details including coordinates from place ID
 */
export async function getPlaceDetails(placeId: string): Promise<{
  latitude: number;
  longitude: number;
  name: string;
  address: string;
} | null> {
  const API_KEY =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  if (!API_KEY) {
    console.warn("No Google Maps API key found for place details.");
    return null;
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=geometry,formatted_address,name&key=${API_KEY}`
    );
    const data = await response.json();

    if (data.status === "OK" && data.result) {
      const location = data.result.geometry?.location;
      if (location) {
        return {
          latitude: location.lat,
          longitude: location.lng,
          name: data.result.name || data.result.formatted_address,
          address: data.result.formatted_address,
        };
      }
    } else {
      console.warn(
        "Place details API response:",
        data.status,
        data.error_message || data.errorMessage
      );
    }

    return null;
  } catch (error) {
    console.error("Place details error:", error);
    return null;
  }
}

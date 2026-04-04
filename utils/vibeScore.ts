/**
 * Deterministic vibe score calculator.
 * Replaces the AI-hallucinated vibeMatch number with a reproducible
 * breakdown derived from real data points returned by the AI.
 */

/**
 * City-level location names that are too broad for meaningful distance scoring.
 * Matches the CURATED_SPOTS list in app/preferences.tsx plus common variants.
 */
const KNOWN_BROAD_LOCATIONS = new Set([
  "tokyo",
  "paris",
  "nyc",
  "new york",
  "new york city",
  "london",
  "shanghai",
  "barcelona",
  "singapore",
  "amsterdam",
  "sydney",
]);

/**
 * Returns true when the location string is a broad city-level name where
 * distance-from-location scoring would be meaningless (no GPS anchor).
 * Heuristic: matches known city list OR has no comma and is short (≤3 words).
 */
export function isBroadLocation(location: string): boolean {
  if (!location) return true;
  const normalized = location.toLowerCase().trim();
  if (KNOWN_BROAD_LOCATIONS.has(normalized)) return true;
  // A specific location typically contains a comma (e.g. "Shibuya, Tokyo")
  // or is a longer street/neighbourhood string.
  if (!location.includes(",") && normalized.split(/\s+/).length <= 3) return true;
  return false;
}

export interface VibeScoreBreakdown {
  total: number;
  /** 0–25 pts — derived from googleRating (4.0 → 0, 5.0 → 25) */
  quality: number;
  /** 0–35 pts — derived from AI-provided scenarioFitScore (0–100 → scaled) */
  scenarioFit: number;
  /** 0–20 pts — 10 pts per social platform found (TikTok / Instagram) */
  socialBuzz: number;
  /** 0–20 pts — based on distance from the chosen location */
  practicalEase: number;
}

/**
 * Parses a distance string (e.g. "0.5 km", "800 m", "5 min walk") into km.
 * Returns null if the string cannot be parsed.
 */
function parseDistanceKm(distance?: string): number | null {
  if (!distance) return null;
  const s = distance.toLowerCase().trim();

  // "X km" or "X.X km"
  const kmMatch = s.match(/^([\d.]+)\s*km/);
  if (kmMatch) return parseFloat(kmMatch[1]);

  // "X m" or "X00 m"
  const mMatch = s.match(/^([\d.]+)\s*m\b/);
  if (mMatch) return parseFloat(mMatch[1]) / 1000;

  // "X min walk" — assume 80 m/min walking pace
  const walkMatch = s.match(/^([\d.]+)\s*min/);
  if (walkMatch) return (parseFloat(walkMatch[1]) * 80) / 1000;

  return null;
}

export function calculateVibeScore(params: {
  googleRating?: number;
  reviewCount?: number;
  scenarioFitScore?: number;
  trendingOn?: string[];
  distanceFromLocation?: string;
  /** The user's original location input — used to detect broad city-level queries */
  location?: string;
}): VibeScoreBreakdown {
  const { googleRating, scenarioFitScore, trendingOn, distanceFromLocation, location } = params;

  // Quality (0–25): tiered rating (0–18) + review confidence bonus (0–7)
  let quality: number;
  if (googleRating == null) {
    quality = 12; // default mid-range when unknown
  } else {
    // Rating tier (0–18 pts)
    let ratingPts: number;
    if (googleRating >= 4.8) ratingPts = 18;
    else if (googleRating >= 4.6) ratingPts = 17;
    else if (googleRating >= 4.4) ratingPts = 14;
    else if (googleRating >= 4.2) ratingPts = 10;
    else ratingPts = 6; // 4.0–4.1

    // Review confidence bonus (0–7 pts)
    let reviewBonus: number;
    if (!params.reviewCount || params.reviewCount < 50) reviewBonus = 0;
    else if (params.reviewCount < 200) reviewBonus = 2;
    else if (params.reviewCount < 500) reviewBonus = 4;
    else if (params.reviewCount < 1000) reviewBonus = 6;
    else reviewBonus = 7;

    quality = Math.min(25, ratingPts + reviewBonus);
  }

  // Scenario fit (0–35): AI provides 0–100 raw score, scaled to 35
  const scenarioFit =
    scenarioFitScore != null
      ? Math.round(Math.min(35, (scenarioFitScore / 100) * 35))
      : 20;

  // Social buzz (0–20): 10 pts per confirmed platform
  const socialBuzz = Math.min(20, (trendingOn?.length ?? 0) * 10);

  // Easy access (0–20): closer = higher score.
  // Skip distance scoring for broad city-level locations (no GPS anchor) — use neutral default.
  let practicalEase: number;
  if (location && isBroadLocation(location)) {
    practicalEase = 10;
  } else {
    const km = parseDistanceKm(distanceFromLocation);
    if (km == null) {
      practicalEase = 10;
    } else if (km <= 0.5) {
      practicalEase = 20;
    } else if (km <= 1) {
      practicalEase = 15;
    } else if (km <= 2) {
      practicalEase = 10;
    } else if (km <= 3) {
      practicalEase = 5;
    } else {
      practicalEase = 0;
    }
  }

  const total = Math.min(100, quality + scenarioFit + socialBuzz + practicalEase);

  return { total, quality, scenarioFit, socialBuzz, practicalEase };
}

import { supabase } from "@/lib/supabase";

export interface SearchHistoryEntry {
  id: string;
  user_id: string;
  categories: string[];
  styles: string[];
  location: string;
  number_of_spots: number;
  shown_places: Array<{ name: string; address: string }>;
  created_at: string;
}

export interface Place {
  name: string;
  address: string;
}

/**
 * Save a search to history with the places that were shown
 */
export const saveSearchHistory = async (
  userId: string,
  categories: string[],
  styles: string[],
  location: string,
  numberOfSpots: number,
  shownPlaces: Place[]
): Promise<void> => {
  // Only save places that have both name and address (for accurate exclusion)
  const validPlaces = shownPlaces.filter(
    (place) => place.name && place.address
  );

  const { error } = await (supabase.from("search_history") as any).insert({
    user_id: userId,
    categories: categories,
    styles: styles,
    location: location,
    number_of_spots: numberOfSpots,
    shown_places: validPlaces,
  });

  if (error) {
    console.error("Failed to save search history:", error);
    // Don't throw - search history is not critical for functionality
  }
};

/**
 * Get all places that should be excluded from new searches
 * Returns places shown to the user in their recent search history
 */
export const getExcludedPlacesFromHistory = async (
  userId: string,
  daysBack: number = 30
): Promise<Place[]> => {
  const { data, error } = await (supabase.rpc as any)(
    "get_excluded_places_from_history",
    {
      p_user_id: userId,
      p_limit_days: daysBack,
    }
  );

  if (error) {
    if (__DEV__) {
      console.warn("Failed to get excluded places from history:", error);
    }
    return [];
  }

  return (
    data?.map((item: { name: string; address: string }) => ({
      name: item.name,
      address: item.address,
    })) || []
  );
};

/**
 * Get user's search history (for displaying in UI if needed)
 */
export const getSearchHistory = async (
  userId: string,
  limit: number = 50
): Promise<SearchHistoryEntry[]> => {
  const { data, error } = await supabase
    .from("search_history")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return (
    (data as SearchHistoryEntry[] | null)?.map((entry) => ({
      ...entry,
      categories: entry.categories || [],
      styles: entry.styles || [],
      shown_places: entry.shown_places || [],
    })) || []
  );
};

/**
 * Delete a specific search history entry
 */
export const deleteSearchHistoryEntry = async (
  userId: string,
  entryId: string
): Promise<void> => {
  const { error } = await supabase
    .from("search_history")
    .delete()
    .eq("id", entryId)
    .eq("user_id", userId); // Ensure user can only delete their own entries

  if (error) {
    throw new Error(error.message);
  }
};

/**
 * Clear all search history for a user
 */
export const clearSearchHistory = async (userId: string): Promise<void> => {
  const { error } = await supabase
    .from("search_history")
    .delete()
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
};

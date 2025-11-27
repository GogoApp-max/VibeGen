import { supabase } from "@/lib/supabase";

export interface SavedItem {
  id: string;
  user_id: string;
  recommendation: {
    id: string;
    name: string;
    description: string;
    distance: string;
    imageUrl: string;
    images: string[];
    isSaved: boolean;
    address?: string;
    tags?: string[];
    category?: string;
    website?: string;
    openHours?: string;
    phoneNumber?: string;
  };
  created_at: string;
}

export const saveRecommendation = async (
  userId: string,
  recommendation: SavedItem["recommendation"]
): Promise<void> => {
  const { error } = await supabase.from("saved_items").insert({
    user_id: userId,
    recommendation: recommendation,
  });

  if (error) {
    throw new Error(error.message);
  }
};

export const unsaveRecommendation = async (
  userId: string,
  recommendationId: string
): Promise<void> => {
  // Fetch all user's saved items and find the matching one
  const { data, error: fetchError } = await supabase
    .from("saved_items")
    .select("id, recommendation")
    .eq("user_id", userId);

  if (fetchError) {
    throw new Error(fetchError.message);
  }

  // Find the item with matching recommendation id
  const itemToDelete = data?.find(
    (item) => item.recommendation?.id === recommendationId
  );

  if (!itemToDelete) {
    // Item not found, nothing to delete
    return;
  }

  // Delete by the saved_item id
  const { error } = await supabase
    .from("saved_items")
    .delete()
    .eq("id", itemToDelete.id);

  if (error) {
    throw new Error(error.message);
  }
};

export const getSavedItems = async (userId: string): Promise<SavedItem[]> => {
  const { data, error } = await supabase
    .from("saved_items")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
};

export const isItemSaved = async (
  userId: string,
  recommendationId: string
): Promise<boolean> => {
  // Fetch user's saved items and check if recommendation id exists
  const { data, error } = await supabase
    .from("saved_items")
    .select("recommendation")
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  // Check if any item has matching recommendation id
  return (
    data?.some((item) => item.recommendation?.id === recommendationId) ?? false
  );
};

/**
 * Get only the recommendation IDs of saved items (lightweight check for changes)
 */
export const getSavedItemIds = async (userId: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from("saved_items")
    .select("recommendation")
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  return (
    data
      ?.map((item) => item.recommendation?.id)
      .filter((id): id is string => Boolean(id)) || []
  );
};

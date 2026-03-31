import { supabase } from "@/lib/supabase";
import { ItineraryStop } from "@/services/itinerary";

export interface SavedItinerary {
  id: string;
  user_id: string;
  itinerary: {
    templateId: string;
    templateTitle: string;
    location: string;
    budget: string;
    stops: ItineraryStop[];
  };
  created_at: string;
}

export const saveItinerary = async (
  userId: string,
  data: SavedItinerary["itinerary"]
): Promise<string> => {
  const { data: result, error } = await (supabase.from("saved_itineraries") as any)
    .insert({ user_id: userId, itinerary: data })
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return (result as { id: string }).id;
};

export const getSavedItineraries = async (
  userId: string
): Promise<SavedItinerary[]> => {
  const { data, error } = await supabase
    .from("saved_itineraries")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as SavedItinerary[] | null) ?? [];
};

export const deleteItinerary = async (
  itineraryRowId: string
): Promise<void> => {
  const { error } = await supabase
    .from("saved_itineraries")
    .delete()
    .eq("id", itineraryRowId);

  if (error) {
    throw new Error(error.message);
  }
};

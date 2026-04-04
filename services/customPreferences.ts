import { supabase } from "@/lib/supabase";

/**
 * Get all custom categories for a user
 */
export const getCustomCategories = async (
  userId: string
): Promise<string[]> => {
  const { data, error } = await supabase
    .from("custom_categories")
    .select("category_name")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    if (__DEV__) {
      console.warn("Failed to fetch custom categories:", error);
    }
    return [];
  }

  return data?.map((item) => item.category_name) || [];
};

/**
 * Add a custom category for a user
 */
export const addCustomCategory = async (
  userId: string,
  categoryName: string
): Promise<void> => {
  const trimmedName = categoryName.trim();
  if (!trimmedName) {
    throw new Error("Category name cannot be empty");
  }

  const { error } = await supabase.from("custom_categories").insert({
    user_id: userId,
    category_name: trimmedName,
  });

  if (error) {
    // Handle duplicate error gracefully
    if (error.code === "23505") {
      // Unique constraint violation - category already exists
      return; // Silently ignore, category already exists
    }
    throw new Error(error.message);
  }
};

/**
 * Remove a custom category for a user
 */
export const removeCustomCategory = async (
  userId: string,
  categoryName: string
): Promise<void> => {
  const { error } = await supabase
    .from("custom_categories")
    .delete()
    .eq("user_id", userId)
    .eq("category_name", categoryName);

  if (error) {
    throw new Error(error.message);
  }
};

/**
 * Get all custom styles for a user
 */
export const getCustomStyles = async (userId: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from("custom_styles")
    .select("style_name")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    if (__DEV__) {
      console.warn("Failed to fetch custom styles:", error);
    }
    return [];
  }

  return data?.map((item) => item.style_name) || [];
};

/**
 * Add a custom style for a user
 */
export const addCustomStyle = async (
  userId: string,
  styleName: string
): Promise<void> => {
  const trimmedName = styleName.trim();
  if (!trimmedName) {
    throw new Error("Style name cannot be empty");
  }

  const { error } = await supabase.from("custom_styles").insert({
    user_id: userId,
    style_name: trimmedName,
  });

  if (error) {
    // Handle duplicate error gracefully
    if (error.code === "23505") {
      // Unique constraint violation - style already exists
      return; // Silently ignore, style already exists
    }
    throw new Error(error.message);
  }
};

/**
 * Remove a custom style for a user
 */
export const removeCustomStyle = async (
  userId: string,
  styleName: string
): Promise<void> => {
  const { error } = await supabase
    .from("custom_styles")
    .delete()
    .eq("user_id", userId)
    .eq("style_name", styleName);

  if (error) {
    throw new Error(error.message);
  }
};

/**
 * Clear all custom categories for a user
 */
export const clearCustomCategories = async (userId: string): Promise<void> => {
  const { error } = await supabase
    .from("custom_categories")
    .delete()
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
};

/**
 * Clear all custom styles for a user
 */
export const clearCustomStyles = async (userId: string): Promise<void> => {
  const { error } = await supabase
    .from("custom_styles")
    .delete()
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
};

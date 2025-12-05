-- ============================================
-- Search History Table for VibeGen
-- ============================================
-- This table tracks user search history to avoid showing repetitive results
--
-- HOW TO SETUP:
-- 1. Go to Supabase Dashboard → SQL Editor
-- 2. Paste and run this entire file
-- 3. The table and policies will be created automatically

-- ============================================
-- 1. SEARCH_HISTORY TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS search_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Search parameters
  categories JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of category strings
  styles JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of style strings
  location TEXT NOT NULL,
  number_of_spots INTEGER NOT NULL DEFAULT 1,
  
  -- Results shown to user (to exclude in future searches)
  shown_places JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of {name: string, address: string}
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT positive_spots CHECK (number_of_spots > 0),
  CONSTRAINT max_spots CHECK (number_of_spots <= 20)
);

-- Enable RLS on search_history table
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 2. RLS POLICIES
-- ============================================

-- Policy: Users can view their own search history
CREATE POLICY "Users can view own search history"
  ON search_history
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own search history
CREATE POLICY "Users can insert own search history"
  ON search_history
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own search history
CREATE POLICY "Users can update own search history"
  ON search_history
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own search history
CREATE POLICY "Users can delete own search history"
  ON search_history
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 3. INDEXES for Performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_created_at ON search_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_search_history_user_created ON search_history(user_id, created_at DESC);

-- ============================================
-- 4. FUNCTION: Get excluded places from recent searches
-- ============================================
-- This function returns all places shown to a user in their recent search history
-- Used to exclude them from new search results
CREATE OR REPLACE FUNCTION public.get_excluded_places_from_history(
  p_user_id UUID,
  p_limit_days INTEGER DEFAULT 30 -- How many days back to look
)
RETURNS TABLE (
  name TEXT,
  address TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT
    (place->>'name')::TEXT as name,
    (place->>'address')::TEXT as address
  FROM search_history,
    jsonb_array_elements(shown_places) as place
  WHERE user_id = p_user_id
    AND created_at >= NOW() - (p_limit_days || ' days')::INTERVAL
    AND place->>'name' IS NOT NULL
    AND place->>'address' IS NOT NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_excluded_places_from_history(UUID, INTEGER) TO authenticated;

-- ============================================
-- 5. FUNCTION: Clean up old search history (optional)
-- ============================================
-- Run this periodically to clean up old search history (e.g., older than 90 days)
CREATE OR REPLACE FUNCTION public.cleanup_old_search_history(p_days_to_keep INTEGER DEFAULT 90)
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM search_history
  WHERE created_at < NOW() - (p_days_to_keep || ' days')::INTERVAL;
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to service role (for cron jobs)
-- Note: This should typically be called by a cron job, not directly by users

-- ============================================
-- NOTES:
-- ============================================
-- 1. Search history is stored per user (private)
-- 2. Only places with both name AND address are stored (for accurate exclusion)
-- 3. The get_excluded_places_from_history function aggregates all places from recent searches
-- 4. You can adjust p_limit_days to control how far back to look (default: 30 days)
-- 5. Old search history can be cleaned up using cleanup_old_search_history function
--
-- USAGE IN YOUR APP:
-- 1. After generating recommendations, save them to search_history
-- 2. Before generating new recommendations, fetch excluded places using get_excluded_places_from_history
-- 3. Pass excluded places to your Gemini API call
--
-- EXAMPLE QUERY:
-- SELECT * FROM get_excluded_places_from_history('user-uuid-here', 30);


-- ============================================
-- Custom Categories and Styles Tables for VibeGen
-- ============================================
-- These tables store user-created custom categories and styles
-- so they persist across app sessions
--
-- HOW TO SETUP:
-- 1. Go to Supabase Dashboard → SQL Editor
-- 2. Paste and run this entire file
-- 3. The tables and policies will be created automatically

-- ============================================
-- 1. CUSTOM_CATEGORIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS custom_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT unique_user_category UNIQUE(user_id, category_name),
  CONSTRAINT category_name_length CHECK (char_length(category_name) > 0 AND char_length(category_name) <= 50)
);

-- Enable RLS on custom_categories table
ALTER TABLE custom_categories ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 2. CUSTOM_STYLES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS custom_styles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  style_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT unique_user_style UNIQUE(user_id, style_name),
  CONSTRAINT style_name_length CHECK (char_length(style_name) > 0 AND char_length(style_name) <= 50)
);

-- Enable RLS on custom_styles table
ALTER TABLE custom_styles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 3. RLS POLICIES FOR CUSTOM_CATEGORIES
-- ============================================

-- Policy: Users can view their own custom categories
CREATE POLICY "Users can view own custom categories"
  ON custom_categories
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own custom categories
CREATE POLICY "Users can insert own custom categories"
  ON custom_categories
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own custom categories
CREATE POLICY "Users can delete own custom categories"
  ON custom_categories
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 4. RLS POLICIES FOR CUSTOM_STYLES
-- ============================================

-- Policy: Users can view their own custom styles
CREATE POLICY "Users can view own custom styles"
  ON custom_styles
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own custom styles
CREATE POLICY "Users can insert own custom styles"
  ON custom_styles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own custom styles
CREATE POLICY "Users can delete own custom styles"
  ON custom_styles
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 5. INDEXES for Performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_custom_categories_user_id ON custom_categories(user_id);
CREATE INDEX IF NOT EXISTS idx_custom_categories_user_name ON custom_categories(user_id, category_name);
CREATE INDEX IF NOT EXISTS idx_custom_styles_user_id ON custom_styles(user_id);
CREATE INDEX IF NOT EXISTS idx_custom_styles_user_name ON custom_styles(user_id, style_name);

-- ============================================
-- NOTES:
-- ============================================
-- 1. Custom categories/styles are stored per user (private)
-- 2. Duplicate names are prevented per user (UNIQUE constraint)
-- 3. Names are limited to 50 characters
-- 4. Categories/styles are automatically deleted when user account is deleted (CASCADE)
--
-- USAGE IN YOUR APP:
-- 1. Load custom categories/styles when user opens the app
-- 2. Save custom category/style when user adds one
-- 3. Delete custom category/style when user removes one
--
-- EXAMPLE QUERIES:
-- Get all custom categories for a user:
-- SELECT category_name FROM custom_categories WHERE user_id = 'user-uuid' ORDER BY created_at;
--
-- Get all custom styles for a user:
-- SELECT style_name FROM custom_styles WHERE user_id = 'user-uuid' ORDER BY created_at;


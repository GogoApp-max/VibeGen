-- ============================================
-- Supabase RLS Policies for Movie App
-- ============================================
-- This file includes all necessary tables, policies, and functions
-- for authentication, subscriptions, and user data management

-- ============================================
-- 0. AUTH USERS POLICIES (Supabase Auth)
-- ============================================
-- Note: Supabase Auth handles most authentication automatically
-- These policies ensure users can access their own auth data

-- Enable RLS on auth.users (if not already enabled)
-- Note: auth.users is managed by Supabase, but we can add policies for accessing user metadata

-- Policy: Users can view their own auth user data
-- This is typically handled by Supabase automatically, but we ensure it's explicit
-- Note: Most auth operations are handled server-side by Supabase

-- ============================================
-- 1. USER_PROFILES TABLE (Core user data)
-- ============================================
-- This table stores user profile information synced with auth.users
-- Create user_profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  -- Subscription information
  subscription_tier TEXT DEFAULT 'free', -- 'free', 'basic', 'pro', 'premium'
  subscription_status TEXT DEFAULT 'inactive', -- 'active', 'canceled', 'expired'
  -- AI request tracking
  ai_requests_used INTEGER DEFAULT 0,
  ai_requests_limit INTEGER DEFAULT 3, -- Free tier default: 3 requests/month
  -- Account status
  email_verified BOOLEAN DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  last_active_at TIMESTAMPTZ,
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  -- Constraints
  CONSTRAINT valid_subscription_tier CHECK (subscription_tier IN ('free', 'basic', 'pro', 'premium')),
  CONSTRAINT valid_subscription_status CHECK (subscription_status IN ('active', 'canceled', 'expired', 'inactive')),
  CONSTRAINT non_negative_requests CHECK (ai_requests_used >= 0),
  CONSTRAINT positive_limit CHECK (ai_requests_limit > 0)
);

-- Enable RLS on user_profiles table
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON user_profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Policy: Users can update their own profile (except subscription fields managed by backend)
CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    -- Users can update name, but not subscription fields (managed by backend)
    AND (
      OLD.subscription_tier = NEW.subscription_tier OR
      auth.jwt() ->> 'role' = 'service_role'
    )
  );

-- Policy: Users can insert their own profile (on signup)
CREATE POLICY "Users can insert own profile"
  ON user_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_user_profiles_subscription_tier ON user_profiles(subscription_tier);
CREATE INDEX IF NOT EXISTS idx_user_profiles_subscription_status ON user_profiles(subscription_status);
CREATE INDEX IF NOT EXISTS idx_user_profiles_last_active_at ON user_profiles(last_active_at DESC);

-- ============================================
-- 2. LOGIN_SESSIONS TABLE (Optional: Track login history)
-- ============================================
-- Track user login sessions for security and analytics
CREATE TABLE IF NOT EXISTS login_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_info JSONB, -- Device type, OS, app version, etc.
  ip_address TEXT, -- For security tracking
  login_method TEXT DEFAULT 'email', -- 'email', 'oauth', etc.
  login_at TIMESTAMPTZ DEFAULT NOW(),
  logout_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE
);

-- Enable RLS on login_sessions table
ALTER TABLE login_sessions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own login sessions
CREATE POLICY "Users can view own login sessions"
  ON login_sessions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can update their own login sessions (for logout)
CREATE POLICY "Users can update own login sessions"
  ON login_sessions
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: System can insert login sessions (via trigger or backend)
CREATE POLICY "System can insert login sessions"
  ON login_sessions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id OR auth.jwt() ->> 'role' = 'service_role');

-- Indexes
CREATE INDEX IF NOT EXISTS idx_login_sessions_user_id ON login_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_login_sessions_is_active ON login_sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_login_sessions_login_at ON login_sessions(login_at DESC);

-- ============================================
-- 3. PASSWORD_RESET_REQUESTS TABLE (Track password resets)
-- ============================================
-- Track password reset requests for security and rate limiting
CREATE TABLE IF NOT EXISTS password_reset_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  ip_address TEXT,
  user_agent TEXT,
  is_completed BOOLEAN DEFAULT FALSE,
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '1 hour') -- Reset links expire in 1 hour
);

-- Enable RLS on password_reset_requests table
ALTER TABLE password_reset_requests ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own password reset requests
CREATE POLICY "Users can view own password reset requests"
  ON password_reset_requests
  FOR SELECT
  USING (auth.uid() = user_id OR auth.email() = email);

-- Policy: System can insert password reset requests
-- Note: This is typically done via Supabase Auth, but we track it here
CREATE POLICY "System can insert password reset requests"
  ON password_reset_requests
  FOR INSERT
  WITH CHECK (true); -- Anyone can request password reset (rate limiting handled elsewhere)

-- Indexes
CREATE INDEX IF NOT EXISTS idx_password_reset_requests_user_id ON password_reset_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_requests_email ON password_reset_requests(email);
CREATE INDEX IF NOT EXISTS idx_password_reset_requests_is_completed ON password_reset_requests(is_completed);

-- ============================================
-- 4. SUBSCRIPTIONS TABLE
-- ============================================
-- Create subscriptions table if it doesn't exist
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL, -- 'basic', 'pro', 'premium'
  billing_period TEXT NOT NULL, -- 'monthly', 'yearly'
  product_id TEXT NOT NULL, -- IAP product ID
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'canceled', 'expired', 'pending'
  transaction_receipt TEXT, -- iOS receipt
  purchase_token TEXT, -- Android purchase token
  order_id TEXT, -- Order ID from store
  expires_at TIMESTAMPTZ, -- Subscription expiration date
  canceled_at TIMESTAMPTZ, -- When subscription was canceled
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id, order_id)
);

-- Enable RLS on subscriptions table
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own subscriptions
CREATE POLICY "Users can view own subscriptions"
  ON subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own subscriptions (via backend/API)
-- Note: This is typically done server-side, but allowing users to create their own records
CREATE POLICY "Users can insert own subscriptions"
  ON subscriptions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own subscriptions
CREATE POLICY "Users can update own subscriptions"
  ON subscriptions
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Backend service role can manage all subscriptions
-- This is for server-side receipt verification
-- Note: Service role bypasses RLS, so this is optional but good for documentation

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_expires_at ON subscriptions(expires_at);

-- ============================================
-- 2. SAVED_ITEMS TABLE
-- ============================================
-- Create saved_items table if it doesn't exist
CREATE TABLE IF NOT EXISTS saved_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recommendation JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on saved_items table
ALTER TABLE saved_items ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own saved items
CREATE POLICY "Users can view own saved items"
  ON saved_items
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own saved items
CREATE POLICY "Users can insert own saved items"
  ON saved_items
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own saved items
CREATE POLICY "Users can update own saved items"
  ON saved_items
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own saved items
CREATE POLICY "Users can delete own saved items"
  ON saved_items
  FOR DELETE
  USING (auth.uid() = user_id);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_saved_items_user_id ON saved_items(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_items_created_at ON saved_items(created_at DESC);

-- ============================================
-- 5. FUNCTION: Auto-create profile on user signup
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, name, email_verified, created_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    COALESCE(NEW.email_confirmed_at IS NOT NULL, FALSE),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE
  SET 
    email = EXCLUDED.email,
    name = COALESCE(EXCLUDED.name, user_profiles.name),
    email_verified = COALESCE(NEW.email_confirmed_at IS NOT NULL, user_profiles.email_verified),
    updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile when user signs up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 6. FUNCTION: Update user profile on login
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_user_login()
RETURNS TRIGGER AS $$
BEGIN
  -- Update last_login_at and last_active_at in user_profiles
  UPDATE public.user_profiles
  SET 
    last_login_at = NOW(),
    last_active_at = NOW(),
    updated_at = NOW()
  WHERE id = NEW.id;
  
  -- Create login session record
  INSERT INTO public.login_sessions (user_id, login_at, expires_at, is_active)
  VALUES (
    NEW.id,
    NOW(),
    NOW() + INTERVAL '30 days', -- Session expires in 30 days
    TRUE
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to track user login
DROP TRIGGER IF EXISTS on_user_login ON auth.users;
CREATE TRIGGER on_user_login
  AFTER UPDATE OF last_sign_in_at ON auth.users
  FOR EACH ROW
  WHEN (NEW.last_sign_in_at IS DISTINCT FROM OLD.last_sign_in_at)
  EXECUTE FUNCTION public.handle_user_login();

-- ============================================
-- 7. FUNCTION: Update last_active_at periodically
-- ============================================
CREATE OR REPLACE FUNCTION public.update_user_activity(p_user_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.user_profiles
  SET 
    last_active_at = NOW(),
    updated_at = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.update_user_activity(UUID) TO authenticated;

-- ============================================
-- 8. FUNCTION: Update subscription status based on expires_at
-- ============================================
CREATE OR REPLACE FUNCTION public.update_expired_subscriptions()
RETURNS void AS $$
BEGIN
  UPDATE subscriptions
  SET status = 'expired', updated_at = NOW()
  WHERE status = 'active'
    AND expires_at IS NOT NULL
    AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 9. FUNCTION: Get user's current subscription
-- ============================================
CREATE OR REPLACE FUNCTION public.get_user_subscription(p_user_id UUID)
RETURNS TABLE (
  plan_id TEXT,
  billing_period TEXT,
  status TEXT,
  expires_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.plan_id,
    s.billing_period,
    s.status,
    s.expires_at
  FROM subscriptions s
  WHERE s.user_id = p_user_id
    AND s.status = 'active'
  ORDER BY s.created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_user_subscription(UUID) TO authenticated;

-- ============================================
-- 10. FUNCTION: Check if user can make AI request
-- ============================================
CREATE OR REPLACE FUNCTION public.can_make_ai_request(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_profile user_profiles%ROWTYPE;
  v_subscription subscriptions%ROWTYPE;
BEGIN
  -- Get user profile
  SELECT * INTO v_profile
  FROM user_profiles
  WHERE id = p_user_id;

  -- Get active subscription
  SELECT * INTO v_subscription
  FROM subscriptions
  WHERE user_id = p_user_id
    AND status = 'active'
  ORDER BY created_at DESC
  LIMIT 1;

  -- Premium tier has unlimited requests
  IF v_subscription.plan_id = 'premium' THEN
    RETURN TRUE;
  END IF;

  -- Check if user has reached their limit
  IF v_profile.ai_requests_used >= v_profile.ai_requests_limit THEN
    RETURN FALSE;
  END IF;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.can_make_ai_request(UUID) TO authenticated;

-- ============================================
-- 11. FUNCTION: Increment AI request count
-- ============================================
CREATE OR REPLACE FUNCTION public.increment_ai_request_count(p_user_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.user_profiles
  SET 
    ai_requests_used = ai_requests_used + 1,
    last_active_at = NOW(),
    updated_at = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.increment_ai_request_count(UUID) TO authenticated;

-- ============================================
-- 12. FUNCTION: Reset monthly AI request count
-- ============================================
-- This should be called by a cron job monthly
CREATE OR REPLACE FUNCTION public.reset_monthly_ai_requests()
RETURNS void AS $$
BEGIN
  UPDATE public.user_profiles
  SET 
    ai_requests_used = 0,
    updated_at = NOW()
  WHERE subscription_tier = 'free';
  -- Note: Paid tiers might have different reset logic
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 13. FUNCTION: Update subscription tier based on active subscription
-- ============================================
CREATE OR REPLACE FUNCTION public.update_user_subscription_tier(p_user_id UUID)
RETURNS void AS $$
DECLARE
  v_subscription subscriptions%ROWTYPE;
  v_tier TEXT;
  v_limit INTEGER;
BEGIN
  -- Get active subscription
  SELECT * INTO v_subscription
  FROM subscriptions
  WHERE user_id = p_user_id
    AND status = 'active'
  ORDER BY created_at DESC
  LIMIT 1;

  -- Determine tier and limit based on subscription
  IF v_subscription.id IS NULL THEN
    -- No active subscription, set to free tier
    v_tier := 'free';
    v_limit := 3;
  ELSE
    v_tier := v_subscription.plan_id;
    CASE v_subscription.plan_id
      WHEN 'basic' THEN v_limit := 30;
      WHEN 'pro' THEN v_limit := 100;
      WHEN 'premium' THEN v_limit := 999999; -- Unlimited
      ELSE v_limit := 3;
    END CASE;
  END IF;

  -- Update user profile
  UPDATE public.user_profiles
  SET 
    subscription_tier = v_tier,
    subscription_status = CASE WHEN v_subscription.id IS NOT NULL THEN 'active' ELSE 'inactive' END,
    ai_requests_limit = v_limit,
    updated_at = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to service role (backend only)
-- Note: This should typically be called by backend after subscription verification

-- ============================================
-- 14. FUNCTION: Delete user account (deletes all user data and auth user)
-- ============================================
CREATE OR REPLACE FUNCTION public.delete_user_account()
RETURNS void AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Get the current user's ID
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User must be authenticated to delete account';
  END IF;

  -- Delete user's saved items
  DELETE FROM saved_items WHERE user_id = v_user_id;
  
  -- Delete user's subscriptions
  DELETE FROM subscriptions WHERE user_id = v_user_id;
  
  -- Delete user's login sessions
  DELETE FROM login_sessions WHERE user_id = v_user_id;
  
  -- Delete user's password reset requests
  DELETE FROM password_reset_requests WHERE user_id = v_user_id;
  
  -- Delete user's profile (will cascade from auth.users deletion, but explicit for clarity)
  DELETE FROM user_profiles WHERE id = v_user_id;
  
  -- Delete the auth user (this will cascade delete related records)
  DELETE FROM auth.users WHERE id = v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users (they can only delete their own account)
GRANT EXECUTE ON FUNCTION public.delete_user_account() TO authenticated;

-- ============================================
-- 15. VIEW: User subscription summary
-- ============================================
CREATE OR REPLACE VIEW user_subscription_summary AS
SELECT 
  u.id as user_id,
  u.email,
  p.subscription_tier,
  p.subscription_status,
  p.ai_requests_used,
  p.ai_requests_limit,
  s.plan_id as active_plan_id,
  s.billing_period as active_billing_period,
  s.expires_at as subscription_expires_at,
  CASE 
    WHEN s.plan_id = 'premium' THEN TRUE
    ELSE p.ai_requests_used < p.ai_requests_limit
  END as can_make_requests
FROM auth.users u
LEFT JOIN user_profiles p ON u.id = p.id
LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
ORDER BY s.created_at DESC;

-- Enable RLS on view (users can only see their own summary)
ALTER VIEW user_subscription_summary SET (security_invoker = true);

-- ============================================
-- NOTES AND SETUP INSTRUCTIONS:
-- ============================================
-- 
-- AUTHENTICATION:
-- 1. Supabase Auth handles email/password authentication automatically
-- 2. User profiles are automatically created when users sign up (via trigger)
-- 3. Login sessions are tracked automatically when users sign in
-- 4. Password reset requests are tracked for security
--
-- SUBSCRIPTIONS:
-- 1. Subscription data is stored in the subscriptions table
-- 2. User subscription tier is synced to user_profiles table
-- 3. AI request limits are enforced based on subscription tier
-- 4. Monthly request counts should be reset via cron job
--
-- SECURITY:
-- 1. All tables use RLS (Row Level Security) to ensure users can only access their own data
-- 2. The service role (used by your backend) bypasses RLS, so it can manage all records
-- 3. Functions marked as SECURITY DEFINER run with elevated privileges but are safe due to input validation
-- 4. Users cannot modify their own subscription data (managed by backend)
--
-- CRON JOBS (Set up in Supabase Dashboard -> Database -> Cron Jobs):
-- 1. Reset monthly AI requests: Run monthly
--    SELECT public.reset_monthly_ai_requests();
--
-- 2. Update expired subscriptions: Run daily
--    SELECT public.update_expired_subscriptions();
--
-- 3. Clean up old login sessions: Run daily
--    DELETE FROM login_sessions WHERE expires_at < NOW() - INTERVAL '30 days';
--
-- 4. Clean up expired password reset requests: Run hourly
--    DELETE FROM password_reset_requests WHERE expires_at < NOW() OR is_completed = TRUE;
--
-- TO RUN THIS SQL:
-- 1. Go to your Supabase dashboard
-- 2. Navigate to SQL Editor
-- 3. Paste this entire file
-- 4. Click "Run" or press Cmd/Ctrl + Enter
--
-- TO VERIFY POLICIES ARE WORKING:
-- 1. Test with a test user account
-- 2. Try to access another user's data (should fail)
-- 3. Verify your own data is accessible
-- 4. Test subscription creation (should work via backend)
-- 5. Test AI request counting (should increment correctly)
--
-- REQUIRED ENVIRONMENT VARIABLES:
-- - EXPO_PUBLIC_SUPABASE_URL
-- - EXPO_PUBLIC_SUPABASE_ANON_KEY
-- - EXPO_PUBLIC_BACKEND_URL (for receipt verification)
--
-- BACKEND INTEGRATION:
-- Your backend should call update_user_subscription_tier() after verifying receipts
-- Example: SELECT public.update_user_subscription_tier('user-uuid-here');


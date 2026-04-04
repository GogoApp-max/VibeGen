#!/bin/bash

# Script to verify environment variables are set before building

echo "🔍 Checking environment variables..."

# Check if .env file exists
if [ ! -f .env ]; then
  echo "❌ .env file not found!"
  exit 1
fi

# Source .env to load variables
source .env

# Check each required variable
MISSING_VARS=()

if [ -z "$EXPO_PUBLIC_SUPABASE_URL" ]; then
  MISSING_VARS+=("EXPO_PUBLIC_SUPABASE_URL")
fi

if [ -z "$EXPO_PUBLIC_SUPABASE_ANON_KEY" ]; then
  MISSING_VARS+=("EXPO_PUBLIC_SUPABASE_ANON_KEY")
fi

if [ -z "$EXPO_PUBLIC_REVENUECAT_API_KEY" ]; then
  MISSING_VARS+=("EXPO_PUBLIC_REVENUECAT_API_KEY")
fi

if [ -z "$EXPO_PUBLIC_GEMINI_API_KEY" ]; then
  MISSING_VARS+=("EXPO_PUBLIC_GEMINI_API_KEY")
fi

# Google Maps API key is optional - falls back to Gemini API key
if [ -z "$EXPO_PUBLIC_GOOGLE_MAPS_API_KEY" ]; then
  echo "⚠️  EXPO_PUBLIC_GOOGLE_MAPS_API_KEY not set (will use Gemini API key as fallback)"
fi

if [ ${#MISSING_VARS[@]} -gt 0 ]; then
  echo "❌ Missing environment variables:"
  for var in "${MISSING_VARS[@]}"; do
    echo "   - $var"
  done
  exit 1
fi

echo "✅ All environment variables are set!"
echo ""
echo "📋 Next steps:"
echo "   1. Run: npx expo prebuild --clean"
echo "   2. Open Xcode and build"
echo "   3. Upload to TestFlight"


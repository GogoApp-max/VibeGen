#!/bin/bash

# Script to ensure environment variables are loaded before prebuild
# This is CRITICAL for release builds - Metro doesn't run, so env vars must be embedded at build time

set -e  # Exit on error

echo "🔧 Prebuild Script - Ensuring Environment Variables are Set"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
  echo "❌ ERROR: .env file not found!"
  echo "   Create a .env file with your API keys"
  exit 1
fi

# Load environment variables
echo "📋 Loading environment variables from .env..."
source .env

# Verify required variables are set
MISSING_VARS=()

check_var() {
  local var_name=$1
  if [ -z "${!var_name}" ]; then
    MISSING_VARS+=("$var_name")
  fi
}

check_var "EXPO_PUBLIC_SUPABASE_URL"
check_var "EXPO_PUBLIC_SUPABASE_ANON_KEY"
check_var "EXPO_PUBLIC_REVENUECAT_API_KEY"
check_var "EXPO_PUBLIC_GEMINI_API_KEY"

if [ ${#MISSING_VARS[@]} -gt 0 ]; then
  echo "❌ ERROR: Missing required environment variables:"
  for var in "${MISSING_VARS[@]}"; do
    echo "   - $var"
  done
  echo ""
  echo "💡 Make sure your .env file contains all required variables"
  exit 1
fi

echo "✅ All environment variables are set"
echo ""

# Export variables so they're available to app.config.js
export EXPO_PUBLIC_SUPABASE_URL
export EXPO_PUBLIC_SUPABASE_ANON_KEY
export EXPO_PUBLIC_REVENUECAT_API_KEY
export EXPO_PUBLIC_GEMINI_API_KEY

echo "🚀 Running expo prebuild..."
echo ""

# Run prebuild with clean flag
npx expo prebuild --clean

echo ""
echo "✅ Prebuild complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Open Xcode: open ios/VibeGen.xcworkspace"
echo "   2. Select 'Any iOS Device'"
echo "   3. Product → Archive"
echo "   4. Distribute to App Store Connect"


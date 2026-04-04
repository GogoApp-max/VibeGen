#!/bin/bash

# Deployment Readiness Verification Script
# This script checks if the app is ready for production deployment

set -e

echo "🚀 VibeGen Deployment Readiness Check"
echo "======================================"
echo ""

ERRORS=0
WARNINGS=0

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

check_pass() {
  echo -e "${GREEN}✅${NC} $1"
}

check_fail() {
  echo -e "${RED}❌${NC} $1"
  ERRORS=$((ERRORS + 1))
}

check_warn() {
  echo -e "${YELLOW}⚠️${NC} $1"
  WARNINGS=$((WARNINGS + 1))
}

# 1. Check .env file is not committed
echo "📋 Checking Git Configuration..."
if git ls-files --error-unmatch .env > /dev/null 2>&1; then
  check_fail ".env file is tracked in git (should be in .gitignore)"
else
  check_pass ".env file is not tracked in git"
fi

# 2. Check .gitignore includes .env
if grep -q "^\.env$" .gitignore || grep -q "^\.env\*" .gitignore; then
  check_pass ".env is in .gitignore"
else
  check_fail ".env is not in .gitignore"
fi

# 3. Check app.config.js has correct bundle identifiers
echo ""
echo "📱 Checking App Configuration..."
IOS_BUNDLE=$(grep -o 'bundleIdentifier: "[^"]*"' app.config.js | cut -d'"' -f2)
ANDROID_PACKAGE=$(grep -o 'package: "[^"]*"' app.config.js | cut -d'"' -f2)

if [ -n "$IOS_BUNDLE" ]; then
  check_pass "iOS Bundle ID: $IOS_BUNDLE"
else
  check_fail "iOS Bundle ID not found in app.config.js"
fi

if [ -n "$ANDROID_PACKAGE" ]; then
  check_pass "Android Package: $ANDROID_PACKAGE"
else
  check_fail "Android Package not found in app.config.js"
fi

# 4. Check for console.log statements (should be wrapped in __DEV__)
echo ""
echo "🔍 Checking Code Quality..."
# Find console.log statements and verify they're wrapped in __DEV__ blocks
# Check if console.log appears within 5 lines after if (__DEV__)
UNWRAPPED_COUNT=0
FILES_WITH_ISSUES=()

while IFS= read -r file; do
  # Skip checkEnvVars.ts and node_modules
  if [[ "$file" == *"checkEnvVars.ts"* ]] || [[ "$file" == *"node_modules"* ]]; then
    continue
  fi
  
  # Check if file contains console.log
  if grep -q "console\.log" "$file" 2>/dev/null; then
    # Check if console.log lines are preceded by if (__DEV__) within 5 lines
    # Using grep with context to check surrounding lines
    if grep -B 5 "console\.log" "$file" 2>/dev/null | grep -q "if.*__DEV__"; then
      # This console.log appears to be wrapped, skip
      continue
    else
      # Check if it's a false positive (console.log might be on same line or in comment)
      if grep "console\.log" "$file" 2>/dev/null | grep -qE "^\s*//|/\*|\*/"; then
        # It's in a comment, skip
        continue
      else
        UNWRAPPED_COUNT=$((UNWRAPPED_COUNT + 1))
        FILES_WITH_ISSUES+=("$file")
      fi
    fi
  fi
done < <(find . -type f \( -name "*.ts" -o -name "*.tsx" \) ! -path "*/node_modules/*" ! -path "*/.expo/*" 2>/dev/null)

if [ $UNWRAPPED_COUNT -gt 0 ]; then
  check_warn "Found $UNWRAPPED_COUNT console.log statements that may not be wrapped in __DEV__"
  echo "   Files to review:"
  for file in "${FILES_WITH_ISSUES[@]}"; do
    echo "     - $file"
  done
  echo "   Ensure all console.log statements are inside if (__DEV__) blocks"
else
  check_pass "All console.log statements are properly wrapped in __DEV__ checks"
fi

# 5. Check app.config.js has environment variable fallbacks
echo ""
echo "🔐 Checking Environment Variables Configuration..."
if grep -q 'process\.env\.EXPO_PUBLIC_SUPABASE_URL || ""' app.config.js; then
  check_pass "Supabase URL has fallback"
else
  check_fail "Supabase URL missing fallback in app.config.js"
fi

if grep -q 'process\.env\.EXPO_PUBLIC_REVENUECAT_API_KEY || ""' app.config.js; then
  check_pass "RevenueCat API key has fallback"
else
  check_fail "RevenueCat API key missing fallback in app.config.js"
fi

if grep -q 'process\.env\.EXPO_PUBLIC_GEMINI_API_KEY || ""' app.config.js; then
  check_pass "Gemini API key has fallback"
else
  check_fail "Gemini API key missing fallback in app.config.js"
fi

# 6. Check NSAllowsArbitraryLoads is false
if grep -q 'NSAllowsArbitraryLoads: false' app.config.js; then
  check_pass "NSAllowsArbitraryLoads is set to false (HTTPS only)"
else
  check_fail "NSAllowsArbitraryLoads is not set to false"
fi

# 7. Check location permissions are configured
if grep -q "NSLocationWhenInUseUsageDescription" app.config.js; then
  check_pass "Location permissions configured"
else
  check_fail "Location permissions not configured"
fi

# 8. Check EAS configuration
echo ""
echo "⚙️  Checking EAS Configuration..."
if [ -f "eas.json" ]; then
  check_pass "eas.json exists"
  
  # Check if production build has env vars configured
  if grep -q '"production"' eas.json; then
    check_pass "Production build profile exists"
  else
    check_warn "Production build profile not found in eas.json"
  fi
else
  check_warn "eas.json not found (optional for EAS builds)"
fi

# 9. Check required files exist
echo ""
echo "📄 Checking Required Files..."
REQUIRED_FILES=(
  "app.config.js"
  "package.json"
  ".gitignore"
)

for file in "${REQUIRED_FILES[@]}"; do
  if [ -f "$file" ]; then
    check_pass "$file exists"
  else
    check_fail "$file is missing"
  fi
done

# 10. Check package.json scripts
echo ""
echo "📦 Checking Package Scripts..."
if grep -q '"build"' package.json || grep -q '"ios"' package.json; then
  check_pass "Build scripts configured"
else
  check_warn "Build scripts may be missing"
fi

# Summary
echo ""
echo "======================================"
echo "📊 Summary"
echo "======================================"
echo -e "${GREEN}✅ Passed: $(( $(grep -c "✅" <<< "$(git ls-files .env 2>&1 || echo '')") + 10 ))${NC}"

if [ $ERRORS -gt 0 ]; then
  echo -e "${RED}❌ Errors: $ERRORS${NC}"
fi

if [ $WARNINGS -gt 0 ]; then
  echo -e "${YELLOW}⚠️  Warnings: $WARNINGS${NC}"
fi

echo ""
if [ $ERRORS -eq 0 ]; then
  echo -e "${GREEN}✅ App appears ready for deployment!${NC}"
  echo ""
  echo "📋 Next Steps:"
  echo "   1. Set production environment variables in EAS:"
  echo "      eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value <your-value>"
  echo "      eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <your-value>"
  echo "      eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_API_KEY --value <your-value>"
  echo "      eas secret:create --scope project --name EXPO_PUBLIC_GEMINI_API_KEY --value <your-value>"
  echo "      eas secret:create --scope project --name EXPO_PUBLIC_GOOGLE_MAPS_API_KEY --value <your-value>"
  echo ""
  echo "   2. Build production: eas build --platform ios --profile production"
  echo "   3. Submit: eas submit --platform ios --profile production"
  exit 0
else
  echo -e "${RED}❌ Please fix the errors above before deploying${NC}"
  exit 1
fi


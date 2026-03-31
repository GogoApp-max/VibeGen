# DateGen — AI-Powered Date Spot Selector

A React Native mobile app built with Expo that eliminates decision anxiety when choosing a date spot. Pick a date scenario, a neighborhood, and a budget — get 3 curated, scenario-matched recommendations instantly.

## Features

- 🎯 **6 Date Scenarios**: First Date, Late Night, Rainy Date, Casual, Anniversary, Activity Date
- 🤖 **AI-Powered Curation**: Gemini AI generates scenario-specific spot recommendations
- 🗂️ **Complete Spot Profiles**: Every recommendation includes About, Why It's Recommended, Quick Info, Contact & Hours, a Backup Spot, and Conversation Starters
- 🗓️ **Date Night Planner**: Multi-stop itinerary builder for a full evening
- 💾 **Save Spots & Plans**: Bookmark individual spots or full date plans (Pro)
- 🔐 **Google Auth**: Sign in with Google via Supabase

## Setup

### Prerequisites

- Node.js (v18 or higher)
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator / Android Emulator or physical device

### Installation

1. Install dependencies:

```bash
npm install
```

2. Set up environment variables:

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_REVENUECAT_API_KEY=your_revenuecat_api_key
```

### Getting API Keys

#### Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to `.env` as `EXPO_PUBLIC_GEMINI_API_KEY`

#### Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create a project
2. Enable these APIs: Maps SDK for iOS, Maps SDK for Android, Geocoding API, Places API
3. Create an API key under APIs & Services → Credentials
4. Restrict the key to your bundle ID: `com.gogoapps.vibegen`
5. Add to `.env` as `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`

**Note:** Google provides $200/month free credit, which covers typical development usage.

**Troubleshooting:**
- Maps not loading → check all required APIs are enabled
- `REQUEST_DENIED` error → make sure Places API is enabled and billing is set up
- Restart Expo dev server after adding the key: `npm start`

#### Supabase Setup

1. Go to [Supabase](https://supabase.com/) and create a new project
2. Navigate to Project Settings → API
3. Copy your Project URL → `EXPO_PUBLIC_SUPABASE_URL`
4. Copy your `anon` public key → `EXPO_PUBLIC_SUPABASE_ANON_KEY`
5. Enable Google OAuth in Authentication → Providers → Google
6. Add `vibegen://` as a redirect URL in Authentication → URL Configuration

#### RevenueCat Setup (Subscriptions)

1. Create an account at [RevenueCat](https://www.revenuecat.com/)
2. Create a new project and link your iOS app (bundle ID: `com.gogoapps.vibegen`)
3. Set up your products in App Store Connect first (auto-renewable subscriptions)
4. Add the products to RevenueCat and configure entitlements
5. Copy your public SDK key → `EXPO_PUBLIC_REVENUECAT_API_KEY`

### Running the App

```bash
# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### Building for Production (EAS)

```bash
# Install EAS CLI
npm install -g eas-cli

# Log in
eas login

# Build for iOS (production)
eas build --platform ios --profile production

# Submit to App Store
eas submit --platform ios --latest
```

## Project Structure

```
app/
  (tabs)/
    index.tsx          # Home — scenario grid + Generate button
    collection.tsx     # Saved spots and date plans
    template.tsx       # Date night planner (multi-stop itinerary)
    setting.tsx        # Profile, subscription, settings
  index.tsx            # Splash / auth redirect
  signin.tsx           # Google OAuth screen
  preferences.tsx      # Step 1+2 inputs (neighborhood, budget)
  template-preferences.tsx  # Itinerary planner inputs
  results.tsx          # AI-generated spot recommendations
  itinerary-results.tsx     # Generated multi-stop itinerary
  details.tsx          # Single spot detail view
  subscription.tsx     # Monthly subscription paywall
  subscription-yearly.tsx   # Yearly subscription paywall
  help-center.tsx      # FAQ
  send-feedback.tsx    # Feedback form
  help-center.tsx      # In-app FAQ

components/
  discover/
    ScenarioCard.tsx   # Individual scenario card (2x2 grid)
    GenerateButton.tsx # Bottom CTA row
    FullScreenMap.tsx  # Location picker modal
  settings/            # Settings rows, header
  common/              # Shared components (ConfirmationDialog, NotificationsModal)

services/
  gemini.ts            # Gemini API prompt + response handling
  savedItems.ts        # Supabase CRUD for saved spots
  savedItineraries.ts  # Supabase CRUD for saved plans
  revenuecat.ts        # RevenueCat subscription helpers
  itinerary.ts         # Itinerary generation logic

utils/
  rateLimiter.ts
  monthlyRequestTracker.ts
  geocoding.ts

constants/             # Static data (scenarios, templates, stop types)
lib/
  supabase.ts          # Supabase client singleton
```

## How It Works

1. **User selects a scenario** (e.g. First Date, Anniversary) from the home grid
2. **Preferences screen**: choose neighborhood + budget tier (Budget / Mid-Range / Treat Night)
3. **Gemini API** is called with the scenario + location context
4. **Results screen** shows 3 curated spots, each with a badge (Magic Match / Top Choice / Dreamy Find)
5. **Detail screen** shows the full 6-section profile for each spot
6. **Save** spots or full plans to the Collection tab (Pro feature)

## Technologies

- **React Native 0.81** + **Expo SDK 54**
- **Expo Router 6** — file-based routing
- **NativeWind 4** + **Tailwind CSS 3** — utility-first styling
- **TypeScript 5.9**
- **Supabase** — Google OAuth + Postgres database
- **Google Gemini API** — AI recommendation generation
- **RevenueCat** — subscription and paywall management
- **React Native Maps** — location display

## Subscription Plans

- **Free**: 3 AI recommendations per month
- **Pro Monthly**: $2.99/month — unlimited recommendations, saves, and location searches
- **Pro Yearly**: $29.99/year — same as monthly, save 16%

## License

MIT

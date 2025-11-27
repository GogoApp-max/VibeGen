# VibeGen - AI-Powered Destination Recommendations

A React Native mobile app built with Expo that uses AI to generate personalized destination recommendations based on your preferences.

## Features

- 🗺️ **Interactive Map Selection**: Tap on the map to select your location
- 🎯 **Category Selection**: Choose from various place categories
- 🎨 **Style/Vibe Selection**: Select the atmosphere you're looking for
- 🤖 **AI-Powered Recommendations**: Get personalized recommendations using Gemini API
- 💾 **Save & Share**: Bookmark favorites and share recommendations

## Setup

### Prerequisites

- Node.js (v18 or higher)
- Expo CLI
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

# Backend URL for receipt verification (IAP)
EXPO_PUBLIC_BACKEND_URL=http://localhost:3000
```

### Getting API Keys

#### Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env` file as `EXPO_PUBLIC_GEMINI_API_KEY`

#### Google Maps API Key

**Step-by-Step Guide:**

1. **Create a Google Cloud Account**

   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Sign in with your Google account (or create one if needed)

2. **Create a New Project**

   - Click on the project dropdown at the top
   - Click "New Project"
   - Enter a project name (e.g., "VibeGen Maps")
   - Click "Create"
   - Wait for the project to be created and select it

3. **Enable Required APIs**

   - In the left sidebar, go to "APIs & Services" > "Library"
   - Search for and enable these APIs:
     - **Maps SDK for Android** (for Android app)
     - **Maps SDK for iOS** (for iOS app)
     - **Geocoding API** (for converting addresses to coordinates and vice versa)
     - **Places API** (REQUIRED for location search/autocomplete - this is what you're missing!)
     - **Places API (New)** (if available, also enable this)
   - Click "Enable" for each API

4. **Create an API Key**

   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "API Key"
   - Copy the API key that appears (you'll see a warning - we'll secure it next)

5. **Secure Your API Key (Recommended)**

   - Click "Restrict Key" on the API key you just created
   - Under "Application restrictions":
     - For Android: Select "Android apps" and add your package name: `com.wanxiaohan.vibegen`
     - For iOS: Select "iOS apps" and add your bundle ID: `com.wanxiaohan.vibegen`
   - Under "API restrictions":
     - Select "Restrict key"
     - Choose only the APIs you enabled:
       - Maps SDK for Android
       - Maps SDK for iOS
       - Geocoding API
       - Places API
       - Places API (New) (if enabled)
   - Click "Save"

6. **Set Up Billing (Required)**

   - Google Maps APIs require a billing account (but they have a free tier)
   - Go to "Billing" in the left sidebar
   - Link a billing account (credit card required)
   - **Free Tier**: Google provides $200/month free credit, which covers:
     - 28,000 map loads per month
     - 40,000 geocoding requests per month
     - This is usually enough for development and small apps

7. **Add API Key to Your Project**

   - Create a `.env` file in your project root (if it doesn't exist)
   - Add your API key:
     ```env
     EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
     ```
   - **Important**: Never commit your `.env` file to git! Make sure `.env` is in your `.gitignore`

8. **For Production Builds**
   - For Android: The API key will be automatically used from your `.env` file
   - For iOS: You may also need to add it to `app.json` under `ios.config.googleMapsApiKey` (optional, as Expo handles it automatically)

**Troubleshooting:**

- If maps don't load: Check that all required APIs are enabled
- If you see "REQUEST_DENIED" error: Make sure **Places API** is enabled in Google Cloud Console
- If location search shows no results: Verify Places API is enabled and billing is set up
- If geocoding doesn't work: Verify Geocoding API is enabled and billing is set up
- If you see "API key not valid": Check that the key is correctly copied to `.env`
- Restart your Expo dev server after adding the API key: `npm start`

#### Supabase Setup

1. Go to [Supabase](https://supabase.com/) and create a new project
2. Navigate to Project Settings > API
3. Copy your Project URL and add it to `.env` as `EXPO_PUBLIC_SUPABASE_URL`
4. Copy your `anon` public key and add it to `.env` as `EXPO_PUBLIC_SUPABASE_ANON_KEY`
5. Enable Email authentication in Authentication > Providers > Email

#### In-App Purchase Setup (For Subscriptions)

See [IAP_IMPLEMENTATION_GUIDE.md](./IAP_IMPLEMENTATION_GUIDE.md) for detailed step-by-step instructions.

**Quick Setup:**

1. **iOS**: Set up products in [App Store Connect](https://appstoreconnect.apple.com)

   - Go to your app → Features → In-App Purchases
   - Create Auto-Renewable Subscriptions for each plan
   - Copy Product IDs (e.g., `com.wanxiaohan.vibegen.basic.monthly`)

2. **Android**: Set up products in [Google Play Console](https://play.google.com/console)

   - Go to your app → Monetize → Subscriptions
   - Create subscription products
   - Use same Product IDs as iOS (or different, your choice)

3. **Backend**: Set up receipt verification server (see `backend-example/` folder)
   - Verify iOS receipts with Apple
   - Verify Android purchases with Google Play
   - Update subscription status in your database

**Important**: Product IDs in `services/iap.ts` must match your App Store Connect and Google Play Console products.

### Running the App

```bash
# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Project Structure

```
├── app/                    # Expo Router pages
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── index.tsx      # Discover/Home screen
│   │   └── collection.tsx # Saved items
│   └── results.tsx        # Results modal
├── components/            # Reusable components
│   └── discover/         # Discovery screen components
├── services/             # API services
│   └── gemini.ts         # Gemini API integration
├── utils/                # Utility functions
│   ├── geocoding.ts      # Geocoding utilities
│   └── arrayUtils.ts     # Array helpers
└── constants/            # App constants
    └── discover.ts      # Discovery constants
```

## How It Works

1. **User Input**: Select categories, styles, number of spots, and location
2. **AI Processing**: The app sends parameters to Gemini API with:
   - System instructions defining AI role
   - User query with preferences
   - JSON schema for structured output
   - Google Search grounding for real-time information
3. **Results Display**: AI-generated recommendations are displayed with:
   - Place name and description
   - Address and tags
   - Category information
   - Save and dismiss options

## Technologies

- **React Native** - Mobile framework
- **Expo** - Development platform
- **Expo Router** - File-based routing
- **NativeWind** - Tailwind CSS for React Native
- **TypeScript** - Type safety
- **Gemini API** - AI recommendations
- **React Native Maps** - Map functionality
- **Supabase** - Authentication and backend services

## License

MIT

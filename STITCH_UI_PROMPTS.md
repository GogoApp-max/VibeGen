# VibeGen UI Redesign Prompts for Stitch

## Design Philosophy
Create a modern, emotion-driven UI that feels warm, inviting, and intuitive. The design should emphasize feelings, moods, and personal connections. Use soft gradients, organic shapes, and micro-interactions that make users feel understood and excited about discovering new places.

---

## 1. DISCOVER SCREEN (Main Home Screen)

**Prompt:**
```
Design a mobile app discovery screen for an emotion-based recommendation app called "VibeGen". 

The screen should have:
- A warm, inviting hero section at the top with the title "Discover Your Perfect Vibe" and subtitle "Your mood decides the itinerary" in elegant typography
- A large, interactive map section showing the user's location with soft, blurred background effects
- A prominent "Vibe" selection section with colorful, emotion-driven chips/badges arranged in a horizontal scrollable grid. Each vibe chip should have:
  * Soft gradient backgrounds (warm oranges, cool blues, vibrant purples, calming greens)
  * Rounded pill shapes with subtle shadows
  * Smooth selection animations (scale up, glow effect when selected)
  * Icons or emoji-like symbols representing each emotion/vibe
- A "Category" section below with similar chip design but more subtle colors
- A floating action button (FAB) in the bottom right corner with:
  * Gradient background (orange to pink gradient)
  * Sparkle/magic icon
  * Text: "Generate"
  * Elevated shadow effect
  * Smooth pulsing animation when ready
- A "Filters" button in the top right with a badge indicator for active filters
- Soft background gradients (warm white to very light peach/blue)
- Generous spacing and breathing room
- Micro-interactions: subtle bounce on selection, smooth transitions

Color palette: Warm oranges (#FFB347), soft blues (#87CEEB), vibrant purples (#A855F7), calming greens (#10B981), warm whites (#FFFBF7)

Style: Modern, emotional, warm, inviting, with organic shapes and soft shadows. Think Instagram meets Headspace - beautiful, calming, but exciting.
```

---

## 2. RESULTS SCREEN (Recommendations List)

**Prompt:**
```
Design a mobile app results screen showing personalized place recommendations based on user's vibe preferences.

The screen should feature:
- A clean header with back button, title "Vibe Recommendations", and share button (Pro badge)
- A summary card at the top showing:
  * Location name with location pin icon in a soft blue gradient circle
  * Selected vibe/category tags in colorful pill badges
  * Active filters as small chips with icons
  * Soft card background with subtle shadow
- Recommendation cards arranged vertically, each card should have:
  * Large hero image (16:9 ratio) with soft rounded corners at top
  * Gradient overlay at bottom of image transitioning from transparent to dark
  * Vibe match score prominently displayed (e.g., "92% vibe match") with:
    - Heart icon in pink/magenta
    - Large percentage number
    - Progress bar with gradient fill
  * Place name in bold, elegant typography
  * Category badge (e.g., "Restaurant") in warm orange
  * Description text in readable gray, 2-3 lines max
  * "Perfect For" tags as small colorful pills (date night, solo, friends, etc.)
  * Quick info row: best time, distance, estimated cost with icons
  * Address in a subtle info box
  * Horizontal scrollable image gallery (3-4 thumbnails) below main content
  * Bookmark icon (top right) - filled when saved, outlined when not
  * Soft card shadow and rounded corners
- Empty state: Beautiful illustration with soft colors, encouraging message
- Loading state: Animated shimmer effect on cards

Color palette: Maintain warm oranges, soft blues, with accent colors for different elements
Style: Card-based, spacious, image-forward design. Each recommendation should feel like a beautiful postcard or Instagram story.
```

---

## 3. DETAILS SCREEN (Single Recommendation View)

**Prompt:**
```
Design a mobile app detail screen for a single place recommendation with rich emotion-focused information.

The screen should include:
- Full-bleed hero image carousel at top (swipeable) with:
  * Image indicators (dots) at bottom
  * Image counter badge (e.g., "3/10")
  * Smooth transitions between images
- Sticky header with back button and place name, transparent overlay on images
- Content sections below image, each with:
  * Section header with icon in colored circle (soft gradient background)
  * Content in elegant card with subtle border and shadow
  * Left accent bar in section color
- Key sections to design:
  1. Vibe Match Score:
     * Large percentage display (e.g., "92%") in vibrant pink/magenta
     * Animated progress bar with gradient
     * Heart icon
     * "match with your vibe" text
  2. VibeGen AI Summary:
     * Sparkle icon in orange gradient circle
     * Rich text description in readable format
     * Left accent bar in warm orange
  3. Why This Vibe?:
     * Lightbulb icon
     * Explanation text with emotional language
  4. Atmosphere:
     * Weather/sun icon in blue
     * Descriptive text about the feeling/ambiance
  5. Quick Info:
     * Perfect For tags (colorful pills)
     * Best Time (clock icon)
     * Crowd Level (people icon)
  6. Mood Boosters:
     * Happy face icon in green
     * List of mood-enhancing features as colorful badges
  7. Photo-Worthy Spots:
     * Camera icon in pink
     * List of Instagram-worthy locations
  8. Contact Information:
     * Clean card with icons for address, hours, phone, website
     * Tappable elements with hover states
- Floating navigation button at bottom:
  * Full-width button with gradient background
  * Navigate icon
  * "Navigate" text
  * Elevated shadow

Color palette: Section-specific colors (pink for vibe match, orange for AI, blue for atmosphere, green for mood)
Style: Rich, detailed, but organized. Each section should feel like reading a beautiful travel guide with emotional storytelling.
```

---

## 4. COLLECTION SCREEN (Saved Recommendations)

**Prompt:**
```
Design a mobile app collection screen showing user's saved recommendations.

The screen should feature:
- Header with:
  * Title "My Collection" in elegant typography
  * Item count badge (e.g., "12 saved items") in warm orange
  * Soft background with subtle gradient
- Empty state (when no items):
  * Large bookmark icon in soft blue gradient circle
  * Heading "No saved items yet"
  * Subtitle "Save recommendations to see them here"
  * Subtle illustration or pattern in background
- Collection grid/list view:
  * Cards similar to results screen but more compact
  * Each card shows:
    - Hero image with rounded corners
    - Place name
    - Category badge
    - Vibe match percentage (small badge)
    - Bookmark icon (filled, warm orange)
    - Tap to view details
  * Cards arranged in vertical list with generous spacing
- Pro upgrade prompt (for free users):
  * Beautiful card with lock icon
  * "Pro Feature" heading
  * Explanation text
  * "Upgrade to Pro" button with gradient

Color palette: Warm oranges for saved state, soft blues for empty state
Style: Personal, curated feel. Like a beautiful photo album or Pinterest board of favorite places.
```

---

## 5. SETTINGS SCREEN

**Prompt:**
```
Design a mobile app settings screen with user profile and subscription management.

The screen should include:
- User profile section at top:
  * Large circular avatar with:
    - User's initial or profile picture
    - Gradient border (blue to orange)
    - Soft shadow
  * User name in bold
  * Email address in subtle gray
  * Sign in prompt if not logged in (with gradient button)
- Subscription section:
  * Current plan display:
    - "Pro" or "Free" badge with gradient background
    - Plan name
    - Request count/status in elegant card
    - "Unlimited" or "X remaining" display
  * "View Plans" or "Change Plan" button with gradient
  * "Restore Purchases" button (subtle, outlined)
- Support section:
  * List items with icons:
    - Help Center (orange icon)
    - Send Feedback (orange icon)
  * Clean, minimal design
- Legal section:
  * Terms of Service (blue icon)
  * Privacy Policy (blue icon)
- Account actions:
  * Sign Out (red, destructive style)
  * Delete Account (red, destructive style)
- Version info at bottom with sparkle icon

Color palette: Gradient accents for premium features, soft grays for content
Style: Clean, organized, trustworthy. Professional but warm.
```

---

## 6. SIGN IN SCREEN

**Prompt:**
```
Design a mobile app sign-in screen with OAuth options.

The screen should have:
- Close button in top left
- Centered logo/brand name "VibeGen" in large, elegant typography
- Subtitle "Sign in to continue" in soft gray
- OAuth buttons:
  * Apple Sign In (black button with white Apple logo and text)
  * Google Sign In (white button with colored Google logo and text)
  * Both buttons:
    - Rounded corners
    - Generous padding
    - Subtle shadows
    - Smooth hover/press states
- Terms and Privacy links at bottom:
  * Small text in gray
  * Links in soft blue
  * Centered alignment
- Background:
  * Soft gradient (warm white to very light peach)
  * Subtle pattern or texture (optional)

Color palette: Clean whites, soft grays, brand blue for links
Style: Minimal, trustworthy, welcoming. Should feel safe and easy.
```

---

## 7. SUBSCRIPTION SCREEN

**Prompt:**
```
Design a mobile app subscription screen with pricing plans.

The screen should feature:
- Header with back button and "Monthly Subscription Plans" title
- Billing period toggle:
  * Segmented control style
  * "Monthly" and "Yearly" options
  * "Save 16%" badge on Yearly option
  * Active state highlighted
- Free tier info card (if applicable):
  * Icon in gray circle
  * "Free Tier" heading
  * Feature list with checkmarks
- Subscription plan card:
  * Large, prominent card with:
    - Icon in colored circle (diamond icon for Pro)
    - Plan name "Pro" in bold
    - Price display: "$X.XX" large, "/month" small
    - Feature list with checkmark icons:
      * Unlimited AI recommendations
      * Unlimited location searches
      * Save unlimited favorites
      * Priority support
      * Share recommendations
    - "Subscribe to Pro" button:
      * Full-width
      * Gradient background (orange to pink)
      * White text
      * Elevated shadow
    - Fine print below button
  * Card should have:
    - Soft shadow
    - Rounded corners
    - Subtle border
- Loading state: Shimmer effect on button when processing

Color palette: Warm oranges and pinks for premium, soft grays for free tier
Style: Premium, trustworthy, exciting. Should make users feel they're getting great value.
```

---

## 8. LOADING STATES & MICRO-INTERACTIONS

**Prompt:**
```
Design loading states and micro-interactions for the emotion-based recommendation app.

Loading states:
- Main loading overlay:
  * Semi-transparent white background (95% opacity)
  * Centered content:
    - Animated spinner in warm orange
    - "Crafting Your Perfect Recommendations" heading
    - Subtitle explaining what's happening
    - Progress indicator (optional)
  * Smooth fade in/out animations

- Skeleton screens:
  * Shimmer effect on cards
  * Placeholder shapes matching content layout
  * Subtle animation (shimmer sweep)

Micro-interactions:
- Button presses:
  * Scale down slightly (0.95)
  * Subtle shadow increase
  * Smooth spring animation back

- Chip/selection:
  * Scale up (1.05) when selected
  * Glow effect
  * Color transition
  * Smooth bounce

- Card interactions:
  * Subtle lift on press
  * Shadow increase
  * Smooth transitions

- Scroll animations:
  * Fade in as cards enter viewport
  * Subtle parallax on hero images

- Success states:
  * Checkmark animation
  * Confetti or sparkle effect (subtle)
  * Haptic feedback indication

Color palette: Warm oranges for primary actions, soft grays for placeholders
Style: Smooth, delightful, responsive. Every interaction should feel satisfying and intentional.
```

---

## 9. EMPTY STATES & ERROR STATES

**Prompt:**
```
Design empty states and error states for the emotion-based recommendation app.

Empty states:
- No recommendations:
  * Large, friendly illustration (soft colors)
  * Heading: "No recommendations found"
  * Subtitle: "Try adjusting your preferences and search again"
  * Action button: "Try Again" with gradient

- Empty collection:
  * Bookmark icon in soft blue gradient circle
  * Heading: "No saved items yet"
  * Subtitle: "Save recommendations to see them here"
  * Encouraging, warm tone

- No search history:
  * Clock icon
  * "Start discovering" message
  * Call-to-action button

Error states:
- Network error:
  * Cloud with X icon
  * "Connection Error" heading
  * "Please check your internet connection" message
  * "Retry" button

- API error:
  * Alert icon
  * "Something went wrong" heading
  * Friendly error message
  * "Try Again" button

- Rate limit:
  * Clock icon
  * "Too many requests" heading
  * Time until reset message
  * Soft warning colors (yellow/orange)

Color palette: Soft blues for empty states, warm oranges for errors (not alarming)
Style: Friendly, helpful, encouraging. Never make users feel bad about errors.
```

---

## 10. COMPONENT LIBRARY & DESIGN SYSTEM

**Prompt:**
```
Create a comprehensive design system for the emotion-based recommendation app.

Color System:
- Primary Colors:
  * Warm Orange: #FFB347 (main CTA, vibes)
  * Soft Blue: #87CEEB (secondary actions, info)
  * Vibrant Pink: #EC4899 (vibe match, emotions)
  * Calming Green: #10B981 (mood boosters, success)
- Neutrals:
  * Warm White: #FFFBF7 (backgrounds)
  * Soft Gray: #F3F4F6 (cards, subtle backgrounds)
  * Medium Gray: #6B7280 (text secondary)
  * Dark Gray: #1F2937 (text primary)
- Gradients:
  * Orange to Pink: For primary CTAs
  * Blue to Purple: For secondary elements
  * Warm White to Peach: For backgrounds

Typography:
- Headings: Bold, warm, readable (SF Pro Display or similar)
- Body: Regular, comfortable line height
- Captions: Smaller, subtle

Spacing:
- Base unit: 4px
- Generous padding (16-24px)
- Comfortable gaps between elements (12-16px)

Shadows:
- Soft, subtle shadows (not harsh)
- Multiple elevation levels
- Colored shadows for emphasis (orange glow)

Border Radius:
- Small: 8px (badges, small elements)
- Medium: 12px (cards, buttons)
- Large: 16-20px (large cards, modals)
- Full: Pills, circles

Icons:
- Rounded, friendly style
- Consistent stroke width
- Color-coded by function

Components:
- Buttons: Gradient backgrounds, rounded, elevated
- Cards: Soft shadows, rounded corners, subtle borders
- Chips: Pill-shaped, colorful, with icons
- Inputs: Clean, minimal, with subtle focus states
- Modals: Rounded, with backdrop blur

Style: Cohesive, warm, emotional, modern. Every element should feel intentional and delightful.
```

---

## Implementation Notes

1. **Gradients**: Use subtle gradients throughout for depth and warmth
2. **Animations**: Keep animations smooth (60fps) and purposeful
3. **Accessibility**: Ensure sufficient contrast ratios and touch targets (44x44pt minimum)
4. **Dark Mode**: Consider dark mode variants with warm dark backgrounds
5. **Platform**: Design for iOS first, then adapt for Android (Material Design principles)
6. **Emotion**: Every screen should evoke positive emotions - excitement, curiosity, warmth

---

## Key Design Principles

1. **Emotion-First**: Every element should connect with users emotionally
2. **Warmth**: Use warm colors and soft shapes
3. **Clarity**: Information hierarchy should be clear and intuitive
4. **Delight**: Micro-interactions should surprise and delight
5. **Trust**: Premium features should feel valuable, not pushy
6. **Personalization**: Make users feel understood and special




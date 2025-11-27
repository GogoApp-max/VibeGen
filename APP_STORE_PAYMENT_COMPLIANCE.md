# App Store Payment Compliance Guide

## ⚠️ Important: Your Current Implementation is NOT Compliant

Your app provides **digital subscriptions** (AI recommendations), which means you **MUST** use platform-native payment systems:

- **iOS**: Apple In-App Purchase (IAP)
- **Android**: Google Play Billing

Using Stripe directly in the app will cause your app to be **rejected** by both stores.

## Solution: Hybrid Approach

You have two options:

### Option 1: Use Platform IAP (Required for App Stores) ✅

Implement native In-App Purchases for iOS and Android.

### Option 2: Web-Only Payments (Alternative)

- Remove subscription functionality from the mobile app
- Offer subscriptions only on your website
- Users can subscribe via web, then login to app
- App checks subscription status from your backend

## Option 1: Implementing Native IAP (Recommended)

### For iOS - Apple In-App Purchase

#### Step 1: Install Required Package

```bash
npm install react-native-iap
# or
npx expo install expo-in-app-purchases
```

#### Step 2: Set Up App Store Connect

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Create your app
3. Go to **Features** → **In-App Purchases**
4. Create subscriptions for each plan:
   - Basic Monthly
   - Basic Yearly
   - Pro Monthly
   - Pro Yearly
   - Premium Monthly
   - Premium Yearly
5. Copy the **Product IDs** (e.g., `com.wanxiaohan.vibegen.basic.monthly`)

#### Step 3: Update Subscription Component

Replace Stripe with IAP:

```typescript
import * as InAppPurchases from "expo-in-app-purchases";

// Product IDs from App Store Connect
const PRODUCT_IDS = {
  basic_monthly: "com.wanxiaohan.vibegen.basic.monthly",
  basic_yearly: "com.wanxiaohan.vibegen.basic.yearly",
  pro_monthly: "com.wanxiaohan.vibegen.pro.monthly",
  pro_yearly: "com.wanxiaohan.vibegen.pro.yearly",
  premium_monthly: "com.wanxiaohan.vibegen.premium.monthly",
  premium_yearly: "com.wanxiaohan.vibegen.premium.yearly",
};
```

### For Android - Google Play Billing

#### Step 1: Set Up Google Play Console

1. Go to [Google Play Console](https://play.google.com/console)
2. Create your app
3. Go to **Monetize** → **Subscriptions**
4. Create subscription products (same as iOS)
5. Copy the **Product IDs**

#### Step 2: Use Same react-native-iap Package

The `react-native-iap` package works for both iOS and Android.

## Option 2: Web-Only Subscriptions (Simpler)

### Implementation Steps

1. **Remove subscription UI from mobile app**

   - Keep subscription status checking
   - Show "Subscribe on Web" button that opens your website

2. **Create subscription page on your website**

   - Use Stripe Checkout (this is allowed on web)
   - Users subscribe via website

3. **Backend syncs subscription status**
   - When user subscribes on web, update database
   - App checks subscription status from your backend
   - App grants access based on subscription tier

### Example Implementation

```typescript
// In your app
const handleSubscribe = () => {
  // Open website subscription page
  Linking.openURL("https://yourwebsite.com/subscribe");
};

// Check subscription status
const checkSubscription = async () => {
  const response = await fetch(`${BACKEND_URL}/subscription-status`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  const { subscription } = await response.json();
  return subscription;
};
```

## Recommended Approach: Hybrid

**Best Practice**: Use IAP for mobile, Stripe for web

1. **Mobile App**: Use native IAP (iOS + Android)
2. **Website**: Use Stripe Checkout
3. **Backend**: Sync both payment methods to same subscription system

This gives you:

- ✅ App Store compliance
- ✅ Web subscription option
- ✅ Unified subscription management

## Migration Path

### Phase 1: Quick Fix (Web-Only)

- Remove Stripe from mobile app
- Add "Subscribe on Web" button
- Keep Stripe for website

### Phase 2: Full Compliance (IAP)

- Implement native IAP
- Remove web-only workaround
- Full App Store compliance

## Cost Comparison

### Platform Fees

- **Apple IAP**: 30% (first year), 15% (after year 1 for subscriptions)
- **Google Play**: 15% (for subscriptions)
- **Stripe**: 2.9% + $0.30 per transaction

### Revenue Impact Example

- $4.99 subscription:
  - Apple IAP: You get $3.49 (30% fee) or $4.24 (15% fee)
  - Stripe: You get $4.85 (2.9% fee)
  - **But**: Stripe not allowed for digital subscriptions!

## Legal Requirements

### Apple App Store Review Guidelines

**Section 3.1.1 - In-App Purchase:**

> "Apps offering subscriptions must use the in-app purchase system"

**Section 3.1.3(b) - "Reader" Apps:**

> Even "reader" apps (like Netflix) must use IAP, though they can link to external signup

### Google Play Policies

**Digital Goods:**

> "Apps offering digital content must use Google Play Billing"

## What Happens If You Submit with Stripe?

- **iOS**: App will be rejected during review
- **Android**: App may be rejected or removed after publication
- **Risk**: Account suspension for repeated violations

## Next Steps

1. **Decide on approach**:

   - Option A: Implement IAP (recommended)
   - Option B: Web-only subscriptions

2. **If choosing IAP**:

   - Set up App Store Connect products
   - Set up Google Play Console products
   - Implement `react-native-iap` or `expo-in-app-purchases`
   - Update subscription component

3. **If choosing web-only**:
   - Remove Stripe from mobile app
   - Create web subscription page
   - Add subscription status checking

## Resources

- [Apple IAP Documentation](https://developer.apple.com/in-app-purchase/)
- [Google Play Billing](https://developer.android.com/google/play/billing)
- [react-native-iap](https://github.com/dooboolab/react-native-iap)
- [Expo In-App Purchases](https://docs.expo.dev/versions/latest/sdk/in-app-purchases/)

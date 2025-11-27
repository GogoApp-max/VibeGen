# In-App Purchase Implementation Guide

## Quick Start: Using expo-in-app-purchases

### Step 1: Install Package

```bash
npx expo install expo-in-app-purchases
```

### Step 2: Configure App Store Connect (iOS)

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Select your app
3. Go to **Features** → **In-App Purchases** → **+**
4. Select **Auto-Renewable Subscriptions**
5. Create Subscription Group (e.g., "VibeGen Subscriptions")
6. Add each subscription:
   - Basic Monthly: `com.wanxiaohan.vibegen.basic.monthly`
   - Basic Yearly: `com.wanxiaohan.vibegen.basic.yearly`
   - Pro Monthly: `com.wanxiaohan.vibegen.pro.monthly`
   - Pro Yearly: `com.wanxiaohan.vibegen.pro.yearly`
   - Premium Monthly: `com.wanxiaohan.vibegen.premium.monthly`
   - Premium Yearly: `com.wanxiaohan.vibegen.premium.yearly`

### Step 3: Configure Google Play Console (Android)

1. Go to [Google Play Console](https://play.google.com/console)
2. Select your app
3. Go to **Monetize** → **Subscriptions**
4. Create base plan for each subscription
5. Use same Product IDs as iOS (or different, your choice)

### Step 4: Update Subscription Component

Replace Stripe code with IAP code:

```typescript
import * as InAppPurchases from "expo-in-app-purchases";
import { Platform } from "react-native";

const PRODUCT_IDS = {
  basic_monthly: Platform.select({
    ios: "com.wanxiaohan.vibegen.basic.monthly",
    android: "com.wanxiaohan.vibegen.basic.monthly",
  }),
  // ... other products
};

const handleSubscribe = async (plan: Plan) => {
  const productId =
    billingPeriod === "monthly" ? plan.monthlyProductId : plan.yearlyProductId;

  try {
    // Connect to store
    await InAppPurchases.connectAsync();

    // Purchase
    const { responseCode, results } = await InAppPurchases.purchaseItemAsync(
      productId
    );

    if (responseCode === InAppPurchases.IAPResponseCode.OK) {
      // Purchase successful
      // Verify receipt with your backend
      await verifyPurchase(results[0]);
    }
  } catch (error) {
    console.error("Purchase error:", error);
  }
};
```

### Step 5: Verify Receipts on Backend

Always verify receipts server-side:

```javascript
// Backend: Verify iOS receipt
const verifyIOSReceipt = async (receiptData) => {
  const response = await fetch("https://buy.itunes.apple.com/verifyReceipt", {
    method: "POST",
    body: JSON.stringify({
      "receipt-data": receiptData,
      password: process.env.APPLE_SHARED_SECRET,
    }),
  });
  return response.json();
};

// Backend: Verify Android purchase
const verifyAndroidPurchase = async (packageName, productId, purchaseToken) => {
  const { google } = require("googleapis");
  // Use Google Play Developer API
};
```

## Alternative: Using react-native-iap

If `expo-in-app-purchases` doesn't meet your needs:

```bash
npm install react-native-iap
```

This requires native code configuration. See their [documentation](https://github.com/dooboolab/react-native-iap).

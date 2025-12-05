# RevenueCat Integration Setup Guide

This guide will help you complete the RevenueCat setup for your VibeGen app.

## ✅ What's Already Implemented

1. **SDK Installation**: `react-native-purchases` and `react-native-purchases-ui` are installed
2. **Service Layer**: RevenueCat service (`services/revenuecat.ts`) with all core functionality
3. **Context Provider**: RevenueCat context (`contexts/RevenueCatContext.tsx`) for state management
4. **UI Components**:
   - RevenueCat Paywall component (`components/subscription/RevenueCatPaywall.tsx`)
   - Updated subscription pages with purchase flow
   - Settings page with subscription status and management
5. **Entitlement Checking**: Utility functions for checking "VibeGen Pro" entitlement
6. **Error Handling**: Comprehensive error handling throughout

## 📋 Next Steps: Configure RevenueCat Dashboard

### Step 1: Create Products in App Store Connect (iOS)

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Select your app: **VibeGen**
3. Navigate to **Features** → **In-App Purchases** → **+**
4. Select **Auto-Renewable Subscriptions**
5. Create a Subscription Group: **"VibeGen Subscriptions"**

#### Create Monthly Subscription:

- **Product ID**: `monthly` (or `com.wanxiaohan.vibegen.monthly`)
- **Reference Name**: VibeGen Pro Monthly
- **Subscription Duration**: 1 Month
- **Price**: Set your desired price (e.g., $9.99)
- **Display Name**: VibeGen Pro Monthly
- **Description**: Monthly subscription to VibeGen Pro

#### Create Yearly Subscription:

- **Product ID**: `yearly` (or `com.wanxiaohan.vibegen.yearly`)
- **Reference Name**: VibeGen Pro Yearly
- **Subscription Duration**: 1 Year
- **Price**: Set your desired price (e.g., $99.99)
- **Display Name**: VibeGen Pro Yearly
- **Description**: Yearly subscription to VibeGen Pro

### Step 2: Create Products in Google Play Console (Android)

1. Go to [Google Play Console](https://play.google.com/console)
2. Select your app: **VibeGen**
3. Navigate to **Monetize** → **Subscriptions** → **Create subscription**
4. Create base plans for each subscription:

#### Create Monthly Subscription:

- **Product ID**: `monthly` (or `com.wanxiaohan.vibegen.monthly`)
- **Name**: VibeGen Pro Monthly
- **Billing Period**: 1 month
- **Price**: Set your desired price

#### Create Yearly Subscription:

- **Product ID**: `yearly` (or `com.wanxiaohan.vibegen.yearly`)
- **Name**: VibeGen Pro Yearly
- **Billing Period**: 1 year
- **Price**: Set your desired price

### Step 3: Configure RevenueCat Dashboard

1. Go to [RevenueCat Dashboard](https://app.revenuecat.com)
2. Select your project (or create a new one)

#### 3.1 Add App Store App

- Go to **Apps** → **+ Add App**
- **Platform**: iOS
- **Bundle ID**: `com.wanxiaohan.vibegen`
- **App Store Connect API Key**: Connect your App Store Connect account
- **Shared Secret**: Get from App Store Connect → Your App → App Information → App-Specific Shared Secret

#### 3.2 Add Google Play App

- Go to **Apps** → **+ Add App**
- **Platform**: Android
- **Package Name**: `com.wanxiaohan.vibegen`
- **Google Play Service Account**: Connect your Google Play account

#### 3.3 Create Entitlement

- Go to **Entitlements** → **+ New**
- **Identifier**: `VibeGen Pro`
- **Description**: VibeGen Pro subscription entitlement

#### 3.4 Create Products

- Go to **Products** → **+ New**
- Create products matching your App Store/Play Store product IDs:

  - **Identifier**: `monthly`
  - **Type**: Subscription
  - **Store Product IDs**:
    - iOS: `monthly` (or your iOS product ID)
    - Android: `monthly` (or your Android product ID)
  - **Entitlements**: Assign to "VibeGen Pro"

- Repeat for yearly:
  - **Identifier**: `yearly`
  - **Type**: Subscription
  - **Store Product IDs**:
    - iOS: `yearly` (or your iOS product ID)
    - Android: `yearly` (or your Android product ID)
  - **Entitlements**: Assign to "VibeGen Pro"

#### 3.5 Create Offering

- Go to **Offerings** → **+ New**
- **Identifier**: `default` (or any identifier)
- **Description**: Default offering for VibeGen Pro
- **Packages**: Add both `monthly` and `yearly` products
- **Metadata**: Optional - add any additional metadata

#### 3.6 Create Paywall (Optional but Recommended)

- Go to **Paywalls** → **+ New**
- **Name**: VibeGen Pro Paywall
- **Offering**: Select your default offering
- **Design**: Customize the paywall design
- **Localization**: Add translations if needed

#### 3.7 Get API Keys

- Go to **Project Settings** → **API Keys**
- Copy your **Public API Key** (already configured in code: `test_jQDPSOlfQZSNZAAsbAUWwVirHaK`)
- For production, use the **Public API Key** from your production project

### Step 4: Update Product Identifiers (If Needed)

If your product IDs differ from `monthly` and `yearly`, update them in:

1. **RevenueCat Dashboard**: Update product identifiers
2. **App Code**: Update `PRODUCT_IDS` in `services/revenuecat.ts` if needed:

```typescript
export const PRODUCT_IDS = {
  MONTHLY: "your-monthly-product-id",
  YEARLY: "your-yearly-product-id",
};
```

### Step 5: Test the Integration

1. **Build and run your app**:

   ```bash
   npm run ios
   # or
   npm run android
   ```

2. **Test Purchase Flow**:

   - Navigate to Settings → Subscription Plans
   - Try purchasing a subscription
   - Verify entitlement is granted

3. **Test Entitlement Checking**:

   - Check if `isPro` is true after purchase
   - Verify subscription status in Settings

4. **Test Restore Purchases**:
   - Sign out and sign back in
   - Use "Restore Purchases" button
   - Verify subscription is restored

## 🔧 Configuration Details

### API Key

The test API key is configured in `services/revenuecat.ts`:

```typescript
const REVENUECAT_API_KEY = "test_jQDPSOlfQZSNZAAsbAUWwVirHaK";
```

**For Production**: Update this to your production API key before releasing.

### Entitlement Identifier

The entitlement identifier is set to `VibeGen Pro`:

```typescript
export const ENTITLEMENT_ID = "VibeGen Pro";
```

Make sure this matches exactly what you create in the RevenueCat dashboard.

## 📱 Features Implemented

### 1. Subscription Purchase Flow

- ✅ Purchase packages from subscription pages
- ✅ Handle purchase errors gracefully
- ✅ Show loading states during purchase
- ✅ Refresh customer info after purchase

### 2. Entitlement Checking

- ✅ Check "VibeGen Pro" entitlement status
- ✅ Display subscription status in Settings
- ✅ Show expiration date and renewal status

### 3. RevenueCat Paywall UI

- ✅ Custom paywall component using `PaywallView`
- ✅ Integrated into Settings page
- ✅ Handles purchase completion and errors

### 4. Customer Center

- ✅ "Manage Subscription" button for active subscribers
- ✅ Opens platform-specific subscription management
- ✅ Fallback to App Store/Play Store URLs

### 5. Restore Purchases

- ✅ "Restore Purchases" button in Settings
- ✅ Restores previous purchases
- ✅ Updates subscription status

## 🧪 Testing Checklist

- [ ] Products appear correctly in subscription pages
- [ ] Purchase flow completes successfully
- [ ] Entitlement is granted after purchase
- [ ] Subscription status displays correctly
- [ ] Restore purchases works
- [ ] Customer Center opens correctly
- [ ] Error handling works for cancelled purchases
- [ ] Error handling works for failed purchases

## 🐛 Troubleshooting

### Products Not Showing

- Verify product IDs match between App Store/Play Store and RevenueCat
- Check that products are approved in App Store Connect/Play Console
- Ensure offering is set as "current" in RevenueCat dashboard
- Verify API key is correct

### Purchases Not Completing

- Check that you're testing on a real device (not simulator for iOS)
- Verify sandbox test account is set up correctly
- Check RevenueCat dashboard for purchase events
- Review error messages in console

### Entitlement Not Granting

- Verify entitlement identifier matches exactly: `VibeGen Pro`
- Check that products are assigned to the entitlement in RevenueCat
- Ensure customer info is refreshed after purchase

## 📚 Additional Resources

- [RevenueCat React Native Documentation](https://www.revenuecat.com/docs/getting-started/installation/reactnative)
- [RevenueCat Paywalls Guide](https://www.revenuecat.com/docs/tools/paywalls)
- [RevenueCat Customer Center Guide](https://www.revenuecat.com/docs/tools/customer-center)
- [RevenueCat Entitlements Guide](https://www.revenuecat.com/docs/entitlements)

## 🔐 Security Notes

- **Never commit production API keys** to version control
- Use environment variables for API keys in production
- The test API key is safe to use in development
- Always verify purchases server-side for production apps

## 🚀 Production Checklist

Before releasing to production:

- [ ] Update API key to production key
- [ ] Test all purchase flows in production environment
- [ ] Verify products are live in App Store/Play Store
- [ ] Set up server-side receipt validation (recommended)
- [ ] Configure webhook endpoints for subscription events
- [ ] Test subscription renewal flows
- [ ] Test subscription cancellation flows
- [ ] Verify Customer Center works in production

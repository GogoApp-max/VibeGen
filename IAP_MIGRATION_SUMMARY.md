# IAP Migration Summary

## ✅ Completed Changes

### 1. Removed Stripe Integration

- ❌ Removed `@stripe/stripe-react-native` package
- ❌ Deleted `services/stripe.ts`
- ✅ Installed `expo-in-app-purchases` package

### 2. Created IAP Service

- ✅ Created `services/iap.ts` with:
  - IAP connection management
  - Product fetching
  - Purchase handling with listener pattern
  - Receipt verification
  - Transaction finishing

### 3. Updated Subscription Component

- ✅ Replaced Stripe checkout with IAP purchase flow
- ✅ Added purchase listener setup
- ✅ Added receipt verification flow
- ✅ Updated to use Product IDs instead of Price IDs

### 4. Updated Backend Examples

- ✅ Created `backend-example/receipt-verification.js` for IAP
- ✅ Updated `backend-example/server.js` (marked as deprecated)

### 5. Updated Documentation

- ✅ Updated README.md with IAP setup instructions
- ✅ Removed Stripe references from environment variables

## 📋 Next Steps Required

### 1. Set Up App Store Connect (iOS)

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Select your app
3. Go to **Features** → **In-App Purchases** → **+**
4. Select **Auto-Renewable Subscriptions**
5. Create Subscription Group: "VibeGen Subscriptions"
6. Add each subscription with these Product IDs:
   - `com.wanxiaohan.vibegen.basic.monthly`
   - `com.wanxiaohan.vibegen.basic.yearly`
   - `com.wanxiaohan.vibegen.pro.monthly`
   - `com.wanxiaohan.vibegen.pro.yearly`
   - `com.wanxiaohan.vibegen.premium.monthly`
   - `com.wanxiaohan.vibegen.premium.yearly`
7. Set pricing for each
8. Get **Shared Secret** from App Store Connect → Your App → App Information → App-Specific Shared Secret

### 2. Set Up Google Play Console (Android)

1. Go to [Google Play Console](https://play.google.com/console)
2. Select your app
3. Go to **Monetize** → **Subscriptions** → **Create subscription**
4. Create base plans for each subscription
5. Use same Product IDs as iOS (or different, your choice)
6. Set up Google Play Developer API for receipt verification

### 3. Update Backend Server

1. Update `backend-example/receipt-verification.js`:

   - Add Apple Shared Secret to `.env`: `APPLE_SHARED_SECRET=...`
   - Set up Google Service Account for Android verification
   - Implement database updates (Supabase integration)

2. Deploy backend server

3. Update `EXPO_PUBLIC_BACKEND_URL` in app's `.env`

### 4. Test IAP

**iOS Testing:**

- Use sandbox test accounts
- Test in Simulator or TestFlight
- Use test products

**Android Testing:**

- Use internal test track
- Test with test accounts
- Verify purchases in Google Play Console

### 5. Update Product IDs (If Needed)

If you want different Product IDs, update them in:

- `services/iap.ts` → `PRODUCT_IDS` object
- Make sure they match App Store Connect and Google Play Console

## 🔧 Configuration Files

### Environment Variables (.env)

Remove:

- `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `EXPO_PUBLIC_STRIPE_PRICE_*` (all 6)

Keep/Add:

- `EXPO_PUBLIC_BACKEND_URL` (for receipt verification)

### Backend .env

Add:

- `APPLE_SHARED_SECRET=your_shared_secret`
- `GOOGLE_SERVICE_ACCOUNT_KEY=path/to/service-account.json`

## 📝 Important Notes

1. **Purchase Listener**: The purchase listener is set up globally in the subscription component. Purchases are handled asynchronously through callbacks.

2. **Receipt Verification**: Always verify receipts server-side. The app sends receipts to your backend for verification.

3. **Transaction Finishing**: After verifying a receipt, call `finishTransaction()` to acknowledge the purchase.

4. **Testing**: IAP can only be tested on real devices or TestFlight/Internal Testing. Simulators have limited IAP support.

5. **Product IDs**: Must exactly match what you set up in App Store Connect and Google Play Console.

## 🐛 Troubleshooting

- **"Product not found"**: Check Product IDs match App Store Connect/Google Play Console
- **"Not connected"**: Ensure `initializeIAP()` is called and returns true
- **Purchase not completing**: Check purchase listener is set up before calling `purchaseItemAsync`
- **Receipt verification fails**: Check backend is running and Apple/Google credentials are correct

## 📚 Resources

- [Expo In-App Purchases Docs](https://docs.expo.dev/versions/latest/sdk/in-app-purchases/)
- [Apple IAP Guide](https://developer.apple.com/in-app-purchase/)
- [Google Play Billing](https://developer.android.com/google/play/billing)
- [IAP Implementation Guide](./IAP_IMPLEMENTATION_GUIDE.md)
- [App Store Compliance Guide](./APP_STORE_PAYMENT_COMPLIANCE.md)

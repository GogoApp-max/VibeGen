# Complete Apple Developer Setup Guide: IAP, TestFlight & App Store Submission

This guide walks you through everything you need to do after enrolling in the Apple Developer Program to implement IAP and submit your app to TestFlight and the App Store.

## Prerequisites

✅ You've enrolled in Apple Developer Program ($99/year)
✅ Your app code is ready (RevenueCat is already integrated)
✅ Bundle ID: `com.wanxiaohan.vibegen`

---

## Phase 1: App Store Connect Setup

### Step 1.1: Create Your App in App Store Connect

1. **Go to App Store Connect**

   - Visit [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
   - Sign in with your Apple Developer account

2. **Create New App**

   - Click **"My Apps"** → **"+"** → **"New App"**
   - Fill in:
     - **Platform**: iOS
     - **Name**: VibeGen
     - **Primary Language**: English (or your preferred language)
     - **Bundle ID**: Select `com.wanxiaohan.vibegen` (if it exists) or create it
     - **SKU**: `vibegen-001` (any unique identifier)
     - **User Access**: Full Access (or Admin)

3. **Create Bundle ID (if needed)**
   - If Bundle ID doesn't exist:
     - Go to [developer.apple.com/account/resources/identifiers/list](https://developer.apple.com/account/resources/identifiers/list)
     - Click **"+"** → **"App IDs"**
     - **Description**: VibeGen
     - **Bundle ID**: `com.wanxiaohan.vibegen`
     - **Capabilities**: Enable "In-App Purchase"
     - Click **"Continue"** → **"Register"**

### Step 1.2: Create In-App Purchase Products

1. **Navigate to In-App Purchases**

   - In App Store Connect, select your **VibeGen** app
   - Go to **"Features"** → **"In-App Purchases"**
   - Click **"+"** → **"Auto-Renewable Subscriptions"**

2. **Create Subscription Group**

   - **Subscription Group Reference Name**: `VibeGen Subscriptions`
   - Click **"Create"**

3. **Create Monthly Subscription**

   - Click **"+"** in the subscription group
   - **Product ID**: `monthly` (or `com.wanxiaohan.vibegen.monthly`)
   - **Reference Name**: VibeGen Pro Monthly
   - **Subscription Duration**: 1 Month
   - Click **"Create"**

   Then configure:

   - **Display Name**: VibeGen Pro Monthly
   - **Description**: Monthly subscription to VibeGen Pro with full access to AI-powered recommendations
   - **Price**: Select your price (e.g., $9.99/month)
   - **Review Information**: Add screenshots and description for App Review
   - Click **"Save"**

4. **Create Yearly Subscription**

   - Click **"+"** again in the same subscription group
   - **Product ID**: `yearly` (or `com.wanxiaohan.vibegen.yearly`)
   - **Reference Name**: VibeGen Pro Yearly
   - **Subscription Duration**: 1 Year
   - Click **"Create"**

   Then configure:

   - **Display Name**: VibeGen Pro Yearly
   - **Description**: Annual subscription to VibeGen Pro with full access to AI-powered recommendations
   - **Price**: Select your price (e.g., $99.99/year - typically 2 months free vs monthly)
   - **Review Information**: Add screenshots and description
   - Click **"Save"**

5. **Submit for Review**
   - Both subscriptions need to be submitted for review
   - Click **"Submit for Review"** on each product
   - ⚠️ **Important**: Products must be approved before you can test purchases

### Step 1.3: Get App-Specific Shared Secret

1. **Navigate to App Information**
   - In App Store Connect → Your App → **"App Information"**
   - Scroll to **"App-Specific Shared Secret"**
   - Click **"Generate"** or copy existing secret
   - **Save this secret** - you'll need it for RevenueCat

---

## Phase 2: RevenueCat Dashboard Configuration

### Step 2.1: Create/Select RevenueCat Project

1. **Go to RevenueCat Dashboard**

   - Visit [app.revenuecat.com](https://app.revenuecat.com)
   - Sign in or create account (free tier available)

2. **Create New Project** (if needed)
   - Click **"New Project"**
   - **Project Name**: VibeGen
   - Click **"Create"**

### Step 2.2: Add iOS App to RevenueCat

1. **Add App**

   - Go to **"Apps"** → **"+ Add App"**
   - **Platform**: iOS
   - **Bundle ID**: `com.wanxiaohan.vibegen`
   - Click **"Next"**

2. **Connect App Store Connect**

   - **Option A: API Key (Recommended)**

     - Go to App Store Connect → **"Users and Access"** → **"Keys"** → **"App Store Connect API"**
     - Click **"Generate API Key"**
     - **Name**: RevenueCat Integration
     - **Access**: Admin
     - Download the `.p8` key file
     - Copy **Key ID** and **Issuer ID**
     - In RevenueCat, select **"App Store Connect API Key"**
     - Upload `.p8` file, enter Key ID and Issuer ID

   - **Option B: Username/Password (Alternative)**
     - Enter your App Store Connect username and password
     - Less secure, but simpler

3. **Add Shared Secret**
   - Paste the **App-Specific Shared Secret** from Step 1.3
   - Click **"Save"**

### Step 2.3: Create Entitlement

1. **Create Entitlement**
   - Go to **"Entitlements"** → **"+ New"**
   - **Identifier**: `VibeGen Pro` (must match your code!)
   - **Description**: VibeGen Pro subscription entitlement
   - Click **"Create"**

### Step 2.4: Create Products in RevenueCat

1. **Create Monthly Product**

   - Go to **"Products"** → **"+ New"**
   - **Identifier**: `monthly`
   - **Type**: Subscription
   - **Store Product IDs**:
     - **iOS**: `monthly` (must match App Store Connect Product ID)
   - **Entitlements**: Select **"VibeGen Pro"**
   - Click **"Create"**

2. **Create Yearly Product**
   - Go to **"Products"** → **"+ New"**
   - **Identifier**: `yearly`
   - **Type**: Subscription
   - **Store Product IDs**:
     - **iOS**: `yearly` (must match App Store Connect Product ID)
   - **Entitlements**: Select **"VibeGen Pro"**
   - Click **"Create"**

### Step 2.5: Create Offering

1. **Create Default Offering**
   - Go to **"Offerings"** → **"+ New"**
   - **Identifier**: `default` (or any identifier)
   - **Description**: Default offering for VibeGen Pro
   - **Packages**: Add both `monthly` and `yearly` products
   - **Set as Current**: ✅ (important!)
   - Click **"Save"**

### Step 2.6: Get API Keys

1. **Copy API Keys**

   - Go to **"Project Settings"** → **"API Keys"**
   - Copy your **Public API Key** (starts with `pk_` or `test_`)
   - ⚠️ **Note**: You're currently using a test key. Update to production key before release.

2. **Update API Key in Code** (if different)
   - Open `services/revenuecat.ts`
   - Update `REVENUECAT_API_KEY` if needed

---

## Phase 3: Xcode Configuration

### Step 3.1: Configure Signing & Capabilities

1. **Open Xcode Project**

   ```bash
   cd ios
   open VibeGen.xcworkspace
   # or if using Expo
   npx expo prebuild
   ```

2. **Configure Signing**

   - Select **"VibeGen"** project in left sidebar
   - Select **"VibeGen"** target
   - Go to **"Signing & Capabilities"** tab
   - **Team**: Select your Apple Developer team
   - **Bundle Identifier**: `com.wanxiaohan.vibegen`
   - ✅ **Automatically manage signing** should be checked

3. **Verify Capabilities**
   - Ensure **"In-App Purchase"** capability is enabled
   - If not, click **"+ Capability"** → **"In-App Purchase"**

### Step 3.2: Update Info.plist (if needed)

- Usually handled automatically by Expo
- Verify `ios/VibeGen/Info.plist` has correct Bundle ID

---

## Phase 4: Testing IAP Locally

### Step 4.1: Create Sandbox Test Account

1. **Create Test User**
   - Go to App Store Connect → **"Users and Access"** → **"Sandbox"** → **"Testers"**
   - Click **"+"** → **"Test User"**
   - Fill in:
     - **Email**: Use a real email (e.g., `test1@yourdomain.com`)
     - **Password**: Create a password
     - **Country/Region**: Select your region
   - Click **"Invite"**
   - ⚠️ **Important**: Use this account ONLY for testing. Don't use your real Apple ID.

### Step 4.2: Test on Physical Device

1. **Build and Run**

   ```bash
   npx expo run:ios --device
   # or
   npm run ios
   ```

2. **Sign Out of App Store on Device**

   - Go to **Settings** → **App Store**
   - Sign out of your regular Apple ID

3. **Test Purchase Flow**
   - Open your app
   - Navigate to subscription page
   - Try to purchase
   - When prompted, sign in with **Sandbox Test Account**
   - Complete purchase (it's free in sandbox)
   - Verify entitlement is granted

### Step 4.3: Verify in RevenueCat Dashboard

1. **Check Events**
   - Go to RevenueCat Dashboard → **"Events"**
   - You should see purchase events from your test

---

## Phase 5: Prepare for TestFlight

### Step 5.1: Complete App Store Information

1. **App Information**

   - In App Store Connect → Your App
   - Fill in:
     - **Category**: Select appropriate categories
     - **Privacy Policy URL**: Add your privacy policy URL
     - **Support URL**: Add your support URL
     - **Marketing URL** (optional): Your website

2. **App Privacy**

   - Go to **"App Privacy"**
   - Answer privacy questions
   - Declare data collection practices

3. **Pricing and Availability**
   - Go to **"Pricing and Availability"**
   - Set price (usually Free)
   - Select countries/regions

### Step 5.2: Prepare App Screenshots & Metadata

1. **Screenshots** (Required)

   - **6.5" Display (iPhone 14 Pro Max)**: 1290 x 2796 pixels
   - **5.5" Display (iPhone 8 Plus)**: 1242 x 2208 pixels
   - Minimum 1 screenshot, recommended 3-5
   - Show key features of your app

2. **App Preview** (Optional but recommended)

   - 30-second video showcasing your app

3. **Description**

   - **Name**: VibeGen (30 characters max)
   - **Subtitle**: Brief tagline (30 characters max)
   - **Description**: Full app description (up to 4000 characters)
   - **Keywords**: Comma-separated keywords (100 characters max)
   - **Promotional Text** (optional): Can be updated without review

4. **App Icon**
   - 1024 x 1024 pixels
   - No transparency
   - Already configured in your `app.json`

### Step 5.3: Build Archive for TestFlight

1. **Update Version Number**

   - In `app.json`, ensure version is `1.0.0` (or increment)
   - Build number will auto-increment

2. **Create Production Build**

   ```bash
   # Using EAS Build (Recommended for Expo)
   npm install -g eas-cli
   eas login
   eas build --platform ios --profile production

   # OR using Xcode
   npx expo prebuild
   cd ios
   xcodebuild -workspace VibeGen.xcworkspace \
     -scheme VibeGen \
     -configuration Release \
     -archivePath ./build/VibeGen.xcarchive \
     archive
   ```

3. **Upload to App Store Connect**
   - **Using EAS**: Automatic after build completes
   - **Using Xcode**:
     - Open Xcode
     - **Product** → **Archive**
     - Wait for archive to complete
     - **Window** → **Organizer**
     - Select your archive
     - Click **"Distribute App"**
     - Select **"App Store Connect"**
     - Follow prompts to upload

---

## Phase 6: TestFlight Setup

### Step 6.1: Configure TestFlight

1. **Go to TestFlight**

   - In App Store Connect → Your App → **"TestFlight"** tab

2. **Add Internal Testers** (Up to 100)

   - Click **"Internal Testing"** → **"+"**
   - Add team members' Apple IDs
   - They'll receive email invitation

3. **Add External Testers** (Up to 10,000)
   - Click **"External Testing"** → **"+"**
   - Create new group (e.g., "Beta Testers")
   - Add testers' email addresses
   - ⚠️ **Note**: External testing requires App Review (can take 24-48 hours)

### Step 6.2: Submit Build for Testing

1. **Select Build**

   - After upload completes (can take 10-30 minutes to process)
   - Select your build version
   - Click **"Add to TestFlight"**

2. **Fill Test Information**

   - **What to Test**: Describe what testers should focus on
   - **Feedback Email**: Your email for tester feedback

3. **Submit for Review** (External Testing only)
   - External testers require App Review
   - Fill in review information
   - Submit for review

### Step 6.3: Test IAP in TestFlight

1. **Install TestFlight App**

   - Testers install TestFlight from App Store
   - Accept invitation email
   - Install your app

2. **Test Purchases**
   - ⚠️ **Important**: TestFlight uses **Sandbox** environment
   - Testers must use **Sandbox Test Account** (not their real Apple ID)
   - Test purchase flow
   - Verify subscriptions work correctly

---

## Phase 7: App Store Submission

### Step 7.1: Complete App Store Listing

1. **Version Information**

   - Go to **"App Store"** tab → **"1.0 Prepare for Submission"**
   - Upload screenshots
   - Add description, keywords, etc.
   - Set age rating

2. **Build Selection**

   - Select the build you want to submit
   - Must be a TestFlight build that passed processing

3. **App Review Information**
   - **Contact Information**: Your contact details
   - **Demo Account**: Provide sandbox test account credentials
   - **Notes**: Any special instructions for reviewers

### Step 7.2: Export Compliance & Content Rights

1. **Export Compliance**

   - Answer questions about encryption
   - Usually: "No" (unless using custom encryption)

2. **Content Rights**
   - Confirm you have rights to all content
   - Add any required licenses

### Step 7.3: Submit for Review

1. **Review Checklist**

   - ✅ All required fields filled
   - ✅ Screenshots uploaded
   - ✅ Privacy policy URL added
   - ✅ Build selected
   - ✅ IAP products approved
   - ✅ Test account provided

2. **Submit**
   - Click **"Submit for Review"**
   - Review will take 24-48 hours typically
   - You'll receive email notifications

### Step 7.4: Handle Review Feedback

1. **If Approved**

   - 🎉 Congratulations!
   - App will be available on App Store
   - You can release immediately or schedule release

2. **If Rejected**
   - Read rejection reasons carefully
   - Fix issues
   - Resubmit with explanation
   - Common issues:
     - IAP not working correctly
     - Missing privacy policy
     - Incomplete app functionality
     - Guideline violations

---

## Phase 8: Post-Submission Checklist

### Step 8.1: Update to Production API Key

1. **Get Production API Key**

   - RevenueCat Dashboard → **"Project Settings"** → **"API Keys"**
   - Copy **Public API Key** (production)

2. **Update Code**
   - Update `REVENUECAT_API_KEY` in `services/revenuecat.ts`
   - Commit and deploy update

### Step 8.2: Monitor & Analytics

1. **Set Up Monitoring**

   - RevenueCat Dashboard → Monitor subscription metrics
   - App Store Connect → Monitor app performance

2. **Set Up Analytics** (Optional)
   - Consider adding analytics (Firebase, Mixpanel, etc.)
   - Track subscription conversion rates

---

## Common Issues & Solutions

### Issue: Products Not Showing in App

**Solutions:**

- Verify Product IDs match exactly between App Store Connect and RevenueCat
- Ensure products are approved in App Store Connect
- Check that offering is set as "current" in RevenueCat
- Verify API key is correct
- Wait a few minutes after creating products (propagation delay)

### Issue: Purchases Not Completing

**Solutions:**

- Test on physical device (not simulator)
- Ensure using Sandbox Test Account
- Check that products are approved
- Verify RevenueCat configuration
- Check console logs for errors

### Issue: Build Upload Fails

**Solutions:**

- Verify signing certificates are valid
- Check Bundle ID matches exactly
- Ensure all capabilities are configured
- Try cleaning build folder: `cd ios && xcodebuild clean`

### Issue: TestFlight Build Processing Fails

**Solutions:**

- Check for missing required icons/assets
- Verify Info.plist is correct
- Check build logs in App Store Connect
- Ensure minimum iOS version is supported

---

## Quick Reference: Product IDs

Make sure these match across all platforms:

- **App Store Connect Product IDs**: `monthly`, `yearly`
- **RevenueCat Product Identifiers**: `monthly`, `yearly`
- **RevenueCat Entitlement**: `VibeGen Pro`
- **Bundle ID**: `com.wanxiaohan.vibegen`

---

## Timeline Estimate

- **App Store Connect Setup**: 1-2 hours
- **RevenueCat Configuration**: 30 minutes - 1 hour
- **IAP Product Review**: 24-48 hours (Apple review)
- **TestFlight Setup**: 30 minutes
- **Build Upload & Processing**: 1-2 hours
- **External TestFlight Review**: 24-48 hours
- **App Store Review**: 24-48 hours

**Total**: ~1 week (mostly waiting for reviews)

---

## Next Steps After Approval

1. **Monitor Subscriptions**: Track metrics in RevenueCat
2. **Respond to Reviews**: Engage with App Store reviews
3. **Update Regularly**: Keep app updated with new features
4. **Marketing**: Promote your app launch
5. **Support**: Set up customer support channels

---

## Resources

- [App Store Connect](https://appstoreconnect.apple.com)
- [Apple Developer Documentation](https://developer.apple.com/documentation)
- [RevenueCat Documentation](https://www.revenuecat.com/docs)
- [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [TestFlight Documentation](https://developer.apple.com/testflight/)

---

## Support

If you encounter issues:

1. Check RevenueCat status page
2. Review App Store Connect status
3. Check Apple Developer Forums
4. Contact RevenueCat support (if using their service)

Good luck with your app submission! 🚀

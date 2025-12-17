# App Store Submission Checklist

Use this checklist to track your progress from Apple Developer enrollment to App Store release.

## Phase 1: App Store Connect Setup

- [ ] Created app in App Store Connect
- [ ] Created Bundle ID (`com.wanxiaohan.vibegen`)
- [ ] Created Subscription Group ("VibeGen Subscriptions")
- [ ] Created Monthly subscription product (`monthly`)
  - [ ] Product ID set
  - [ ] Price configured
  - [ ] Display name and description added
  - [ ] Submitted for review
- [ ] Created Yearly subscription product (`yearly`)
  - [ ] Product ID set
  - [ ] Price configured
  - [ ] Display name and description added
  - [ ] Submitted for review
- [ ] Generated App-Specific Shared Secret
- [ ] Saved Shared Secret securely

## Phase 2: RevenueCat Configuration

- [ ] Created/selected RevenueCat project
- [ ] Added iOS app to RevenueCat
- [ ] Connected App Store Connect (API Key or Username/Password)
- [ ] Added Shared Secret to RevenueCat
- [ ] Created Entitlement (`VibeGen Pro`)
- [ ] Created Monthly product in RevenueCat
  - [ ] Product ID matches App Store Connect (`monthly`)
  - [ ] Assigned to "VibeGen Pro" entitlement
- [ ] Created Yearly product in RevenueCat
  - [ ] Product ID matches App Store Connect (`yearly`)
  - [ ] Assigned to "VibeGen Pro" entitlement
- [ ] Created Offering (`default`)
  - [ ] Added both monthly and yearly packages
  - [ ] Set as current offering
- [ ] Copied Production API Key from RevenueCat
- [ ] Updated API key in code (if different from test key)

## Phase 3: Xcode Configuration

- [ ] Opened project in Xcode
- [ ] Configured signing with Apple Developer team
- [ ] Verified Bundle ID (`com.wanxiaohan.vibegen`)
- [ ] Enabled "In-App Purchase" capability
- [ ] Verified Info.plist configuration

## Phase 4: Local Testing

- [ ] Created Sandbox Test Account in App Store Connect
- [ ] Built app on physical iOS device
- [ ] Signed out of App Store on test device
- [ ] Tested purchase flow with Sandbox account
- [ ] Verified entitlement is granted after purchase
- [ ] Verified subscription status displays correctly
- [ ] Tested restore purchases functionality
- [ ] Verified events appear in RevenueCat dashboard

## Phase 5: App Store Information

- [ ] Completed App Information section
  - [ ] Category selected
  - [ ] Privacy Policy URL added
  - [ ] Support URL added
- [ ] Completed App Privacy questionnaire
- [ ] Set Pricing and Availability
- [ ] Prepared App Screenshots
  - [ ] 6.5" Display screenshots (1290 x 2796)
  - [ ] 5.5" Display screenshots (1242 x 2208)
- [ ] Prepared App Preview video (optional)
- [ ] Written App Description
  - [ ] Name (30 chars max)
  - [ ] Subtitle (30 chars max)
  - [ ] Description (4000 chars max)
  - [ ] Keywords (100 chars max)
- [ ] App Icon ready (1024 x 1024)

## Phase 6: TestFlight

- [ ] Created production build
- [ ] Uploaded build to App Store Connect
- [ ] Build processed successfully
- [ ] Added Internal Testers
- [ ] Created External Testing group
- [ ] Added External Testers
- [ ] Submitted External Testing for review (if needed)
- [ ] Tested IAP in TestFlight build
- [ ] Verified all features work in TestFlight

## Phase 7: App Store Submission

- [ ] Completed Version Information
  - [ ] Screenshots uploaded
  - [ ] Description added
  - [ ] Keywords added
- [ ] Selected build for submission
- [ ] Completed App Review Information
  - [ ] Contact information added
  - [ ] Demo account credentials provided
  - [ ] Review notes added (if needed)
- [ ] Answered Export Compliance questions
- [ ] Confirmed Content Rights
- [ ] Final review of all information
- [ ] Submitted for App Store Review

## Phase 8: Post-Submission

- [ ] Monitoring review status
- [ ] Responded to any review questions (if needed)
- [ ] Updated to Production API Key (if not done earlier)
- [ ] Set up monitoring/analytics
- [ ] Prepared marketing materials
- [ ] Set up customer support channels

## Post-Approval

- [ ] App approved! 🎉
- [ ] Released to App Store (immediate or scheduled)
- [ ] Monitored initial downloads and reviews
- [ ] Responded to user reviews
- [ ] Tracked subscription metrics in RevenueCat
- [ ] Planned future updates

---

## Critical Items to Verify Before Submission

### Product IDs Must Match Exactly:
- [ ] App Store Connect Product ID: `monthly` ✅
- [ ] App Store Connect Product ID: `yearly` ✅
- [ ] RevenueCat Product Identifier: `monthly` ✅
- [ ] RevenueCat Product Identifier: `yearly` ✅
- [ ] RevenueCat Entitlement: `VibeGen Pro` ✅
- [ ] Code uses: `ENTITLEMENT_ID = "VibeGen Pro"` ✅

### IAP Products Must Be Approved:
- [ ] Monthly subscription approved in App Store Connect
- [ ] Yearly subscription approved in App Store Connect

### Build Requirements:
- [ ] Build number incremented
- [ ] Version number set correctly
- [ ] Signing configured properly
- [ ] All capabilities enabled

### Test Account:
- [ ] Sandbox test account created
- [ ] Credentials provided in App Review Information
- [ ] Test account can successfully purchase

---

## Notes

- **IAP Product Review**: Can take 24-48 hours
- **TestFlight External Review**: Can take 24-48 hours  
- **App Store Review**: Typically 24-48 hours, can be longer
- **Build Processing**: Usually 10-30 minutes after upload

---

## Quick Links

- [App Store Connect](https://appstoreconnect.apple.com)
- [RevenueCat Dashboard](https://app.revenuecat.com)
- [Apple Developer](https://developer.apple.com)
- [TestFlight](https://developer.apple.com/testflight/)

---

**Last Updated**: Check off items as you complete them!


# Production Security Checklist

Use this checklist before submitting your app to the App Store.

## ✅ Critical Security Items

### 1. API Key Security
- [ ] **Gemini API Key**:
  - [ ] Restricted to iOS app bundle ID: `com.wanxiaohan.vibegen`
  - [ ] Restricted to Android package: `com.wanxiaohan.vibegen`
  - [ ] API restriction: Only "Generative Language API" enabled
  - [ ] Daily quota set (recommended: 10,000 requests/day)
  - [ ] Billing alerts configured

- [ ] **Google Maps API Key**:
  - [ ] Restricted to iOS app bundle ID: `com.wanxiaohan.vibegen`
  - [ ] Restricted to Android package: `com.wanxiaohan.vibegen`
  - [ ] API restrictions: Only these APIs enabled:
    - [ ] Maps SDK for iOS
    - [ ] Maps SDK for Android
    - [ ] Geocoding API
    - [ ] Places API
    - [ ] Places API (New)
  - [ ] Daily quota set for each API
  - [ ] Billing alerts configured

- [ ] **Supabase Keys**:
  - [ ] Using production Supabase project (not development)
  - [ ] Row Level Security (RLS) policies enabled
  - [ ] API keys are anon keys (not service role keys)

- [ ] **RevenueCat API Key**:
  - [ ] Using production API key (not test key)
  - [ ] Update `services/revenuecat.ts` with production key

### 2. Environment Variables
- [ ] `.env` file is in `.gitignore`
- [ ] `.env` file is NOT committed to git
- [ ] Production environment variables configured in:
  - [ ] EAS Build (if using Expo Application Services)
  - [ ] Or your CI/CD pipeline
- [ ] All `EXPO_PUBLIC_*` variables set correctly

### 3. Rate Limiting
- [ ] Rate limits configured in `utils/rateLimiter.ts`:
  - [ ] Free users: 10 requests/day
  - [ ] Pro users: 100 requests/day
  - [ ] Per-minute limit: 3 requests/minute
- [ ] Rate limiting tested with multiple accounts
- [ ] Rate limit error messages are user-friendly

### 4. Input Validation
- [ ] All user inputs validated:
  - [ ] Location: Max 200 characters
  - [ ] Categories: Max 50 characters each, max 5 total
  - [ ] Styles: Max 50 characters each, max 3 total
  - [ ] Spots: Between 1-5
- [ ] Input validation tested with edge cases

### 5. Error Handling
- [ ] Error messages sanitized (no API keys exposed)
- [ ] Generic error messages for network failures
- [ ] No sensitive information in console logs
- [ ] User-friendly error messages

### 6. Network Security
- [ ] iOS: `NSAllowsArbitraryLoads` set to `false` in `app.json`
- [ ] Only HTTPS connections allowed
- [ ] Exception domains configured for required APIs

### 7. Code Security
- [ ] No hardcoded API keys in source code
- [ ] No test credentials in production build
- [ ] Console logs minimized (remove `console.log` statements)
- [ ] Keep only `console.error` for critical errors

### 8. Testing
- [ ] Test rate limiting:
  - [ ] Free user hits daily limit
  - [ ] Pro user hits daily limit
  - [ ] Per-minute limit works
- [ ] Test debouncing:
  - [ ] Rapid button clicks don't trigger multiple API calls
- [ ] Test input validation:
  - [ ] Long inputs rejected
  - [ ] Invalid inputs rejected
- [ ] Test error handling:
  - [ ] Network failures handled gracefully
  - [ ] API errors don't expose sensitive info

### 9. App Store Requirements
- [ ] Privacy Policy URL configured
- [ ] Terms of Service URL configured
- [ ] App Store description complete
- [ ] Screenshots uploaded
- [ ] App Store Connect configured

### 10. Monitoring Setup
- [ ] Google Cloud billing alerts configured
- [ ] API usage monitoring set up
- [ ] Error tracking service configured (optional but recommended)
- [ ] Analytics configured (optional)

## 📋 Pre-Submission Steps

1. **Update API Keys**:
   ```bash
   # Update services/revenuecat.ts with production API key
   # Update .env with production API keys
   ```

2. **Test Production Build**:
   ```bash
   # Build production version
   eas build --platform ios --profile production
   eas build --platform android --profile production
   
   # Test thoroughly on physical devices
   ```

3. **Verify Security Settings**:
   - Check all API keys are restricted
   - Verify rate limits are appropriate
   - Test error handling

4. **Final Code Review**:
   - Remove all `console.log` statements
   - Verify no test data in code
   - Check all error messages are user-friendly

## 🚨 Important Notes

1. **API Key Exposure**: API keys in `EXPO_PUBLIC_*` variables are exposed in the client bundle. This is why API key restrictions in Google Cloud Console are critical.

2. **Rate Limiting**: Current rate limiting is client-side only. For additional security, consider implementing server-side rate limiting in the future.

3. **Cost Control**: Set up billing alerts and quotas in Google Cloud Console to prevent unexpected charges.

4. **Monitoring**: Regularly monitor API usage and adjust rate limits as needed.

## 📚 Additional Resources

- [SECURITY_GUIDE.md](./SECURITY_GUIDE.md) - Detailed security documentation
- [Google Cloud API Key Restrictions](https://cloud.google.com/docs/authentication/api-keys#restricting_api_keys)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/platform/security)
- [RevenueCat Security](https://www.revenuecat.com/docs/security)


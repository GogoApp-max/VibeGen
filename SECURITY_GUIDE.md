# VibeGen Security Guide

This document outlines the security measures implemented in VibeGen to ensure safe production deployment.

## Security Features Implemented

### 1. Rate Limiting

**Purpose**: Prevent API abuse and control costs

**Implementation**:
- **Free Users**: 10 API calls per day + 3 calls per minute
- **Pro Users**: 100 API calls per day + 3 calls per minute
- Rate limits are stored locally using AsyncStorage
- Limits reset automatically after the time window expires

**Files**:
- `utils/rateLimiter.ts` - Rate limiting logic
- `app/(tabs)/index.tsx` - Rate limit checks before API calls

**Usage**:
```typescript
import { checkRateLimit } from "@/utils/rateLimiter";

const rateLimitCheck = await checkRateLimit(userId, isPro);
if (!rateLimitCheck.allowed) {
  // Handle rate limit exceeded
}
```

### 2. Request Debouncing

**Purpose**: Prevent rapid-fire API calls from button mashing

**Implementation**:
- Minimum 500ms delay between requests
- 1 second debounce window for generate requests
- Automatic cancellation of duplicate requests

**Files**:
- `utils/requestDebouncer.ts` - Debouncing logic

**Usage**:
```typescript
import { debounceRequest } from "@/utils/requestDebouncer";

await debounceRequest("generate_key", async () => {
  await generateRecommendations();
}, 1000);
```

### 3. Input Validation

**Purpose**: Prevent malicious input and ensure data integrity

**Limits**:
- Location: Max 200 characters
- Category: Max 50 characters
- Style: Max 50 characters
- Max Categories: 5
- Max Styles: 3
- Max Spots: 5
- Min Spots: 1

**Files**:
- `utils/inputValidator.ts` - Validation functions

**Usage**:
```typescript
import { validateLocation, validateCategories } from "@/utils/inputValidator";

const locationValidation = validateLocation(location);
if (!locationValidation.isValid) {
  throw new Error(locationValidation.error);
}
```

### 4. Error Message Sanitization

**Purpose**: Prevent information leakage in error messages

**Implementation**:
- Removes API key references
- Hides HTTP status codes (401, 403, 429)
- Generic messages for network errors
- Limits error message length to 200 characters

**Files**:
- `utils/inputValidator.ts` - `sanitizeErrorMessage()` function
- `services/gemini.ts` - Error sanitization on API failures

### 5. API Key Security

**Current Status**: API keys are exposed in client-side code (EXPO_PUBLIC_*)

**Best Practices**:
1. **Restrict API Keys in Google Cloud Console**:
   - Go to Google Cloud Console → APIs & Services → Credentials
   - For each API key:
     - **Application Restrictions**: Restrict to iOS/Android apps with your bundle ID
     - **API Restrictions**: Restrict to only required APIs
     - **IP Restrictions**: Not applicable for mobile apps

2. **Required API Restrictions**:
   - Gemini API Key: Restrict to "Generative Language API"
   - Google Maps API Key: Restrict to:
     - Maps SDK for iOS
     - Maps SDK for Android
     - Geocoding API
     - Places API
     - Places API (New)

3. **Set Up Quotas**:
   - In Google Cloud Console, set daily quotas for each API
   - Enable billing alerts
   - Monitor usage regularly

### 6. Network Security

**iOS (Info.plist)**:
- `NSAllowsArbitraryLoads`: Set to `false`
- Only allows HTTPS connections
- Exception domains configured for required APIs

**Android**:
- Network security config enforces HTTPS
- Cleartext traffic disabled by default

### 7. Subscription-Based Limits

**Implementation**:
- Free users have stricter rate limits
- Pro users get higher limits
- Limits checked before each API call
- Status checked via RevenueCat entitlement

**Files**:
- `utils/rateLimiter.ts` - Different limits for free vs pro
- `app/(tabs)/index.tsx` - Subscription status check

## Production Checklist

### Before App Store Submission

- [ ] **API Keys Secured**:
  - [ ] All API keys restricted in Google Cloud Console
  - [ ] Application restrictions set (iOS bundle ID, Android package)
  - [ ] API restrictions set (only required APIs enabled)
  - [ ] Quotas and billing alerts configured

- [ ] **Rate Limits Configured**:
  - [ ] Review rate limit values in `utils/rateLimiter.ts`
  - [ ] Test rate limiting with free and pro accounts
  - [ ] Verify rate limit reset behavior

- [ ] **Error Handling**:
  - [ ] All error messages sanitized
  - [ ] No sensitive information in console logs
  - [ ] User-friendly error messages

- [ ] **Input Validation**:
  - [ ] All user inputs validated
  - [ ] Input limits enforced
  - [ ] Malicious input rejected

- [ ] **Environment Variables**:
  - [ ] `.env` file not committed to git
  - [ ] `.env` in `.gitignore`
  - [ ] Production environment variables set in EAS/CI

- [ ] **Logging**:
  - [ ] Remove or minimize `console.log` statements
  - [ ] Keep `console.error` for critical errors only
  - [ ] Consider using a logging service for production

- [ ] **Testing**:
  - [ ] Test rate limiting with multiple accounts
  - [ ] Test debouncing with rapid button clicks
  - [ ] Test input validation with edge cases
  - [ ] Test error handling with network failures

## Monitoring & Maintenance

### Recommended Monitoring

1. **API Usage Monitoring**:
   - Set up Google Cloud billing alerts
   - Monitor API quotas daily
   - Track rate limit hits in analytics

2. **Error Tracking**:
   - Use Sentry or similar service for error tracking
   - Monitor rate limit errors
   - Track API failures

3. **User Analytics**:
   - Track API call frequency per user
   - Monitor subscription conversion
   - Identify abuse patterns

### Rate Limit Adjustments

If you need to adjust rate limits, update `utils/rateLimiter.ts`:

```typescript
export const RATE_LIMITS = {
  FREE: {
    maxRequests: 10, // Adjust as needed
    windowMs: 24 * 60 * 60 * 1000, // 24 hours
  },
  PRO: {
    maxRequests: 100, // Adjust as needed
    windowMs: 24 * 60 * 60 * 1000, // 24 hours
  },
  PER_MINUTE: {
    maxRequests: 3, // Adjust as needed
    windowMs: 60 * 1000, // 1 minute
  },
};
```

## Security Best Practices

1. **Never commit API keys** to version control
2. **Use environment variables** for all secrets
3. **Restrict API keys** in provider consoles
4. **Set up billing alerts** to prevent unexpected charges
5. **Monitor API usage** regularly
6. **Update dependencies** regularly for security patches
7. **Review error logs** for suspicious activity
8. **Implement server-side rate limiting** for additional protection (future enhancement)

## Future Enhancements

1. **Server-Side Rate Limiting**: Move rate limiting to backend for better security
2. **API Key Proxy**: Use backend proxy to hide API keys completely
3. **Request Caching**: Cache similar requests to reduce API calls
4. **Analytics Integration**: Track API usage patterns
5. **Advanced Monitoring**: Real-time abuse detection

## Support

For security concerns or questions, please review:
- Google Cloud Console API restrictions
- Supabase security settings
- RevenueCat security documentation


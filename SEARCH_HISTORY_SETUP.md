# Search History Setup Guide

This guide explains how to set up search history to prevent repetitive recommendations.

## Overview

The search history system:

- ✅ Tracks what places users have seen in previous searches
- ✅ Excludes those places from future searches
- ✅ Works alongside saved items exclusion
- ✅ Stores search parameters (categories, styles, location) for analytics

## Step 1: Create the Database Table

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Open the file `supabase_search_history.sql`
3. Copy the entire contents
4. Paste into SQL Editor
5. Click **Run** (or press `Cmd+Enter` / `Ctrl+Enter`)

This will create:

- `search_history` table
- RLS policies (users can only see their own history)
- Indexes for performance
- Helper functions

## Step 2: Verify Setup

Run this query to verify the table was created:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name = 'search_history';
```

You should see `search_history` in the results.

## Step 3: How It Works

### When User Searches:

1. **Before generating recommendations:**

   - Fetch saved items (already excluded)
   - Fetch places from search history (last 30 days)
   - Combine both lists
   - Pass to Gemini API as exclusions

2. **After generating recommendations:**
   - Save the search to history
   - Store search parameters (categories, styles, location)
   - Store places that were shown

### Exclusion Logic:

```typescript
// Combines two sources:
1. Saved items (user explicitly saved)
2. Search history (places shown in last 30 days)

// Both are excluded from new searches
```

## Step 4: Configuration Options

### Adjust History Lookback Period

In `app/(tabs)/index.tsx`, you can change how far back to look:

```typescript
// Default: 30 days
const historyExclusions = await getExcludedPlacesFromHistory(user.id, 30);

// Change to 7 days for shorter memory
const historyExclusions = await getExcludedPlacesFromHistory(user.id, 7);

// Change to 90 days for longer memory
const historyExclusions = await getExcludedPlacesFromHistory(user.id, 90);
```

### Clean Up Old History

Run this periodically (e.g., via cron job) to clean up old history:

```sql
SELECT cleanup_old_search_history(90); -- Keep last 90 days
```

## Common Patterns

### Pattern 1: Simple Exclusion (Current Implementation)

```typescript
// Get exclusions from history
const historyExclusions = await getExcludedPlacesFromHistory(user.id, 30);

// Combine with saved items
const allExclusions = [...savedExclusions, ...historyExclusions];

// Pass to API
generateVibeRecommendations(..., allExclusions);
```

### Pattern 2: Location-Based Exclusion

Only exclude places from searches in the same location:

```typescript
// Get history for same location only
const locationHistory = await getSearchHistory(user.id).then((history) =>
  history.filter((h) => h.location === currentLocation)
);

const locationExclusions = locationHistory.flatMap((h) => h.shown_places);
```

### Pattern 3: Category-Based Exclusion

Only exclude places from searches with similar categories:

```typescript
// Get history with overlapping categories
const categoryHistory = await getSearchHistory(user.id).then((history) =>
  history.filter((h) =>
    h.categories.some((c) => selectedCategories.includes(c))
  )
);
```

## Database Schema

```sql
search_history
├── id (UUID, Primary Key)
├── user_id (UUID, Foreign Key → auth.users)
├── categories (JSONB) - Array of category strings
├── styles (JSONB) - Array of style strings
├── location (TEXT) - Search location
├── number_of_spots (INTEGER) - Number of spots requested
├── shown_places (JSONB) - Array of {name, address}
└── created_at (TIMESTAMPTZ) - When search was made
```

## Functions Available

### `get_excluded_places_from_history(user_id, days_back)`

Returns all places shown to user in recent searches.

```sql
SELECT * FROM get_excluded_places_from_history('user-uuid', 30);
```

### `cleanup_old_search_history(days_to_keep)`

Deletes search history older than specified days.

```sql
SELECT cleanup_old_search_history(90); -- Keep last 90 days
```

## Privacy & Security

- ✅ **RLS Enabled**: Users can only see their own search history
- ✅ **Automatic Cleanup**: Old history can be cleaned up
- ✅ **No PII**: Only stores place names and addresses (no personal data)

## Troubleshooting

### "Table does not exist"

- Make sure you ran the SQL file in Supabase
- Check table name is `search_history` (lowercase)

### "Function does not exist"

- Verify you ran the entire SQL file
- Check function name: `get_excluded_places_from_history`

### Places still showing up

- Check if places have both `name` and `address` (required for exclusion)
- Verify search history is being saved after searches
- Check the lookback period (default 30 days)

### Performance Issues

- Indexes are created automatically
- If slow, consider reducing `days_back` parameter
- Clean up old history regularly

## Best Practices

1. **Don't exclude too much**: Limit exclusion list to reasonable size (e.g., last 30 days)
2. **Clean up regularly**: Run cleanup function periodically to keep table size manageable
3. **Handle errors gracefully**: Search history is nice-to-have, not critical
4. **Respect user privacy**: Only store what's necessary, allow users to clear history

## Next Steps

1. ✅ Run the SQL file in Supabase
2. ✅ Test a search - check if history is saved
3. ✅ Test another search - verify places are excluded
4. ✅ (Optional) Add UI to view/clear search history

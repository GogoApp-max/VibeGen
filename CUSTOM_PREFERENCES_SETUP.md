# Custom Categories & Styles Setup Guide

This guide explains how to set up persistent custom categories and styles that persist across app sessions.

## Overview

The custom preferences system:

- ✅ Stores user-created categories and styles in the database
- ✅ Loads them automatically when user opens the app
- ✅ Persists across app sessions and device changes
- ✅ Works only for logged-in users

## Step 1: Create the Database Tables

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Open the file `supabase_custom_preferences.sql`
3. Copy the entire contents
4. Paste into SQL Editor
5. Click **Run** (or press `Cmd+Enter` / `Ctrl+Enter`)

This will create:

- `custom_categories` table
- `custom_styles` table
- RLS policies (users can only see their own preferences)
- Indexes for performance

## Step 2: Verify Setup

Run these queries to verify the tables were created:

```sql
-- Check custom_categories table
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name = 'custom_categories';

-- Check custom_styles table
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name = 'custom_styles';
```

You should see both tables in the results.

## Step 3: How It Works

### When User Opens App:

1. **Component loads** → Checks if user is logged in
2. **If logged in** → Fetches custom categories/styles from database
3. **Displays** → Shows saved custom categories/styles in the UI

### When User Adds Custom Category/Style:

1. **User types** → Enters custom name
2. **User submits** → Updates local state immediately (for fast UI)
3. **Saves to database** → Persists to Supabase in background
4. **If save fails** → Reverts local state and shows error

### When User Removes Custom Category/Style:

1. **User removes** → Updates local state immediately
2. **Deletes from database** → Removes from Supabase

## Step 4: User Experience

### For Logged-In Users:

- ✅ Custom categories/styles persist across app sessions
- ✅ Available on all devices (if logged in)
- ✅ Automatically loaded when app opens

### For Guest Users:

- ⚠️ Custom categories/styles are stored locally only
- ⚠️ Lost when app is closed
- ⚠️ Not synced across devices

## Database Schema

### custom_categories Table

```sql
custom_categories
├── id (UUID, Primary Key)
├── user_id (UUID, Foreign Key → auth.users)
├── category_name (TEXT) - The custom category name
├── created_at (TIMESTAMPTZ) - When it was created
└── UNIQUE(user_id, category_name) - Prevents duplicates
```

### custom_styles Table

```sql
custom_styles
├── id (UUID, Primary Key)
├── user_id (UUID, Foreign Key → auth.users)
├── style_name (TEXT) - The custom style name
├── created_at (TIMESTAMPTZ) - When it was created
└── UNIQUE(user_id, style_name) - Prevents duplicates
```

## API Functions Available

### Categories

```typescript
// Get all custom categories for a user
const categories = await getCustomCategories(userId);

// Add a custom category
await addCustomCategory(userId, "My Category");

// Remove a custom category
await removeCustomCategory(userId, "My Category");

// Clear all custom categories
await clearCustomCategories(userId);
```

### Styles

```typescript
// Get all custom styles for a user
const styles = await getCustomStyles(userId);

// Add a custom style
await addCustomStyle(userId, "My Style");

// Remove a custom style
await removeCustomStyle(userId, "My Style");

// Clear all custom styles
await clearCustomStyles(userId);
```

## Privacy & Security

- ✅ **RLS Enabled**: Users can only see their own custom preferences
- ✅ **Automatic Cleanup**: Deleted when user account is deleted (CASCADE)
- ✅ **No Duplicates**: Unique constraint prevents duplicate names per user
- ✅ **Length Limits**: Category/style names limited to 50 characters

## Troubleshooting

### Custom preferences not loading

**Check:**

- User is logged in (required for persistence)
- Tables were created in Supabase
- RLS policies are enabled
- Network connection is working

**Debug:**

```typescript
// Check if user is logged in
console.log("User:", user);

// Check if preferences are loading
console.log("Custom categories:", customCategories);
console.log("Custom styles:", customStyles);
```

### Duplicate entries

**Cause:** Unique constraint violation

**Solution:** The code handles this gracefully - duplicates are silently ignored

### Save fails

**Check:**

- User is authenticated
- Network connection
- Supabase service is available

**Error handling:** The code reverts local state if save fails, so user sees the error

### Preferences not persisting

**Check:**

- User is logged in (required)
- Database tables exist
- RLS policies allow insert/select

## Best Practices

1. **Always check user authentication** before saving/loading
2. **Update local state first** for better UX (optimistic updates)
3. **Handle errors gracefully** - revert state if save fails
4. **Clear preferences on logout** - prevents showing old user's data

## Integration Points

### In `app/(tabs)/index.tsx`:

- **On mount**: Loads custom preferences when user is available
- **On add**: Saves to database immediately
- **On remove**: Deletes from database immediately
- **On logout**: Clears local state

### In `contexts/AuthContext.tsx`:

- **On delete account**: Deletes all custom preferences (CASCADE)

## Next Steps

1. ✅ Run the SQL file in Supabase
2. ✅ Test adding a custom category/style
3. ✅ Close and reopen app - verify it persists
4. ✅ Test on different device (if logged in)
5. ✅ Test logout/login - verify preferences load correctly

## Example Usage

```typescript
// Load preferences when component mounts
useEffect(() => {
  if (user) {
    getCustomCategories(user.id).then(setCustomCategories);
    getCustomStyles(user.id).then(setCustomStyles);
  }
}, [user]);

// Save when user adds a category
const handleAddCategory = async (name: string) => {
  setCustomCategories([...customCategories, name]); // Optimistic update
  try {
    await addCustomCategory(user.id, name);
  } catch (error) {
    // Revert on error
    setCustomCategories(customCategories);
    Alert.alert("Error", "Failed to save category");
  }
};
```

# How Game Data is Stored with Users

## Overview

Game data is **automatically stored** in Firestore and linked to each user. Here's how it works:

## How It Works

### 1. User Authentication
- When a user signs in with Google, Firebase creates a unique User ID (UID)
- This UID is used to link all game data to that specific user

### 2. Game State Storage Structure

Game data is stored in Firestore in the `gameStates` collection:

```
gameStates/
  └── {userUID}/          ← Document ID is the user's UID
      ├── currency: 150
      ├── furniture: [...]
      ├── placedFurniture: {...}
      └── lastVisitCheck: 1234567890
```

### 3. Automatic Saving

The game state is **automatically saved** whenever it changes:
- When you purchase furniture
- When you place furniture
- When you remove furniture
- When currency changes
- When animals visit

### 4. Automatic Loading

When a user logs in:
- The app automatically loads their game state from Firestore
- If it's a new user, it creates a default game state
- The data syncs in real-time across devices

## Code Implementation

The storage happens in `src/hooks/useGameState.ts`:

```typescript
// Uses the authenticated user's UID
const { user } = useAuth();
const gameStateRef = doc(db, 'gameStates', user.uid);

// Automatically saves whenever gameState changes
useEffect(() => {
  if (!user || loading) return;
  
  const toSave = {
    currency: gameState.currency,
    furniture: gameState.furniture,
    placedFurniture: Object.fromEntries(gameState.placedFurniture),
    lastVisitCheck: gameState.lastVisitCheck,
  };
  
  setDoc(gameStateRef, toSave, { merge: true });
}, [gameState, user, loading]);
```

## What Gets Stored

### Game State Document Structure

```typescript
{
  currency: number,              // User's current coins
  furniture: Furniture[],        // Array of owned furniture items
  placedFurniture: {             // Object mapping positions to furniture
    "0,0": { ...furniture... },
    "1,0": { ...furniture... },
    // etc.
  },
  lastVisitCheck: number         // Timestamp of last animal visit check
}
```

### User Profile Document Structure

```typescript
{
  uid: string,                   // User's unique ID (same as document ID)
  email: string | null,          // User's email
  displayName: string | null,    // User's display name
  photoURL: string | null,       // User's profile photo
  createdAt: number,             // Account creation timestamp
  lastLogin: number              // Last login timestamp
}
```

## How to Verify It's Working

### 1. Check in Firebase Console

1. Go to **Firestore Database**
2. Look for the **`gameStates`** collection
3. You should see documents with user UIDs as document IDs
4. Click on a document to see the game data

### 2. Test It Yourself

1. **Sign in** to your app
2. **Purchase some furniture** or **place furniture**
3. **Wait a few seconds**
4. **Go to Firebase Console** > Firestore Database > `gameStates`
5. **Find your user's document** (by UID)
6. **You should see** the updated data

### 3. Test Multi-Device Sync

1. **Sign in on Device A**
2. **Make some changes** (purchase furniture, place items)
3. **Sign in on Device B** (same Google account)
4. **You should see** the same game state

## Database Collections

Your Firestore database has two main collections:

### `users` Collection
- **Document ID**: User's UID
- **Contains**: User profile information
- **Created**: When user first signs in

### `gameStates` Collection
- **Document ID**: User's UID (same as in `users`)
- **Contains**: All game progress and data
- **Created**: When user first plays the game
- **Updated**: Automatically whenever game state changes

## Security

The Firestore security rules ensure:
- Users can only read/write their own data
- No user can access another user's game state
- All operations require authentication

## Troubleshooting

### Game data not saving?

1. **Check browser console** for errors
2. **Verify user is authenticated** (check if user object exists)
3. **Check Firestore rules** are set correctly
4. **Verify Firestore is enabled** in Firebase Console

### Can't see data in Firebase Console?

1. **Make sure you're looking at the right project**
2. **Check the `gameStates` collection** (not `users`)
3. **Refresh the page** in Firebase Console
4. **Make sure you have the right permissions** (Owner/Editor)

### Data not syncing across devices?

1. **Make sure you're signed in with the same Google account**
2. **Wait a few seconds** for Firestore to sync
3. **Refresh the page** on the other device
4. **Check network connection**

## Example: Viewing Your Game Data

1. **Sign in** to your app
2. **Open browser console** (F12)
3. **Type**: `localStorage.getItem('neko-game-state')` (old way, now uses Firestore)
4. **Better**: Go to Firebase Console > Firestore > `gameStates` > [your UID]

## Summary

✅ Game data is **automatically stored** with each user  
✅ Each user's data is stored in `gameStates/{userUID}`  
✅ Data saves **automatically** when changes occur  
✅ Data loads **automatically** when user signs in  
✅ Data syncs **in real-time** across devices  
✅ Each user can only access their own data  

You don't need to do anything - it all happens automatically! 🎉


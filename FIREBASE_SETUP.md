# Firebase Setup Guide

This application uses Firebase Authentication and Firestore for user management and game state storage.

## Setup Steps

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard

### 2. Enable Google Authentication

1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Click on **Google** provider
3. Enable it and set your project support email
4. Save the changes

### 3. Create Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create database"
3. Start in **test mode** (for development) or **production mode** (for production)
4. Choose a location for your database

### 4. Set Up Firestore Security Rules

Go to **Firestore Database** > **Rules** and add:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can only read/write their own game state
    match /gameStates/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 5. Get Your Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to "Your apps" section
3. Click the web icon (`</>`) to add a web app
4. Register your app with a nickname
5. Copy the Firebase configuration object

### 6. Set Environment Variables

Create a `.env` file in the root directory:

```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id-here
```

Replace the values with your actual Firebase configuration values.

### 7. Update Firebase Config in Code

The configuration is automatically loaded from environment variables in `src/lib/firebase.ts`.

## Database Structure

### Users Collection (`users/{userId}`)
```typescript
{
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: number;
  lastLogin: number;
}
```

### Game States Collection (`gameStates/{userId}`)
```typescript
{
  currency: number;
  furniture: Furniture[];
  placedFurniture: { [positionKey: string]: Furniture };
  lastVisitCheck: number;
}
```

## Testing

1. Start your development server: `npm run dev`
2. Click "Sign in with Google"
3. Complete the Google OAuth flow
4. Your game state will be automatically saved to Firestore

## Production Deployment

Before deploying to production:

1. Update Firestore security rules to production mode
2. Set up proper authentication domains in Firebase Console
3. Ensure environment variables are set in your hosting platform
4. Test authentication flow thoroughly


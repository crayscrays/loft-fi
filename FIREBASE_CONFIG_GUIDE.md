# Quick Guide: Getting Your Firebase Config Values

## Step-by-Step Instructions

### 1. Go to Firebase Console
- Visit: https://console.firebase.google.com/
- Select your project (or create a new one)

### 2. Open Project Settings
- Click the **gear icon** (⚙️) next to "Project Overview" in the left sidebar
- Select **"Project settings"**

### 3. Add a Web App (if you haven't already)
- Scroll down to the **"Your apps"** section
- Click the **web icon** (`</>`) to add a web app
- Register your app with a nickname (e.g., "Isometric Critter Haven")
- You can skip Firebase Hosting setup for now
- Click **"Register app"**

### 4. Copy Your Config Values
After registering, you'll see a code snippet that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456"
};
```

### 5. Update Your `.env` File
Open the `.env` file in the root of your project and replace the placeholder values:

```env
VITE_FIREBASE_API_KEY=AIzaSyC...          # Copy from apiKey
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com  # Copy from authDomain
VITE_FIREBASE_PROJECT_ID=your-project-id  # Copy from projectId
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com  # Copy from storageBucket
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012  # Copy from messagingSenderId
VITE_FIREBASE_APP_ID=1:123456789012:web:abc123def456  # Copy from appId
```

**Important Notes:**
- Don't include quotes around the values
- Don't include commas
- Make sure there are no spaces around the `=` sign
- The values should be on a single line

### 6. Restart Your Dev Server
After updating the `.env` file:
1. Stop your dev server (Ctrl+C)
2. Start it again: `npm run dev`
3. The new environment variables will be loaded

### Example `.env` File
Here's what a completed `.env` file should look like:

```env
VITE_FIREBASE_API_KEY=AIzaSyC1234567890abcdefghijklmnop
VITE_FIREBASE_AUTH_DOMAIN=my-critter-haven.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=my-critter-haven
VITE_FIREBASE_STORAGE_BUCKET=my-critter-haven.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abc123def456ghi789
```

## Troubleshooting

### "Firebase: Error (auth/configuration-not-found)"
- Make sure you've created a web app in Firebase Console
- Verify all values in `.env` are correct
- Restart your dev server after updating `.env`

### "Firebase: Error (auth/api-key-not-valid)"
- Double-check your `VITE_FIREBASE_API_KEY` value
- Make sure there are no extra spaces or quotes

### Environment variables not loading
- Make sure the file is named exactly `.env` (not `.env.txt` or `.env.local`)
- Make sure it's in the root directory (same level as `package.json`)
- Restart your dev server

## Need Help?
If you're still stuck, check:
1. Did you enable Google Authentication in Firebase Console? (Authentication > Sign-in method)
2. Did you create a Firestore database? (Firestore Database > Create database)
3. Are all your `.env` values correct and without quotes?


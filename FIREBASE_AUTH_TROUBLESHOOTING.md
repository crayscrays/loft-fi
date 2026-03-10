# Firebase Authentication Troubleshooting

## Issue: Google Login Popup Closes Immediately

If the Google login popup appears and then immediately closes, follow these steps:

### 1. Check Authorized Domains in Firebase Console

**This is the most common cause!**

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Authentication** > **Settings** (gear icon)
4. Scroll down to **Authorized domains**
5. Make sure your domain is listed:
   - For local development: `localhost` should already be there
   - For production: Add your domain (e.g., `yourdomain.com`)
   - If using a custom port: Add `localhost:5173` (or your Vite dev server port)

**To add a domain:**
- Click **"Add domain"**
- Enter your domain (e.g., `localhost:5173` for local dev)
- Click **"Add"**

### 2. Check Browser Console for Errors

1. Open your browser's Developer Tools (F12)
2. Go to the **Console** tab
3. Try to sign in again
4. Look for any error messages

Common errors you might see:
- `auth/unauthorized-domain` - Domain not authorized (see step 1)
- `auth/popup-blocked` - Browser blocked the popup
- `auth/popup-closed-by-user` - User closed the popup

### 3. Check Popup Blockers

1. Check if your browser is blocking popups
2. Look for a popup blocker icon in the address bar
3. Allow popups for `localhost` or your domain
4. Try again

### 4. Verify Google Authentication is Enabled

1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Make sure **Google** is enabled
3. If not, click on it and enable it
4. Set your project support email
5. Save

### 5. Check Firestore Rules

Make sure your Firestore security rules allow authenticated users:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /gameStates/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 6. Clear Browser Cache

Sometimes cached data can cause issues:
1. Clear your browser cache
2. Or try in an incognito/private window
3. Try again

### 7. Check Network Tab

1. Open Developer Tools > **Network** tab
2. Try to sign in
3. Look for any failed requests (red entries)
4. Check the error messages

### 8. Verify Environment Variables

Make sure your `.env` file has the correct values:
- Check that all Firebase config values are correct
- Make sure there are no extra spaces or quotes
- Restart your dev server after changing `.env`

## Still Not Working?

1. **Check the browser console** - Look for specific error codes
2. **Try a different browser** - Rule out browser-specific issues
3. **Check Firebase Console logs** - Go to Authentication > Users to see if sign-in attempts are being logged
4. **Verify your Firebase project** - Make sure you're using the correct project

## Common Error Codes

- `auth/unauthorized-domain` → Add domain to authorized domains
- `auth/popup-blocked` → Allow popups in browser settings
- `auth/popup-closed-by-user` → User cancelled (not an error)
- `auth/network-request-failed` → Check internet connection
- `auth/internal-error` → Check Firebase Console for service status


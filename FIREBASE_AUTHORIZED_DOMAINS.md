# How to Add Authorized Domains in Firebase Console

## Step-by-Step Instructions

### Method 1: Through Authentication Settings

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com/
   - Select your project: `loftfi-9d28d`

2. **Navigate to Authentication**
   - In the left sidebar, click on **"Authentication"** (or "Build" > "Authentication")
   - You should see tabs like "Users", "Sign-in method", etc.

3. **Go to Settings**
   - Look for a **gear icon (⚙️)** or **"Settings"** tab/button
   - It might be:
     - At the top right of the Authentication page
     - In a tab bar at the top
     - In a dropdown menu (three dots or hamburger menu)

4. **Find Authorized Domains**
   - Once in Settings, scroll down
   - Look for a section called **"Authorized domains"**
   - You should see a list of domains like:
     - `localhost`
     - `your-project.firebaseapp.com`
     - etc.

5. **Add Your Domain**
   - Click **"Add domain"** button
   - Enter your domain:
     - For local development: `localhost:5173` (or whatever port Vite uses)
     - Or just `localhost` if that's not working
   - Click **"Add"**

### Method 2: Alternative Path (If Settings Not Visible)

Sometimes the UI varies. Try these alternative paths:

1. **Authentication > Sign-in method > Settings**
   - Go to Authentication
   - Click on "Sign-in method" tab
   - Look for a settings icon or link there

2. **Project Settings > Authentication**
   - Click the **gear icon** next to "Project Overview" (top left)
   - Select **"Project settings"**
   - Look for an **"Authentication"** section or tab
   - Find "Authorized domains" there

3. **Direct URL**
   - Try going directly to: 
   - `https://console.firebase.google.com/project/loftfi-9d28d/authentication/settings`
   - (Replace `loftfi-9d28d` with your project ID if different)

### Method 3: Check Current Authorized Domains

If you can't find where to add domains, first check what's currently authorized:

1. Go to **Authentication** > **Sign-in method**
2. Make sure **Google** is enabled
3. Click on the **Google** provider
4. Sometimes authorized domains are shown there

### What to Add

For **local development**, you typically need:
- `localhost` (usually already there)
- `localhost:5173` (if using Vite default port)
- `127.0.0.1` (sometimes needed)
- `127.0.0.1:5173`

For **production**, add:
- Your actual domain (e.g., `yourdomain.com`)
- Any subdomains (e.g., `app.yourdomain.com`)

### Visual Guide

The Firebase Console UI might look like this:

```
┌─────────────────────────────────────┐
│ Firebase Console                    │
├─────────────────────────────────────┤
│ [Build] [Analytics] [Engage] ...    │
│                                      │
│ Authentication                       │
│ ├─ Users                            │
│ ├─ Sign-in method                   │
│ └─ Settings ⚙️  ← Look here!       │
│                                      │
│ In Settings:                         │
│ ┌─────────────────────────────────┐ │
│ │ Authorized domains              │ │
│ │ • localhost                     │ │
│ │ • your-project.firebaseapp.com │ │
│ │ [+ Add domain]                  │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### Still Can't Find It?

If you still can't find the settings:

1. **Check if you have the right permissions**
   - Make sure you're an owner or editor of the project
   - If you're a viewer, you won't see settings

2. **Try a different browser**
   - Sometimes UI elements don't load properly
   - Try Chrome, Firefox, or Safari

3. **Clear browser cache**
   - The Firebase Console UI might be cached
   - Try hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

4. **Check Firebase Console version**
   - Make sure you're using the latest version
   - Try logging out and back in

### Quick Test

After adding the domain, you can test if it's working:

1. Restart your dev server
2. Try signing in again
3. Check the browser console for errors
4. The error message should now be more specific if there's still an issue


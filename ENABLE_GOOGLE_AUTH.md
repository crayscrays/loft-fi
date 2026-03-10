# How to Enable Google Authentication in Firebase

## Step-by-Step Instructions

### 1. Go to Firebase Console
- Visit: https://console.firebase.google.com/
- Select your project: `loftfi-9d28d`

### 2. Navigate to Authentication
- In the left sidebar, click on **"Authentication"** (under "Build" section)
- If you don't see it, click on **"Build"** first, then **"Authentication"**

### 3. Go to Sign-in Method Tab
- You should see tabs at the top: "Users", "Sign-in method", "Templates", "Settings"
- Click on **"Sign-in method"** tab

### 4. Enable Google Provider
- You'll see a list of sign-in providers
- Find **"Google"** in the list
- Click on it (or click the pencil/edit icon next to it)

### 5. Enable Google Sign-In
- Toggle the **"Enable"** switch to **ON** (it should turn blue/green)
- Set your **"Project support email"** (required)
  - This is the email that will be used for support communications
  - You can use your own email or a project-specific email
- Click **"Save"**

### 6. Verify It's Enabled
- After saving, you should see:
  - A green checkmark or "Enabled" status next to Google
  - The provider should show as active/enabled

## Visual Guide

The page should look something like this:

```
┌─────────────────────────────────────┐
│ Authentication                      │
├─────────────────────────────────────┤
│ [Users] [Sign-in method] [Templates]│
│                                      │
│ Sign-in providers:                  │
│                                      │
│ ┌─────────────────────────────────┐ │
│ │ Google                          │ │
│ │ Status: Disabled                │ │
│ │ [Edit/Enable]                   │ │
│ └─────────────────────────────────┘ │
│                                      │
│ After clicking:                     │
│ ┌─────────────────────────────────┐ │
│ │ Enable Google sign-in method    │ │
│ │ ☐ Enable (toggle this ON)      │ │
│ │                                  │ │
│ │ Project support email:          │ │
│ │ [your-email@example.com]        │ │
│ │                                  │ │
│ │ [Save] [Cancel]                 │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

## Quick Checklist

- [ ] Opened Firebase Console
- [ ] Selected project `loftfi-9d28d`
- [ ] Went to Authentication > Sign-in method
- [ ] Found Google provider
- [ ] Clicked on Google
- [ ] Toggled "Enable" to ON
- [ ] Set project support email
- [ ] Clicked "Save"
- [ ] Verified Google shows as "Enabled"

## After Enabling

1. **Wait a few seconds** for the changes to propagate
2. **Refresh your app** (or restart dev server)
3. **Try signing in again** - it should work now!

## Troubleshooting

### Can't find Authentication?
- Make sure you're logged into the correct Firebase account
- Check if you have the right permissions (Owner or Editor)
- Try refreshing the Firebase Console page

### Google option is grayed out?
- Make sure you've set up billing (sometimes required for certain features)
- Check if there are any project restrictions

### Still getting the error?
- Make sure you clicked "Save" after enabling
- Wait 30-60 seconds for changes to propagate
- Clear browser cache and try again
- Check the browser console for any other errors


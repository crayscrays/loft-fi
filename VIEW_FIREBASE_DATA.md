# How to View User Data in Firebase

## Viewing Users in Firestore Database

### Method 1: View Users Collection (Recommended)

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com/
   - Select your project: `loftfi-9d28d`

2. **Navigate to Firestore Database**
   - In the left sidebar, click on **"Firestore Database"** (under "Build" section)
   - If you don't see it, click on **"Build"** first, then **"Firestore Database"**

3. **View Collections**
   - You should see a list of collections on the left side
   - Look for the **"users"** collection
   - Click on it to see all user documents

4. **View User Documents**
   - Each document represents a user
   - The document ID is the user's UID (Firebase Auth user ID)
   - Click on a document to see its data:
     - `uid`: User's unique ID
     - `email`: User's email address
     - `displayName`: User's display name
     - `photoURL`: User's profile photo URL
     - `createdAt`: Timestamp when account was created
     - `lastLogin`: Timestamp of last login

### Method 2: View Authentication Users

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com/
   - Select your project: `loftfi-9d28d`

2. **Navigate to Authentication**
   - In the left sidebar, click on **"Authentication"**
   - Click on the **"Users"** tab

3. **View All Authenticated Users**
   - You'll see a list of all users who have signed in
   - This shows basic auth info (email, provider, creation date)
   - For detailed user data, use Method 1 (Firestore)

## Viewing Game States

You can also view game state data:

1. **Go to Firestore Database** (same as above)
2. **Look for the "gameStates" collection**
3. **Click on it** to see all game state documents
4. **Each document** contains:
   - `currency`: User's current currency
   - `furniture`: Array of owned furniture
   - `placedFurniture`: Object with placed furniture positions
   - `lastVisitCheck`: Timestamp of last animal visit check

## Direct Links

### Firestore Database
```
https://console.firebase.google.com/project/loftfi-9d28d/firestore
```

### Authentication Users
```
https://console.firebase.google.com/project/loftfi-9d28d/authentication/users
```

## Visual Guide

```
Firebase Console
├── Firestore Database
│   ├── Collections
│   │   ├── users          ← User profile data
│   │   │   └── {userId}   ← Individual user document
│   │   │       ├── uid
│   │   │       ├── email
│   │   │       ├── displayName
│   │   │       ├── photoURL
│   │   │       ├── createdAt
│   │   │       └── lastLogin
│   │   │
│   │   └── gameStates     ← Game state data
│   │       └── {userId}   ← Individual game state
│   │           ├── currency
│   │           ├── furniture
│   │           ├── placedFurniture
│   │           └── lastVisitCheck
│   │
│   └── Data tab (to view/edit)
│
└── Authentication
    └── Users tab          ← Basic auth info
        └── List of authenticated users
```

## Tips

- **Real-time updates**: Firestore updates in real-time, so you'll see new users appear automatically
- **Search/Filter**: Use the search bar to find specific users
- **Edit data**: Click on a document to view/edit its fields
- **Delete data**: You can delete documents by clicking the three dots menu

## Security Note

Remember that users can only read/write their own data based on the Firestore security rules we set up. As a project owner, you can view all data in the console.


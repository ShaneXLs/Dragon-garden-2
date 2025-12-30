# Firebase Setup Guide

## Firestore Security Rules

Use these security rules for your Firestore database during development:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Players collection
    match /players/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Dragons collection
    match /dragons/{userId}/dragons/{dragonId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Eggs collection
    match /eggs/{userId}/eggs/{eggId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Inventory collection
    match /inventory/{userId}/items/{itemId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Quests collection
    match /quests/{userId}/{questType}/{questId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Merchant collection
    match /merchant/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Firestore Indexes

You may need to create the following composite indexes:

1. **Quests by type and status**:
   - Collection: `quests/{userId}/daily`
   - Fields: `type` (Ascending), `status` (Ascending)

2. **Dragons by element**:
   - Collection: `dragons/{userId}/dragons`
   - Fields: `element` (Ascending), `createdAt` (Descending)

These will be automatically suggested by Firebase when you run queries that need them.

## Authentication Setup

1. Go to Firebase Console → Authentication
2. Click "Get Started"
3. Enable "Anonymous" sign-in method
4. Save

## Firestore Database Setup

1. Go to Firebase Console → Firestore Database
2. Click "Create database"
3. Start in **test mode** for development (or production mode with the rules above)
4. Choose a location close to your users
5. Click "Enable"

## Firebase Config

After setting up your Firebase project:

1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click the web icon (</>) to add a web app
4. Register your app with a nickname
5. Copy the Firebase config object
6. Paste it into `src/services/firebase.config.ts`

## Testing Your Setup

1. Start your development server: `npm run dev`
2. Open the browser console
3. You should see successful authentication
4. Check the Firestore console - you should see collections being created
5. Check Authentication console - you should see anonymous users

## Common Issues

### "Missing or insufficient permissions"
- Check your Firestore security rules
- Make sure anonymous authentication is enabled
- Verify the user is authenticated before making Firestore calls

### "Firebase: Error (auth/api-key-not-valid)"
- Double-check your Firebase config in `firebase.config.ts`
- Make sure all fields are correct
- Regenerate the config from Firebase Console if needed

### Data not persisting
- Check browser console for errors
- Verify Firestore rules allow write access
- Check your internet connection
- Look for quota limits in Firebase Console

## Production Considerations

For production deployment:

1. **Update security rules** to be more restrictive
2. **Enable App Check** for additional security
3. **Set up Firebase Hosting** for easy deployment
4. **Configure environment variables** for different environments
5. **Enable Firestore backups** in Firebase Console
6. **Set up monitoring and alerts** in Firebase Console

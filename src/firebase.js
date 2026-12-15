// Firebase is only needed for Google sign-in, and its SDK is large, so it is
// loaded on demand (see loadFirebase) instead of in the main bundle.
// isFirebaseConfigured only checks the build-time env vars; if the SDK then
// fails to initialise, googleLogin still reports "not available" (auth is null).
export const isFirebaseConfigured = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID
);

export const loadFirebase = () => import('./firebaseSdk.js');

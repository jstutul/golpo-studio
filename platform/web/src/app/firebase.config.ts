/* Paste your Firebase web app config here (Firebase console > Project settings > Your apps > Web app).
   These values are public by design; security comes from firestore.rules and the Cloud Functions. */
export const firebaseConfig = {
  apiKey: 'PASTE_API_KEY',
  authDomain: 'PASTE_PROJECT_ID.firebaseapp.com',
  projectId: 'PASTE_PROJECT_ID',
  appId: 'PASTE_APP_ID',
};

export const FUNCTIONS_REGION = 'asia-south1';

/* Plans shown on the pricing page. The server has its own copy of the prices (functions/index.js): change both. */
export const PLANS = [
  { id: 'monthly', name: 'Monthly', price: 499, days: 30, note: 'Pay for 30 days of full access' },
  { id: 'yearly', name: 'Yearly', price: 4999, days: 365, note: 'Two months free', best: true },
];

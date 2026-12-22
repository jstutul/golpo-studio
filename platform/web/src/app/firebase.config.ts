/* Paste your Firebase web app config here (Firebase console > Project settings > Your apps > Web app).
   These values are public by design; security comes from firestore.rules and the Cloud Functions. */
export const firebaseConfig = {
  apiKey: 'AIzaSyAXLo9Sxlw-YNMqWjNg0411cP493QJ63Ak',
  authDomain: 'golpo-studio-a7581.firebaseapp.com',
  projectId: 'golpo-studio-a7581',
  storageBucket: 'golpo-studio-a7581.firebasestorage.app',
  messagingSenderId: '138317411338',
  appId: '1:138317411338:web:25a4cdbe631b553ce75bf3',
};


/* Plans: price in BDT and how many days of access an approval gives. */
/* Manual payment: the customer sends money here, then enters the transaction id on the site, and you approve it on /admin. */
export const PAY = {
  bkashNumber: '01994914591',          // <-- put your bKash number here
  bkashType: 'Send Money (Personal)',   // or Payment (Merchant)
  support: 'Need help? Message us on WhatsApp / Facebook.',   // <-- edit
};

export const PLANS = [
  { id: 'monthly', name: 'Monthly', price: 499, days: 30, note: 'Pay for 30 days of full access' },
  { id: 'yearly', name: 'Yearly', price: 4999, days: 365, note: 'Two months free', best: true },
];

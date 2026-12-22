# Golpo Studio platform (login + subscription)

Angular website + Firebase. People sign up, pay with SSLCommerz (bKash, Nagad, cards), and only then does the server send them the studio.

```
web/         Angular site: home, login/sign up, pricing, payment result, account, studio (iframe)
functions/   Cloud Functions (Node 20): startPayment, pay (return + IPN), studio (private download)
firestore.rules, storage.rules, firebase.json, scripts/upload-studio.sh
```

How access works: the studio page is **not** in the website. It sits in private Cloud Storage and `/api/studio` sends it only when the user is logged in and `subscriptions/{uid}` is active. Only the server can write `subscriptions`, and it does so only after SSLCommerz confirms the payment (validation API, amount and tran_id checked). Subscriptions are prepaid periods: there is no auto-renewal, the user pays again to extend (time is added to the end of the current period).

## One-time setup
1. Firebase console: create a project, upgrade to **Blaze** (pay as you go; Cloud Functions need it. The free allowance is large, a small site usually costs almost nothing).
2. Build > Authentication: enable **Email/Password** and **Google**. Build > Firestore (location asia-south1) and Storage.
3. Project settings > Your apps > add a **Web app**; paste its config into `web/src/app/firebase.config.ts`. Put the project id into `.firebaserc`.
4. SSLCommerz: register a merchant account. Start with the **sandbox** store id and password.
5. Set the settings (from this folder):
   ```
   npm i -g firebase-tools && firebase login
   firebase functions:secrets:set SSL_STORE_PASS
   ```
   and create `functions/.env.YOUR_PROJECT_ID` with
   ```
   SSL_STORE_ID=your_sandbox_store_id
   SSL_SANDBOX=true
   APP_URL=https://YOUR_PROJECT_ID.web.app
   ```
6. `cd web && npm i && npm run build && cd ..`, then `cd functions && npm i && cd ..`
7. `node scripts/make-studio.mjs` builds `studio-upload/index.html`. In the Firebase console go to Storage, create a folder named `studio` and upload that file into it (so the path is `studio/index.html`). Or, with gcloud installed: `./scripts/upload-studio.sh YOUR_PROJECT_ID`
8. `firebase deploy`
9. In the SSLCommerz merchant panel set the IPN URL to `https://YOUR_PROJECT_ID.web.app/pay/ipn`.

Test with sandbox cards first. When it works, switch to the live store id/password and set `SSL_SANDBOX=false`. After you change the studio, run step 7 again (no redeploy needed).

## Change prices
Edit `PLANS` in **both** `functions/lib.js` (this is what is charged) and `web/src/app/firebase.config.ts` (this is what is shown), then deploy.

## Check the payment logic
`cd functions && npm test` (fake database and fake gateway; it does not call SSLCommerz).

## Profile
The account page lets people change name, password and email (email change needs a confirmation link) and save their own Anthropic API key for "Write with Claude". The key never reaches our server; it is stored in the browser where the studio reads it, and removed at logout. Google sign-in users manage their profile in Google.

## Not done yet
- Paid add-on packs (this version is subscription only, as chosen).
- Cloud project save (the Firestore rule is ready; the studio still saves in the browser).
- Reminder email before the plan ends, admin screen, refunds.
- Before taking real money: terms of service, privacy policy and refund text, and a test of the whole flow with the sandbox.

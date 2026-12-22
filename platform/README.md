# Golpo Studio platform (login + manual bKash subscription, free Firebase plan)

Angular site + Firebase **Spark (free) plan**: Authentication, Firestore, Hosting. No Cloud Functions, no Storage, no card needed.

```
web/              Angular site: home, login/sign up, pricing + bKash form, account/profile, studio (iframe), admin
firestore.rules   who can read and write what
firebase.json     hosting + rules
functions-later/  Cloud Functions + SSLCommerz automatic payment. NOT used now (needs the paid Blaze plan). Kept for later.
scripts/make-studio.mjs   builds the studio file to upload on the admin page
```

## How it works
1. A person signs up (email or Google), picks a plan, sends money to your bKash number and enters the **TrxID** on the site. This creates a `payments/<TrxID>` document with status `pending` (one TrxID can be used once).
2. You open `/admin`, check the id and amount in your bKash app, press **Approve**. The site writes `subscriptions/<uid>` with an end date (time is added to the end of the current period if they renew).
3. The studio page is stored in Firestore as compressed parts (`studio/p0`, `studio/p1`, `studio/meta`). The rules let only a person with an active plan (or an admin) read them. Without a plan the studio cannot be opened.

Honest limits: payments are checked by you by hand. A paying user can see the studio code in their browser. The `demo` and `main` branches of this repo contain the studio source: keep the repo **private** or the paywall means little.

## Setup (once)
1. Firebase console: Authentication (Email/Password + Google), Firestore Database (asia-south1). No Blaze plan needed.
2. `web/src/app/firebase.config.ts`: Firebase config is already filled. **Put your bKash number** in `PAY.bkashNumber` and edit the prices in `PLANS` if you want.
3. Install the CLI: `npm i -g firebase-tools`, then `firebase login`. In this `platform` folder: `firebase deploy --only firestore:rules`
4. Make yourself admin: open the site, log in, then Firebase console > Authentication > Users, copy your **User UID**. In Firestore create collection `admins`, document id = your UID, add any field (for example `ok: true`).
5. Build and deploy the site: `cd web && npm install && npm run build && cd .. && firebase deploy --only hosting`
6. Build the studio file: `node scripts/make-studio.mjs` (makes `studio-upload/index.html`). Open `/admin` on your site, choose that file. Wait for "Done".
7. Test with a second account: pay, enter a fake TrxID, approve it on /admin, open the studio.

After you change the studio, repeat step 6.

## Admin page (`/admin`)
- **Payments:** approve or reject waiting payments, list of all payments with a status filter and total, **Download CSV**.
- **Users:** everyone who has logged in once (name, email, status active/expired/none/locked, plan end, last login), search and filter, **Download CSV**. Per person: **Lock / Unlock** (a locked person cannot open the studio even with a paid plan), **+30 days**, **Expire now**. Each button asks "Sure?" before it acts.
- **Studio file:** upload the studio page.
After updating, run `firebase deploy --only firestore:rules` again (the new `users` rules), then `firebase deploy --only hosting`. People who never log in again will not appear in the list until their next login.

## Studio size
The studio opens at 80% size by default (like browser zoom 80%) so the whole scene fits. People can change it on the account page (60 to 100%), saved in their browser.

## Profile
The account page lets people change name, password and email (email change needs a confirmation link) and save their own Anthropic API key for "Write with Claude". The key stays in the browser and is removed at logout. Google sign-in users manage their profile in Google.

## Later
- Automatic payment (SSLCommerz) needs Blaze: use `functions-later`.
- Reminder email before the plan ends, refunds, cloud project save, terms of service and privacy policy.

const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { defineString, defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const zlib = require('zlib');
const lib = require('./lib');

admin.initializeApp();
const db = admin.firestore();
const REGION = 'asia-south1';

const STORE_ID = defineString('SSL_STORE_ID');
const STORE_PASS = defineSecret('SSL_STORE_PASS');
const SANDBOX = defineString('SSL_SANDBOX', { default: 'true' });
const APP_URL = defineString('APP_URL');   // https://your-project.web.app, no slash at the end

const cfg = () => ({ storeId: STORE_ID.value(), storePass: STORE_PASS.value(), sandbox: SANDBOX.value() !== 'false', appUrl: APP_URL.value().replace(/\/$/, '') });

/* The page asks for a payment session; the server picks the price and returns the gateway address. */
exports.startPayment = onCall({ region: REGION, secrets: [STORE_PASS] }, async req => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Log in first.');
  const planId = req.data && req.data.plan;
  const plan = lib.PLANS[planId];
  if (!plan) throw new HttpsError('invalid-argument', 'Unknown plan.');
  const uid = req.auth.uid, tranId = 'GS' + Date.now().toString(36).toUpperCase() + uid.slice(0, 6).toUpperCase();
  await db.doc('payments/' + tranId).set({ uid, plan: planId, amount: plan.price, status: 'pending', createdAt: Date.now() });
  try {
    const url = await lib.createSession({ fetchFn: fetch, cfg: cfg(), uid, email: req.auth.token.email, name: req.auth.token.name, planId, tranId });
    return { url };
  } catch (e) { console.error(e); throw new HttpsError('internal', 'Could not start the payment.'); }
});

/* /pay/success, /pay/fail, /pay/cancel (the customer comes back here) and /pay/ipn (the gateway tells us directly). */
exports.pay = onRequest({ region: REGION, secrets: [STORE_PASS] }, async (req, res) => {
  const b = req.body || {}, kind = req.path.split('/').pop();
  const back = ok => res.redirect(303, cfg().appUrl + '/paid?r=' + (ok ? 'ok' : 'fail'));
  try {
    if (kind === 'success' || kind === 'ipn') {
      const r = await lib.activate({ db, fetchFn: fetch, cfg: cfg(), tranId: b.tran_id, valId: b.val_id });
      if (kind === 'ipn') return res.status(r.ok ? 200 : 400).send(r.ok ? 'OK' : 'NO');
      return back(r.ok);
    }
    if (b.tran_id) await db.doc('payments/' + b.tran_id).update({ status: kind === 'cancel' ? 'cancelled' : 'failed' }).catch(() => {});
    return back(false);
  } catch (e) { console.error(e); return kind === 'ipn' ? res.status(500).send('ERR') : back(false); }
});

/* The studio page is kept private in Cloud Storage and sent only to a signed-in user with an active plan. */
exports.studio = onRequest({ region: REGION, memory: '512MiB' }, async (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  try {
    const m = /^Bearer (.+)$/.exec(req.get('Authorization') || '');
    if (!m) return res.status(401).send('login');
    const tok = await admin.auth().verifyIdToken(m[1]);
    const sub = await db.doc('subscriptions/' + tok.uid).get();
    if (!lib.isActive(sub.exists ? sub.data() : null)) return res.status(402).send('subscription');
    const file = admin.storage().bucket().file('studio/index.html');
    res.set('Content-Type', 'text/html; charset=utf-8');
    const stream = file.createReadStream();
    stream.on('error', e => { console.error(e); if (!res.headersSent) res.status(500).send('missing'); else res.end(); });
    if (/\bgzip\b/.test(req.get('Accept-Encoding') || '')) { res.set('Content-Encoding', 'gzip'); stream.pipe(zlib.createGzip()).pipe(res); } else stream.pipe(res);
  } catch (e) { console.error(e); if (!res.headersSent) res.status(401).send('login'); }
});

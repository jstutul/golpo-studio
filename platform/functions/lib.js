/* Payment logic with no Firebase imports, so it can be tested on its own. */

/* Prices are decided here on the server. The page only sends a plan id. Keep in step with PLANS in web/src/app/firebase.config.ts */
const PLANS = {
  monthly: { price: 499, days: 30, name: 'Golpo Studio monthly' },
  yearly: { price: 4999, days: 365, name: 'Golpo Studio yearly' },
};
const DAY = 86400000;

function gateway(sandbox) {
  const host = sandbox ? 'https://sandbox.sslcommerz.com' : 'https://securepay.sslcommerz.com';
  return { init: host + '/gwprocess/v4/api.php', validate: host + '/validator/api/validationserverAPI.php' };
}

async function createSession({ fetchFn, cfg, uid, email, name, planId, tranId }) {
  const plan = PLANS[planId];
  if (!plan) throw new Error('unknown plan');
  const body = new URLSearchParams({
    store_id: cfg.storeId, store_passwd: cfg.storePass,
    total_amount: String(plan.price), currency: 'BDT', tran_id: tranId,
    success_url: cfg.appUrl + '/pay/success', fail_url: cfg.appUrl + '/pay/fail', cancel_url: cfg.appUrl + '/pay/cancel', ipn_url: cfg.appUrl + '/pay/ipn',
    cus_name: name || 'Customer', cus_email: email || 'none@example.com', cus_add1: 'Dhaka', cus_city: 'Dhaka', cus_country: 'Bangladesh', cus_phone: '01700000000',
    shipping_method: 'NO', product_name: plan.name, product_category: 'Software', product_profile: 'non-physical-goods',
    value_a: uid,
  });
  const r = await fetchFn(gateway(cfg.sandbox).init, { method: 'POST', body });
  const j = await r.json();
  if (j.status !== 'SUCCESS' || !j.GatewayPageURL) throw new Error('gateway refused: ' + (j.failedreason || j.status));
  return j.GatewayPageURL;
}

/* Called by the gateway return page and by the IPN. Safe to call many times for the same payment. */
async function activate({ db, fetchFn, cfg, tranId, valId, now = Date.now() }) {
  const pref = db.doc('payments/' + tranId);
  const snap = await pref.get();
  if (!snap.exists) return { ok: false, why: 'unknown payment' };
  const p = snap.data();
  if (p.status === 'paid') return { ok: true, again: true };
  if (!valId) return { ok: false, why: 'no val_id' };

  const u = gateway(cfg.sandbox).validate + '?' + new URLSearchParams({ val_id: valId, store_id: cfg.storeId, store_passwd: cfg.storePass, format: 'json' });
  const r = await fetchFn(u);
  const v = await r.json();
  const good = (v.status === 'VALID' || v.status === 'VALIDATED') && v.tran_id === tranId && v.currency === 'BDT' && Number(v.amount) >= p.amount;
  if (!good) { await pref.update({ status: 'failed', checkedAt: now, gatewayStatus: String(v.status) }); return { ok: false, why: 'validation ' + v.status }; }

  const plan = PLANS[p.plan];
  await db.runTransaction(async tx => {
    const pr = await tx.get(pref);
    if (pr.data().status === 'paid') return;
    const sref = db.doc('subscriptions/' + p.uid), sd = await tx.get(sref);
    const base = Math.max(now, sd.exists ? sd.data().expiresAt || 0 : 0);
    tx.set(sref, { status: 'active', plan: p.plan, expiresAt: base + plan.days * DAY, updatedAt: now });
    tx.update(pref, { status: 'paid', paidAt: now, valId, bank_tran_id: v.bank_tran_id || null, card_type: v.card_type || null });
  });
  return { ok: true };
}

function isActive(sub, now = Date.now()) { return !!sub && sub.status === 'active' && (sub.expiresAt || 0) > now; }

module.exports = { PLANS, DAY, gateway, createSession, activate, isActive };

/* Checks the payment logic with a fake database and a fake gateway. Run: npm test */
const assert = require('assert'); const lib = require('./lib');
function fakeDb(init) {
  const d = { ...init };
  const ref = p => ({ path: p, get: async () => ({ exists: p in d, data: () => d[p] }), update: async v => { d[p] = { ...d[p], ...v }; }, set: async v => { d[p] = v; } });
  return { d, doc: ref, runTransaction: async f => f({ get: r => r.get(), set: (r, v) => r.set(v), update: (r, v) => r.update(v) }) };
}
const cfg = { storeId: 's', storePass: 'p', sandbox: true, appUrl: 'https://x.web.app' };
const gw = body => async () => ({ json: async () => body });
(async () => {
  const now = 1_000_000_000_000;
  let db = fakeDb({ 'payments/T1': { uid: 'u1', plan: 'monthly', amount: 499, status: 'pending' } });
  let r = await lib.activate({ db, fetchFn: gw({ status: 'VALID', tran_id: 'T1', currency: 'BDT', amount: '499.00' }), cfg, tranId: 'T1', valId: 'v', now });
  assert(r.ok); assert.strictEqual(db.d['subscriptions/u1'].expiresAt, now + 30 * lib.DAY); assert.strictEqual(db.d['payments/T1'].status, 'paid');
  r = await lib.activate({ db, fetchFn: gw({}), cfg, tranId: 'T1', valId: 'v', now }); assert(r.again);               // called twice, still one period
  assert.strictEqual(db.d['subscriptions/u1'].expiresAt, now + 30 * lib.DAY);
  db.d['payments/T2'] = { uid: 'u1', plan: 'yearly', amount: 4999, status: 'pending' };                              // renewing adds to the end of the current period
  await lib.activate({ db, fetchFn: gw({ status: 'VALIDATED', tran_id: 'T2', currency: 'BDT', amount: '4999' }), cfg, tranId: 'T2', valId: 'v2', now });
  assert.strictEqual(db.d['subscriptions/u1'].expiresAt, now + 395 * lib.DAY);
  db.d['payments/T3'] = { uid: 'u2', plan: 'monthly', amount: 499, status: 'pending' };                              // paid too little
  r = await lib.activate({ db, fetchFn: gw({ status: 'VALID', tran_id: 'T3', currency: 'BDT', amount: '10' }), cfg, tranId: 'T3', valId: 'v3', now });
  assert(!r.ok); assert(!db.d['subscriptions/u2']);
  db.d['payments/T4'] = { uid: 'u2', plan: 'monthly', amount: 499, status: 'pending' };                              // gateway says failed, or another tran_id
  assert(!(await lib.activate({ db, fetchFn: gw({ status: 'FAILED' }), cfg, tranId: 'T4', valId: 'v', now })).ok);
  assert(!(await lib.activate({ db, fetchFn: gw({ status: 'VALID', tran_id: 'OTHER', currency: 'BDT', amount: '499' }), cfg, tranId: 'T4', valId: 'v', now })).ok);
  assert(!(await lib.activate({ db, fetchFn: gw({}), cfg, tranId: 'NOPE', valId: 'v', now })).ok);
  assert(lib.isActive({ status: 'active', expiresAt: now + 1 }, now) && !lib.isActive({ status: 'active', expiresAt: now - 1 }, now) && !lib.isActive(null));
  const url = await lib.createSession({ fetchFn: async (u, o) => { assert(u.includes('sandbox.sslcommerz.com')); assert.strictEqual(o.body.get('total_amount'), '499'); return { json: async () => ({ status: 'SUCCESS', GatewayPageURL: 'https://pay/x' }) }; }, cfg, uid: 'u1', planId: 'monthly', tranId: 'T9' });
  assert.strictEqual(url, 'https://pay/x');
  console.log('all payment checks passed');
})().catch(e => { console.error(e); process.exit(1); });

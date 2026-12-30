import test from 'node:test';
import assert from 'node:assert/strict';
import {
  updateGoogleAnalytics, trackCourseClick, trackVideoPlayClick, trackPlanSelection, trackBeginCheckout, trackVerifiedPurchase,
} from './googleAnalytics.js';
import { confirmPayment } from './purchase.js';

const purchase = {
  success: true, verified: true, transactionId: 'a'.repeat(32), planId: 'pdf_mentor',
  amountInPaise: 49900, orderId: 'order_secret', paymentId: 'pay_secret',
  email: 'private@example.org', accessToken: 'secret', signature: 'secret',
};

function setup(t) {
  const commands = [], scripts = [], frames = [];
  const saved = new Map();
  const target = {
    gtag: (...args) => commands.push(args),
    document: { createElement: () => ({}), head: { appendChild: script => scripts.push(script) } },
  };
  globalThis.window = { navigator: {} };
  globalThis.document = {
    createElement: () => ({ style: {}, contentWindow: target, remove() { frames.pop(); } }),
    body: { appendChild(frame) { frames.push(frame); frame.onload(); } },
  };
  globalThis.localStorage = { getItem: key => saved.get(key), setItem: (key,value) => saved.set(key, value) };
  t.after(() => {
    updateGoogleAnalytics(false);
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.localStorage;
  });
  const events = name => commands.filter(([cmd, type]) => cmd === 'event' && type === name).map(cmd => cmd[2]);
  return { commands, scripts, frames, events, saved };
}

test('Google measurement is opt-in, one loader per document and one view per route transition', t => {
  const { commands, frames, scripts, events } = setup(t);
  updateGoogleAnalytics(false, '/');
  trackCourseClick('hero');
  trackVerifiedPurchase(purchase);
  assert.equal(frames.length, 0);
  assert.equal(commands.length, 0);
  for (const path of ['/', '/', '/product', '/purchase', '/purchase/', '/', '/unknown/secret']) {
    updateGoogleAnalytics(true, path);
  }
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].async, true);
  assert.equal(frames[0].referrerPolicy, 'no-referrer');
  assert.equal(commands[0][2].analytics_storage, 'denied');
  assert.equal(commands[1][2].analytics_storage, 'granted');
  assert.equal(commands[2][1].send_page_view, false);
  assert.equal(commands[3][0], 'js');
  assert.deepEqual(events('page_view').map(e => e.page_location),
    ['/', '/purchase', '/', '/404'].map(path => 'https://mentico.co.in' + path));
  assert.doesNotMatch(JSON.stringify(commands), /secret/);
  updateGoogleAnalytics(false);
  trackBeginCheckout('pdf');
  assert.equal(frames.length, 0);
  assert.equal(events('begin_checkout').length, 0);
});

test('landing video clicks use the existing Google tag only with consent', t => {
  const { events, scripts } = setup(t);
  trackVideoPlayClick('qm6wKrYbXp4');
  assert.equal(events('video_play_click').length, 0);
  updateGoogleAnalytics(true, '/');
  trackVideoPlayClick('qm6wKrYbXp4');
  updateGoogleAnalytics(false);
  trackVideoPlayClick('qm6wKrYbXp4');
  assert.equal(scripts.length, 1);
  const clicks = events('video_play_click');
  assert.equal(clicks.length, 1);
  assert.equal(clicks[0].video_id, 'qm6wKrYbXp4');
  assert.equal(clicks[0].page, 'landing_page');
  assert.equal(clicks[0].send_to, 'G-MXRLLT5220');
});

test('only allowlisted fields reach Google, verified revenue uses paid paise and persists once', async t => {
  const { commands, events, saved } = setup(t);
  updateGoogleAnalytics(true, '/purchase');
  trackCourseClick('hero');
  trackCourseClick('secret');
  trackPlanSelection('pdf');
  trackBeginCheckout('pdf_mentor');
  trackPlanSelection('private@example.org');
  assert.equal(events('get_the_course_click').length, 1);
  assert.equal(events('select_item').length, 1);
  assert.equal(events('begin_checkout')[0].value, 499);
  for (const patch of [{verified:false}, {success:false}, {planId:'secret'}, {amountInPaise:0}, {transactionId:'pay_secret'}]) {
    await trackVerifiedPurchase({...purchase, ...patch});
  }
  assert.equal(events('purchase').length, 0);
  const previousPrice = { ...purchase, amountInPaise: 200 };
  await trackVerifiedPurchase(previousPrice);
  await trackVerifiedPurchase(previousPrice);
  const nextId = 'b'.repeat(32);
  saved.set('mentico:ga4:purchase:' + nextId, '1');
  await trackVerifiedPurchase({...purchase, transactionId:nextId});
  assert.equal(events('purchase').length, 1);
  const [hit] = events('purchase');
  assert.equal(hit.transaction_id, purchase.transactionId);
  assert.equal(hit.value, 2);
  assert.equal(hit.items[0].price, 2);
  assert.equal(hit.currency, 'INR');
  assert.equal(hit.send_to, 'G-MXRLLT5220');
  assert.doesNotMatch(JSON.stringify(commands), /secret|@|signature|accessToken|paymentId|orderId/);
});

test('blocked storage and delayed cross-tab locks cannot interrupt checkout or bypass revocation', async t => {
  const { events } = setup(t);
  updateGoogleAnalytics(true, '/purchase');
  localStorage.getItem = () => { throw Error('storage blocked'); };
  const order = {...purchase, transactionId:'c'.repeat(32)};
  await trackVerifiedPurchase(order);
  await trackVerifiedPurchase(order);
  assert.equal(events('purchase').length, 1);
  window.navigator.locks = { request: (_key, callback) => Promise.resolve().then(callback) };
  const pending = trackVerifiedPurchase({...purchase, transactionId:'d'.repeat(32)});
  updateGoogleAnalytics(false);
  await pending;
  assert.equal(events('purchase').length, 1);
});

test('verification requires a matching server-confirmed receipt', async t => {
  const receipt = { orderId: purchase.orderId, paymentId: purchase.paymentId, signature: 'secret' };
  t.after(() => t.mock.restoreAll());
  const fetch = t.mock.method(globalThis, 'fetch');
  for (const patch of [{verified:false}, {verified:undefined}, {paymentId:'pay_other'}, {orderId:'order_other'}]) {
    fetch.mock.mockImplementation(async () => ({ ok:true, json:async () => ({...purchase,...patch}) }));
    await assert.rejects(confirmPayment(receipt));
  }
  fetch.mock.mockImplementation(async () => ({ ok:true, json:async () => purchase }));
  assert.deepEqual(await confirmPayment(receipt), purchase);
});

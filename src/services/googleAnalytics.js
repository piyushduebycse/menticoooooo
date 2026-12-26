import { getProductPlan, PRODUCT_CURRENCY } from '../../shared/product.js';

const MEASUREMENT_ID = 'G-MXRLLT5220';
const TAG_MANAGER_ID = 'GTM-NBZMQQ7L';
const denied = {
  analytics_storage: 'denied', ad_storage: 'denied',
  ad_user_data: 'denied', ad_personalization: 'denied',
};

const titles = {
  '/': 'Social Freedom', '/purchase': 'Get the course', '/about': 'About Mentico',
  '/contact': 'Contact & support', '/terms': 'Terms & policies',
  '/login': 'Member sign in', '/library': 'My downloads',
};

export function pageTitle(path) {
  return (Object.hasOwn(titles, path) ? titles[path] : 'Mentico') + ' · Mentico';
}

// Keep automatic history, form and outbound-link listeners off the app document.
// The frame receives only explicit commands, never the router state or checkout DOM.
function startTags(initialPage) {
  const frame = document.createElement('iframe');
  // Keep a real viewport. A display:none frame reports a spurious 100% scroll.
  frame.style.cssText = 'position:fixed;inset:0;width:1px;height:1px;border:0;visibility:hidden;pointer-events:none';
  frame.tabIndex = -1;
  frame.title = 'Google Analytics';
  frame.referrerPolicy = 'no-referrer';
  frame.src = '/assets/measurement-v1.html';
  let queue = [];
  function send(...args) {
    try {
      if (queue) queue.push(args);
      else frame.contentWindow.gtag(...args);
    } catch { /* A blocked tag must never interrupt checkout. */ }
  }
  frame.onload = () => {
    const target = frame.contentWindow;
    if (!queue || !target?.gtag) return;
    const pending = queue;
    queue = null;
    for (const args of pending) send(...args);
    // This container already includes G-MXRLLT5220. Load its runtime only once.
    const script = target.document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + TAG_MANAGER_ID;
    target.document.head.appendChild(script);
  };
  send('consent', 'default', denied);
  send('consent', 'update', { analytics_storage: 'granted' });
  // The published container configures GA on gtm.js, before an explicit config.
  send('set', {
    ...initialPage,
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  send('js', new Date());
  send('config', MEASUREMENT_ID, { send_page_view: false });
  document.body.appendChild(frame);
  return {
    send,
    stop() {
      frame.onload = null;
      try {
        if (frame.contentWindow) frame.contentWindow['ga-disable-' + MEASUREMENT_ID] = true;
        send('consent', 'update', denied);
      } catch { /* A browser may have blocked the measurement frame. */ }
      queue = null;
      frame.remove();
      try {
        for (const name of ['_ga', '_ga_' + MEASUREMENT_ID.slice(2)]) {
          const expired = name + '=; Max-Age=0; Path=/';
          document.cookie = expired;
          document.cookie = expired + '; Domain=mentico.co.in';
        }
      } catch { /* The browser may already be blocking cookies. */ }
    },
  };
}

let tags;
let page;
const sent = new Set();

export function updateGoogleAnalytics(allowed, pathname) {
  if (!allowed) {
    tags?.stop();
    tags = page = undefined;
    return;
  }

  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  // Redirect aliases are measured at their destination. Never interpolate unknown paths.
  if (['/product', '/dashboard', '/reader', '/restore', '/legal'].includes(path)) return;
  const safePath = Object.hasOwn(titles, path) ? path : '/404';
  const location = 'https://mentico.co.in' + safePath;
  if (page?.page_location === location) return;

  const next = {
    page_location: location,
    page_title: pageTitle(safePath),
    page_referrer: page?.page_location || '',
  };
  if (!tags) {
    tags = startTags(next);
  } else {
    tags.send('set', next);
  }
  page = next;
  event('page_view');
}

function event(name, fields = {}) {
  tags?.send('event', name, { ...page, ...fields, send_to: MEASUREMENT_ID });
}

export function trackVideoPlayClick(videoId) {
  event('video_play_click', { video_id: videoId, page: 'landing_page' });
}

export function trackCourseClick(source) {
  if (['hero', 'journey', 'navbar', 'mobile_nav', 'about', 'footer', 'sticky'].includes(source)) {
    event('get_the_course_click', { cta_location: source });
  }
}

function item(plan, price = plan.priceInr) {
  return { item_id: plan.id, item_name: plan.name, price, quantity: 1 };
}

export function trackPlanSelection(id) {
  const plan = getProductPlan(id);
  if (plan) event('select_item', { item_list_name: 'Social Freedom plans', items: [item(plan)] });
}

export function trackBeginCheckout(id) {
  const plan = getProductPlan(id);
  if (plan) event('begin_checkout', {
    currency: PRODUCT_CURRENCY, value: plan.priceInr, items: [item(plan)],
  });
}

// Called exclusively after /api/razorpay/verify-payment confirms capture.
// Use the paid price even if the catalog has changed since the order was placed.
export function trackVerifiedPurchase({ success, verified, transactionId, planId, amountInPaise }) {
  const plan = planId && getProductPlan(planId);
  if (!tags || success !== true || verified !== true || !plan ||
      typeof transactionId !== 'string' || !/^[a-f0-9]{32}$/.test(transactionId) ||
      !Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) return;

  const session = tags;
  const checkoutPage = page;
  const key = 'mentico:ga4:purchase:' + transactionId;
  function record() {
    if (tags !== session || sent.has(key)) return;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
    } catch { /* Still deduplicate within this document when storage is blocked. */ }
    sent.add(key);
    const value = amountInPaise / 100;
    event('purchase', {
      ...checkoutPage,
      transaction_id: transactionId, currency: PRODUCT_CURRENCY, value, items: [item(plan, value)],
    });
  }

  // Serialize concurrent confirmations across tabs without delaying fulfillment.
  try {
    if (window.navigator.locks) return window.navigator.locks.request(key, record).catch(record);
  } catch { /* Some privacy modes restrict access to Web Locks. */ }
  record();
}

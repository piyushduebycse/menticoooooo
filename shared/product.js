export const PRODUCT_ORIGINAL_PRICE_INR = 799;
export const PRODUCT_PRICE_INR = 299;
const COMMUNITY_PRICE_INR = 499;
export const PRODUCT_AMOUNT_IN_PAISE = PRODUCT_PRICE_INR * 100;
export const PRODUCT_CURRENCY = 'INR';
export const PRODUCT_PLANS = Object.freeze({
  pdf: Object.freeze({ id: 'pdf', name: 'Field Guide', originalPriceInr: PRODUCT_ORIGINAL_PRICE_INR, priceInr: PRODUCT_PRICE_INR, amountInPaise: PRODUCT_AMOUNT_IN_PAISE, hasTelegramAccess: false }),
  pdf_mentor: Object.freeze({ id: 'pdf_mentor', name: 'Field Guide + Community', originalPriceInr: 1199, priceInr: COMMUNITY_PRICE_INR, amountInPaise: COMMUNITY_PRICE_INR * 100, hasTelegramAccess: true }),
});
export function getProductPlan(id = 'pdf') {
  return typeof id === 'string' && Object.hasOwn(PRODUCT_PLANS, id) ? PRODUCT_PLANS[id] : null;
}

import { Check } from 'lucide-react';
import { PRODUCT_PLANS } from '../../shared/product.js';
import { trackPlanSelection } from '../services/googleAnalytics';

const plans = [PRODUCT_PLANS.pdf, PRODUCT_PLANS.pdf_mentor];
const difference = PRODUCT_PLANS.pdf_mentor.priceInr - PRODUCT_PLANS.pdf.priceInr;

export default function CheckoutPlans({ selected, onSelect, disabled }) {
  return (
    <section aria-labelledby="checkout-title">
      <div className="checkout-title-row">
        <h1 id="checkout-title">Choose your plan</h1>
        <span>Pay once</span>
      </div>
      <div className="checkout-options" role="radiogroup" aria-labelledby="checkout-title">
        {plans.map(plan => {
          const checked = selected === plan.id;
          return (
            <label key={plan.id} className={`checkout-option${checked ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name="purchase-plan"
                value={plan.id}
                checked={checked}
                disabled={disabled}
                aria-labelledby={`plan-name-${plan.id} plan-price-${plan.id}`}
                aria-describedby={`plan-benefits-${plan.id}`}
                onChange={() => {
                  trackPlanSelection(plan.id);
                  onSelect(plan.id);
                }}
              />
              <span className="checkout-choice" aria-hidden="true">
                {checked && <Check size={15} strokeWidth={3} />}
              </span>
              <strong id={`plan-name-${plan.id}`}>{plan.name}</strong>
              <span className="checkout-option-price">
                <span id={`plan-price-${plan.id}`}>₹{plan.priceInr}</span>
                <del>₹{plan.originalPriceInr.toLocaleString('en-IN')}</del>
              </span>
              <span className="checkout-benefits" id={`plan-benefits-${plan.id}`}>
                {plan.hasTelegramAccess ? (
                  <>For <b>₹{difference} more</b>, add a private Telegram community, mentor guidance and two bonus guides.</>
                ) : (
                  'Downloadable course, 30-day challenge, practical frameworks and exercises.'
                )}
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

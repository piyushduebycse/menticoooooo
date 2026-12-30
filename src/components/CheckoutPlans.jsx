import { Check, Gift, MessageCircle, Users } from 'lucide-react';
import { PRODUCT_PLANS } from '../../shared/product.js';
import { trackPlanSelection } from '../services/googleAnalytics';

const plans = [PRODUCT_PLANS.pdf, PRODUCT_PLANS.pdf_mentor];
const difference = PRODUCT_PLANS.pdf_mentor.priceInr - PRODUCT_PLANS.pdf.priceInr;

function PlanBenefits({ community }) {
  if (!community) {
    return (
      <>
        <span className="checkout-basic-copy">Downloadable course, 30-day challenge, practical frameworks and exercises.</span>
        <span className="checkout-basic-list">
          <span className="checkout-upgrade">Learn at your own pace</span>
          <span className="checkout-extras" role="list">
            <span role="listitem"><Check aria-hidden="true" />Download the Social Freedom course.</span>
            <span role="listitem"><Check aria-hidden="true" />Practise daily with the 30-day challenge.</span>
            <span role="listitem"><Check aria-hidden="true" />Try conversation frameworks and exercises.</span>
          </span>
        </span>
      </>
    );
  }

  return (
    <>
      <span className="checkout-upgrade">
        Add these to the guide for <b>₹{difference} more</b>
      </span>
      <span className="checkout-extras" role="list">
        <span role="listitem">
          <MessageCircle aria-hidden="true" />
          <span><strong>Ask a mentor</strong> what to say next, subject to availability.</span>
        </span>
        <span role="listitem">
          <Users aria-hidden="true" />
          <span>Share wins in the <strong>private Telegram group</strong>.</span>
        </span>
        <span role="listitem">
          <Gift aria-hidden="true" />
          <span><strong>2 bonuses</strong> — a conversation guide and 50 book summaries.</span>
        </span>
      </span>
    </>
  );
}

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
                <PlanBenefits community={plan.hasTelegramAccess} />
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

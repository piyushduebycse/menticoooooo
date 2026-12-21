import { Link } from 'react-router-dom';
import { Check, X, Gift } from 'lucide-react';
import { PRODUCT_PLANS } from '../../shared/product.js';
import PaymentMethods from './PaymentMethods';
import './PurchasePlans.css';

const INCLUDED_CORE_FEATURES = [
  'Comprehensive downloadable Social Freedom Course',
  '30-day challenge, practical frameworks & exercises',
  'Read offline on your phone, tablet or laptop',
];

const COMMUNITY_FEATURES = [
  'Private Mentico Telegram community',
  'Guidance from the Mentico mentor',
];

const BONUS_EXCLUDED_FEATURES = [
  'Bonus: Complete Attraction Guide',
  'Bonus: 50 Book Summaries',
];

const ALL_EXCLUDED_FEATURES = [...COMMUNITY_FEATURES, ...BONUS_EXCLUDED_FEATURES];

function formatInr(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function getDiscountPercent(plan) {
  return Math.floor((1 - plan.priceInr / plan.originalPriceInr) * 100);
}

export default function PurchasePlans({ selected, onSelect, disabled = false }) {
  const selecting = typeof onSelect === 'function';
  const fieldGuide = PRODUCT_PLANS.pdf;
  const communityPlan = PRODUCT_PLANS.pdf_mentor;
  const upgradeDifference = communityPlan.priceInr - fieldGuide.priceInr;
  const plans = [fieldGuide, communityPlan];

  return (
    <section
      className={`purchase-plans ${selecting ? 'is-selecting' : ''}`}
      aria-labelledby="purchase-plans-title"
    >
      <div className="pp-inner">
        <header className="pp-header">
          <div className="pp-eyebrow">
            <span className="pp-eyebrow-line" aria-hidden="true" />
            <span>YOUR NEXT SMALL STEP</span>
            <span className="pp-eyebrow-line" aria-hidden="true" />
          </div>
          <h2 id="purchase-plans-title" className="pp-heading">
            Choose How You Want To Begin.
          </h2>
          <div className="pp-offer-banner">
            <Gift className="pp-banner-icon" size={24} strokeWidth={2.2} aria-hidden="true" />
            <p>
              Just <strong>{formatInr(upgradeDifference)} more</strong> gets you the community, mentor guidance + 2 bonus guides
            </p>
          </div>
        </header>

        <div className="purchase-plan-grid">
          {plans.map((plan) => {
            const isCommunity = Boolean(plan.hasTelegramAccess);
            const isSelected = selected === plan.id;
            const discountPercent = getDiscountPercent(plan);
            const ctaText = isCommunity
              ? 'Get Field Guide + Community + Bonuses'
              : 'Get Field Guide';

            return (
              <article
                key={plan.id}
                className={`purchase-plan ${isCommunity ? 'is-mentor' : 'is-basic'} ${isSelected ? 'is-selected' : ''}`}
              >
                {isCommunity && (
                  <div className="pp-floating-badge">
                    MOST POPULAR · +2 FREE BONUSES
                  </div>
                )}

                <h3 className="pp-card-title">{plan.name}</h3>

                <div className="pp-price-block">
                  <div className="pp-price-row">
                    <del
                      className="pp-price-original"
                      aria-label={`Original price ${formatInr(plan.originalPriceInr)}`}
                    >
                      {formatInr(plan.originalPriceInr)}
                    </del>
                    <strong className="pp-price-current">
                      {formatInr(plan.priceInr)}
                    </strong>
                    <span className="pp-discount-badge">{discountPercent}% OFF</span>
                  </div>
                  <p className="pp-price-caption">Discounted price · one-time payment</p>
                </div>

                <hr className="pp-divider" />

                <ul className="pp-feature-list">
                  {INCLUDED_CORE_FEATURES.map((feature) => (
                    <li key={feature} className="pp-feature-item is-included">
                      <span className="pp-icon-circle is-check" aria-hidden="true">
                        <Check size={15} strokeWidth={3} />
                      </span>
                      <span className="pp-feature-text">{feature}</span>
                    </li>
                  ))}

                  {isCommunity
                    ? COMMUNITY_FEATURES.map((feature) => (
                        <li key={feature} className="pp-feature-item is-included">
                          <span className="pp-icon-circle is-check" aria-hidden="true">
                            <Check size={15} strokeWidth={3} />
                          </span>
                          <span className="pp-feature-text">{feature}</span>
                        </li>
                      ))
                    : ALL_EXCLUDED_FEATURES.map((feature) => (
                        <li key={feature} className="pp-feature-item is-excluded">
                          <span className="pp-icon-circle is-cross" aria-hidden="true">
                            <X size={14} strokeWidth={2.75} />
                          </span>
                          <span className="pp-feature-content">
                            <span className="pp-feature-text">{feature}</span>
                            <span className="pp-not-included-badge">Not included</span>
                          </span>
                        </li>
                      ))}
                </ul>

                {isCommunity && (
                  <div className="pp-bonuses-box" aria-label="Included free bonuses">
                    <div className="pp-bonuses-header">
                      <Gift size={20} strokeWidth={2.4} aria-hidden="true" />
                      <span>FREE BONUSES</span>
                    </div>

                    <div className="pp-bonuses-body">
                      <div className="pp-book-mockups" aria-hidden="true">
                        <div className="pp-book pp-book-attraction">
                          <div className="pp-book-spine" />
                          <div className="pp-book-face">
                            <span className="pp-book-brand">mentico.</span>
                            <div className="pp-book-copy">
                              <span className="pp-book-kicker">THE COMPLETE</span>
                              <span className="pp-book-title-script">Attraction</span>
                              <span className="pp-book-title-sub">Conversation</span>
                              <span className="pp-book-title-sub">Master Guide</span>
                            </div>
                          </div>
                        </div>

                        <div className="pp-book pp-book-summaries">
                          <div className="pp-book-spine" />
                          <div className="pp-book-face">
                            <span className="pp-book-brand">mentico.</span>
                            <div className="pp-book-copy">
                              <span className="pp-book-big-num">50</span>
                              <span className="pp-book-title-dark">Book<br />Summaries</span>
                            </div>
                            <div className="pp-book-bars">
                              <span className="pp-bar-1" />
                              <span className="pp-bar-2" />
                              <span className="pp-bar-3" />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pp-bonuses-details">
                        <p className="pp-bonus-name">
                          Complete Attraction Conversation Master Guide
                        </p>
                        <span className="pp-bonus-amp" aria-hidden="true">&amp;</span>
                        <p className="pp-bonus-name">
                          Mentico’s 50 Book Summaries
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pp-cta-wrap">
                  {selecting ? (
                    <label
                      className={`pp-cta-button ${isCommunity ? 'pp-cta-primary' : 'pp-cta-secondary'} ${isSelected ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}
                    >
                      <input
                        className="pp-sr-only"
                        type="radio"
                        name="purchase-plan"
                        value={plan.id}
                        aria-label={`Choose ${plan.name} — ${formatInr(plan.priceInr)}`}
                        checked={isSelected}
                        onChange={() => onSelect(plan.id)}
                        disabled={disabled}
                      />
                      <span>
                        {isSelected ? (
                          <span className="pp-cta-selected-label">
                            <Check size={19} strokeWidth={3} aria-hidden="true" />
                            Selected · {plan.name}
                          </span>
                        ) : (
                          ctaText
                        )}
                      </span>
                    </label>
                  ) : (
                    <Link
                      className={`pp-cta-button ${isCommunity ? 'pp-cta-primary' : 'pp-cta-secondary'}`}
                      to={`/purchase?plan=${plan.id}#checkout-card`}
                    >
                      {ctaText}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <footer className="pp-footer">
          <p className="pp-reassurance">
            UPI, cards, wallets · Secure checkout via Razorpay
          </p>
          <p className="purchase-plan-note">
            No refunds after access is provided.* Mentor participation and responses are subject to availability. No guaranteed response times or scheduled one-to-one sessions. *Except where required by law.{' '}
            <Link to="/terms#refunds">Read the refund policy</Link>.
          </p>
          {!selecting && (
            <div className="pp-payment-logos">
              <PaymentMethods compact />
            </div>
          )}
        </footer>
      </div>
    </section>
  );
}

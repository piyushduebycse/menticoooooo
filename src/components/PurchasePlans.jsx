import ResponsiveImage from './ResponsiveImage';
import { Link } from 'react-router-dom';
import { Check, X, Gift } from 'lucide-react';
import { PRODUCT_PLANS } from '../../shared/product.js';
import PaymentMethods from './PaymentMethods';
import { trackPlanSelection } from '../services/googleAnalytics';
import './PurchasePlans.css';

const FEATURES = [
  { full: 'Comprehensive downloadable Social Freedom Course', short: 'Downloadable Course' },
  { full: '30-day challenge, practical frameworks & exercises', short: '30-Day Challenge' },
  { full: 'Read offline on your phone, tablet or laptop', short: 'Offline Access' },
  { full: 'Private Mentico Telegram community', short: 'Telegram Community', community: true },
  { full: 'Guidance from the Mentico mentor', short: 'Mentor Guidance', community: true },
  { full: 'Bonus: Complete Attraction Guide', short: 'Attraction Guide', community: true, bonus: true },
  { full: 'Bonus: 50 Book Summaries', short: '50 Book Summaries', community: true, bonus: true },
];

function PlanFeatures({ isCommunity }) {
  return (
    <ul className="pp-feature-list">
      {FEATURES.map(({ full, short, community, bonus }) => {
        const included = !community || isCommunity;
        const label = (
          <span className="pp-feature-text">
            <span className="pp-full">{full}</span>
            <span className="pp-short">{short}</span>
          </span>
        );

        return (
          <li
            key={full}
            className={`pp-feature-item ${included ? 'is-included' : 'is-excluded'} ${bonus && included ? 'pp-bonus-row' : ''}`}
          >
            <span className={`pp-icon-circle ${included ? 'is-check' : 'is-cross'}`} aria-hidden="true">
              {included ? <Check size={15} strokeWidth={3} /> : <X size={14} strokeWidth={2.75} />}
            </span>
            {included ? label : (
              <span className="pp-feature-content">
                {label}
                <span className="pp-not-included-badge">Not included</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function formatInr(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function getDiscountPercent(plan) {
  return Math.floor((1 - plan.priceInr / plan.originalPriceInr) * 100);
}

export default function PurchasePlans({ selected, onSelect, disabled = false }) {
  const selecting = typeof onSelect === 'function';
  const Card = selecting ? 'article' : Link;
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
              Just <strong>{formatInr(upgradeDifference)} More</strong> Gets You The Community, Mentor Guidance + 2 Bonus Guides
            </p>
          </div>
        </header>

        <div className="purchase-plan-grid">
          {plans.map((plan) => {
            const isCommunity = Boolean(plan.hasTelegramAccess);
            const isSelected = selected === plan.id;
            const discountPercent = getDiscountPercent(plan);
            const ctaText = (
              <>
                <span className="pp-full">
                  {isCommunity ? 'Get Field Guide + Community + Bonuses' : 'Get Field Guide'}
                </span>
                <span className="pp-short">
                  {isCommunity ? 'Get All' : 'Get Guide'} · {formatInr(plan.priceInr)}
                </span>
              </>
            );

            return (
              <Card
                key={plan.id}
                {...(!selecting && {
                  to: `/purchase?plan=${plan.id}#checkout-card`,
                  onClick: () => trackPlanSelection(plan.id),
                  'aria-labelledby': `plan-cta-${plan.id}`,
                })}
                className={`purchase-plan ${isCommunity ? 'is-mentor' : 'is-basic'} ${isSelected ? 'is-selected' : ''}`}
              >
                {isCommunity && (
                  <div className="pp-floating-badge">
                    <span className="pp-full">MOST POPULAR · +2 FREE BONUSES</span>
                    <span className="pp-short">BEST VALUE</span>
                  </div>
                )}

                <h3 className="pp-card-title">
                  <span className="pp-full">{plan.name}</span>
                  <span className="pp-short">{isCommunity ? 'Complete Access' : plan.name}</span>
                </h3>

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
                  <p className="pp-price-caption"><span className="pp-full">Discounted price · </span>one-time payment</p>
                </div>

                <hr className="pp-divider" />

                <PlanFeatures isCommunity={isCommunity} />

                {isCommunity && (
                  <div className="pp-bonuses-box" aria-label="Included free bonuses">
                    <div className="pp-bonuses-header">
                      <Gift size={20} strokeWidth={2.4} aria-hidden="true" />
                      <span><span className="pp-short">2 </span>FREE BONUSES</span>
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
                        onChange={() => { trackPlanSelection(plan.id); onSelect(plan.id); }}
                        disabled={disabled}
                      />
                      <span>
                        {isSelected ? (
                          <span className="pp-cta-selected-label">
                            <Check size={19} strokeWidth={3} aria-hidden="true" />
                            <span className="pp-full">Selected · {plan.name}</span>
                            <span className="pp-short">Selected · {formatInr(plan.priceInr)}</span>
                          </span>
                        ) : (
                          ctaText
                        )}
                      </span>
                    </label>
                  ) : (
                    <span
                      id={`plan-cta-${plan.id}`}
                      className={`pp-cta-button ${isCommunity ? 'pp-cta-primary' : 'pp-cta-secondary'}`}
                    >
                      {ctaText}
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        <div className="pp-bonus-showcase">
          <ResponsiveImage name="bonus-guide-1" sizes="(max-width: 767px) calc(100vw - 16px), (max-width: 1160px) 94vw, 1080px"
            alt="Bonus #1: The Complete Attraction Conversation Master Guide — 6 parts, 14 chapters step by step, starting, flirting and keeping conversations alive, built on respect, never manipulation."
          />
          <ResponsiveImage name="bonus-guide-2" sizes="(max-width: 767px) calc(100vw - 16px), (max-width: 1160px) 94vw, 1080px"
            alt="Bonus #2: Mentico’s 50 Book Summaries — 50 must-read books on confidence, mind and relationships, big readable text made for your phone, illustrated key lessons you can apply today."
          />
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

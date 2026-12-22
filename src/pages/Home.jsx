import ChatTestimonials from '../components/ChatTestimonials';
import PurchasePlans from '../components/PurchasePlans';
import usePurchaseAccess from '../hooks/usePurchaseAccess';
import './HomeRefresh.css';
import './HeroReference.css';
import { PRODUCT_PRICE_INR, PRODUCT_PLANS } from '../../shared/product.js';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  Calendar,
  Check,
  X,
  ArrowRight,
  BookOpen,
  Zap,
  Download,
} from 'lucide-react';
import '../landing.css';

export default function Home() {
  const navigate = useNavigate();
  const { access } = usePurchaseAccess();
  const hasPurchased = Boolean(access);

  const currentPrice = PRODUCT_PRICE_INR;

  const [bottomPlanId, setBottomPlanId] = useState('pdf_mentor');
  const bottomPlan = PRODUCT_PLANS[bottomPlanId] || PRODUCT_PLANS.pdf_mentor;
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  // Scroll listener for sticky header & floating bottom buy bar
  useEffect(() => {
    const handleScroll = () => {
      setShowStickyBar(window.scrollY > 260);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handlePurchaseClick = () => {
    const purchaseOptions = document.getElementById('purchase-options');
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    purchaseOptions?.scrollIntoView({ behavior, block: 'start', inline: 'nearest' });
  };

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqItems = [
    { question: 'Will this work for introverts?', answer: "Yes. Social Freedom isn’t about becoming louder or more outgoing. It’s about getting comfortable participating in ways that suit you. The 30-day challenge starts with small, low-pressure actions, like saying hello or asking one question, and builds at your own pace. It’s designed for introverts and overthinkers." },
    { question: 'How long does it take?', answer: "The comprehensive guide can be read in a few sittings. The 30-day challenge asks for 10–15 minutes a day of small real-world actions. Many readers notice a shift in how they feel about starting conversations within the first couple of weeks, but it’s practice, not a quick fix, so results depend on how much you apply it." },
    { question: 'Is it manipulative?', answer: "No, the opposite. There are no scripts, pickup lines, tricks or fake personas. Social Freedom teaches you to read reciprocity, respect boundaries and express interest honestly, so connections are mutual and genuine. It works for friendships, networking and everyday life, not just dating." },
    { question: 'How will I receive the field guide?', answer: 'After successful payment, you’ll see a download page with a prominent Download Course button. Your confirmation email also includes a link to your purchase. Save the Course to read offline, on any device, or print it for personal use.' },
    { question: 'What does Field Guide + Community include?', answer: `The ₹${PRODUCT_PLANS.pdf_mentor.priceInr} plan includes everything in the ₹${currentPrice} field guide, plus the private Mentico Telegram community and guidance from the Mentico mentor, subject to availability. You’ll get the Telegram join link after payment and in your confirmation email. There are no guaranteed response times or scheduled one-to-one sessions.` },
    { question: 'Will this guarantee dates or relationships?', answer: 'No. Other people’s feelings and choices are their own. The guide helps you practise starting conversations, listening, respecting boundaries and handling different outcomes. Progress depends on practice, and individual results vary.' },
    { question: 'Can I get a refund?', answer: 'Purchases are non-refundable once access to the digital field guide is provided, except where required by law. If your payment succeeded but you cannot download the book, contact support with your payment ID before purchasing again.' },
  ];

  return (
    <div className="mentico-home refreshed-home" id="top">
      <div className="home-sections">
        <section className="promise-hero reference-hero mentico-container" aria-labelledby="promise-title">
          <div className="reference-hero-content">
            <h1 id="promise-title" className="hero-mockup-title">
              <svg className="hero-title-rays rays-left" viewBox="0 0 36 44" aria-hidden="true"><path d="M31 11 10 5M28 23 5 22M31 34 11 39"/></svg>
              <span>
                Struggle To Start A{' '}
                <em className="hero-conv-accent">
                  Conversation?
                  <svg viewBox="0 0 280 20" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M4 14 Q130 2 276 7 Q150 10 8 18Z" fill="currentColor"/>
                  </svg>
                </em>
              </span>
              <svg className="hero-title-rays rays-right" viewBox="0 0 36 44" aria-hidden="true"><path d="M5 11 26 5M8 23 31 22M5 34 25 39"/></svg>
            </h1>

            <div className="hero-brush-promise hero-mockup-brush">
              <svg className="hero-brush" viewBox="0 0 600 110" preserveAspectRatio="none" aria-hidden="true"><path d="M24 9 77 5 148 7 223 3 314 5 404 2 492 7 565 8 576 15 565 20 591 25 576 31 596 38 581 45 598 53 580 59 593 66 580 74 587 82 567 86 579 95 539 98 464 104 389 101 317 106 244 101 170 104 99 99 34 97 21 90 31 85 9 81 26 74 8 67 22 61 3 53 23 47 12 40 30 34 11 27 32 22 20 16Z" fill="#f8df96"/><path d="M14 28 585 20 577 79 22 87 35 69 10 55Z" fill="#f5d97d" opacity=".35"/></svg>
              <p>
                Your next great connection is
                <span className="hero-brush-line2">just one <em>Hey Hi</em> away.</span>
              </p>
            </div>

            <div className="hero-watch-tagline">
              <span className="hero-accent-line" aria-hidden="true" />
              <p>
                Stop watching life happen.
                <strong>Start being part of it.</strong>
              </p>
              <span className="hero-accent-line" aria-hidden="true" />
            </div>

            <p className="promise-description hero-system-copy">
              A <strong>proven system</strong> to build real confidence,
              <span className="hero-system-highlight">
                genuine connections and <em>lifelong</em> social freedom.
              </span>
            </p>

            <div className="hero-sketch-stage">
              <img
                src="/images/hero-conversation-sketch.jpg"
                width="1344"
                height="756"
                alt="Hand-drawn sketch of a young man hesitating to start a conversation while a smiling woman looks back along a park path"
                className="hero-sketch-img"
              />
              <ul className="hero-thought-bubbles" aria-label="Common overthinking thoughts">
                <li className="hero-bubble hero-bubble-1">Should I<br />talk to her?</li>
                <li className="hero-bubble hero-bubble-2">What if<br />she says<br />no?</li>
                <li className="hero-bubble hero-bubble-3">I’ll look<br />awkward…</li>
                <li className="hero-bubble hero-bubble-4">Maybe<br />later…</li>
              </ul>
            </div>

            <div className="hero-includes-pill">
              <span className="hero-includes-label">Includes:</span>
              <span className="hero-includes-text">30-Day Field Guide + Comprehensive Training System</span>
            </div>

            <button type="button" onClick={handlePurchaseClick} className="mentico-btn-cta promise-cta hero-course-cta">
              <span>Get The Comprehensive Course</span>
              <ArrowRight size={24} aria-hidden="true" />
            </button>

            <div className="hero-reference-benefits" aria-label="Field guide highlights">
              <span><Zap size={20} aria-hidden="true" /><span>Instant access</span></span>
              <span><Layers size={20} aria-hidden="true" /><span>No scripts or pickup lines</span></span>
              <span><Calendar size={20} aria-hidden="true" /><span>30-day challenge included</span></span>
            </div>

            <div className="hero-bottom-tagline">
              <span className="hero-accent-line" aria-hidden="true" />
              <p>One <em>HeyHi</em> at a time</p>
              <span className="hero-accent-line" aria-hidden="true" />
            </div>
          </div>
          <svg className="hero-paper-edge" viewBox="0 0 1000 90" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="hero-paper-grain"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs><path d="m0 29 20 6 15-12 18 3 16-13 22 8 15 19 29 3 27 12 24-5 28 16 30-11 25 8 24-6 30 12 18-3 22 7 27-9 30 8 24-6 33 5 22-6 28 2 25-10 24 3 20-8 26 5 20-9 26 1 24-10 23 6 25-10 27 3 19-12 24 5 18-13 24 2 20-10 28 3 20-11 24 4 22-9 32-2V90H0Z" fill="#eddbc0"/><path d="m0 61 25-2 20 7 24-3 29 9 21-5 28 10 25-4 25 7 28-5 23 8 30-2 23 7 30-6 29 7 25-5 26 4 25-6 23 3 28-8 24 4 27-8 26 4 26-10 26 3 23-9 28 2 20-11 27 3 20-11 28 2 20-10 27 2 21-14 29 3 23-12 27 4 26-13 25 5 27-12V90H0Z" fill="#d6b88c" opacity=".66"/><rect width="1000" height="90" filter="url(#hero-paper-grain)" opacity=".09" style={{ mixBlendMode: 'multiply' }}/></svg>
        </section>

        {/* 5. Problem: Does This Sound Familiar? */}
        <section id="problem" className="mentico-container" style={{ marginBottom: '36px' }}>
          <div className="mentico-card-familiar mentico-card-familiar-full">
            <img
              src="/images/familiar_thinking_man.jpg"
              alt="Thoughtful man reflecting in warm lighting"
              className="mentico-card-familiar-bg"
            />
            <div className="mentico-card-familiar-content">
              <h3 className="mentico-card-familiar-title">Does This<br />Sound Familiar?</h3>
              <ul className="mentico-familiar-list mentico-familiar-list-2col">
                <li className="mentico-familiar-item">
                  <Check className="mentico-check-icon" size={20} strokeWidth={3.2} aria-hidden="true" />
                  <span>You <strong>overthink</strong> before approaching someone.</span>
                </li>
                <li className="mentico-familiar-item">
                  <Check className="mentico-check-icon" size={20} strokeWidth={3.2} aria-hidden="true" />
                  <span>You <strong>struggle</strong> to start or keep conversations.</span>
                </li>
                <li className="mentico-familiar-item">
                  <Check className="mentico-check-icon" size={20} strokeWidth={3.2} aria-hidden="true" />
                  <span>You <strong>worry</strong> about what others think.</span>
                </li>
                <li className="mentico-familiar-item">
                  <Check className="mentico-check-icon" size={20} strokeWidth={3.2} aria-hidden="true" />
                  <span>You <strong>avoid</strong> social situations.</span>
                </li>
                <li className="mentico-familiar-item">
                  <Check className="mentico-check-icon" size={20} strokeWidth={3.2} aria-hidden="true" />
                  <span>You want to express interest but <strong>fear rejection.</strong></span>
                </li>
                <li className="mentico-familiar-item">
                  <Check className="mentico-check-icon" size={20} strokeWidth={3.2} aria-hidden="true" />
                  <span>You <strong>feel stuck,</strong> even though you want more connections.</span>
                </li>
              </ul>

              <hr className="mentico-familiar-divider" />

              <div className="mentico-familiar-cta-line">
                <svg className="mentico-familiar-rays" viewBox="0 0 36 52" aria-hidden="true">
                  <path d="M31 11 9 4M28 26 4 25M31 41 10 48" />
                </svg>
                <p>Then This Course<br />is for You.</p>
                <svg className="mentico-familiar-rays" viewBox="0 0 36 52" aria-hidden="true">
                  <path d="M5 11 27 4M8 26 32 25M5 41 26 48" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        <section className="mentico-container near-top-proof" aria-labelledby="proof-title">
          <h2 className="mentico-section-heading" id="proof-title">Real People. Real Progress.</h2>
          <ChatTestimonials/>
        </section>

        {/* 6. Audience Identification: Who Should Read Social Freedom? */}
        <section className="mentico-who-section" id="who-should-read">
          <div className="mentico-container">
            <div className="mentico-who-header">
              <h2 className="mentico-who-heading">
                Who Should Read <span className="mentico-who-heading-accent">Social Freedom?</span>
              </h2>
              <p className="mentico-who-subtitle">
                If you relate to any of these, this book is for you.
              </p>
              <div className="mentico-who-divider" />
            </div>

            <div className="mentico-who-cards">
              {/* Card 1: Students and young adults */}
              <div className="mentico-who-card">
                <img
                  src="/images/who_students_custom.jpg?v=20261118"
                  alt="Students and young adults"
                  className="mentico-who-card-img"
                  loading="lazy"
                />
                <div className="mentico-who-card-body">
                  <h3 className="mentico-who-card-title">Students and young adults</h3>
                  <p className="mentico-who-card-desc">
                    Who want to become more socially comfortable.
                  </p>
                </div>
              </div>

              {/* Card 2: Working professionals */}
              <div className="mentico-who-card">
                <img
                  src="/images/who_professionals_custom.jpg?v=20261118"
                  alt="Working professionals"
                  className="mentico-who-card-img"
                  loading="lazy"
                />
                <div className="mentico-who-card-body">
                  <h3 className="mentico-who-card-title">Working professionals</h3>
                  <p className="mentico-who-card-desc">
                    Who want to improve communication and networking.
                  </p>
                </div>
              </div>

              {/* Card 3: Overthinkers and introverts */}
              <div className="mentico-who-card">
                <img
                  src="/images/who_introverts_custom.jpg?v=20261118"
                  alt="Overthinkers and introverts"
                  className="mentico-who-card-img"
                  loading="lazy"
                />
                <div className="mentico-who-card-body">
                  <h3 className="mentico-who-card-title">Overthinkers and introverts</h3>
                  <p className="mentico-who-card-desc">
                    Who want to participate more comfortably in social situations.
                  </p>
                </div>
              </div>

              {/* Card 4: People starting afresh */}
              <div className="mentico-who-card">
                <img
                  src="/images/who_afresh_custom.jpg?v=20261118"
                  alt="People starting afresh"
                  className="mentico-who-card-img"
                  loading="lazy"
                />
                <div className="mentico-who-card-body">
                  <h3 className="mentico-who-card-title">People starting afresh</h3>
                  <p className="mentico-who-card-desc">
                    Who want to expand their social circle and make new connections.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

<section className="mentico-container inside-section" id="whats-inside">
          {/* Card: This Course is for You If... */}
          <div className="mentico-card-inside mentico-course-fit-card">
            <h2 className="mentico-section-heading mentico-course-fit-title">
              This{' '}
              <em className="mentico-course-highlight">
                Course
                <svg viewBox="0 0 180 14" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 10 Q88 1 176 7" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </em>{' '}
              is for You If...
              <svg className="mentico-course-fit-rays" viewBox="0 0 32 38" aria-hidden="true">
                <path d="M5 17 17 4M10 23 28 16M11 30 27 31" />
              </svg>
            </h2>

            <div className="mentico-inside-layout">
              <div>
                <img
                  src="/images/book_isolated.jpg"
                  width="400"
                  height="580"
                  alt="Mentico Social Freedom book cover"
                  className="mentico-inside-book-img"
                />
              </div>

              <ul className="mentico-inside-list mentico-course-fit-list">
                <li className="mentico-inside-item">
                  <span className="mentico-fit-check" aria-hidden="true"><Check size={15} strokeWidth={3.5} /></span>
                  <span>You want to be more <strong>social</strong> and enjoy conversations.</span>
                </li>
                <li className="mentico-inside-item">
                  <span className="mentico-fit-check" aria-hidden="true"><Check size={15} strokeWidth={3.5} /></span>
                  <span>You want to <strong>express interest</strong> respectfully and confidently.</span>
                </li>
                <li className="mentico-inside-item">
                  <span className="mentico-fit-check" aria-hidden="true"><Check size={15} strokeWidth={3.5} /></span>
                  <span>You want to <strong>feel more confident</strong> in social situations.</span>
                </li>
                <li className="mentico-inside-item">
                  <span className="mentico-fit-check" aria-hidden="true"><Check size={15} strokeWidth={3.5} /></span>
                  <span>You want <strong>practical</strong>, real-world steps, not just theory.</span>
                </li>
                <li className="mentico-inside-item">
                  <span className="mentico-fit-check" aria-hidden="true"><Check size={15} strokeWidth={3.5} /></span>
                  <span>You want to learn <strong>conversation frameworks</strong> that actually work.</span>
                </li>
                <li className="mentico-inside-item">
                  <span className="mentico-fit-check" aria-hidden="true"><Check size={15} strokeWidth={3.5} /></span>
                  <span>You want to <strong>approach women</strong> ethically and respectfully.</span>
                </li>
                <li className="mentico-inside-item">
                  <span className="mentico-fit-check" aria-hidden="true"><Check size={15} strokeWidth={3.5} /></span>
                  <span>You want to <strong>handle rejection</strong> gracefully and stay resilient.</span>
                </li>
                <li className="mentico-inside-item">
                  <span className="mentico-fit-check" aria-hidden="true"><Check size={15} strokeWidth={3.5} /></span>
                  <span>You want <strong>real-life practice</strong> with a <strong>30-day challenge</strong> and cheat sheets.</span>
                </li>
                <li className="mentico-inside-item">
                  <span className="mentico-fit-check" aria-hidden="true"><Check size={15} strokeWidth={3.5} /></span>
                  <span>And you’re ready to <strong>take action</strong> and improve for the long term.</span>
                </li>
              </ul>
            </div>
          </div>


</section>
        <section className="mentico-container benefits-section" aria-label="What Social Freedom helps you practise">
          <div className="benefits-illustration"><img src="/images/social-freedom-benefits.jpg" width="1280" height="829" alt="Calm overthinking and social anxiety, build confidence, learn practical conversation skills, handle rejection, create meaningful connections and become more socially expressive" loading="lazy"/></div>
        </section>

        <div className="mentico-container" id="purchase-options"><PurchasePlans/></div>
        {/* 6. Section Pair: Not a Pickup-Line Book vs The Confidence Formula */}
        <div className="mentico-container mentico-section-row">
          {/* Card: This is NOT a Pickup-Line Book */}
          <div className="mentico-card-not-pickup">
            <h2 className="mentico-section-heading">
              This is <span className="mentico-highlight-not">NOT</span> a Pickup-Line Book
            </h2>

            <div className="mentico-compare-grid">
              <div className="mentico-compare-col">
                <div className="mentico-compare-item">
                  <X className="mentico-cross-icon" size={18} />
                  <span>No scripts.</span>
                </div>
                <div className="mentico-compare-item">
                  <X className="mentico-cross-icon" size={18} />
                  <span>No manipulation.</span>
                </div>
                <div className="mentico-compare-item">
                  <X className="mentico-cross-icon" size={18} />
                  <span>No fake personality.</span>
                </div>
                <div className="mentico-compare-item">
                  <X className="mentico-cross-icon" size={18} />
                  <span>No guaranteed dates.</span>
                </div>
                <div className="mentico-compare-item">
                  <X className="mentico-cross-icon" size={18} />
                  <span>No tricks or shortcuts.</span>
                </div>
              </div>

              <div className="mentico-compare-col">
                <div className="mentico-compare-item">
                  <Check className="mentico-check-green" size={18} />
                  <span>A practical, ethical system.</span>
                </div>
                <div className="mentico-compare-item">
                  <Check className="mentico-check-green" size={18} />
                  <span>Real-world strategies.</span>
                </div>
                <div className="mentico-compare-item">
                  <Check className="mentico-check-green" size={18} />
                  <span>Respect for boundaries.</span>
                </div>
                <div className="mentico-compare-item">
                  <Check className="mentico-check-green" size={18} />
                  <span>Focus on genuine connections.</span>
                </div>
                <div className="mentico-compare-item">
                  <Check className="mentico-check-green" size={18} />
                  <span>Works for everyday life, not just dating.</span>
                </div>
              </div>
            </div>
          </div>

          <figure className="mentico-card-formula formula-artwork"><img src="/images/confidence-formula.jpg" width="1024" height="895" alt="The confidence formula: turn small interactions into lasting confidence. Make the first move, let reality answer, and build momentum. A practical step-by-step system to stop overthinking, take action and feel comfortable in social situations." loading="lazy"/></figure>
        </div>

        <section className="mentico-container home-access" aria-labelledby="home-access-title">
          <div className="home-access-icon"><BookOpen size={28}/></div>
          <div><span className="section-kicker">YOUR FIELD GUIDE, YOURS TO KEEP</span><h2 id="home-access-title">{hasPurchased ? 'Your next chapter is ready.' : 'Already purchased? Your email has your download link.'}</h2><p>{hasPurchased ? 'Download Social Freedom and read it on your phone, laptop or offline—whenever you’re ready.' : 'Open the purchase link in your confirmation email to download your Course. If it hasn’t arrived, check spam or contact us with your payment ID. Please don’t pay again.'}</p></div>
          {hasPurchased ? <button className="btn btn-primary" onClick={() => navigate('/library')}><Download size={18}/>Open my downloads</button> : <button className="btn btn-secondary" onClick={() => navigate('/contact')}>Get help with my purchase<ArrowRight size={16}/></button>}
        </section>

        <section className="mentico-container final-invitation-art"><button type="button" onClick={handlePurchaseClick} aria-label="Start my Social Freedom journey — choose a plan"><img src="/images/start-social-freedom.jpg" width="1280" height="1129" alt="Your next chapter starts here. Stop watching opportunities pass because you hesitated. Start talking to people. Instant access, 90-page field guide, 30-day challenge and lifetime access." loading="lazy"/></button></section>

        {/* 9. Frequently Asked Questions */}
        <section id="faq" className="mentico-container mentico-faq-section">
          <div className="mentico-faq-card">
            <h2 className="mentico-section-heading">Frequently Asked Questions</h2>

            <div className="mentico-faq-list">
              {faqItems.map((item, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <div key={item.question} className="mentico-faq-item">
                    <button
                      type="button"
                      className="mentico-faq-trigger"
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${idx}`}
                    >
                      <span>{item.question}</span>
                      <span className="mentico-faq-icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && <div id={`faq-answer-${idx}`} className="mentico-faq-content">{item.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {showStickyBar && (
        <aside className="mentico-sticky-bar bottom-plan-bar is-visible" aria-label="Field guide purchase">
          <div className="mentico-sticky-bar-inner">
            <div className="bottom-plan-choice">
              <div className="bottom-plan-toggle" role="radiogroup" aria-label="Bottom bar purchase option">
                {Object.values(PRODUCT_PLANS).map((plan) => (
                  <label key={plan.id} className={bottomPlanId === plan.id ? 'is-selected' : ''}>
                    <input
                      type="radio"
                      name="bottom-purchase-plan"
                      value={plan.id}
                      checked={bottomPlanId === plan.id}
                      onChange={() => setBottomPlanId(plan.id)}
                      aria-label={`₹${plan.priceInr} — ${plan.hasTelegramAccess ? 'Social Freedom Course + Resource Kit' : 'Social Freedom Course'}`}
                    />
                    <span className="bottom-option-name">
                      {plan.hasTelegramAccess ? (
                        <>Social Freedom<br />Course + Resource Kit</>
                      ) : (
                        <>Social Freedom<br />Course</>
                      )}
                    </span>
                    <span className="bottom-option-price-wrap">
                      <strong className="bottom-option-price">₹{plan.priceInr}</strong>
                      <svg
                        className="bottom-option-underline"
                        viewBox="0 0 110 10"
                        fill="none"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 7.5C34 2.5 76 2.5 107 7.5"
                          stroke="#DEB892"
                          strokeWidth="4.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/purchase?plan=${bottomPlan.id}#checkout-card`)}
              className="mentico-sticky-btn"
              title={`Continue with ${bottomPlan.name} (₹${bottomPlan.priceInr})`}
              aria-label={`Continue with ${bottomPlan.name} for ₹${bottomPlan.priceInr}`}
            >
              <ArrowRight size={23} aria-hidden="true" />
            </button>
          </div>
        </aside>
      )}

    </div>
  );
}

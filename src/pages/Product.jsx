import ResponsiveImage from '../components/ResponsiveImage';
import CheckoutPlans from '../components/CheckoutPlans';
import { PENDING_PAYMENT_KEY, readPendingPayment, confirmPayment } from '../services/purchase';
import { getProductPlan, PRODUCT_PLANS } from '../../shared/product.js';
import { useRef, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, BookOpen, LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { openRazorpayCheckout } from '../services/razorpay';
import { trackCheckoutInitiated, trackPurchaseSuccess } from '../services/analytics';
import { trackBeginCheckout, trackVerifiedPurchase } from '../services/googleAnalytics';
import { celebratePurchase } from '../services/celebratePurchase';
import PaymentMethods from '../components/PaymentMethods';
import usePurchaseAccess from '../hooks/usePurchaseAccess';
import './Checkout.css';

const fields = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name', placeholder: 'Your name', maxLength: 120 },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', placeholder: 'you@example.com', maxLength: 254 },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', placeholder: '+91 98765 43210', maxLength: 30 },
];

function validateDetails({ name, email, phone }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Enter your full name.';
  if (!/^[^\s@]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email.trim())) {
    errors.email = 'Enter a valid email address, such as you@example.com.';
  }
  if (phone.trim() && !/^\+?\d{7,15}$/.test(phone.replace(/[\s().-]/g, ''))) {
    errors.phone = 'Enter a phone number with 7–15 digits or leave this field blank.';
  }
  return errors;
}

function initialNotice(params) {
  if (params.get('denied') === 'true') {
    return { type: 'cancelled', message: 'A verified purchase is required to download the field guide. No active purchase was found.' };
  }
  if (params.get('cancelled') === 'true' || params.get('payment') === 'cancelled') {
    return { type: 'cancelled', message: "Payment was cancelled. No access has been granted. You can try again whenever you're ready." };
  }
  if (params.get('failed') === 'true' || params.get('error') === 'true') {
    return { type: 'failed', message: 'Payment was not completed. If you were charged, contact support before trying again.' };
  }
  return null;
}

function readStoredPass() {
  try {
    return JSON.parse(localStorage.getItem('mentico_access_pass') || '{}') || {};
  } catch {
    return {};
  }
}

export default function Product() {
  const { user, markPurchased } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { access } = usePurchaseAccess();
  const hasPurchased = Boolean(access);
  const [paymentNotice, setPaymentNotice] = useState(() => initialNotice(searchParams));
  const [isPurchasing, setIsPurchasing] = useState(false);
  const submitting = useRef(false);

  // Allow a late auth profile to prefill untouched fields without overwriting edits.
  const [storedPass] = useState(readStoredPass);
  const [edits, setEdits] = useState({});
  const [showErrors, setShowErrors] = useState(false);
  const details = {
    name: edits.name ?? (user?.displayName || user?.name || storedPass.name || ''),
    email: edits.email ?? (user?.email || storedPass.email || ''),
    phone: edits.phone ?? (user?.phoneNumber || ''),
  };
  const errors = validateDetails(details);

  const [selectedPlan, setSelectedPlan] = useState(() => getProductPlan(searchParams.get('plan'))?.id || 'pdf_mentor');
  const plan = getProductPlan(selectedPlan);
  const currentPrice = plan.priceInr;

  const [pendingPayment, setPendingPayment] = useState(readPendingPayment);
  const activatePurchase = async (receipt) => {
    const data = await confirmPayment(receipt);
    trackVerifiedPurchase(data);
    const accessPass = { ...data, hasPurchased: true };
    try {
      localStorage.setItem('mentico_access_pass', JSON.stringify(accessPass));
      localStorage.removeItem(PENDING_PAYMENT_KEY);
    } catch {}
    setPendingPayment(null);
    markPurchased?.(accessPass);
    trackPurchaseSuccess({ orderId: data.orderId, paymentId: data.paymentId, amount: data.amountInPaise / 100 });
    try { celebratePurchase(); } catch {}
    window.dispatchEvent(new Event('mentico:purchase'));
    navigate('/library', { state: { fromPayment: true, accessPass } });
  };

  const handlePurchase = async event => {
    event.preventDefault();
    if (submitting.current) return;
    if (hasPurchased) {
      navigate('/library');
      return;
    }

    if (!pendingPayment) {
      const invalid = fields.find(field => errors[field.name]);
      if (invalid) {
        setShowErrors(true);
        event.currentTarget.elements.namedItem(invalid.name).focus();
        return;
      }
    }

    // Lock synchronously, including retries, before React disables the button.
    submitting.current = true;
    setIsPurchasing(true);
    setPaymentNotice(null);
    try {
      if (pendingPayment) {
        try { await activatePurchase(pendingPayment); }
        catch (err) { setPaymentNotice({ type: 'pending', message: err.message }); }
        return;
      }

      const trimmedName = details.name.trim();
      const trimmedEmail = details.email.trim().toLowerCase();
      const headers = { 'Content-Type': 'application/json' };

      trackCheckoutInitiated({ price: currentPrice, userEmail: trimmedEmail });
      trackBeginCheckout(selectedPlan);

      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: details.phone.trim(),
          planId: selectedPlan,
          displayedAmountInPaise: Math.round(currentPrice * 100),
        }),
      });

      let orderData;
      const orderContentType = orderRes.headers.get('content-type') || '';
      if (orderContentType.includes('application/json')) {
        orderData = await orderRes.json();
      } else {
        const textError = await orderRes.text();
        throw new Error(textError || `Order creation failed (Server HTTP ${orderRes.status}).`);
      }

      if (!orderRes.ok || !orderData.success) {
        if (orderData.code === 'razorpay/not-configured') {
          throw new Error('Checkout is not configured yet. Please contact support.');
        }
        throw new Error(orderData.error || 'Could not initiate payment order.');
      }

      if (orderData.alreadyPurchased) {
        navigate('/library');
        return;
      }

      await openRazorpayCheckout({
        order: orderData,
        user: {
          name: trimmedName,
          displayName: trimmedName,
          email: trimmedEmail,
          phoneNumber: details.phone.trim(),
        },
        onSuccess: async (paymentResponse) => {
          const receipt = { orderId: paymentResponse.razorpay_order_id, paymentId: paymentResponse.razorpay_payment_id,
            signature: paymentResponse.razorpay_signature };
          try { localStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(receipt)); } catch {}
          setPendingPayment(receipt);
          await activatePurchase(receipt);
        },
        onFailure: (err) => {
          if (readPendingPayment()) { setPaymentNotice({ type: 'pending', message: err.message }); return; }
          if (err.isCancelled || err.code === 'PAYMENT_CANCELLED' || err.message?.includes('cancelled') || err.message?.includes('closed before completion')) {
            setPaymentNotice({
              type: 'cancelled',
              message: "Payment was cancelled. No access has been granted. You can try again whenever you're ready.",
            });
          } else {
            setPaymentNotice({
              type: 'failed',
              message: err.message || 'Payment did not complete. If you were charged, contact support before trying again.',
            });
          }
        },
      });
    } catch (err) {
      console.error('[Purchase Error]:', err);
      if (readPendingPayment()) { setPaymentNotice({ type: 'pending', message: err.message }); return; }
      if (err.isCancelled || err.code === 'PAYMENT_CANCELLED' || err.message?.includes('cancelled') || err.message?.includes('closed before completion')) {
        setPaymentNotice({
          type: 'cancelled',
          message: "Payment was cancelled. No access has been granted. You can try again whenever you're ready.",
        });
      } else {
        setPaymentNotice({
          type: 'failed',
          message: err.message || 'Payment initiation failed. Please try again.',
        });
      }
    } finally {
      submitting.current = false;
      setIsPurchasing(false);
    }
  };

  if (hasPurchased) {
    return (
      <section className="purchase-page container">
        <div className="checkout-owned card">
          <CheckCircle2 size={30} />
          <h1>Your field guide is ready.</h1>
          <p>You’ve already purchased. Open your download page to save the Course and see everything included in your plan.</p>
          <Link className="btn btn-primary" to="/library"><BookOpen size={20} />Open my downloads<ArrowRight size={18} /></Link>
        </div>
      </section>
    );
  }

  const locked = isPurchasing || Boolean(pendingPayment);
  return (
    <section className="purchase-page container">
      <CheckoutPlans selected={selectedPlan} onSelect={setSelectedPlan} disabled={locked} />

      <form className="checkout-layout" id="checkout-card" onSubmit={handlePurchase} noValidate>
        <div className="checkout-details">
          <h2>Your details</h2>
          {fields.map(({ name, label, ...input }) => {
            const id = `checkout-buyer-${name}`;
            const error = !pendingPayment && showErrors && errors[name];
            return (
              <div className="checkout-field" key={name}>
                <label htmlFor={id}>{label}{name === 'phone' && <span> (optional)</span>}</label>
                <input
                  {...input}
                  id={id}
                  name={name}
                  required={!pendingPayment && name !== 'phone'}
                  disabled={locked}
                  value={details[name]}
                  onChange={event => setEdits({ ...edits, [name]: event.target.value })}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? id + '-error' : name === 'email' ? 'checkout-email-hint' : undefined}
                />
                {error ? (
                  <p id={id + '-error'} className="checkout-field-error" role="alert">{error}</p>
                ) : name === 'email' && (
                  <p id="checkout-email-hint">We’ll send your download link here.</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="checkout-summary">
          <h2>Order summary</h2>
          <div className="checkout-order" aria-live="polite" aria-atomic="true">
            <ResponsiveImage name="book_isolated" sizes="48px" alt="" />
            <div>
              <span>Social Freedom</span>
              <strong>{plan.name}</strong>
            </div>
            <strong className="checkout-total">₹{currentPrice}</strong>
          </div>
          {paymentNotice && (
            <div className="checkout-notice" role="alert">
              <strong>{paymentNotice.type === 'pending' ? 'Payment confirmation pending' : paymentNotice.type === 'cancelled' ? 'Payment cancelled' : 'Payment not completed'}</strong>
              <p>{paymentNotice.message}</p>
            </div>
          )}
          <button type="submit" className="btn btn-primary checkout-pay-button" disabled={isPurchasing}>
            {isPurchasing ? <><Spinner size="sm" />Confirming…</> : <>
              <LockKeyhole size={18} aria-hidden="true" />
              {pendingPayment ? 'Confirm payment & get my Course' : `Pay ₹${currentPrice} Securely`}
            </>}
          </button>
          <PaymentMethods />
          <p className="checkout-policy">Instant download with lifetime access. Read offline or print for personal use. No refunds after access is provided, except where required by law.</p>
          {plan.hasTelegramAccess && (
            <p className="checkout-policy">Mentor participation and responses are subject to availability. No guaranteed response times or scheduled one-to-one sessions.</p>
          )}
        </div>
      </form>

      <p className="checkout-help">Already purchased? Check your email for the download link or <Link to="/contact">contact support</Link>.</p>
      <section className="checkout-bonuses" aria-labelledby="checkout-bonus-title">
        <h2 id="checkout-bonus-title">Two bonuses with the ₹{PRODUCT_PLANS.pdf_mentor.priceInr} plan</h2>
        <div className="pp-bonus-showcase">
          <ResponsiveImage name="bonus-guide-1" sizes="(max-width: 1024px) 94vw, 976px"
            alt="The Complete Attraction Conversation Master Guide — 6 parts, 14 chapters on starting, flirting and keeping conversations alive, built on respect." />
          <ResponsiveImage name="bonus-guide-2" sizes="(max-width: 1024px) 94vw, 976px"
            alt="Mentico’s 50 Book Summaries — key ideas from 50 books on confidence, mind and relationships." />
        </div>
      </section>
    </section>
  );
}

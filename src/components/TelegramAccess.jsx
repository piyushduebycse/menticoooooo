import { useEffect, useState } from 'react';
import { MessageCircle, Copy, ExternalLink, Gift } from 'lucide-react';
import usePurchaseAccess from '../hooks/usePurchaseAccess';
import './PurchasePlans.css';
export default function TelegramAccess({ accessToken }) {
  const purchase = usePurchaseAccess();
  const verified = purchase.accessToken === accessToken ? purchase.access : null;
  const [attempt, setAttempt] = useState(0);
  const [fallback, setState] = useState({ loading: true, error: '', url: '', bonusUrl: '' });
  const [copyMessage, setCopyMessage] = useState('');
  const [bonusCopyMessage, setBonusCopyMessage] = useState('');
  useEffect(() => {
    if (!accessToken || verified) return;
    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${accessToken}` }, signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || 'Could not confirm Telegram access. Please retry.');
        const eligible = Boolean(data.user?.hasTelegramAccess);
        const url = eligible ? data.user.telegramInviteUrl : '';
        const bonusUrl = eligible ? data.user.bonusGuidesUrl : '';
        if (!controller.signal.aborted) setState({ loading: false, error: '', url: url || '', bonusUrl: bonusUrl || '' });
      } catch (err) { if (!controller.signal.aborted) setState({ loading: false, error: err.message, url: '', bonusUrl: '' }); }
    })();
    return () => controller.abort();
  }, [accessToken, attempt, verified]);
  const state = verified ? {
    url: verified.hasTelegramAccess && verified.telegramInviteUrl,
    bonusUrl: verified.hasTelegramAccess && verified.bonusGuidesUrl,
  } : fallback;
  if (!accessToken || state.loading) return null;
  if (state.error) return <section className="telegram-access"><h2>Community access</h2><p role="alert">{state.error}</p><button className="btn btn-secondary" onClick={() => { setState({ loading: true, error: '', url: '', bonusUrl: '' }); setAttempt(n => n + 1); }}>Retry community access</button></section>;
  if (!state.url && !state.bonusUrl) return null;
  const copy = async () => {
    try { await navigator.clipboard.writeText(state.url); setCopyMessage('Link copied. Paste it into Telegram to join.'); }
    catch { setCopyMessage('Select and copy the link from the field below.'); }
  };
  const copyBonus = async () => {
    try { await navigator.clipboard.writeText(state.bonusUrl); setBonusCopyMessage('Bonus folder link copied.'); }
    catch { setBonusCopyMessage('Select and copy the link from the field below.'); }
  };
  return <>
    {state.url && <section className="telegram-access" aria-labelledby="telegram-access-title">
      <span className="badge-red">INCLUDED IN YOUR PLAN</span><h2 id="telegram-access-title">Your Field Guide + Community.</h2><p>Join us on Telegram for community access and guidance from the Mentico mentor, subject to availability.</p>
      <div className="telegram-access-actions"><a className="btn btn-primary" href={state.url} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>Join on Telegram<ExternalLink size={16}/></a><button className="btn btn-secondary" onClick={copy}><Copy size={17}/>Copy Telegram link</button></div>
      <label htmlFor="telegram-invite">Or copy and paste this link into Telegram</label><input id="telegram-invite" readOnly value={state.url} onFocus={event => event.target.select()}/>
      <p role="status" className="telegram-access-note">{copyMessage || 'Please keep this members-only invite private.'}</p>
    </section>}
    {state.bonusUrl && <section className="telegram-access bonus-access" aria-labelledby="bonus-access-title">
      <span className="badge-red bonus-access-badge"><Gift size={14}/>2 FREE BONUSES</span><h2 id="bonus-access-title">Your Bonus Guides.</h2><p>Open your Google Drive bonus folder to access <strong>Complete Attraction Conversation Master Guide</strong> and <strong>Mentico’s 50 Book Summaries</strong>.</p>
      <div className="telegram-access-actions"><a className="btn btn-primary" href={state.bonusUrl} target="_blank" rel="noopener noreferrer"><Gift size={18}/>Open Bonus Guides<ExternalLink size={16}/></a><button className="btn btn-secondary" onClick={copyBonus}><Copy size={17}/>Copy Bonus link</button></div>
      <label htmlFor="bonus-guides-link">Or copy and paste this Google Drive link</label><input id="bonus-guides-link" readOnly value={state.bonusUrl} onFocus={event => event.target.select()}/>
      <p role="status" className="telegram-access-note">{bonusCopyMessage || 'Please keep this bonus folder link private.'}</p>
    </section>}
  </>;
}

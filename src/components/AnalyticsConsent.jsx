import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { updateGoogleAnalytics } from '../services/googleAnalytics';

const key = 'mentico:google-analytics-consent:v1';

function readChoice() {
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'granted' || saved === 'denied') return saved;
  } catch { /* Ask again on the next visit if storage is unavailable. */ }
  return null;
}

export default function AnalyticsConsent() {
  const { pathname } = useLocation();
  // Keep server rendering and the first hydration pass identical.
  const [choice, setChoice] = useState();
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const refresh = () => setChoice(readChoice());
    const sync = event => {
      if (event.key === key || event.key === null) refresh();
    };
    refresh();
    window.addEventListener('storage', sync);
    const resume = event => { if (event.persisted) refresh(); };
    window.addEventListener('pageshow', resume);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', resume);
    };
  }, []);

  useEffect(() => {
    updateGoogleAnalytics(choice === 'granted', pathname);
  }, [choice, pathname]);

  function choose(value) {
    try { localStorage.setItem(key, value); } catch { /* Session only. */ }
    setChoice(value);
    setEditing(false);
  }

  return <>
    <button type="button" className="analytics-settings" onClick={() => setEditing(true)}>
      Google Analytics settings
    </button>
    {(choice === null || editing) && (
      <aside className="analytics-choice" aria-label="Google Analytics settings">
        <strong>Allow Google Analytics?</strong>
        <p>We use optional cookies to measure page visits, course selections and purchases. You can change this choice in the footer.</p>
        <div>
          <button type="button" className="btn btn-secondary" onClick={() => choose('denied')}>Decline</button>
          <button type="button" className="btn btn-secondary" onClick={() => choose('granted')}>Allow</button>
        </div>
      </aside>
    )}
  </>;
}

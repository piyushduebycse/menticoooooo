import { useEffect, useRef, useState } from 'react';
import { trackVideoPlayClick } from '../services/googleAnalytics';
import './CourseShort.css';

const videoId = 'qm6wKrYbXp4';
const headline = 'Watch Me Start A Real Conversation:';
const subtitle = 'Every Step, Decoded';
const title = `${headline} ${subtitle}`;

export default function CourseShort() {
  const [status, setStatus] = useState('idle');
  const player = useRef(null);

  function play() {
    setStatus('loading');
    trackVideoPlayClick(videoId);
  }

  useEffect(() => {
    if (status !== 'loading') return;
    player.current.focus({ preventScroll: true });
    // Stop the spinner even if the embed stalls. A slow player can still finish loading.
    const timer = setTimeout(() => setStatus('slow'), 12000);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <section className="mentico-container course-short" aria-labelledby="course-short-title">
      <h2 id="course-short-title" className="mentico-section-heading course-short-title">
        {headline} <span>{subtitle}</span>
      </h2>
      <div className="course-short-frame">
        {status === 'idle' ? (
          <button type="button" aria-label={`Play ${title}`} onClick={play}>
            <img src="/assets/mentico-short.e7fb7d441273.webp" alt="" width="720" height="1280"
              loading="lazy" decoding="async" fetchPriority="low" />
            <span className="course-short-play" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 4.8a1.8 1.8 0 0 1 2.7-1.56l12 7.2a1.8 1.8 0 0 1 0 3.12l-12 7.2A1.8 1.8 0 0 1 6 19.2Z" />
              </svg>
            </span>
          </button>
        ) : (
          <iframe
            ref={player}
            title={title}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setStatus('loaded')}
          />
        )}
        {status === 'loading' && <span className="course-short-loader" role="status" aria-label="Loading video" />}
      </div>
      {/* Cross-origin frames can fire load even when playback is blocked. */}
      {status !== 'idle' && (
        <a href={`https://youtube.com/shorts/${videoId}`} target="_blank" rel="noopener noreferrer">
          Watch on YouTube ↗
        </a>
      )}
    </section>
  );
}

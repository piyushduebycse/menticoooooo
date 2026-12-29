import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import './BrandStory.css';

const poster = '/assets/mentico-brand-poster.a92e87446815.webp';
const visibilityThreshold = 0.55;

function attachSource(video) {
  // Keep the original choice through rotations, pauses and replays.
  if (video.hasAttribute('src')) return;
  const compact = window.matchMedia('(max-width: 767px)').matches ||
    navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType);
  video.src = compact
    ? '/assets/mentico-brand-mobile.09d72dc49368.mp4'
    : '/assets/mentico-brand-desktop.1b13f86413ca.mp4';
}

function StoryPlayer() {
  const player = useRef(null);
  const progress = useRef(null);
  const manualOnly = useRef(false);
  const [status, setStatus] = useState('paused');
  const [muted, setMuted] = useState(true);
  const [failedSource, setFailedSource] = useState('');

  function play(video) {
    attachSource(video);
    if (video.error) video.load();
    video.play().catch(error => {
      // A visibility change can interrupt play() before the first frame.
      if (error.name === 'AbortError') return;
      manualOnly.current = true;
      setStatus('paused');
    });
  }

  useEffect(() => {
    const video = player.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    const restricted = () => motion.matches || connection?.saveData;
    let visible = false;
    let nearbyObserver;
    let playbackObserver;

    function syncPlayback() {
      if (!visible || document.hidden || restricted()) {
        video.pause();
      } else if (!manualOnly.current && video.muted && video.paused && !video.ended) {
        play(video);
      }
    }

    if ('IntersectionObserver' in window) {
      nearbyObserver = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        video.poster = poster;
        if (!restricted()) attachSource(video);
        nearbyObserver.disconnect();
      }, { rootMargin: '200px 0px' });
      nearbyObserver.observe(video);

      playbackObserver = new IntersectionObserver(([entry]) => {
        visible = entry.intersectionRatio >= visibilityThreshold;
        syncPlayback();
      }, { threshold: [0, visibilityThreshold] });
      playbackObserver.observe(video);
    } else {
      video.poster = poster;
    }

    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener?.('change', syncPlayback);
    connection?.addEventListener?.('change', syncPlayback);
    return () => {
      nearbyObserver?.disconnect();
      playbackObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      motion.removeEventListener?.('change', syncPlayback);
      connection?.removeEventListener?.('change', syncPlayback);
      video.pause();
    };
  }, []);

  function togglePlayback() {
    const video = player.current;
    if (video.paused || video.error) {
      manualOnly.current = false;
      play(video);
    } else {
      manualOnly.current = true;
      video.pause();
    }
  }

  const playing = status === 'playing';
  const ended = status === 'ended';
  const PlaybackIcon = ended ? RotateCcw : playing ? Pause : Play;
  const SoundIcon = muted ? VolumeX : Volume2;

  return (
    <div className="story-player">
      <video ref={player} preload="none" muted playsInline aria-label="The Mentico philosophy"
        onPlay={() => setStatus('playing')}
        onPlaying={() => setFailedSource('')}
        onPause={() => setStatus('paused')}
        onError={event => {
          setStatus('paused');
          setFailedSource(event.currentTarget.src);
        }}
        onEnded={() => setStatus('ended')}
        onVolumeChange={event => setMuted(event.currentTarget.muted)}
        onTimeUpdate={({ currentTarget: video }) => {
          progress.current.style.transform = `scaleX(${video.currentTime / video.duration || 0})`;
        }}
      />
      {failedSource && (
        <a className="story-fallback" href={failedSource}>Open video (MP4)</a>
      )}
      <div className="story-controls">
        <button type="button" onClick={togglePlayback}
          aria-label={ended ? 'Replay video' : playing ? 'Pause video' : 'Play video'}>
          <PlaybackIcon size={18} aria-hidden="true" />
        </button>
        <span className="story-progress" aria-hidden="true"><span ref={progress} /></span>
        <button type="button" aria-label={muted ? 'Unmute video' : 'Mute video'}
          onClick={() => { player.current.muted = !player.current.muted; }}>
          <SoundIcon size={19} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function BrandStory() {
  return (
    <section className="mentico-container brand-story" aria-labelledby="story-title">
      <div className="story-copy">
        <span className="section-kicker">THE MENTICO PHILOSOPHY</span>
        <h2 id="story-title">More than just <span>confidence.</span></h2>
        <p>It's about courage, connection and the freedom to be yourself.</p>
      </div>
      <StoryPlayer />
      <Link className="mentico-btn-cta story-link" to="/purchase">
        Discover Social Freedom <ArrowRight size={20} aria-hidden="true" />
      </Link>
    </section>
  );
}

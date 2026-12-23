import ResponsiveImage from './ResponsiveImage';
import { fullImage } from '../imageSets';
import { useEffect, useRef } from 'react';
import { ZoomIn } from 'lucide-react';
import './ChatTestimonials.css';

const messages = [
  { name: 'reader-chat-1', alt: 'Redacted reader chat: after five to six days of practice, a reader started a conversation at a café and reports less hesitation at the gym, office and when meeting new people.' },
  { name: 'reader-chat-2', alt: 'Redacted reader chat: a reader finds the frameworks practical and reports feeling more comfortable starting conversations at work, social events and in daily life.' },
  { name: 'reader-chat-3', alt: 'Redacted reader chat: a reader shares a short, natural conversation at a coffee counter and says repeated small interactions feel less awkward.' },
];

const AUTO_SCROLL_DELAY = 2500;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function move(grid, direction) {
  const cards = Array.from(grid.children);
  if (!cards.length) return;
  const maxScroll = grid.scrollWidth - grid.clientWidth;
  if (maxScroll <= 0) return;

  const positions = cards.map((card) => Math.min(card.offsetLeft - cards[0].offsetLeft, maxScroll));
  const current = positions.reduce(
    (nearest, position, index) =>
      Math.abs(position - grid.scrollLeft) < Math.abs(positions[nearest] - grid.scrollLeft) ? index : nearest,
    0
  );
  const target = (current + direction + positions.length) % positions.length;

  grid.scrollTo({
    left: positions[target],
    behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches ? 'instant' : 'smooth',
  });
}

export default function ChatTestimonials() {
  const gridRef = useRef(null);
  const lastInteraction = useRef(-Infinity);

  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const grid = gridRef.current;
    if (!grid) return;

    const advance = () => {
      if (
        document.hidden ||
        grid.scrollWidth <= grid.clientWidth ||
        grid.matches(':focus-visible, :active') ||
        grid.querySelector(':focus-visible') ||
        performance.now() - lastInteraction.current < AUTO_SCROLL_DELAY
      ) {
        return;
      }

      move(grid, 1);
    };

    if (!window.IntersectionObserver) {
      const fallback = window.setInterval(() => {
        const bounds = grid.getBoundingClientRect();
        if (bounds.bottom > 0 && bounds.top < window.innerHeight) advance();
      }, AUTO_SCROLL_DELAY);
      return () => window.clearInterval(fallback);
    }
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(advance, AUTO_SCROLL_DELAY);
    });
    observer.observe(grid);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="chat-testimonials">
      <p className="chat-proof-intro">
        Real messages from readers. Tap a screenshot to view it full size. Individual experiences vary.
      </p>
      <div
        ref={gridRef}
        className="chat-testimonial-grid"
        role="region"
        aria-label="Three reader chat testimonials"
        tabIndex={0}
        onPointerDown={() => { lastInteraction.current = performance.now(); }}
        onPointerUp={() => { lastInteraction.current = performance.now(); }}
      >
        {messages.map((message, index) => (
          <figure key={message.name} className="chat-testimonial-card">
            <a
              href={fullImage(message.name)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View full chat ${index + 1} in a new tab`}
            >
              <ResponsiveImage
                name={message.name}
                sizes="(max-width: 767px) calc(100vw - 62px), (max-width: 1160px) 31vw, 360px"
                alt={message.alt}
              />
              <span className="chat-enlarge">
                <ZoomIn size={15} aria-hidden="true" />
                View full chat
              </span>
            </a>
          </figure>
        ))}
      </div>
    </div>
  );
}

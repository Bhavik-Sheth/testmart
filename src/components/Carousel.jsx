import { useRef } from 'react';

// Horizontal scroll-snap carousel with prev/next buttons. <Carousel label="Featured products">{cards}</Carousel>
export default function Carousel({ label, children, testId = 'carousel' }) {
  const ref = useRef(null);
  const scroll = (dir) => ref.current?.scrollBy({ left: dir * Math.max(260, ref.current.clientWidth * 0.8), behavior: 'smooth' });
  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label={label} data-testid={testId}>
      <button type="button" className="carousel__btn carousel__btn--prev" aria-label="Scroll previous" onClick={() => scroll(-1)} data-testid={`${testId}-prev`}>‹</button>
      <div className="carousel__track" ref={ref} tabIndex={0}>{children}</div>
      <button type="button" className="carousel__btn carousel__btn--next" aria-label="Scroll next" onClick={() => scroll(1)} data-testid={`${testId}-next`}>›</button>
    </div>
  );
}

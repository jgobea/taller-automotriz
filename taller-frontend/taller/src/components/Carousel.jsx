import React, { useEffect, useState } from "react";

export default function Carousel({ slides = [], interval = 5000 }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), interval);
    return () => clearInterval(t);
  }, [slides.length, interval]);
  if (!slides.length) return null;
  return (
    <div className="carousel">
      {slides.map((s, i) => (
        <div
          key={i}
          className="carousel-slide"
          aria-hidden={i !== idx}
          style={{ opacity: i === idx ? 1 : 0 }}
        >
          <img src={s.src} alt={s.alt || `slide-${i}`} />
        </div>
      ))}
      <div className="carousel-dots">
        {slides.map((_, i) => (
          <button
            key={i}
            className={`dot ${i === idx ? "active" : ""}`}
            onClick={() => setIdx(i)}
            aria-label={`Ir al slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

// Playful decorations (pure SVG, no images needed).

export function Balloon({ className = 'h-28 w-14', color = '#ff5fa2', delay = '0s' }) {
  return (
    <svg viewBox="0 0 50 120" className={`bob ${className}`} style={{ animationDelay: delay }} aria-hidden="true">
      <ellipse cx="25" cy="30" rx="20" ry="25" fill={color} />
      <ellipse cx="17" cy="20" rx="5" ry="8" fill="#fff" fillOpacity="0.45" />
      <path d="M21 55h8l-4 6z" fill={color} />
      <path d="M25 61q-6 14 2 26t-2 30" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function StarDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-2 w-2 rounded-full bg-candy-pink" />
      <span className="h-2 w-2 rounded-full bg-candy-sky" />
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-gold-400">
        <path d="M12 2l3 6.2 6.8 1-4.9 4.8 1.2 6.8L12 17.6l-6.1 3.2 1.2-6.8L2.2 9.2l6.8-1z" fill="currentColor" />
      </svg>
      <span className="h-2 w-2 rounded-full bg-candy-mint" />
      <span className="h-2 w-2 rounded-full bg-candy-orange" />
    </div>
  );
}

export function SectionHeading({ eyebrow, title, text, light = false }) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
      {eyebrow && (
        <p className={`text-xs font-semibold tracking-[0.2em] uppercase ${light ? 'text-gold-300' : 'text-gold-500'}`}>{eyebrow}</p>
      )}
      <h2 className={`mt-2 text-2xl font-bold sm:text-3xl lg:text-4xl ${light ? 'text-white' : ''}`}>{title}</h2>
      <StarDivider className="mt-4" />
      {text && <p className={`mt-4 text-sm sm:text-base ${light ? 'text-white/70' : 'text-ink/60'}`}>{text}</p>}
    </div>
  );
}

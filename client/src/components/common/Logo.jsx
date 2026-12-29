import { Link } from 'react-router-dom';

/** Brand mark: a smiling star on a purple tile, with candy-coloured confetti. */
export function BrandMark({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#7230e3" />
      <circle cx="52" cy="12" r="5" fill="#ff5fa2" />
      <circle cx="11" cy="54" r="3.5" fill="#38bdf8" />
      <path d="M32 9l6.6 13.4 14.8 2.2-10.7 10.4 2.5 14.7L32 42.8l-13.2 6.9 2.5-14.7L10.6 24.6l14.8-2.2z" fill="#ffc61a" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="27" cy="29" r="2.2" fill="#2a2344" />
      <circle cx="37" cy="29" r="2.2" fill="#2a2344" />
      <path d="M27.5 35.5q4.5 4 9 0" stroke="#2a2344" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// compact: hide the name on small phones (icon only) so crowded headers still fit.
// true = below 420px, 'xs' = only below 360px.
export default function Logo({ to = '/', name = 'Little Learners', light = false, compact = false }) {
  return (
    <Link to={to} className="flex min-w-0 shrink-0 items-center gap-2.5">
      <BrandMark className="h-9 w-9 shrink-0" />
      <span
        className={`truncate font-heading text-xl font-extrabold tracking-tight ${compact === 'xs' ? 'hidden min-[360px]:inline' : compact ? 'hidden min-[420px]:inline' : ''} ${
          light ? 'text-white' : 'text-primary-700'
        }`}
      >
        {name}
      </span>
    </Link>
  );
}

import { useEffect, useState } from 'react';
import { Balloon } from './Decor';
import Button from './Button';

// Shown while the free server wakes up (it sleeps after 15 quiet minutes and needs up to a minute).
const MESSAGES = [
  'Waking up the stories…',
  'Blowing up the balloons…',
  'Getting the crayons ready…',
  'Almost there, little learner!',
  'Just a few more seconds…',
];

export default function WakingUp({ failed = false, onRetry }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (failed) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % MESSAGES.length), 3500);
    return () => clearInterval(t);
  }, [failed]);

  return (
    <div className="pattern-fun-light flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
      <div className="flex items-end gap-3" aria-hidden="true">
        <Balloon className="h-24 w-12" color="#ff5fa2" />
        <Balloon className="h-32 w-16" color="#ffc61a" delay="0.7s" />
        <Balloon className="h-24 w-12" color="#38bdf8" delay="1.4s" />
      </div>

      {failed ? (
        <>
          <h1 className="mt-6 text-2xl font-extrabold sm:text-3xl">Our stories are taking a nap 😴</h1>
          <p className="mt-2 max-w-xs text-sm text-ink/60">
            They are taking longer than usual to wake up. Please check your internet and try again.
          </p>
          <Button className="mt-6" size="lg" onClick={onRetry}>
            Try again
          </Button>
        </>
      ) : (
        <>
          <h1 className="mt-6 text-2xl font-extrabold sm:text-3xl" aria-live="polite">
            {MESSAGES[i]}
          </h1>
          <p className="mt-2 max-w-xs text-sm text-ink/60">This can take up to a minute the first time. Thanks for waiting!</p>
          <div className="mt-6 flex gap-2" aria-hidden="true">
            {['bg-candy-pink', 'bg-gold-400', 'bg-candy-sky', 'bg-candy-mint'].map((c, n) => (
              <span key={c} className={`h-3 w-3 animate-bounce rounded-full ${c}`} style={{ animationDelay: `${n * 0.15}s` }} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

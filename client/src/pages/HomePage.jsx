import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { publicApi } from '../api/services';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { useCheckout } from '../context/CheckoutContext';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import EmptyState from '../components/common/EmptyState';
import Spinner, { PageLoader } from '../components/common/Spinner';
import StoryCard from '../components/feed/StoryCard';
import ReelViewer from '../components/feed/ReelViewer';
import { formatINR } from '../utils/format';

// The last feed this browser loaded, so returning visitors see the stories instantly while the
// fresh copy loads (the free server may be waking up). File links in it are valid for 24 h+.
const FEED_CACHE = 'littlelearners_feed_v1';
const CACHE_MAX_AGE = 20 * 60 * 60 * 1000;
function readCachedFeed() {
  try {
    const { at, data } = JSON.parse(localStorage.getItem(FEED_CACHE));
    return Date.now() - at < CACHE_MAX_AGE ? data : null;
  } catch {
    return null;
  }
}

/**
 * The whole public site in one page: every category as a heading with its stories in a
 * horizontal row (each auto-playing its 1-minute preview). Tapping a story opens the reel viewer.
 * /story/:id (WhatsApp shares) opens the viewer directly on that story.
 */
export default function HomePage() {
  const { id: storyId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { openCheckout, setDefaultPrice, instituteCode } = useCheckout();
  const [cached] = useState(readCachedFeed);
  const { data, error, loading, setData, reload } = useFetch(() => publicApi.feed(), [user?.id], {
    initialData: cached,
    retryFor: 90_000,
  });
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem(FEED_CACHE, JSON.stringify({ at: Date.now(), data }));
    } catch {
      /* storage full or blocked: fine, just no cache */
    }
  }, [data]);

  // First visit while the server is waking up: after a few seconds, say so instead of a bare spinner.
  useEffect(() => {
    if (!loading || data) return undefined;
    const t = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(t);
  }, [loading, data]);
  const [welcome, setWelcome] = useState(() => sessionStorage.getItem('littlelearners_welcome') === '1');

  const hasAccess = Boolean(user?.hasAccess);

  useEffect(() => {
    if (data) setDefaultPrice(data.settings.price);
  }, [data, setDefaultPrice]);

  useEffect(() => {
    if (welcome) sessionStorage.removeItem('littlelearners_welcome');
  }, [welcome]);

  // Arriving through an institute link opens checkout with the code applied.
  useEffect(() => {
    if (data && !hasAccess && new URLSearchParams(window.location.search).get('institute') && instituteCode) openCheckout();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Which category/story the viewer shows (from the URL).
  const open = useMemo(() => {
    if (!storyId || !data) return null;
    // Position in the viewer's single list of all categories' stories.
    const index = data.categories.flatMap((c) => c.stories).findIndex((s) => s.id === storyId);
    return index === -1 ? { missing: true } : { index };
  }, [storyId, data]);

  const updateStory = useCallback(
    (id, patch) =>
      setData((d) => ({
        ...d,
        categories: d.categories.map((c) => ({
          ...c,
          stories: c.stories.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        })),
      })),
    [setData]
  );

  const openStory = (story) => navigate(`/story/${story.id}`, { state: { fromHome: true } });
  const closeViewer = useCallback(() => {
    if (location.state?.fromHome) navigate(-1);
    else navigate('/', { replace: true });
  }, [location.state, navigate]);

  if (loading && !data) {
    if (!slow) return <PageLoader />;
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center text-primary-700">
        <Spinner className="h-8 w-8" />
        <p className="text-sm text-ink/60">Loading stories… this can take up to a minute the first time.</p>
      </div>
    );
  }
  if (error && !data) {
    return (
      <div className="container-page py-20">
        <Alert>Could not load the stories: {error}</Alert>
        <Button className="mt-4" onClick={reload}>Try again</Button>
      </div>
    );
  }

  const { settings, categories } = data;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-primary-900/5 bg-cream/90 backdrop-blur">
        <div className="container-page flex h-14 items-center justify-between gap-3 sm:h-16">
          <Logo name={settings.siteName} compact="xs" />
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {user ? (
              <Button to={user.role === 'admin' ? '/admin' : '/dashboard'} variant="outline" size="sm">
                {user.role === 'admin' ? 'Admin' : 'My account'}
              </Button>
            ) : (
              <Button to="/login" variant="ghost" size="sm">
                Log in
              </Button>
            )}
            {!hasAccess && (
              <Button variant="gold" size="sm" onClick={openCheckout} className="whitespace-nowrap">
                Get access<span className="-ml-1 hidden min-[400px]:inline">· {formatINR(settings.price)}</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="pb-16">
        {welcome && (
          <div className="container-page pt-4">
            <Alert type="success">
              Yay, thank you! You now have lifetime access. Tap any story to watch it in full.
            </Alert>
          </div>
        )}
        {open?.missing && (
          <div className="container-page pt-4">
            <Alert type="info">That story is no longer available. Here are all our stories.</Alert>
          </div>
        )}

        {categories.length === 0 ? (
          <div className="container-page pt-10">
            <EmptyState title="New stories coming soon" text="Our first stories are being prepared. Check back soon!" />
          </div>
        ) : (
          categories.map((category) => (
            <section key={category.id} className="pt-6 sm:pt-8" aria-labelledby={`cat-${category.id}`}>
              <div className="container-page flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h2 id={`cat-${category.id}`} className="truncate text-lg font-bold sm:text-xl">
                    {category.name}
                  </h2>
                  {category.description && <p className="truncate text-xs text-ink/55 sm:text-sm">{category.description}</p>}
                </div>
                <span className="shrink-0 text-xs text-ink/45">
                  {category.stories.length} {category.stories.length === 1 ? 'story' : 'stories'}
                </span>
              </div>
              {/* Full-bleed horizontal row that lines up with the page edge */}
              <div className="no-scrollbar mt-3 flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 sm:scroll-px-6 sm:px-6 lg:mx-auto lg:max-w-6xl lg:scroll-px-8 lg:px-8 2xl:max-w-7xl">
                {category.stories.map((story) => (
                  <StoryCard key={story.id} story={story} onOpen={openStory} />
                ))}
              </div>
            </section>
          ))
        )}

        {!hasAccess && categories.length > 0 && (
          <p className="container-page mt-10 text-center text-xs text-ink/45">
            Every story has a free 1-minute preview.{' '}
            <button onClick={openCheckout} className="font-semibold text-primary-800 hover:underline">
              Unlock all stories for {formatINR(settings.price)}
            </button>{' '}
            · one-time, lifetime access.
            {settings.supportWhatsapp && (
              <>
                {' '}
                · <a href={`https://wa.me/${settings.supportWhatsapp}`} target="_blank" rel="noreferrer" className="hover:underline">WhatsApp support</a>
              </>
            )}
            {' '}· <Link to="/login" className="hover:underline">Member login</Link>
          </p>
        )}
      </main>

      {open && !open.missing && (
        <ReelViewer
          categories={categories}
          startIndex={open.index}
          hasAccess={hasAccess}
          price={settings.price}
          onClose={closeViewer}
          onUpdateStory={updateStory}
          onBuy={openCheckout}
        />
      )}
    </div>
  );
}

import { Link, useSearchParams } from 'react-router-dom';
import { libraryApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import Thumbnail from '../../components/common/Thumbnail';
import EmptyState from '../../components/common/EmptyState';
import Alert from '../../components/common/Alert';
import ProgressBar from '../../components/video/ProgressBar';
import { PageLoader } from '../../components/common/Spinner';

export default function DashboardPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const { data, error, loading } = useFetch(() => libraryApi.categories(), []);

  if (loading) return <PageLoader />;
  if (error) return <Alert>{error}</Alert>;

  const { categories, totals } = data;

  return (
    <div className="space-y-8">
      {params.get('welcome') && (
        <Alert type="success">
          Payment successful, thank you! You now have lifetime access. Log in any time with {user.email}.
        </Alert>
      )}

      <section className="pattern-fun flex flex-col justify-between gap-5 rounded-3xl bg-primary-900 p-5 text-white sm:gap-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-sm text-gold-300">Hello,</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">{user.name}</h1>
          <p className="mt-1 text-sm text-white/65">Choose a collection and start watching.</p>
        </div>
        <div className="w-full sm:w-64">
          <ProgressBar value={totals.completed} total={totals.videos} light />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">All categories</h2>
        {categories.length ? (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/dashboard/category/${c.slug}`}
                className="group card flex gap-4 p-3 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="arch aspect-[4/5] w-20 shrink-0 sm:w-24 overflow-hidden">
                  <Thumbnail src={c.thumbnail} alt={c.name} className="transition duration-500 group-hover:scale-105" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between py-1 pr-1">
                  <div>
                    <h3 className="leading-snug font-bold">{c.name}</h3>
                    {c.description && <p className="mt-1 line-clamp-2 text-xs text-ink/55">{c.description}</p>}
                  </div>
                  <ProgressBar value={c.completedCount} total={c.videoCount} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title="Stories are on the way" text="New collections will appear here soon!" />
        )}
      </section>
    </div>
  );
}

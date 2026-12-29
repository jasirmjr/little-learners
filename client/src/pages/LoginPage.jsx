import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { Balloon, StarDivider } from '../components/common/Decor';
import { homePathFor, useAuth } from '../context/AuthContext';
import { useCheckout } from '../context/CheckoutContext';

export default function LoginPage() {
  const { user, login } = useAuth();
  const { openCheckout } = useCheckout();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homePathFor(user)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const signedIn = await login(email, password);
      if (!signedIn.hasAccess) {
        setError('This account has no active purchase yet.');
        return;
      }
      navigate(location.state?.from || homePathFor(signedIn), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen min-h-[100dvh] md:grid-cols-2">
      <div className="pattern-fun relative hidden items-center justify-center overflow-hidden bg-primary-900 md:flex">
        <div className="absolute top-8 left-10 flex gap-6">
          <Balloon />
          <Balloon className="h-24 w-12" color="#ffc61a" delay="0.8s" />
          <Balloon className="h-28 w-14" color="#38bdf8" delay="1.6s" />
        </div>
        <div className="max-w-sm px-8 text-center text-white">
          <p className="font-heading text-2xl font-bold text-gold-300">A · B · C · 1 · 2 · 3</p>
          <h2 className="mt-4 text-3xl font-bold text-white">Welcome back</h2>
          <p className="mt-3 text-white/70">Continue your little one's fun learning adventure: colours, numbers, animals and more!</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-10 sm:py-12">
        <div className="w-full max-w-sm">
          <Logo />
          <h1 className="mt-8 text-2xl font-bold sm:mt-10">Log in</h1>
          <p className="mt-1 text-sm text-ink/55">Use the email you purchased with.</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            </div>
            <Alert>{error}</Alert>
            <Button type="submit" size="lg" loading={busy} className="w-full">
              Log in
            </Button>
          </form>
          <StarDivider className="my-8" />
          <p className="text-center text-sm text-ink/60">
            Not a member yet?{' '}
            <button onClick={openCheckout} className="font-semibold text-primary-800 hover:underline">
              Get lifetime access
            </button>
          </p>
          <p className="mt-3 text-center text-xs text-ink/45">
            Forgot your password? Contact us on WhatsApp and we'll reset it. ·{' '}
            <Link to="/" className="hover:underline">Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

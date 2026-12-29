import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Alert from '../common/Alert';
import Icon from '../common/Icon';
import InstituteCodeField from './InstituteCodeField';
import { paymentApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useCheckout } from '../../context/CheckoutContext';
import { loadRazorpay, openRazorpay } from '../../utils/razorpay';
import { formatINR } from '../../utils/format';

const EMPTY = { name: '', email: '', phone: '', password: '' };

export default function CheckoutModal({ open, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { startSession } = useAuth();
  const { instituteCode, setInstituteCode, defaultPrice } = useCheckout();
  const [form, setForm] = useState(EMPTY);
  const [institute, setInstitute] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const price = institute?.price ?? defaultPrice;
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const onInstitute = (inst) => {
    setInstitute(inst);
    setInstituteCode(inst?.code || '');
  };

  const [demoOrder, setDemoOrder] = useState(null);

  const finish = async (payment) => {
    const session = await paymentApi.verify(payment);
    startSession(session);
    setForm(EMPTY);
    setDemoOrder(null);
    onClose();
    // Stay on the story they were watching (it now plays in full); otherwise go to the stories.
    sessionStorage.setItem('littlelearners_welcome', '1');
    const onStories = location.pathname === '/' || location.pathname.startsWith('/story/');
    if (!onStories) navigate('/');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const order = await paymentApi.createOrder({ ...form, instituteCode: institute?.code || '' });
      if (order.demo) {
        // Demo mode (PAYMENT_MODE=demo on the server): show a simulated payment step.
        setDemoOrder(order);
        return;
      }
      if (!(await loadRazorpay())) throw new Error('Could not load Razorpay. Check your internet connection.');
      await finish(await openRazorpay(order));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const simulatePayment = async () => {
    setBusy(true);
    setError('');
    try {
      await finish({ razorpay_order_id: demoOrder.orderId });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (demoOrder) {
    return (
      <Modal open={open} onClose={busy ? undefined : () => setDemoOrder(null)} title="Demo payment">
        <div className="space-y-5 text-center">
          <div className="pattern-fun rounded-2xl bg-primary-900 px-5 py-6 text-white">
            <p className="text-xs text-white/60">Amount</p>
            <p className="font-heading text-3xl font-bold text-gold-300">{formatINR(demoOrder.amount / 100)}</p>
            <p className="mt-1 text-xs text-white/60">{demoOrder.prefill.email}</p>
          </div>
          <Alert type="info">Demo mode: no real money is charged. In the live site the Razorpay payment window opens here.</Alert>
          <Alert>{error}</Alert>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" className="flex-1" onClick={() => setDemoOrder(null)} disabled={busy}>
              Back
            </Button>
            <Button variant="gold" className="flex-1" onClick={simulatePayment} loading={busy}>
              Simulate successful payment
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={busy ? undefined : onClose} title="Get lifetime access">
      <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl bg-primary-900 px-4 py-4 text-white sm:px-5">
        <div>
          <p className="text-xs text-white/60">One-time payment</p>
          <p className="font-heading text-2xl font-bold text-gold-300">{price ? formatINR(price) : '—'}</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs">
          <Icon name="infinity" className="h-4 w-4 text-gold-300" /> Lifetime
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Parent / student name</label>
          <input className="input" value={form.name} onChange={update('name')} required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" autoComplete="email" value={form.email} onChange={update('email')} required />
          </div>
          <div>
            <label className="label">WhatsApp number</label>
            <input className="input" type="tel" inputMode="numeric" autoComplete="tel" value={form.phone} onChange={update('phone')} placeholder="10-digit number" required />
          </div>
        </div>
        <div>
          <label className="label">Create a password</label>
          <input className="input" type="password" autoComplete="new-password" minLength={6} value={form.password} onChange={update('password')} required />
          <p className="mt-1.5 text-xs text-ink/50">You'll log in with this email and password, on any device, forever.</p>
        </div>

        <InstituteCodeField key={open ? 'open' : 'closed'} code={instituteCode} onApplied={onInstitute} />

        <Alert>{error}</Alert>

        <Button type="submit" variant="gold" size="lg" loading={busy} className="w-full">
          Pay {price ? formatINR(price) : ''} securely
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink/50">
          <Icon name="shield" className="h-4 w-4" /> Secure payment by Razorpay · UPI, cards, netbanking
        </p>
      </form>
    </Modal>
  );
}

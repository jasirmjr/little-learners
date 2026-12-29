import { useState } from 'react';
import Button from '../common/Button';
import Alert from '../common/Alert';
import Toggle from './Toggle';
import { adminApi } from '../../api/services';

export default function InstituteForm({ institute, defaultPrice, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: institute?.name || '',
    code: institute?.code || '',
    price: institute?.price ?? defaultPrice ?? '',
    contactPerson: institute?.contactPerson || '',
    phone: institute?.phone || '',
    place: institute?.place || '',
    isActive: institute?.isActive ?? true,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const suggestCode = () => {
    if (form.code || !form.name) return;
    const letters = form.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .replace(/[^A-Z]/g, '');
    setForm((f) => ({ ...f, code: `${letters}${Math.floor(10 + Math.random() * 90)}` }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await adminApi.saveInstitute(institute?.id, { ...form, price: Number(form.price) });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">School / play-school name *</label>
        <input className="input" value={form.name} onChange={set('name')} onBlur={suggestCode} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Code *</label>
          <input className="input uppercase" value={form.code} onChange={set('code')} placeholder="e.g. DARUL24" required />
          <p className="mt-1 text-xs text-ink/45">Students enter this at checkout.</p>
        </div>
        <div>
          <label className="label">Custom price (₹) *</label>
          <input className="input" type="number" min="1" value={form.price} onChange={set('price')} required />
          {defaultPrice && <p className="mt-1 text-xs text-ink/45">Normal price: ₹{defaultPrice}</p>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Contact person</label>
          <input className="input" value={form.contactPerson} onChange={set('contactPerson')} />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" value={form.phone} onChange={set('phone')} />
        </div>
        <div>
          <label className="label">Place</label>
          <input className="input" value={form.place} onChange={set('place')} />
        </div>
      </div>
      <Toggle checked={form.isActive} onChange={(v) => setForm((f) => ({ ...f, isActive: v }))} label="Active (code can be used)" />
      <Alert>{error}</Alert>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>{institute ? 'Save changes' : 'Add institute'}</Button>
      </div>
    </form>
  );
}

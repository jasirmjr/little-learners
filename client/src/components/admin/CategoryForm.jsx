import { useState } from 'react';
import Button from '../common/Button';
import Alert from '../common/Alert';
import FileField from './FileField';
import Toggle from './Toggle';
import UploadProgress from './UploadProgress';
import { adminApi } from '../../api/services';
import { fileUrl } from '../../api/client';

export default function CategoryForm({ category, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: category?.name || '',
    description: category?.description || '',
    order: category?.order ?? 0,
    isActive: category?.isActive ?? true,
  });
  const [files, setFiles] = useState({ thumbnail: null });
  const [removed, setRemoved] = useState({ thumbnail: false });
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    for (const key of ['thumbnail']) {
      if (files[key]) fd.append(key, files[key]);
      else if (removed[key]) fd.append(`remove_${key}`, 'true');
    }
    setProgress(0);
    try {
      await adminApi.saveCategory(category?.id, fd, setProgress);
      onSaved();
    } catch (err) {
      setError(err.message);
      setProgress(null);
    }
  };

  const fileProps = (key) => ({
    value: files[key],
    onChange: (file) => setFiles((f) => ({ ...f, [key]: file })),
    current: category?.[key] ? fileUrl(category[key]) : '',
    removed: removed[key],
    onRemove: () => setRemoved((r) => ({ ...r, [key]: true })),
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">Category name *</label>
        <input className="input" value={form.name} onChange={set('name')} placeholder="e.g. Alphabet Adventures" required />
      </div>
      <div>
        <label className="label">Short description</label>
        <textarea className="input min-h-20" value={form.description} onChange={set('description')} />
      </div>
      <FileField
        label="Cover image (optional)"
        kind="image"
        accept="image/*"
        hint="Shown in the member library. On the home page each story plays its own preview."
        {...fileProps('thumbnail')}
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="w-32">
          <label className="label">Display order</label>
          <input className="input" type="number" value={form.order} onChange={set('order')} />
        </div>
        <Toggle checked={form.isActive} onChange={(v) => setForm((f) => ({ ...f, isActive: v }))} label="Visible on site" />
      </div>
      <UploadProgress value={progress} />
      <Alert>{error}</Alert>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={progress !== null}>{category ? 'Save changes' : 'Create category'}</Button>
      </div>
    </form>
  );
}

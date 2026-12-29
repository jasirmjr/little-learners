import { useState } from 'react';
import Button from '../common/Button';
import Alert from '../common/Alert';
import FileField from './FileField';
import Toggle from './Toggle';
import UploadProgress from './UploadProgress';
import { adminApi } from '../../api/services';
import { apiUrl, fileUrl } from '../../api/client';

// The free preview is never uploaded: the server cuts it from the full video (first 60 s).
const FILE_KEYS = ['thumbnail', 'portraitVideo', 'landscapeVideo'];

export default function VideoForm({ video, categories, defaultCategory, onSaved, onCancel }) {
  const [form, setForm] = useState({
    title: video?.title || '',
    description: video?.description || '',
    category: video?.category?._id || video?.category || defaultCategory || categories[0]?.id || '',
    duration: video?.duration || '',
    order: video?.order ?? 0,
    isPublished: video?.isPublished ?? true,
  });
  const [files, setFiles] = useState(Object.fromEntries(FILE_KEYS.map((k) => [k, null])));
  const [removed, setRemoved] = useState(Object.fromEntries(FILE_KEYS.map((k) => [k, false])));
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Existing file previews: public files via /uploads, private via signed stream URL.
  const currentUrl = {
    thumbnail: video?.thumbnail ? fileUrl(video.thumbnail) : '',
    portraitVideo: apiUrl(video?.sources?.portrait),
    landscapeVideo: apiUrl(video?.sources?.landscape),
  };

  const hasFull = (key) => files[key] || (currentUrl[key] && !removed[key]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!hasFull('portraitVideo') && !hasFull('landscapeVideo')) {
      setError('Upload at least one full video: portrait or landscape (both is best).');
      return;
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    for (const key of FILE_KEYS) {
      if (files[key]) fd.append(key, files[key]);
      else if (removed[key]) fd.append(`remove_${key}`, 'true');
    }
    setProgress(0);
    try {
      await adminApi.saveVideo(video?.id, fd, setProgress);
      onSaved();
    } catch (err) {
      setError(err.message);
      setProgress(null);
    }
  };

  const fileProps = (key) => ({
    value: files[key],
    onChange: (file) => setFiles((f) => ({ ...f, [key]: file })),
    current: currentUrl[key],
    removed: removed[key],
    onRemove: () => setRemoved((r) => ({ ...r, [key]: true })),
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="label">Story title *</label>
          <input className="input" value={form.title} onChange={set('title')} placeholder="e.g. A for Apple, B for Ball" required />
        </div>
        <div>
          <label className="label">Category *</label>
          <select className="input" value={form.category} onChange={set('category')} required>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input min-h-20" value={form.description} onChange={set('description')} />
      </div>

      <div className="rounded-2xl bg-primary-50/60 p-4">
        <p className="text-sm font-semibold text-primary-900">Full videos</p>
        <p className="mb-3 text-xs text-ink/55">
          The first 1 minute becomes the free preview automatically (from the portrait video if you upload one).
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FileField label="Portrait 9:16" accept="video/*" hint="Recommended: used for the reels-style player on phones." {...fileProps('portraitVideo')} />
          <FileField label="Landscape 16:9" accept="video/*" hint="Optional: for members watching on laptops and TVs." {...fileProps('landscapeVideo')} />
        </div>
        {video?.previewVideo && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-primary-800">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-600" /> Preview ready. Uploading a new video re-creates it.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FileField
          label="Thumbnail (optional)"
          kind="image"
          accept="image/*"
          hint="Portrait image looks best. Leave empty to use a frame from the video."
          {...fileProps('thumbnail')}
        />
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <div className="w-28">
            <label className="label">Duration</label>
            <input className="input" value={form.duration} onChange={set('duration')} placeholder="6:30" />
          </div>
          <div className="w-24">
            <label className="label">Order</label>
            <input className="input" type="number" value={form.order} onChange={set('order')} />
          </div>
        </div>
        <Toggle checked={form.isPublished} onChange={(v) => setForm((f) => ({ ...f, isPublished: v }))} label="Published" />
      </div>

      <UploadProgress value={progress} />
      <Alert>{error}</Alert>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={progress !== null}>Cancel</Button>
        <Button type="submit" loading={progress !== null}>{video ? 'Save changes' : 'Upload story'}</Button>
      </div>
    </form>
  );
}

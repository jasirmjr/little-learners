import { useEffect, useState } from 'react';
import { publicApi } from '../../api/services';
import Icon from '../common/Icon';
import { formatINR } from '../../utils/format';

/** Lets a school student enter their institute code to get the institute's special price. */
export default function InstituteCodeField({ code, onApplied }) {
  const [input, setInput] = useState(code || '');
  const [institute, setInstitute] = useState(null);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const apply = async (value) => {
    const clean = value.trim().toUpperCase();
    if (!clean) return;
    setChecking(true);
    setError('');
    try {
      const res = await publicApi.institute(clean);
      setInstitute(res.institute);
      onApplied(res.institute);
    } catch (err) {
      setInstitute(null);
      onApplied(null);
      setError(err.message);
    } finally {
      setChecking(false);
    }
  };

  // Apply automatically when the visitor came through an institute link.
  useEffect(() => {
    if (code) apply(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = () => {
    setInstitute(null);
    setInput('');
    onApplied(null);
  };

  if (institute) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5 text-sm">
          <Icon name="building" className="h-5 w-5 text-primary-700" />
          <div>
            <p className="truncate font-medium text-primary-900">{institute.name}</p>
            <p className="text-xs text-primary-700">Institute price: {formatINR(institute.price)}</p>
          </div>
        </div>
        <button type="button" onClick={remove} className="shrink-0 text-xs font-medium text-ink/50 hover:text-red-600">
          Remove
        </button>
      </div>
    );
  }

  return (
    <div>
      <label className="label">
        School code <span className="font-normal text-ink/40">(optional)</span>
      </label>
      <div className="flex gap-2">
        <input
          className="input min-w-0 uppercase"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. DARUL24"
        />
        <button
          type="button"
          onClick={() => apply(input)}
          disabled={checking || !input.trim()}
          className="shrink-0 rounded-xl border border-primary-900/15 px-4 text-sm font-medium text-primary-900 hover:bg-primary-50 disabled:opacity-50"
        >
          {checking ? '...' : 'Apply'}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

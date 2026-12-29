import { useEffect, useRef, useState } from 'react';
import Icon from '../common/Icon';
import Spinner from '../common/Spinner';
import { publicApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { initials } from '../../utils/format';
import { timeAgo } from '../../utils/share';

const NAME_KEY = 'littlelearners_name';

/** Bottom sheet with a story's comments, like Instagram. Anyone can comment; visitors give a name once. */
export default function CommentsSheet({ story, onClose, onCountChange }) {
  const { user } = useAuth();
  const [comments, setComments] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) || '');
  const [sending, setSending] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    let alive = true;
    publicApi
      .comments(story.id)
      .then((res) => alive && setComments(res.comments))
      .catch((err) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, [story.id]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const needsName = !user;

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() || (needsName && !name.trim())) return;
    setSending(true);
    setError('');
    try {
      if (needsName) localStorage.setItem(NAME_KEY, name.trim());
      const res = await publicApi.addComment(story.id, { text: text.trim(), name: name.trim() });
      setComments((list) => [res.comment, ...(list || [])]);
      onCountChange(res.total);
      setText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center" role="dialog" aria-label="Comments">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative flex h-[70vh] h-[70dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl">
        <div className="flex shrink-0 flex-col items-center border-b border-primary-900/5 pt-2 pb-3">
          <span className="h-1 w-10 rounded-full bg-ink/15" />
          <div className="mt-2 flex w-full items-center justify-between px-4">
            <span className="w-8" />
            <h3 className="text-sm font-bold">Comments</h3>
            <button onClick={onClose} className="rounded-lg p-1.5 text-ink/50 hover:bg-primary-900/5" aria-label="Close comments">
              <Icon name="close" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
          {comments === null && !error && (
            <div className="flex justify-center py-10 text-primary-700">
              <Spinner />
            </div>
          )}
          {comments?.length === 0 && (
            <div className="py-12 text-center">
              <p className="font-semibold text-primary-900">No comments yet</p>
              <p className="mt-1 text-sm text-ink/55">Be the first to share what you think.</p>
            </div>
          )}
          <ul className="space-y-4">
            {comments?.map((c) => (
              <li key={c.id} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-[11px] font-bold text-primary-800">
                  {initials(c.name) || '?'}
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-ink/50">
                    <span className="font-semibold text-ink/85">{c.name}</span>
                    {c.isMember && <span className="ml-1.5 rounded bg-gold-50 px-1 py-px text-[10px] font-medium text-gold-600">Member</span>}
                    <span className="ml-1.5">{timeAgo(c.createdAt)}</span>
                  </p>
                  <p className="mt-0.5 text-sm break-words whitespace-pre-line text-ink/85">{c.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={submit} className="shrink-0 space-y-2 border-t border-primary-900/5 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {error && <p className="px-1 text-xs text-red-600">{error}</p>}
          {needsName && (
            <input
              className="input py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              maxLength={40}
              autoComplete="name"
              required
            />
          )}
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              className="input py-2"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Add a comment for "${story.title}"…`}
              maxLength={500}
              required
            />
            <button
              type="submit"
              disabled={sending || !text.trim() || (needsName && !name.trim())}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-900 text-white disabled:opacity-40"
              aria-label="Post comment"
            >
              {sending ? <Spinner className="h-4 w-4" /> : <Icon name="send" className="h-4 w-4" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

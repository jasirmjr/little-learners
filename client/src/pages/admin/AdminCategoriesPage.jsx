import { useState } from 'react';
import { adminApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import PageHeader from '../../components/admin/PageHeader';
import CategoryForm from '../../components/admin/CategoryForm';
import Badge from '../../components/admin/Badge';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Icon from '../../components/common/Icon';
import Alert from '../../components/common/Alert';
import Thumbnail from '../../components/common/Thumbnail';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Spinner';

export default function AdminCategoriesPage() {
  const { data, error, loading, reload } = useFetch(() => adminApi.categories(), []);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, category = edit
  const [actionError, setActionError] = useState('');

  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    setActionError('');
    try {
      await adminApi.deleteCategory(c.id);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const categories = data?.categories || [];

  return (
    <div>
      <PageHeader
        title="Categories"
        text="Story collections shown on the landing page and member dashboard."
        actions={<Button onClick={() => setEditing({})}><Icon name="plus" className="h-4 w-4" /> New category</Button>}
      />
      <Alert className="mb-4">{error || actionError}</Alert>

      {loading ? (
        <PageLoader />
      ) : categories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c.id} className="card flex gap-4 p-3">
              <div className="arch aspect-[4/5] w-20 shrink-0 overflow-hidden">
                <Thumbnail src={c.thumbnail} alt={c.name} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold">{c.name}</h3>
                    {!c.isActive && <Badge>Hidden</Badge>}
                  </div>
                  <p className="text-xs text-ink/50">
                    {c.videoCount} {c.videoCount === 1 ? 'story' : 'stories'}{c.isActive ? '' : ' · hidden from the site'}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => setEditing(c)}>
                    <Icon name="edit" className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(c)} className="text-red-600 hover:bg-red-50">
                    <Icon name="trash" className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="folder"
          title="No categories yet"
          text="Create your first collection, e.g. Alphabet Adventures or Fun with Numbers."
          action={<Button onClick={() => setEditing({})}>New category</Button>}
        />
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? 'Edit category' : 'New category'} size="max-w-2xl">
        {editing !== null && (
          <CategoryForm
            category={editing.id ? editing : null}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

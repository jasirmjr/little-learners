import { useState } from 'react';
import { adminApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import PageHeader from '../../components/admin/PageHeader';
import InstituteForm from '../../components/admin/InstituteForm';
import DataTable from '../../components/admin/DataTable';
import Badge from '../../components/admin/Badge';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Icon from '../../components/common/Icon';
import Alert from '../../components/common/Alert';
import { PageLoader } from '../../components/common/Spinner';
import { formatINR } from '../../utils/format';
import { instituteLink } from '../../utils/share';

function CopyLinkButton({ code }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(instituteLink(code));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <Button size="sm" variant="ghost" onClick={copy} title="Copy the signup link for this school">
      <Icon name={copied ? 'check' : 'copy'} className="h-3.5 w-3.5" /> {copied ? 'Copied' : 'Link'}
    </Button>
  );
}

export default function AdminInstitutesPage() {
  const { data, error, loading, reload } = useFetch(() => adminApi.institutes(), []);
  const settings = useFetch(() => adminApi.settings(), []);
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState('');

  const remove = async (i) => {
    if (!window.confirm(`Delete institute "${i.name}"?`)) return;
    setActionError('');
    try {
      await adminApi.deleteInstitute(i.id);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Institutes"
        text="Give each school its own code and custom price. Share the link: the price applies automatically."
        actions={<Button onClick={() => setEditing({})}><Icon name="plus" className="h-4 w-4" /> Add institute</Button>}
      />
      <Alert className="mb-4">{error || actionError}</Alert>

      {loading ? (
        <PageLoader />
      ) : (
        <DataTable
          rows={data.institutes}
          empty="No institutes yet. Add the first school you're partnering with."
          columns={[
            {
              key: 'name',
              label: 'Institute',
              render: (i) => (
                <div>
                  <p className="font-medium text-primary-900">{i.name}</p>
                  <p className="text-xs text-ink/50">{[i.place, i.contactPerson, i.phone].filter(Boolean).join(' · ') || '—'}</p>
                </div>
              ),
            },
            { key: 'code', label: 'Code', render: (i) => <code className="rounded bg-sand px-2 py-0.5 text-xs font-semibold">{i.code}</code> },
            { key: 'price', label: 'Price', render: (i) => <span className="font-semibold">{formatINR(i.price)}</span> },
            { key: 'memberCount', label: 'Members' },
            { key: 'revenue', label: 'Revenue', render: (i) => formatINR(i.revenue) },
            { key: 'isActive', label: 'Status', render: (i) => (i.isActive ? <Badge tone="green">Active</Badge> : <Badge>Inactive</Badge>) },
            {
              key: 'actions',
              label: '',
              className: 'text-right',
              render: (i) => (
                <div className="flex justify-end gap-1">
                  <CopyLinkButton code={i.code} />
                  <Button size="sm" variant="outline" onClick={() => setEditing(i)}>
                    <Icon name="edit" className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(i)} className="text-red-600 hover:bg-red-50">
                    <Icon name="trash" className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? 'Edit institute' : 'Add institute'}>
        {editing !== null && (
          <InstituteForm
            institute={editing.id ? editing : null}
            defaultPrice={settings.data?.settings.price}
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

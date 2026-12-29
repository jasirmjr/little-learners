import Icon from './Icon';

export default function EmptyState({ icon = 'video', title, text, action }) {
  return (
    <div className="card pattern-fun-light flex flex-col items-center px-6 py-14 text-center">
      <div className="arch mb-4 flex h-16 w-14 items-end justify-center bg-primary-50 pb-3 text-primary-700">
        <Icon name={icon} className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-ink/60">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

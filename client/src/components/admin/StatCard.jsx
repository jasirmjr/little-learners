import Icon from '../common/Icon';

export default function StatCard({ label, value, icon, highlight = false }) {
  return (
    <div className={`min-w-0 rounded-2xl p-4 sm:p-5 ${highlight ? 'pattern-fun bg-primary-900 text-white' : 'card'}`}>
      <div className="flex items-center justify-between">
        <p className={`text-xs sm:text-sm ${highlight ? 'text-white/70' : 'text-ink/55'}`}>{label}</p>
        <span className={`flex h-8 w-8 shrink-0 items-center sm:h-9 sm:w-9 justify-center rounded-xl ${highlight ? 'bg-white/10 text-gold-300' : 'bg-primary-50 text-primary-700'}`}>
          <Icon name={icon} className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className={`mt-3 truncate font-heading text-xl font-bold sm:text-2xl ${highlight ? 'text-gold-300' : 'text-primary-900'}`}>{value}</p>
    </div>
  );
}

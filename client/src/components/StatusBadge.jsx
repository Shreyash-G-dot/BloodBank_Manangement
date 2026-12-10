export function BloodGroupBadge({ group }) {
  if (!group) return <span className="text-slate-400">—</span>;
  const isNegative = group.includes('-');
  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg px-2.5 py-0.5 text-xs font-bold tracking-tight ${
        isNegative
          ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200'
          : 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200'
      }`}
    >
      {group}
    </span>
  );
}

export function StatusBadge({ value }) {
  if (!value) return <span className="text-slate-400">—</span>;
  const norm = String(value).toLowerCase();

  let styles = 'bg-slate-100 text-slate-700 ring-slate-200';
  if (norm === 'done' || norm === 'completed') {
    styles = 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  } else if (norm === 'pending' || norm === 'scheduled') {
    styles = 'bg-amber-50 text-amber-700 ring-amber-200';
  } else if (norm === 'cancelled') {
    styles = 'bg-slate-100 text-slate-600 ring-slate-300';
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${styles}`}>
      {value}
    </span>
  );
}

export function PriorityBadge({ value }) {
  if (!value) return <span className="text-slate-400">—</span>;
  const isHigh = String(value).toLowerCase() === 'high';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        isHigh
          ? 'bg-rose-50 text-rose-700 ring-rose-200'
          : 'bg-sky-50 text-sky-700 ring-sky-200'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isHigh ? 'bg-rose-600' : 'bg-sky-500'}`} />
      {value}
    </span>
  );
}

export function LabResultBadge({ value }) {
  if (!value) return <span className="text-slate-400">—</span>;
  const isPositive = String(value).toLowerCase() !== 'negative';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        isPositive
          ? 'bg-rose-50 text-rose-700 ring-rose-200'
          : 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      }`}
    >
      {value}
    </span>
  );
}

export function TransactionTypeBadge({ value }) {
  if (!value) return <span className="text-slate-400">—</span>;
  const map = {
    Donation: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    Issue: 'bg-sky-50 text-sky-700 ring-sky-200',
    Transfer: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    Return: 'bg-amber-50 text-amber-700 ring-amber-200',
    Discard: 'bg-slate-100 text-slate-700 ring-slate-300',
  };
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${map[value] || 'bg-slate-100 text-slate-700 ring-slate-200'}`}>
      {value}
    </span>
  );
}

export function ExpiryBadge({ date, daysLeft }) {
  if (!date) return <span className="text-slate-400">—</span>;
  if (daysLeft === undefined || daysLeft === null) return <span>{date}</span>;

  let badgeClass = 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  let label = `${daysLeft}d left`;
  if (daysLeft < 0) {
    badgeClass = 'bg-rose-50 text-rose-700 ring-rose-200';
    label = `Expired ${Math.abs(daysLeft)}d ago`;
  } else if (daysLeft <= 14) {
    badgeClass = 'bg-amber-50 text-amber-700 ring-amber-200';
    label = daysLeft === 0 ? 'Expires today' : `${daysLeft}d left`;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="tabular-nums text-slate-700">{date}</span>
      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${badgeClass}`}>
        {label}
      </span>
    </div>
  );
}

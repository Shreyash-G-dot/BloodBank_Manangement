export function BloodGroupBadge({ group }) {
  if (!group) return <span className="text-[#7B5163] dark:text-[#C9AAB5]">—</span>;
  const isNegative = group.includes('-');
  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg px-2.5 py-0.5 text-xs font-bold tracking-tight ring-1 ring-inset ${
        isNegative
          ? 'bg-[#401426]/12 text-[#401426] ring-[#401426]/25 dark:bg-[#D98A9E]/15 dark:text-[#F8EDEF] dark:ring-[#D98A9E]/30'
          : 'bg-[#A71940]/12 text-[#A71940] ring-[#A71940]/25 dark:bg-[#E64B68]/20 dark:text-[#F8EDEF] dark:ring-[#E64B68]/35'
      }`}
    >
      {group}
    </span>
  );
}

export function StatusBadge({ value }) {
  if (!value) return <span className="text-[#7B5163] dark:text-[#C9AAB5]">—</span>;
  const norm = String(value).toLowerCase();

  let styles =
    'bg-slate-500/12 text-slate-700 ring-slate-400/25 dark:bg-[#C9AAB5]/15 dark:text-[#C9AAB5] dark:ring-[#C9AAB5]/25';
  if (norm === 'done' || norm === 'completed') {
    styles =
      'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/30';
  } else if (norm === 'pending' || norm === 'scheduled') {
    styles =
      'bg-amber-500/12 text-amber-800 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30';
  } else if (norm === 'cancelled') {
    styles =
      'bg-slate-500/12 text-slate-600 ring-slate-400/25 dark:bg-[#C9AAB5]/10 dark:text-[#C9AAB5] dark:ring-[#C9AAB5]/20';
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${styles}`}>
      {value}
    </span>
  );
}

export function PriorityBadge({ value }) {
  if (!value) return <span className="text-[#7B5163] dark:text-[#C9AAB5]">—</span>;
  const isHigh = String(value).toLowerCase() === 'high';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        isHigh
          ? 'bg-[#A71940]/12 text-[#A71940] ring-[#A71940]/30 dark:bg-[#E64B68]/20 dark:text-[#F8EDEF] dark:ring-[#E64B68]/35'
          : 'bg-sky-500/12 text-sky-700 ring-sky-500/25 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/30'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isHigh ? 'bg-[#E64B68]' : 'bg-sky-500'}`} />
      {value}
    </span>
  );
}

export function LabResultBadge({ value }) {
  if (!value) return <span className="text-[#7B5163] dark:text-[#C9AAB5]">—</span>;
  const isPositive = String(value).toLowerCase() !== 'negative';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        isPositive
          ? 'bg-[#A71940]/12 text-[#A71940] ring-[#A71940]/30 dark:bg-[#E64B68]/20 dark:text-[#F8EDEF] dark:ring-[#E64B68]/35'
          : 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/30'
      }`}
    >
      {value}
    </span>
  );
}

export function TransactionTypeBadge({ value }) {
  if (!value) return <span className="text-[#7B5163] dark:text-[#C9AAB5]">—</span>;
  const map = {
    Donation:
      'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/30',
    Issue:
      'bg-sky-500/12 text-sky-700 ring-sky-500/25 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/30',
    Transfer:
      'bg-[#A71940]/12 text-[#A71940] ring-[#A71940]/25 dark:bg-[#E64B68]/20 dark:text-[#F8EDEF] dark:ring-[#E64B68]/35',
    Return:
      'bg-amber-500/12 text-amber-800 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30',
    Discard:
      'bg-slate-500/12 text-slate-700 ring-slate-400/25 dark:bg-[#C9AAB5]/15 dark:text-[#C9AAB5] dark:ring-[#C9AAB5]/25',
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
        map[value] ||
        'bg-slate-500/12 text-slate-700 ring-slate-400/25 dark:bg-[#C9AAB5]/15 dark:text-[#C9AAB5]'
      }`}
    >
      {value}
    </span>
  );
}

export function ExpiryBadge({ date, daysLeft }) {
  if (!date) return <span className="text-[#7B5163] dark:text-[#C9AAB5]">—</span>;
  if (daysLeft === undefined || daysLeft === null) return <span>{date}</span>;

  let badgeClass =
    'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/30';
  let label = `${daysLeft}d left`;
  if (daysLeft < 0) {
    badgeClass =
      'bg-[#A71940]/12 text-[#A71940] ring-[#A71940]/30 dark:bg-[#E64B68]/20 dark:text-[#F8EDEF] dark:ring-[#E64B68]/35';
    label = `Expired ${Math.abs(daysLeft)}d ago`;
  } else if (daysLeft <= 14) {
    badgeClass =
      'bg-amber-500/12 text-amber-800 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30';
    label = daysLeft === 0 ? 'Expires today' : `${daysLeft}d left`;
  }

  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium tabular-nums text-[#280D19] dark:text-[#F8EDEF]">
        {date}
      </span>
      <span
        className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${badgeClass}`}
      >
        {label}
      </span>
    </div>
  );
}

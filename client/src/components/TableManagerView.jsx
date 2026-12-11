import { useMemo, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { BLOOD_GROUPS } from '../config/entities';
import {
  BloodGroupBadge,
  ExpiryBadge,
  LabResultBadge,
  PriorityBadge,
  StatusBadge,
  TransactionTypeBadge,
} from './StatusBadge';
import RecordModal from './RecordModal';

function renderCell(col, row) {
  const val = row[col.key];

  if (col.badge === 'bloodGroup') {
    return <BloodGroupBadge group={val} />;
  }
  if (col.badge === 'status') {
    return <StatusBadge value={val} />;
  }
  if (col.badge === 'priority') {
    return <PriorityBadge value={val} />;
  }
  if (col.badge === 'labResult') {
    return <LabResultBadge value={val} />;
  }
  if (col.badge === 'txType') {
    return <TransactionTypeBadge value={val} />;
  }
  if (col.badge === 'expiry') {
    return <ExpiryBadge date={val} daysLeft={row.days_to_expiry} />;
  }

  const display =
    val !== null && val !== undefined && val !== ''
      ? val
      : col.fallbackKey
        ? `#${row[col.fallbackKey]}`
        : '—';

  if (col.subKey && row[col.subKey]) {
    return (
      <div>
        <div className="font-semibold text-[#280D19] dark:text-[#F8EDEF]">{display}</div>
        <div className="text-xs text-[#7B5163] dark:text-[#C9AAB5]">{row[col.subKey]}</div>
      </div>
    );
  }

  return (
    <span
      className={
        col.numeric
          ? 'tabular-nums font-semibold text-[#280D19] dark:text-[#F8EDEF]'
          : 'text-[#5C3244] dark:text-[#E6CED6]'
      }
    >
      {display}
    </span>
  );
}

export default function TableManagerView({
  entity,
  rows,
  loading,
  initialBloodGroup = 'All',
  onRefresh,
  onDeleteRow,
}) {
  const [search, setSearch] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState(initialBloodGroup);
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalState, setModalState] = useState({ open: false, row: null });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (
        entity.hasBloodGroup &&
        bloodGroupFilter !== 'All' &&
        row.blood_group !== bloodGroupFilter
      ) {
        return false;
      }
      if (
        entity.statusKey &&
        statusFilter !== 'All' &&
        String(row[entity.statusKey] || '').toLowerCase() !== statusFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return Object.values(row).some((val) =>
        String(val ?? '').toLowerCase().includes(q)
      );
    });
  }, [rows, search, entity, bloodGroupFilter, statusFilter]);

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    const headers = Object.keys(filteredRows[0]);
    const csvLines = [
      headers.join(','),
      ...filteredRows.map((row) =>
        headers
          .map((h) => {
            const raw = row[h] === null || row[h] === undefined ? '' : String(row[h]);
            return `"${raw.replace(/"/g, '""')}"`;
          })
          .join(',')
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${entity.key}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header & Actions */}
      <div className="glass-card-strong flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
              {entity.label}
            </h2>
            <span className="rounded-full border border-[#A71940]/20 bg-[#A71940]/10 px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#A71940] dark:border-[#D98A9E]/25 dark:bg-[#A71940]/30 dark:text-[#F8EDEF]">
              {filteredRows.length} {filteredRows.length === 1 ? 'record' : 'records'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#5C3244] dark:text-[#C9AAB5]">{entity.description}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRows.length === 0}
            className="glass-card-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#280D19] transition hover:border-[#E64B68]/45 disabled:opacity-50 dark:text-[#F8EDEF]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setModalState({ open: true, row: null })}
            className="btn-crimson inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            Add {entity.singular}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5">
        <div className="relative min-w-[220px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B5163] dark:text-[#C9AAB5]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${entity.label.toLowerCase()}...`}
            className="glass-card-subtle w-full rounded-xl py-1.5 pl-9 pr-3 text-sm text-[#280D19] placeholder:text-[#7B5163]/70 focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/65 dark:focus:border-[#E64B68]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {entity.hasBloodGroup && (
            <div className="flex flex-wrap items-center gap-1">
              {['All', ...BLOOD_GROUPS].map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setBloodGroupFilter(grp)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    bloodGroupFilter === grp
                      ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-2xs'
                      : 'glass-card-subtle text-[#5C3244] hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          )}

          {entity.statusKey && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="glass-card-subtle rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#280D19] focus:border-[#A71940] focus:outline-none dark:bg-[#401426]/85 dark:text-[#F8EDEF] dark:focus:border-[#E64B68]"
            >
              <option value="All">All Statuses</option>
              {entity.statusOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Desktop Glass Table */}
      <div className="glass-table-container hidden overflow-hidden rounded-2xl md:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#A71940]/12 text-sm dark:divide-[#D98A9E]/15">
            <thead className="bg-[#A71940]/8 text-xs font-bold uppercase tracking-wider text-[#5C3244] dark:bg-[#280D19]/75 dark:text-[#D98A9E]">
              <tr>
                {entity.columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3.5 ${col.numeric ? 'text-right' : 'text-left'}`}
                  >
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A71940]/8 bg-white/40 dark:divide-[#D98A9E]/10 dark:bg-[#280D19]/35">
              {loading && rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={entity.columns.length + 1}
                    className="px-4 py-12 text-center text-sm text-[#7B5163] dark:text-[#C9AAB5]"
                  >
                    Loading {entity.label.toLowerCase()}...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={entity.columns.length + 1}
                    className="px-4 py-12 text-center text-sm text-[#7B5163] dark:text-[#C9AAB5]"
                  >
                    <p>No matching records found in <code>{entity.key}</code>.</p>
                    {(search || bloodGroupFilter !== 'All' || statusFilter !== 'All') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('');
                          setBloodGroupFilter('All');
                          setStatusFilter('All');
                        }}
                        className="glass-card-subtle mt-2 rounded-lg px-3 py-1 text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]"
                      >
                        Clear Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const rowId = row[entity.primaryKey];
                  const isConfirming = confirmDeleteId === rowId;
                  return (
                    <tr
                      key={rowId}
                      className="transition-colors hover:bg-[#A71940]/5 dark:hover:bg-[#401426]/65"
                    >
                      {entity.columns.map((col) => (
                        <td
                          key={col.key}
                          className={`whitespace-nowrap px-4 py-3 ${
                            col.numeric ? 'text-right' : 'text-left'
                          }`}
                        >
                          {renderCell(col, row)}
                        </td>
                      ))}
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteRow(entity.key, rowId);
                                setConfirmDeleteId(null);
                              }}
                              className="rounded-lg bg-[#A71940] px-2.5 py-1 text-xs font-semibold text-[#F8EDEF] hover:bg-[#E64B68]"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="glass-card-subtle rounded-lg px-2.5 py-1 text-xs font-medium text-[#5C3244] dark:text-[#C9AAB5]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              title="Edit record"
                              onClick={() => setModalState({ open: true, row })}
                              className="rounded-lg p-1.5 text-[#5C3244] transition hover:bg-[#A71940]/10 hover:text-[#A71940] dark:text-[#C9AAB5] dark:hover:bg-[#401426] dark:hover:text-[#F8EDEF]"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title="Delete record"
                              onClick={() => setConfirmDeleteId(rowId)}
                              className="rounded-lg p-1.5 text-[#7B5163] transition hover:bg-[#A71940]/15 hover:text-[#A71940] dark:text-[#C9AAB5] dark:hover:bg-[#E64B68]/20 dark:hover:text-[#E64B68]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Glass Card List */}
      <div className="space-y-3 md:hidden">
        {loading && rows.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#7B5163] dark:text-[#C9AAB5]">
            Loading {entity.label.toLowerCase()}...
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#7B5163] dark:text-[#C9AAB5]">
            No matching records found in <code>{entity.key}</code>.
          </div>
        ) : (
          filteredRows.map((row) => {
            const rowId = row[entity.primaryKey];
            const isConfirming = confirmDeleteId === rowId;
            return (
              <div key={rowId} className="glass-card space-y-3 rounded-2xl p-4">
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  {entity.columns.map((col) => (
                    <div key={col.key} className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
                        {col.label}
                      </p>
                      <div className="mt-0.5 truncate">{renderCell(col, row)}</div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-end gap-2 border-t border-[#A71940]/12 pt-3 dark:border-[#D98A9E]/15">
                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteRow(entity.key, rowId);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded-lg bg-[#A71940] px-3 py-1.5 text-xs font-semibold text-[#F8EDEF]"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="glass-card-subtle rounded-lg px-3 py-1.5 text-xs font-medium text-[#5C3244] dark:text-[#C9AAB5]"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setModalState({ open: true, row })}
                        className="glass-card-subtle inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(rowId)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#A71940]/12 px-3 py-1.5 text-xs font-semibold text-[#A71940] dark:bg-[#E64B68]/20 dark:text-[#F8EDEF]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {modalState.open && (
        <RecordModal
          entity={entity}
          initialRow={modalState.row}
          onClose={() => setModalState({ open: false, row: null })}
          onSaved={() => {
            setModalState({ open: false, row: null });
            onRefresh();
          }}
        />
      )}
    </div>
  );
}

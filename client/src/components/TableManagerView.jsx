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
        <div className="font-medium text-slate-900">{display}</div>
        <div className="text-xs text-slate-500">{row[col.subKey]}</div>
      </div>
    );
  }

  return (
    <span className={col.numeric ? 'tabular-nums font-medium text-slate-900' : 'text-slate-800'}>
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-semibold text-slate-900">{entity.label}</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-700">
              {filteredRows.length} {filteredRows.length === 1 ? 'record' : 'records'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">{entity.description}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRows.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setModalState({ open: true, row: null })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Add {entity.singular}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${entity.label.toLowerCase()}...`}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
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
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    bloodGroupFilter === grp
                      ? 'bg-teal-600 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-500 focus:outline-none"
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

      {/* Data Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                {entity.columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3 ${col.numeric ? 'text-right' : 'text-left'}`}
                  >
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading && rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={entity.columns.length + 1}
                    className="px-4 py-12 text-center text-sm text-slate-400"
                  >
                    Loading {entity.label.toLowerCase()}...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={entity.columns.length + 1}
                    className="px-4 py-12 text-center text-sm text-slate-400"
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
                        className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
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
                    <tr key={rowId} className="hover:bg-slate-50/70">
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
                              className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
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
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title="Delete record"
                              onClick={() => setConfirmDeleteId(rowId)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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

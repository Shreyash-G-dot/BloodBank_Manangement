import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { bloodBankService } from '../services/bloodBankService';

export default function RecordModal({ entity, initialRow, onClose, onSaved }) {
  const isEditing = Boolean(initialRow);
  const [formData, setFormData] = useState({});
  const [relations, setRelations] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const initial = {};
    for (const field of entity.fields) {
      if (initialRow) {
        const val = initialRow[field.key];
        initial[field.key] = val === null || val === undefined ? '' : String(val);
      } else if (field.defaultValue !== undefined) {
        initial[field.key] = String(field.defaultValue);
      } else if (field.type === 'date') {
        initial[field.key] = new Date().toISOString().slice(0, 10);
      } else {
        initial[field.key] = '';
      }
    }
    setFormData(initial);
    setError('');
  }, [entity, initialRow]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const relationTables = Array.from(
      new Set(
        entity.fields
          .filter((f) => f.type === 'relation' && f.relationTable)
          .map((f) => f.relationTable)
      )
    );
    if (relationTables.length === 0) return;

    let cancelled = false;
    Promise.all(
      relationTables.map(async (tableName) => {
        const res = await bloodBankService.getTableRows(tableName);
        return [tableName, res.rows || []];
      })
    )
      .then((entries) => {
        if (!cancelled) {
          setRelations(Object.fromEntries(entries));
        }
      })
      .catch(() => {
        // Keep modal usable even if a relation lookup fails
      });

    return () => {
      cancelled = true;
    };
  }, [entity]);

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {};
      for (const field of entity.fields) {
        const raw = formData[field.key];
        if (field.type === 'number' || field.type === 'relation') {
          payload[field.key] = raw === '' ? null : Number(raw);
        } else {
          payload[field.key] = typeof raw === 'string' ? raw.trim() : raw;
        }

        if (field.required && (payload[field.key] === '' || payload[field.key] === null || Number.isNaN(payload[field.key]))) {
          throw new Error(`${field.label} is required.`);
        }
      }

      if (entity.key === 'blood_stock' && payload.collection_date && payload.expiry_date) {
        if (payload.expiry_date < payload.collection_date) {
          throw new Error('Expiry Date cannot be earlier than Collection Date.');
        }
      }

      if (isEditing) {
        await bloodBankService.updateRow(entity.key, initialRow[entity.primaryKey], payload);
      } else {
        await bloodBankService.createRow(entity.key, payload);
      }
      onSaved();
    } catch (err) {
      setError(err.message || 'Failed to save record');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-modal-title"
    >
      <div className="animate-modal-enter w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 id="record-modal-title" className="text-lg font-semibold text-slate-900">
              {isEditing
                ? `Edit ${entity.singular} #${initialRow[entity.primaryKey]}`
                : `Add New ${entity.singular}`}
            </h3>
            <p className="text-xs text-slate-500">
              Target table: <code>{entity.key}</code>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto px-6 py-5 space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {entity.fields.map((field) => {
              const value = formData[field.key] ?? '';
              const fullWidth = field.type === 'textarea' || field.key === 'address' || field.key === 'Address' || field.key === 'remarks';

              return (
                <div key={field.key} className={fullWidth ? 'sm:col-span-2' : ''}>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    {field.label}
                    {field.required && <span className="ml-0.5 text-teal-600">*</span>}
                  </label>

                  {field.type === 'select' ? (
                    <select
                      value={value}
                      required={field.required}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    >
                      <option value="">Select {field.label}...</option>
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'relation' ? (
                    <select
                      value={value}
                      required={field.required}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    >
                      <option value="">Select {field.label}...</option>
                      {(relations[field.relationTable] || []).map((relRow) => (
                        <option
                          key={relRow[field.relationValue]}
                          value={relRow[field.relationValue]}
                        >
                          {field.relationLabel(relRow)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type || 'text'}
                      value={value}
                      required={field.required}
                      min={field.min}
                      max={field.max}
                      minLength={field.minLength}
                      maxLength={field.maxLength}
                      step={field.type === 'number' ? 'any' : undefined}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  )}

                  {field.hint && (
                    <p className="mt-1 text-[11px] text-slate-500">{field.hint}</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-teal-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : `Create ${entity.singular}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { bloodBankService } from '../services/bloodBankService';

export default function RecordModal({ entity, initialRow, onClose, onSaved }) {
  const isEditing = Boolean(initialRow);
  const [formData, setFormData] = useState({});
  const [relations, setRelations] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [donorDetails, setDonorDetails] = useState({ name: '', age: '', phone: '', city: '', email: '' });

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
      let createdDonorId = null;
      if (entity.key === 'blood_donation' && formData.donor_id === '__new__') {
        const required = ['name', 'age', 'phone', 'email'];
        for (const key of required) if (!donorDetails[key].trim()) throw new Error(`Donor ${key} is required.`);
        const donorResult = await bloodBankService.createRow('donor', {
          ...donorDetails,
          age: Number(donorDetails.age),
          blood_group: formData.blood_group,
        });
        createdDonorId = donorResult.id ?? donorResult.row?.donor_id;
      }
      const payload = {};
      for (const field of entity.fields) {
        const raw = formData[field.key];
        if (field.type === 'number' || field.type === 'relation') {
          payload[field.key] = raw === '' || raw === '__new__' ? null : Number(raw);
        } else {
          payload[field.key] = typeof raw === 'string' ? raw.trim() : raw;
        }

        if (field.required && (payload[field.key] === '' || payload[field.key] === null || Number.isNaN(payload[field.key]))) {
          throw new Error(`${field.label} is required.`);
        }
      }
      if (createdDonorId !== null) payload.donor_id = Number(createdDonorId);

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
      className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-[#280D19]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-modal-title"
    >
      <div className="glass-card-strong animate-modal-enter w-full max-w-xl overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#A71940]/15 px-6 py-4 dark:border-[#D98A9E]/15">
          <div>
            <h3 id="record-modal-title" className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
              {isEditing
                ? `Edit ${entity.singular} #${initialRow[entity.primaryKey]}`
                : `Add New ${entity.singular}`}
            </h3>
            <p className="text-xs text-[#7B5163] dark:text-[#C9AAB5]">
              Target table: <code>{entity.key}</code>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-[#7B5163] transition hover:bg-[#A71940]/10 hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:bg-[#401426] dark:hover:text-[#F8EDEF]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto px-6 py-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-[#E64B68]/35 bg-[#A71940]/12 px-3.5 py-2.5 text-xs font-medium text-[#A71940] dark:text-[#F8EDEF]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {entity.fields.map((field) => {
              const value = formData[field.key] ?? '';
              const fullWidth = field.type === 'textarea' || field.key === 'address' || field.key === 'Address' || field.key === 'remarks';

              return (
                <div key={field.key} className={fullWidth ? 'sm:col-span-2' : ''}>
                  <label className="mb-1 block text-xs font-semibold text-[#280D19] dark:text-[#F8EDEF]">
                    {field.label}
                    {field.required && <span className="ml-0.5 text-[#E64B68]">*</span>}
                  </label>

                  {field.type === 'select' ? (
                    <select
                      value={value}
                      required={field.required}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3 py-2 text-sm text-[#280D19] focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/85 dark:text-[#F8EDEF] dark:focus:border-[#E64B68]"
                    >
                      <option value="">Select {field.label}...</option>
                      {entity.key === 'blood_donation' && field.key === 'donor_id' && <option value="__new__">＋ Add new donor</option>}
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'relation' ? (
                    <>
                    <select
                      value={value}
                      required={field.required}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3 py-2 text-sm text-[#280D19] focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/85 dark:text-[#F8EDEF] dark:focus:border-[#E64B68]"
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
                    {entity.key === 'blood_donation' && field.key === 'donor_id' && (
                      <button
                        type="button"
                        onClick={() => handleChange('donor_id', value === '__new__' ? '' : '__new__')}
                        className="mt-2 text-xs font-bold text-[#A71940] underline underline-offset-2"
                      >
                        {value === '__new__' ? 'Choose an existing donor' : '＋ Register a new donor'}
                      </button>
                    )}
                    </>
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
                      className="w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3 py-2 text-sm text-[#280D19] focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:border-[#D98A9E]/20 dark:bg-[#280D19]/85 dark:text-[#F8EDEF] dark:focus:border-[#E64B68]"
                    />
                  )}

                  {field.hint && (
                    <p className="mt-1 text-[11px] text-[#7B5163] dark:text-[#C9AAB5]">{field.hint}</p>
                  )}
                </div>
              );
            })}
            {entity.key === 'blood_donation' && formData.donor_id === '__new__' && (
              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-[#A71940]/20 p-4">
                <p className="sm:col-span-2 text-sm font-bold">New donor details (blood group: {formData.blood_group || 'select above'})</p>
                {[['name','Full name','text'],['age','Age','number'],['phone','Phone','tel'],['email','Email','email'],['city','City','text']].map(([key,label,type]) => (
                  <label key={key} className="text-xs font-semibold">{label}{['name','age','phone','email'].includes(key) && <span className="text-[#E64B68]"> *</span>}
                    <input type={type} required={['name','age','phone','email'].includes(key)} value={donorDetails[key]} onChange={(e) => setDonorDetails((prev) => ({...prev,[key]:e.target.value}))} className="mt-1 w-full rounded-xl border border-[#A71940]/20 bg-white/85 px-3 py-2 text-sm" />
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#A71940]/15 pt-4 dark:border-[#D98A9E]/15">
            <button
              type="button"
              onClick={onClose}
              className="glass-card-subtle rounded-xl px-4 py-2 text-sm font-semibold text-[#5C3244] hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-crimson rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : `Create ${entity.singular}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

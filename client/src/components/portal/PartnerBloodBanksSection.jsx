import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Clock,
  Droplets,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BLOOD_GROUPS } from '../../config/entities';
import { useInViewOnce } from './useScrollReveal';

const FACILITY_IMAGES = [
  'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&fm=webp&w=640&q=75',
  'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&fm=webp&w=640&q=75',
  'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&fm=webp&w=640&q=75',
  'https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&fm=webp&w=640&q=75',
  'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&fm=webp&w=640&q=75',
  'https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&fm=webp&w=640&q=75',
];

const FALLBACK_IMAGES = ['/images/donor-care-photo.jpg', '/images/admin-lab-photo.jpg'];

function getFacilityPhoto(bankId) {
  const idx = Math.abs(Number(bankId || 0)) % FACILITY_IMAGES.length;
  return FACILITY_IMAGES[idx];
}

function getFallbackPhoto(bankId) {
  const idx = Math.abs(Number(bankId || 0)) % FALLBACK_IMAGES.length;
  return FALLBACK_IMAGES[idx];
}

export default function PartnerBloodBanksSection({
  banks = [],
  bankGroupFilter = 'All',
  onChangeBankGroupFilter,
}) {
  const [sectionRef, inView] = useInViewOnce({ threshold: 0.1 });
  const [bankQuery, setBankQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [showAllBanks, setShowAllBanks] = useState(false);
  const [selectedBank, setSelectedBank] = useState(null);

  const cities = useMemo(() => {
    const unique = Array.from(new Set(banks.map((b) => b.city).filter(Boolean)));
    return ['All', ...unique];
  }, [banks]);

  const hasGroupData = useMemo(
    () => banks.some((b) => Array.isArray(b.available_groups) && b.available_groups.length > 0),
    [banks]
  );

  const filteredBanks = useMemo(() => {
    const q = bankQuery.trim().toLowerCase();
    return banks.filter((b) => {
      if (selectedCity !== 'All' && b.city !== selectedCity) return false;
      if (
        bankGroupFilter !== 'All' &&
        Array.isArray(b.available_groups) &&
        !b.available_groups.includes(bankGroupFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return [b.bank_name, b.address, b.city, b.state, b.phone]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [banks, bankQuery, selectedCity, bankGroupFilter]);

  const visibleBanks = showAllBanks ? filteredBanks : filteredBanks.slice(0, 6);
  const hasMoreToShow = filteredBanks.length > 6 && !showAllBanks;

  return (
    <section
      id="centers"
      ref={sectionRef}
      className="relative scroll-mt-24 space-y-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <div className="glass-card-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold text-[#A71940] dark:text-[#D98A9E]">
            <Building2 className="h-3.5 w-3.5" />
            <span>Connected Healthcare Directory</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-3xl">
            Hospitals and Blood Banks Working Together ({filteredBanks.length})
          </h2>
          <p className="text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
            Find a verified blood bank near you to donate or check stock. Filter by city or blood group and call any center directly.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B5163] dark:text-[#C9AAB5]" />
            <input
              type="text"
              aria-label="Filter blood bank centers by city or name"
              value={bankQuery}
              onChange={(e) => setBankQuery(e.target.value)}
              placeholder="Search center, address, city..."
              className="glass-card-subtle w-full rounded-2xl py-2.5 pl-10 pr-9 text-sm text-[#280D19] placeholder:text-[#7B5163]/70 transition focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:text-[#F8EDEF] dark:placeholder:text-[#C9AAB5]/65 dark:focus:border-[#E64B68]"
            />
            {bankQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setBankQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#7B5163] hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {hasGroupData && (
            <select
              aria-label="Filter by available blood group"
              value={bankGroupFilter}
              onChange={(e) => onChangeBankGroupFilter?.(e.target.value)}
              className="glass-card-subtle rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-[#280D19] transition focus:border-[#A71940] focus:outline-none focus:ring-2 focus:ring-[#A71940]/20 dark:bg-[#401426]/80 dark:text-[#F8EDEF] dark:focus:border-[#E64B68]"
            >
              <option value="All">All Blood Groups</option>
              {BLOOD_GROUPS.map((grp) => (
                <option key={grp} value={grp}>
                  Has {grp} Stock
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {cities.length > 2 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {cities.map((city) => {
            const active = selectedCity === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  active
                    ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-sm'
                    : 'glass-card-subtle text-[#5C3244] hover:border-[#A71940]/35 hover:text-[#A71940] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]'
                }`}
              >
                {city === 'All' ? 'All Cities' : city}
              </button>
            );
          })}
        </div>
      )}

      {filteredBanks.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="text-sm font-semibold text-[#280D19] dark:text-[#F8EDEF]">
            No partner blood banks matched your current filters.
          </p>
          <p className="mt-1 text-xs text-[#5C3244] dark:text-[#C9AAB5]">
            Try clearing the city, search query, or blood group filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setBankQuery('');
              setSelectedCity('All');
              onChangeBankGroupFilter?.('All');
            }}
            className="btn-crimson mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBanks.map((bank, idx) => {
              const groups = Array.isArray(bank.available_groups) ? bank.available_groups : [];
              return (
                <article
                  key={bank.bank_id}
                  style={{ animationDelay: `${idx * 65}ms` }}
                  className={`glass-card group flex flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E64B68]/40 ${
                    inView ? 'animate-slide-up' : 'opacity-0'
                  }`}
                >
                  <div className="relative h-44 w-full overflow-hidden bg-[#280D19]">
                    <img
                      src={getFacilityPhoto(bank.bank_id)}
                      alt={`${bank.bank_name} healthcare facility`}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getFallbackPhoto(bank.bank_id);
                      }}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#280D19]/90 via-[#280D19]/25 to-transparent" />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#280D19]/80 px-2.5 py-1 text-[11px] font-bold text-[#F8EDEF] shadow-sm backdrop-blur-xs ring-1 ring-[#D98A9E]/25">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-65" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                        </span>
                        Network Partner
                      </span>
                      {bank.city && (
                        <span className="rounded-full bg-[#A71940]/85 px-2.5 py-1 text-[11px] font-semibold text-[#F8EDEF] backdrop-blur-xs">
                          {bank.city}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-4 right-4 text-[#F8EDEF]">
                      <h3 className="font-display truncate text-base font-extrabold tracking-tight">
                        {bank.bank_name}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[#F8EDEF]/85">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D98A9E]" />
                        <span>{[bank.address, bank.city, bank.state].filter(Boolean).join(', ')}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-[#7B5163] dark:text-[#C9AAB5]">
                          <span className="inline-flex items-center gap-1">
                            <Droplets className="h-3.5 w-3.5 text-[#E64B68]" />
                            Available Blood Groups
                          </span>
                          {typeof bank.total_units === 'number' && (
                            <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                              {bank.total_units} units
                            </span>
                          )}
                        </div>
                        {groups.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {groups.map((grp) => (
                              <span
                                key={grp}
                                className="rounded-lg border border-[#A71940]/20 bg-[#A71940]/10 px-2 py-0.5 text-[11px] font-extrabold text-[#A71940] dark:border-[#D98A9E]/25 dark:bg-[#A71940]/25 dark:text-[#F8EDEF]"
                              >
                                {grp}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-[#7B5163] dark:text-[#C9AAB5]">
                            Contact center for current batch availability
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5 border-t border-[#A71940]/10 pt-3 text-xs text-[#5C3244] dark:border-[#D98A9E]/15 dark:text-[#C9AAB5]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-[#A71940] dark:text-[#E64B68]" />
                            {bank.phone ? (
                              <a
                                href={`tel:${bank.phone}`}
                                className="font-semibold tabular-nums text-[#280D19] transition hover:text-[#A71940] hover:underline dark:text-[#F8EDEF] dark:hover:text-[#D98A9E]"
                              >
                                {bank.phone}
                              </a>
                            ) : (
                              <span>N/A</span>
                            )}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <Clock className="h-3 w-3" />
                            Call for hours
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className="glass-card-subtle group/btn inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-[#280D19] transition-all duration-200 hover:border-[#E64B68]/45 hover:bg-gradient-to-r hover:from-[#A71940] hover:to-[#E64B68] hover:text-[#F8EDEF] dark:text-[#F8EDEF]"
                    >
                      <span>View Details</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {(hasMoreToShow || (showAllBanks && filteredBanks.length > 6)) && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setShowAllBanks((prev) => !prev)}
                className="glass-card inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-bold text-[#280D19] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E64B68]/45 hover:text-[#A71940] dark:text-[#F8EDEF] dark:hover:text-[#D98A9E]"
              >
                <Building2 className="h-4 w-4 text-[#E64B68]" />
                <span>
                  {showAllBanks
                    ? 'Show Fewer Centers'
                    : `View All Blood Banks (${filteredBanks.length})`}
                </span>
              </button>
            </div>
          )}
        </>
      )}

      {selectedBank && (
        <div
          className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-[#280D19]/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBank(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="center-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong animate-modal-enter relative w-full max-w-lg overflow-hidden rounded-3xl"
          >
            <div className="relative h-48 w-full overflow-hidden">
              <img
                src={getFacilityPhoto(selectedBank.bank_id)}
                alt={selectedBank.bank_name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getFallbackPhoto(selectedBank.bank_id);
                }}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#280D19]/95 via-[#280D19]/40 to-transparent" />
              <button
                type="button"
                aria-label="Close center details"
                onClick={() => setSelectedBank(null)}
                className="absolute top-4 right-4 rounded-xl bg-[#280D19]/50 p-2 text-[#F8EDEF] backdrop-blur-xs transition hover:bg-[#A71940]"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-[#F8EDEF]">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#A71940] px-2.5 py-0.5 text-[11px] font-bold text-[#F8EDEF]">
                  <ShieldCheck className="h-3 w-3" />
                  Registered Network Center
                </span>
                <h3 id="center-modal-title" className="font-display mt-1.5 text-xl font-extrabold">
                  {selectedBank.bank_name}
                </h3>
              </div>
            </div>

            <div className="space-y-4 p-6">
              <div className="glass-card-subtle space-y-2.5 rounded-2xl p-4 text-xs text-[#280D19] dark:text-[#F8EDEF]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E64B68]" />
                  <div>
                    <p className="font-bold">Location &amp; Address</p>
                    <p className="mt-0.5 text-[#5C3244] dark:text-[#C9AAB5]">
                      {[selectedBank.address, selectedBank.city, selectedBank.state]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 border-t border-[#A71940]/15 pt-2.5 dark:border-[#D98A9E]/15">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <div>
                    <p className="font-bold">Direct Contact</p>
                    <p className="mt-0.5 text-[#5C3244] dark:text-[#C9AAB5] tabular-nums">
                      {selectedBank.phone || 'Contact via network coordinator'}
                    </p>
                  </div>
                </div>
              </div>

              {Array.isArray(selectedBank.available_groups) &&
                selectedBank.available_groups.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
                      In-Stock Blood Groups ({selectedBank.total_units} total units)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedBank.available_groups.map((grp) => (
                        <span
                          key={grp}
                          className="rounded-xl border border-[#A71940]/25 bg-[#A71940]/10 px-3 py-1 text-xs font-extrabold text-[#A71940] dark:border-[#D98A9E]/25 dark:bg-[#A71940]/25 dark:text-[#F8EDEF]"
                        >
                          {grp}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              <div className="flex items-center justify-end gap-2.5 border-t border-[#A71940]/15 pt-4 dark:border-[#D98A9E]/15">
                <button
                  type="button"
                  onClick={() => setSelectedBank(null)}
                  className="glass-card-subtle rounded-xl px-4 py-2 text-xs font-bold text-[#5C3244] transition hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]"
                >
                  Close
                </button>
                {selectedBank.phone && (
                  <a
                    href={`tel:${selectedBank.phone}`}
                    className="btn-crimson inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call Center</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

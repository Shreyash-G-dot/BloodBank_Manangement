import { useState } from 'react';
import {
  Activity,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Database,
  Droplets,
  FlaskConical,
  HeartHandshake,
  Hospital,
  Network,
  PhoneCall,
  SearchCheck,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import { DIRECTORY_KEYS, ENTITIES, OPERATIONS_KEYS } from '../../config/entities';
import { useInViewOnce } from './useScrollReveal';

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Blood Request Submitted',
    shortDesc: 'A patient or hospital submits a blood requirement.',
    detail:
      'Authorized hospital staff or recipients record the required blood group, priority level, and clinical facility inside the Blood Requests ledger.',
    icon: ClipboardList,
    accentBg: 'bg-gradient-to-br from-[#A71940] to-[#E64B68]',
    accentText: 'text-[#A71940] dark:text-[#E64B68]',
    accentSoft: 'bg-[#A71940]/10 border-[#A71940]/25 dark:bg-[#A71940]/25 dark:border-[#D98A9E]/25',
    tag: 'Request Intake',
  },
  {
    step: '02',
    title: 'Blood Availability Checked',
    shortDesc: 'The system checks the available blood group and inventory.',
    detail:
      'Live stock batches are queried by blood group, component type (Whole Blood, Plasma, Platelets), and unit expiration status across connected centers.',
    icon: SearchCheck,
    accentBg: 'bg-gradient-to-br from-[#E64B68] to-[#D98A9E]',
    accentText: 'text-[#E64B68] dark:text-[#D98A9E]',
    accentSoft: 'bg-[#E64B68]/10 border-[#E64B68]/25 dark:bg-[#E64B68]/20 dark:border-[#D98A9E]/25',
    tag: 'Inventory Query',
  },
  {
    step: '03',
    title: 'Blood Bank Matching',
    shortDesc: 'Relevant blood banks are identified based on blood group and location.',
    detail:
      'Partner blood banks carrying matching blood groups and sufficient reserves are surfaced by city and facility so coordinators can locate the nearest source.',
    icon: Network,
    accentBg: 'bg-gradient-to-br from-[#401426] to-[#A71940]',
    accentText: 'text-[#401426] dark:text-[#D98A9E]',
    accentSoft: 'bg-[#401426]/10 border-[#401426]/20 dark:bg-[#401426]/60 dark:border-[#D98A9E]/25',
    tag: 'Network Match',
  },
  {
    step: '04',
    title: 'Verification & Coordination',
    shortDesc: 'Request and availability details are coordinated through the platform.',
    detail:
      'Blood bank teams and hospital coordinators review lab screening records (HIV, Hepatitis, Malaria) and confirm dispatch readiness via direct contact.',
    icon: PhoneCall,
    accentBg: 'bg-gradient-to-br from-amber-600 to-amber-500',
    accentText: 'text-amber-700 dark:text-amber-300',
    accentSoft: 'bg-amber-500/10 border-amber-500/25',
    tag: 'Clinical Review',
  },
  {
    step: '05',
    title: 'Request Fulfilment',
    shortDesc: 'The patient or hospital is connected with the appropriate blood bank.',
    detail:
      'Once units are issued and logged in Blood Transactions, the request status is updated to Done and regional inventory totals reflect the dispatch.',
    icon: CheckCircle2,
    accentBg: 'bg-gradient-to-br from-emerald-600 to-emerald-500',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    accentSoft: 'bg-emerald-500/10 border-emerald-500/25',
    tag: 'Handover Logged',
  },
];

const MODULE_ICONS = {
  blood_stock: Droplets,
  blood_request: ClipboardList,
  blood_donation: HeartHandshake,
  blood_transaction: Activity,
  blood_test: FlaskConical,
  appointment: CalendarClock,
  donor: Users,
  recipient: UserCheck,
  hospital: Hospital,
  blood_bank: Building2,
  doctor: Stethoscope,
  staff: Users,
};

const DONOR_FRIENDLY_DESCRIPTIONS = {
  blood_stock: 'Tracks every available blood unit by group, component type, and expiry date across regional centers.',
  blood_request: 'Logs urgent and routine hospital blood requests so high-priority patients are served first.',
  blood_donation: 'Records each donor’s collected unit volume and pre-donation hemoglobin wellness check.',
  blood_transaction: 'Monitors safe dispatch, hospital issue, and inter-bank transfers of verified blood units.',
  blood_test: 'Ensures every donated unit passes mandatory HIV, Hepatitis, and Malaria lab screening.',
  appointment: 'Schedules donor visits and follow-up screenings at partner blood bank centers.',
  donor: 'Maintains registered voluntary donor profiles, blood groups, and contact details.',
  recipient: 'Stores patient recipient profiles and blood group matching requirements for hospitals.',
  hospital: 'Connects partner hospitals and emergency wards to the regional blood supply network.',
  blood_bank: 'Directory of licensed blood bank centers where donors can visit and donate safely.',
  doctor: 'Lists supervising physicians overseeing transfusions and clinical blood requests.',
  staff: 'Coordinates trained blood bank technicians, phlebotomists, and lab specialists.',
};

export default function BehindTheScenesSection() {
  const [sectionRef, inView] = useInViewOnce({ threshold: 0.12 });
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [showModules, setShowModules] = useState(false);
  const [moduleTab, setModuleTab] = useState('operations');

  const activeStep = PROCESS_STEPS[activeStepIdx];
  const ActiveIcon = activeStep.icon;

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="glass-card-strong relative scroll-mt-24 overflow-hidden rounded-[2rem] p-6 sm:p-10"
    >
      {/* Subtle decorative radial accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#A71940]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#E64B68]/10 blur-3xl"
      />

      {/* Section Heading */}
      <div className="relative z-10 max-w-2xl space-y-2.5">
        <div className="glass-card-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold text-[#A71940] dark:text-[#D98A9E]">
          <Activity className="h-3.5 w-3.5" />
          <span>Coordinated Clinical Workflow</span>
        </div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-3xl">
          A Simple Journey That Can Save Lives
        </h2>
        <p className="text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5] sm:text-base">
          From the moment a request is shared to the moment blood reaches a patient, every step is guided with clinical precision.
        </p>
      </div>

      {/* Interactive Process Timeline */}
      <div className="relative z-10 mt-10">
        {/* Desktop Horizontal Connecting Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-11 left-[10%] right-[10%] hidden h-1 overflow-hidden rounded-full bg-[#A71940]/15 dark:bg-[#D98A9E]/15 lg:block"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#A71940] via-[#E64B68] to-emerald-500 transition-all duration-1000 ease-out"
            style={{ width: inView ? '100%' : '0%' }}
          />
        </div>

        {/* Mobile Vertical Connecting Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 bottom-6 left-7 w-0.5 overflow-hidden rounded-full bg-[#A71940]/15 dark:bg-[#D98A9E]/15 lg:hidden"
        >
          <div
            className="w-full rounded-full bg-gradient-to-b from-[#A71940] via-[#E64B68] to-emerald-500 transition-all duration-1000 ease-out"
            style={{ height: inView ? '100%' : '0%' }}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5 lg:gap-3.5">
          {PROCESS_STEPS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeStepIdx === idx;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStepIdx(idx)}
                onMouseEnter={() => setActiveStepIdx(idx)}
                style={{ animationDelay: `${idx * 85}ms` }}
                className={`glass-card-subtle group relative flex items-start gap-4 rounded-3xl p-4 text-left transition-all duration-300 lg:flex-col lg:items-stretch lg:p-5 ${
                  inView ? 'animate-slide-up' : 'opacity-0'
                } ${
                  isActive
                    ? '-translate-y-1 border-[#E64B68]/50 ring-1 ring-[#E64B68]/25 shadow-lg'
                    : 'hover:-translate-y-1 hover:border-[#E64B68]/30'
                }`}
              >
                <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 lg:w-full">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm transition-all duration-300 ${
                      isActive
                        ? `${item.accentBg} text-[#F8EDEF] scale-105 shadow-md`
                        : 'bg-white/85 text-[#280D19] ring-1 ring-[#A71940]/15 group-hover:scale-105 dark:bg-[#280D19]/80 dark:text-[#F8EDEF] dark:ring-[#D98A9E]/20'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`font-display hidden text-2xl font-extrabold tracking-tight transition-colors lg:block ${
                      isActive ? item.accentText : 'text-[#A71940]/25 dark:text-[#D98A9E]/25'
                    }`}
                  >
                    {item.step}
                  </span>
                </div>

                <div className="min-w-0 flex-1 lg:mt-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${item.accentSoft} ${item.accentText}`}
                    >
                      Step {item.step}
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-sm font-extrabold leading-snug text-[#280D19] dark:text-[#F8EDEF]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
                    {item.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Step Deep-Dive Panel */}
      <div
        key={activeStep.step}
        className="glass-card animate-panel-fade relative z-10 mt-6 grid items-center gap-6 rounded-3xl p-5 sm:p-6 lg:grid-cols-12"
      >
        <div className="flex items-start gap-4 lg:col-span-8">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-[#F8EDEF] shadow-md ${activeStep.accentBg}`}
          >
            <ActiveIcon className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#A71940] dark:text-[#E64B68]">
                Step {activeStep.step} · {activeStep.tag}
              </span>
            </div>
            <h3 className="font-display text-lg font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
              {activeStep.title}
            </h3>
            <p className="text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">{activeStep.detail}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#A71940]/15 pt-4 dark:border-[#D98A9E]/15 lg:col-span-4 lg:justify-end lg:border-t-0 lg:pt-0">
          <span className="text-xs font-semibold text-[#7B5163] dark:text-[#C9AAB5]">
            Stage {activeStepIdx + 1} of {PROCESS_STEPS.length}
          </span>
          <div className="flex items-center gap-1.5">
            {PROCESS_STEPS.map((s, i) => (
              <button
                key={s.step}
                type="button"
                aria-label={`Select Step ${s.step}: ${s.title}`}
                onClick={() => setActiveStepIdx(i)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  i === activeStepIdx
                    ? 'w-7 bg-gradient-to-r from-[#A71940] to-[#E64B68]'
                    : 'w-2.5 bg-[#A71940]/25 hover:bg-[#E64B68]/50 dark:bg-[#D98A9E]/25'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Collapsible 12 Clinical System Modules Explorer */}
      <div className="relative z-10 mt-6 border-t border-[#A71940]/15 pt-5 dark:border-[#D98A9E]/15">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#5C3244] dark:text-[#C9AAB5]">
            <Database className="h-4 w-4 text-[#E64B68]" />
            <span>
              Powered by <strong className="text-[#280D19] dark:text-[#F8EDEF]">12 connected clinical modules</strong> covering stock, lab screening, and directory records.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowModules((prev) => !prev)}
            className="glass-card-subtle inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#280D19] transition hover:border-[#E64B68]/40 hover:text-[#A71940] dark:text-[#F8EDEF] dark:hover:text-[#D98A9E]"
          >
            <span>{showModules ? 'Hide System Modules' : 'Explore 12 System Modules'}</span>
            {showModules ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {showModules && (
          <div className="animate-panel-fade mt-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[#A71940]/15 bg-[#F8EDEF]/70 p-1 dark:border-[#D98A9E]/15 dark:bg-[#280D19]/70">
              <button
                type="button"
                onClick={() => setModuleTab('operations')}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  moduleTab === 'operations'
                    ? 'bg-gradient-to-r from-[#A71940] to-[#E64B68] text-[#F8EDEF] shadow-xs'
                    : 'text-[#5C3244] hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]'
                }`}
              >
                Core Operations ({OPERATIONS_KEYS.length})
              </button>
              <button
                type="button"
                onClick={() => setModuleTab('directory')}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  moduleTab === 'directory'
                    ? 'bg-[#280D19] text-[#F8EDEF] shadow-xs dark:bg-[#A71940]'
                    : 'text-[#5C3244] hover:text-[#280D19] dark:text-[#C9AAB5] dark:hover:text-[#F8EDEF]'
                }`}
              >
                Network Directory ({DIRECTORY_KEYS.length})
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(moduleTab === 'operations' ? OPERATIONS_KEYS : DIRECTORY_KEYS).map((key) => {
                const entity = ENTITIES[key];
                const Icon = MODULE_ICONS[key] || ShieldCheck;
                return (
                  <div
                    key={key}
                    className="glass-card-subtle group rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E64B68]/40"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#A71940]/12 text-[#A71940] transition-colors group-hover:bg-gradient-to-br group-hover:from-[#A71940] group-hover:to-[#E64B68] group-hover:text-[#F8EDEF] dark:bg-[#A71940]/30 dark:text-[#D98A9E]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h4 className="text-sm font-bold text-[#280D19] dark:text-[#F8EDEF]">{entity?.label}</h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
                      {DONOR_FRIENDLY_DESCRIPTIONS[key] || entity?.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

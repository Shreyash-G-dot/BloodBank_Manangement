import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Eye,
  Heart,
  HeartHandshake,
  Hospital,
  Network,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { useAnimatedCounter, useInViewOnce } from './useScrollReveal';

function StatTile({ icon: Icon, value, label, sublabel, accentCls, active }) {
  const animatedValue = useAnimatedCounter(value, active);
  return (
    <div className="glass-card group relative overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#E64B68]/40">
      <div className="flex items-center justify-between">
        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${accentCls}`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#7B5163] dark:text-[#C9AAB5]">
          Live Record
        </span>
      </div>
      <p className="font-display mt-4 text-3xl font-extrabold tabular-nums tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-4xl">
        {animatedValue}
      </p>
      <p className="mt-1 text-sm font-bold text-[#280D19] dark:text-[#F8EDEF]">{label}</p>
      <p className="mt-0.5 text-xs text-[#5C3244] dark:text-[#C9AAB5]">{sublabel}</p>
    </div>
  );
}

const PLATFORM_FEATURES = [
  {
    title: 'Faster Blood Discovery',
    description:
      'Filter all eight blood groups at a glance to spot healthy reserves, low stock alerts, and critical shortages immediately.',
    icon: Zap,
    iconBg: 'bg-[#A71940]/12 text-[#A71940] dark:bg-[#A71940]/30 dark:text-[#E64B68]',
  },
  {
    title: 'Connected Blood Bank Network',
    description:
      'Browse registered regional blood banks by city and available blood group with direct click-to-call contact details.',
    icon: Network,
    iconBg: 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  },
  {
    title: 'Transparent Availability',
    description:
      'Every count reflects live backend inventory records with accurate sync timestamps—never static placeholders.',
    icon: Eye,
    iconBg: 'bg-[#401426]/12 text-[#401426] dark:bg-[#D98A9E]/15 dark:text-[#D98A9E]',
  },
  {
    title: 'Simplified Blood Requests',
    description:
      'Hospital teams and administrators coordinate requests, lab screening, and unit issuance in one unified ledger.',
    icon: ClipboardCheck,
    iconBg: 'bg-amber-500/12 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  },
];

export default function PortalExtraSections({
  summary = {},
  onRegisterDonor,
  onFindBlood,
}) {
  const [statsRef, statsInView] = useInViewOnce({ threshold: 0.15 });
  const [featuresRef, featuresInView] = useInViewOnce({ threshold: 0.12 });

  const hasFulfilled = typeof summary.fulfilled_requests === 'number';

  return (
    <div className="space-y-14">
      {/* A. Impact Statistics */}
      <section ref={statsRef} aria-label="Network impact statistics" className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <span className="glass-card-subtle inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-[#A71940] dark:text-[#D98A9E]">
            <Activity className="h-3.5 w-3.5" />
            Network Impact
          </span>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-3xl">
            Our Community Impact in Numbers
          </h2>
          <p className="text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
            Live figures from our connected blood banks, voluntary donors, and fulfilled hospital requests.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            icon={Users}
            value={summary.total_donors ?? 0}
            label="Registered Donors"
            sublabel="Voluntary donors in network"
            accentCls="bg-[#A71940]/12 text-[#A71940] dark:bg-[#A71940]/30 dark:text-[#E64B68]"
            active={statsInView}
          />
          <StatTile
            icon={Building2}
            value={summary.total_banks ?? 0}
            label="Partner Blood Banks"
            sublabel="Connected regional facilities"
            accentCls="bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
            active={statsInView}
          />
          <StatTile
            icon={hasFulfilled ? CheckCircle2 : Hospital}
            value={hasFulfilled ? summary.fulfilled_requests : (summary.total_hospitals ?? 0)}
            label={hasFulfilled ? 'Requests Fulfilled' : 'Partner Hospitals'}
            sublabel={
              hasFulfilled
                ? 'Completed blood requests'
                : 'Connected care institutions'
            }
            accentCls="bg-[#401426]/12 text-[#401426] dark:bg-[#D98A9E]/15 dark:text-[#D98A9E]"
            active={statsInView}
          />
          <StatTile
            icon={Droplets}
            value={8}
            label="Blood Groups Supported"
            sublabel="Full ABO & RhD tracking"
            accentCls="bg-[#E64B68]/12 text-[#E64B68] dark:bg-[#E64B68]/25 dark:text-[#F8EDEF]"
            active={statsInView}
          />
        </div>
      </section>

      {/* B. Why Choose Our Platform? */}
      <section ref={featuresRef} className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <span className="glass-card-subtle inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-[#A71940] dark:text-[#D98A9E]">
            <Sparkles className="h-3.5 w-3.5" />
            Platform Capabilities
          </span>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-3xl">
            Why People Trust HemoPulse
          </h2>
          <p className="text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
            Designed to make donating blood approachable and finding urgent help simple for families, donors, and care teams.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                style={{ animationDelay: `${idx * 70}ms` }}
                className={`glass-card group rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E64B68]/40 ${
                  featuresInView ? 'animate-slide-up' : 'opacity-0'
                }`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${feat.iconBg}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-display mt-4 text-base font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                  {feat.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* C. Blood Donation Awareness */}
      <section className="glass-card-strong overflow-hidden rounded-[2rem]">
        <div className="grid items-center lg:grid-cols-12">
          <div className="relative h-64 overflow-hidden lg:col-span-5 lg:h-full lg:min-h-[340px]">
            <img
              src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&fm=webp&w=720&q=75"
              alt="Blood donation awareness and medical care"
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/donor-care-photo.jpg';
              }}
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#280D19]/85 via-[#280D19]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#280D19]/25" />
            <div className="glass-card-strong absolute bottom-4 left-4 right-4 rounded-2xl p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#A71940] to-[#E64B68] text-[#F8EDEF]">
                  <Heart className="animate-heartbeat h-5 w-5 fill-[#F8EDEF]" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#280D19] dark:text-[#F8EDEF]">
                    1 Donation = Up to 3 Lives
                  </p>
                  <p className="text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">
                    Separated into red cells, plasma &amp; platelets
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5 p-6 sm:p-10 lg:col-span-7">
            <span className="glass-card-subtle inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-[#A71940] dark:text-[#D98A9E]">
              <HeartHandshake className="h-3.5 w-3.5" />
              Blood Donation Awareness
            </span>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#280D19] dark:text-[#F8EDEF] sm:text-3xl">
              Why Voluntary Blood Donation Matters Every Day
            </h2>
            <p className="text-sm leading-relaxed text-[#5C3244] dark:text-[#C9AAB5]">
              Blood cannot be manufactured—hospitals rely on voluntary donors to keep emergency rooms, surgical units, and chronic care wards supplied. Every donated unit undergoes mandatory screening before entering verified cold-chain storage.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="glass-card-subtle rounded-2xl p-3.5">
                <p className="text-xs font-extrabold text-[#280D19] dark:text-[#F8EDEF]">18+ Years</p>
                <p className="mt-0.5 text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">
                  Minimum eligible donor age enforced
                </p>
              </div>
              <div className="glass-card-subtle rounded-2xl p-3.5">
                <p className="text-xs font-extrabold text-[#280D19] dark:text-[#F8EDEF]">Lab Screened</p>
                <p className="mt-0.5 text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">
                  Tested for HIV, Hepatitis &amp; Malaria
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
                <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">Safe Process</p>
                <p className="mt-0.5 text-[11px] text-[#5C3244] dark:text-[#C9AAB5]">
                  Hemoglobin check before every donation
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. Call-to-Action Section */}
      <section className="relative overflow-hidden rounded-[2rem] border border-[#D98A9E]/25 bg-gradient-to-br from-[#401426] via-[#A71940] to-[#E64B68] p-8 text-[#F8EDEF] shadow-[0_24px_50px_-14px_rgba(167,25,64,0.45)] sm:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[#F8EDEF]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#280D19]/45 blur-3xl"
        />

        <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#280D19]/30 px-3 py-1 text-xs font-bold text-[#F8EDEF] backdrop-blur-xs ring-1 ring-[#F8EDEF]/25">
              <ShieldCheck className="h-3.5 w-3.5" />
              Join the HemoPulse Network
            </span>
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
              Your One Donation Can Make a Difference.
            </h2>
            <p className="text-sm leading-relaxed text-[#F8EDEF]/85 sm:text-base">
              Whether you are ready to donate at a partner center or checking regional stock for a patient in need, every action helps connect care faster.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRegisterDonor}
              className="group inline-flex items-center gap-2 rounded-2xl bg-[#F8EDEF] px-6 py-3.5 text-sm font-extrabold text-[#A71940] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-xl active:scale-[0.98]"
            >
              <HeartHandshake className="h-4 w-4 transition-transform group-hover:scale-110" />
              <span>Register as a Donor</span>
            </button>
            <button
              type="button"
              onClick={onFindBlood}
              className="group inline-flex items-center gap-2 rounded-2xl border border-[#F8EDEF]/35 bg-[#280D19]/25 px-6 py-3.5 text-sm font-bold text-[#F8EDEF] backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#280D19]/45 active:scale-[0.98]"
            >
              <span>Find Available Blood</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

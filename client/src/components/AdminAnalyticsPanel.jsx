import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  Heart,
  Loader2,
  MapPin,
  PawPrint,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const SPECIES_COLORS = ['#7554c8', '#a77bea', '#f472b6', '#60a5fa', '#fbbf24'];

function SpeciesDonutChart({ categories = [] }) {
  const total = categories.reduce((acc, c) => acc + c.count, 0);
  if (!total) {
    return <p className="py-8 text-center text-xs text-[#8475a3]">No pet data yet.</p>;
  }

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          {categories.map((cat, idx) => {
            const pct = cat.count / total;
            const dash = pct * circumference;
            const seg = (
              <circle
                key={cat.name}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={SPECIES_COLORS[idx % SPECIES_COLORS.length]}
                strokeWidth="18"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
              />
            );
            offset += dash;
            return seg;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-[#392c59]">{total}</span>
          <span className="text-[10px] font-bold text-[#8475a3] uppercase">Total Pets</span>
        </div>
      </div>

      <div className="w-full space-y-2">
        {categories.map((cat, idx) => (
          <div key={cat.name} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 font-bold text-[#4a3970]">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: SPECIES_COLORS[idx % SPECIES_COLORS.length] }}
              />
              {cat.name}
            </span>
            <span className="font-semibold text-[#7554bd]">
              {cat.count} ({Math.round((cat.count / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MonthlyTrendChart({ series = [] }) {
  const maxVal = Math.max(
    1,
    ...series.flatMap((m) => [m.pets || 0, m.applications || 0, m.posts || 0])
  );

  return (
    <div>
      <div className="flex h-44 items-end justify-between gap-2 pt-4">
        {series.map((m) => (
          <div key={m.key} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex h-32 w-full items-end justify-center gap-1">
              <div
                title={`${m.pets} Pets`}
                className="w-2.5 rounded-t-full bg-[#8f68d2] transition-all"
                style={{ height: `${Math.max(8, ((m.pets || 0) / maxVal) * 100)}%` }}
              />
              <div
                title={`${m.applications} Applications`}
                className="w-2.5 rounded-t-full bg-[#f472b6] transition-all"
                style={{ height: `${Math.max(8, ((m.applications || 0) / maxVal) * 100)}%` }}
              />
              <div
                title={`${m.posts} Community Posts`}
                className="w-2.5 rounded-t-full bg-[#60a5fa] transition-all"
                style={{ height: `${Math.max(8, ((m.posts || 0) / maxVal) * 100)}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-[#7c7193]">{m.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-4 text-[11px] font-bold text-[#61557c]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#8f68d2]" /> Pets Listed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#f472b6]" /> Applications
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#60a5fa]" /> Community Posts
        </span>
      </div>
    </div>
  );
}

export function AdminAnalyticsPanel({
  currentUser,
  overview,
  analytics,
  users = [],
  pets = [],
  applications = [],
  moderationReports = [],
  moderationPosts = [],
  loading,
  onRefresh,
  onToggleUserRole,
  onUpdatePetStatus,
  onToggleReportStatus,
  onDeleteReport,
  onDeletePost,
  onOpenAdoptionsTab,
}) {
  const [subTab, setSubTab] = useState('analytics');
  const [userSearch, setUserSearch] = useState('');

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.location || '').toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Users', overview?.totalUsers ?? 0],
      ['Total Pets', overview?.totalPets ?? 0],
      ['Available Pets', overview?.availablePets ?? 0],
      ['Adopted Pets', overview?.adoptedPets ?? 0],
      ['Total Applications', overview?.totalApplications ?? applications.length],
      ['Pending Applications', overview?.pendingApplications ?? 0],
      ['Approved Applications', overview?.approvedApplications ?? 0],
      ['Active Lost & Found', overview?.activeLostFound ?? 0],
      ['Reunited Lost & Found', overview?.reunitedLostFound ?? 0],
      ['Community Posts', overview?.communityPosts ?? 0],
      ['Adoption Rate (%)', analytics?.summary?.adoptionRate ?? 0],
      ['Reunion Rate (%)', analytics?.summary?.reunionRate ?? 0],
      ['Vaccinated Pets (%)', analytics?.healthCompliance?.vaccinatedPct ?? 0],
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `petverse-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !overview) {
    return (
      <div className="flex items-center gap-2 rounded-3xl border border-[#eee8f8] bg-white p-10 text-sm font-bold text-[#7554bd]">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading platform analytics from MongoDB...
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const health = analytics?.healthCompliance || {};
  const funnel = analytics?.adoptionFunnel || [];
  const maxFunnel = Math.max(1, ...funnel.map((f) => f.count));

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#efe7ff] px-3 py-1 text-[11px] font-extrabold text-[#6c4aa9] uppercase">
              <Shield className="h-3.5 w-3.5" />
              Stage 9 Admin Command Center
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-[#392c59]">
              Platform Analytics & Moderation 🛡️
            </h2>
            <p className="text-sm text-[#827992]">
              Real-time MongoDB aggregations across adoptions, health compliance, alerts, and users.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dcc8fa] bg-white px-4 py-2 text-xs font-bold text-[#6c4aa9] hover:bg-[#faf7ff]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-4 py-2 text-xs font-bold text-white shadow-sm"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
          </div>
        </div>

        {/* Sub-Navigation Pills */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#f0e8fc] pt-4">
          {[
            { id: 'analytics', label: 'Analytics & Charts', icon: BarChart3 },
            { id: 'users', label: `Users (${users.length})`, icon: Users },
            { id: 'pets', label: `Pets (${pets.length})`, icon: PawPrint },
            { id: 'alerts', label: `Lost & Found (${moderationReports.length})`, icon: AlertTriangle },
            { id: 'community', label: `Community (${moderationPosts.length})`, icon: Activity },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                  subTab === tab.id
                    ? 'bg-[#7554c8] text-white shadow-xs'
                    : 'bg-[#f4edff] text-[#6d53a1] hover:bg-[#e8dbfd]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {subTab === 'analytics' && (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Users', val: overview?.totalUsers ?? 0, sub: 'Registered' },
              { label: 'Total Pets', val: overview?.totalPets ?? 0, sub: `${overview?.availablePets ?? 0} available` },
              { label: 'Adoption Rate', val: `${summary.adoptionRate ?? 0}%`, sub: `${overview?.adoptedPets ?? 0} adopted` },
              { label: 'Pending Apps', val: overview?.pendingApplications ?? 0, sub: `${summary.approvalRate ?? 0}% approved` },
              { label: 'Reunion Rate', val: `${summary.reunionRate ?? 0}%`, sub: `${overview?.activeLostFound ?? 0} active alerts` },
              { label: 'Community', val: overview?.communityPosts ?? 0, sub: `${summary.communityEngagement ?? 0} interactions` },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-[#eee8f8] bg-white p-4 shadow-2xs"
              >
                <p className="text-[11px] font-bold text-[#8475a3] uppercase">{kpi.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-[#56338f]">{kpi.val}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-[#9587b3]">{kpi.sub}</p>
              </div>
            ))}
          </div>

          {/* Charts Row 1: Species Donut + Monthly Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm lg:col-span-5">
              <h3 className="text-base font-extrabold text-[#392c59]">Pets by Species</h3>
              <p className="mb-4 text-xs text-[#827992]">Live MongoDB inventory breakdown</p>
              <SpeciesDonutChart categories={analytics?.categories || []} />
            </section>

            <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm lg:col-span-7">
              <h3 className="text-base font-extrabold text-[#392c59]">6-Month Platform Growth</h3>
              <p className="text-xs text-[#827992]">Listings, adoption requests, and community posts</p>
              <MonthlyTrendChart series={analytics?.monthlyTrend || []} />
            </section>
          </div>

          {/* Charts Row 2: Adoption Funnel + Health Compliance */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-[#392c59]">Adoption Pipeline Funnel</h3>
                  <p className="text-xs text-[#827992]">Applications across every review stage</p>
                </div>
                {onOpenAdoptionsTab && (
                  <button
                    type="button"
                    onClick={onOpenAdoptionsTab}
                    className="cursor-pointer rounded-full bg-[#f4edff] px-3 py-1 text-xs font-bold text-[#6c4aa9]"
                  >
                    Review Queue →
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-3">
                {funnel.map((item) => (
                  <div key={item.stage}>
                    <div className="mb-1 flex justify-between text-xs font-bold text-[#4a3970]">
                      <span>{item.stage}</span>
                      <span>{item.count}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-[#f3ecff]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] transition-all"
                        style={{ width: `${Math.round((item.count / maxFunnel) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm lg:col-span-5">
              <h3 className="text-base font-extrabold text-[#392c59]">Health Passport Compliance</h3>
              <p className="text-xs text-[#827992]">Verification rates across listed pets</p>

              <div className="mt-4 space-y-3.5">
                {[
                  { label: 'Vaccinated', pct: health.vaccinatedPct ?? 0, color: 'bg-emerald-500' },
                  { label: 'Spayed / Neutered', pct: health.spayedPct ?? 0, color: 'bg-[#8f68d2]' },
                  { label: 'Microchipped', pct: health.microchippedPct ?? 0, color: 'bg-indigo-500' },
                  { label: 'Vet Logs Recorded', pct: health.vetLogPct ?? 0, color: 'bg-amber-500' },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="mb-1 flex justify-between text-xs font-bold text-[#4a3970]">
                      <span>{bar.label}</span>
                      <span>{bar.pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#f3ecff]">
                      <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${bar.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Row 3: Top Neighborhoods & Recent Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm lg:col-span-5">
              <h3 className="text-base font-extrabold text-[#392c59]">Top Active Neighborhoods</h3>
              <div className="mt-3 space-y-2.5">
                {(analytics?.topLocations || []).map((loc, idx) => (
                  <div
                    key={loc.name}
                    className="flex items-center justify-between rounded-2xl bg-[#faf7ff] px-3.5 py-2.5 text-xs"
                  >
                    <span className="flex items-center gap-2 font-bold text-[#4a3970]">
                      <MapPin className="h-3.5 w-3.5 text-[#8f68d2]" />
                      {idx + 1}. {loc.name}
                    </span>
                    <span className="rounded-full bg-[#efe7ff] px-2.5 py-0.5 font-bold text-[#6c4aa9]">
                      {loc.count} records
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm lg:col-span-7">
              <h3 className="text-base font-extrabold text-[#392c59]">Recent Platform Activity</h3>
              <div className="mt-3 space-y-2">
                {(analytics?.recentActivity || []).map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-[#faf7ff] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="mr-2 rounded-full bg-[#efe7ff] px-2 py-0.5 text-[10px] font-bold text-[#6c4aa9]">
                        {act.kind}
                      </span>
                      <span className="font-bold text-[#392c59]">{act.title}</span>
                    </div>
                    <span className="shrink-0 font-semibold text-[#7554bd]">{act.status}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {subTab === 'users' && (
        <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-extrabold text-[#392c59]">User Management</h3>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#9a86bb]" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users..."
                className="w-full rounded-full border border-[#e5d9f4] bg-[#fcfaff] py-2 pr-4 pl-9 text-xs outline-none focus:border-[#9565d8]"
              />
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#efe7fc] text-[#8475a3] uppercase">
                  <th className="py-2.5 pr-4">Username</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Location</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="border-b border-[#f6f0ff]">
                    <td className="py-3 pr-4 font-bold text-[#392c59]">{u.username}</td>
                    <td className="py-3 pr-4 text-[#6f6488]">{u.email}</td>
                    <td className="py-3 pr-4 text-[#7c7193]">{u.location || 'Bengaluru'}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                          u.role === 'admin'
                            ? 'bg-[#efe7ff] text-[#6c4aa9]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3">
                      {u.id !== currentUser.id ? (
                        <button
                          type="button"
                          onClick={() => onToggleUserRole(u)}
                          className="cursor-pointer rounded-full bg-[#f4edff] px-3 py-1 font-bold text-[#6c4aa9] hover:bg-[#e5d6fc]"
                        >
                          Make {u.role === 'admin' ? 'User' : 'Admin'}
                        </button>
                      ) : (
                        <span className="text-[#998eb3]">Current Admin</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === 'pets' && (
        <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-extrabold text-[#392c59]">Pet Inventory Moderation</h3>
          <div className="mt-4 space-y-2.5">
            {pets.map((pet) => (
              <div
                key={pet._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#efe7fc] bg-[#fcfaff] p-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={pet.image}
                    alt={pet.name}
                    className="h-11 w-11 rounded-xl object-cover"
                  />
                  <div>
                    <p className="font-extrabold text-[#392c59]">
                      {pet.name}{' '}
                      <span className="font-semibold text-[#8475a3]">· {pet.breed}</span>
                    </p>
                    <p className="text-[#7c7193]">
                      {pet.location} · Listed by {pet.ownerUsername || 'Shelter'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {['Available', 'Pending', 'Adopted'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdatePetStatus(pet._id, st)}
                      className={`cursor-pointer rounded-full px-3 py-1 font-bold ${
                        pet.status === st
                          ? 'bg-[#7554c8] text-white'
                          : 'bg-white text-[#6d53a1] hover:bg-[#efe7ff]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {subTab === 'alerts' && (
        <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-extrabold text-[#392c59]">Lost & Found Moderation</h3>
          <div className="mt-4 space-y-2.5">
            {moderationReports.map((rep) => (
              <div
                key={rep._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#efe7fc] bg-[#fcfaff] p-3.5 text-xs"
              >
                <div>
                  <span
                    className={`mr-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      rep.reportType === 'Lost'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {rep.reportType}
                  </span>
                  <span className="font-extrabold text-[#392c59]">{rep.petName}</span>
                  <span className="ml-2 text-[#7c7193]">{rep.location}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleReportStatus(rep)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {rep.status === 'Active' ? 'Mark Reunited' : 'Reopen'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReport(rep._id)}
                    className="cursor-pointer rounded-full bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {subTab === 'community' && (
        <section className="rounded-3xl border border-[#eee8f8] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-extrabold text-[#392c59]">Community Feed Moderation</h3>
          <div className="mt-4 space-y-2.5">
            {moderationPosts.map((post) => (
              <div
                key={post._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#efe7fc] bg-[#fcfaff] p-3.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#56338f]">
                    @{post.authorUsername}{' '}
                    <span className="ml-1 rounded-full bg-[#efe7ff] px-2 py-0.5 text-[10px] text-[#6c4aa9]">
                      {post.petTag}
                    </span>
                  </p>
                  <p className="mt-0.5 truncate text-[#4b3e68]">{post.caption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeletePost(post._id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 font-bold text-rose-600 hover:bg-rose-100"
                >
                  <Heart className="h-3 w-3" /> {post.likes?.length || 0} ·
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

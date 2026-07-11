import React, { useEffect, useState } from 'react';
import { employeesApi } from '../api/employees';

// ── Stat card ──────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color, trend, loading }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">{label}</p>
        {loading
          ? <div className="h-8 w-12 bg-gray-100 rounded animate-pulse mt-1" />
          : <p className="text-2xl font-bold text-gray-900 mt-0.5">{value ?? '—'}</p>}
        {!loading && sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      {!loading && trend != null && (
        <span className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${
          trend >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
        }`}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    employeesApi.stats()
      .then(res  => { if (!cancelled) setStats(res.data); })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, []);

  // Derive values — safe defaults when still loading
  const totalEmps    = stats?.totalEmployees           ?? 0;
  const activeEmps   = stats?.activeEmployees          ?? 0;
  const inactiveEmps = stats?.inactiveEmployees        ?? 0;
  const activePct    = stats?.activeEmployeePercentage ?? 0;
  const totalDepts   = stats?.totalDepartments         ?? 0;
  const activeDepts  = stats?.activeDepartments        ?? 0;
  const totalDesigs  = stats?.totalDesignations        ?? 0;
  const totalRoles   = stats?.totalRoles               ?? 0;
  const activeRoles  = stats?.activeRoles              ?? 0;

  return (
    <div className="p-4 lg:p-6 space-y-6">

      {/* Page title */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-0.5">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" strokeWidth="2"/>
            <path strokeWidth="2" strokeLinecap="round" d="M12 8v4M12 16h.01"/>
          </svg>
          Failed to load dashboard: {error}
        </div>
      )}

      {/* ── 5 Stat cards — 2 cols on sm, 3 on lg, 5 on xl ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">

        {/* 1. Total Employees */}
        <StatCard
          loading={loading}
          label="Total Employees"
          value={totalEmps}
          sub={`${activeEmps} active · ${inactiveEmps} inactive`}
          trend={12}
          color="bg-blue-100"
          icon={
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="2" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4" strokeWidth="2"/>
              <path strokeWidth="2" d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          }
        />

        {/* 2. Departments */}
        <StatCard
          loading={loading}
          label="Departments"
          value={totalDepts}
          sub={`${activeDepts} active`}
          trend={5}
          color="bg-purple-100"
          icon={
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                d="M3 21h18M3 7l9-4 9 4M4 7v14M20 7v14M9 21V9h6v12"/>
            </svg>
          }
        />

        {/* 3. Designations */}
        <StatCard
          loading={loading}
          label="Designations"
          value={totalDesigs}
          color="bg-orange-100"
          icon={
            <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="2" d="M12 2l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z"/>
              <rect x="4" y="14" width="16" height="8" rx="2" strokeWidth="2"/>
            </svg>
          }
        />

        {/* 4. Roles */}
        <StatCard
          loading={loading}
          label="Roles"
          value={totalRoles}
          sub={`${activeRoles} active`}
          color="bg-indigo-100"
          icon={
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
          }
        />

        {/* 5. Active Employees */}
        <StatCard
          loading={loading}
          label="Active Employees"
          value={activeEmps}
          sub={`${activePct}% of total workforce`}
          trend={8}
          color="bg-green-100"
          icon={
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="2" strokeLinecap="round" d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                points="22 4 12 14.01 9 11.01"/>
            </svg>
          }
        />
      </div>
    </div>
  );
}

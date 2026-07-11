import React, { useState, useEffect, useCallback } from 'react';
import { reportsApi } from '../api/reports';

const ROWS_PER_PAGE = 10;

const ACTION_STYLES = {
  LOGIN:        { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Login'        },
  LOGOUT:       { bg: 'bg-blue-100',   text: 'text-blue-700',   label: 'Logout'       },
  LOGIN_FAILED: { bg: 'bg-red-100',    text: 'text-red-600',    label: 'Login Failed' },
};

function ActionBadge({ action }) {
  const s = ACTION_STYLES[action] ?? { bg: 'bg-gray-100', text: 'text-gray-600', label: action };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      {s.label}
    </span>
  );
}

function formatDt(dt) {
  if (!dt) return '—';
  return new Date(dt).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: true,
  });
}

export default function ReportsPage() {
  const [logs,        setLogs]        = useState([]);
  const [total,       setTotal]       = useState(0);
  const [page,        setPage]        = useState(1);
  const [loading,     setLoading]     = useState(true);
  const [exporting,   setExporting]   = useState(false);
  const [error,       setError]       = useState('');

  // Filters
  const [email,       setEmail]       = useState('');
  const [action,      setAction]      = useState('');
  const [dateFrom,    setDateFrom]    = useState('');
  const [dateTo,      setDateTo]      = useState('');
  const [showFilter,  setShowFilter]  = useState(false);

  // Build API params from filter state
  const buildParams = useCallback(() => {
    const params = { page: page - 1, size: ROWS_PER_PAGE };
    if (email)    params.email  = email.trim();
    if (action)   params.action = action;
    if (dateFrom) params.from   = dateFrom + 'T00:00:00';
    if (dateTo)   params.to     = dateTo   + 'T23:59:59';
    return params;
  }, [page, email, action, dateFrom, dateTo]);

  const fetchLogs = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await reportsApi.list(buildParams());
      setLogs(res.data ?? []);
      setTotal(res.page?.totalElements ?? 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const params = {};
      if (email)    params.email  = email.trim();
      if (action)   params.action = action;
      if (dateFrom) params.from   = dateFrom + 'T00:00:00';
      if (dateTo)   params.to     = dateTo   + 'T23:59:59';

      const blob = await reportsApi.exportPdf(params);
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `audit-report-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('PDF export failed: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  const clearFilters = () => {
    setEmail(''); setAction(''); setDateFrom(''); setDateTo('');
    setPage(1); setShowFilter(false);
  };

  const activeFilters = [email, action, dateFrom, dateTo].filter(Boolean).length;
  const totalPages    = Math.max(1, Math.ceil(total / ROWS_PER_PAGE));

  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 4)              return [1, 2, 3, 4, 5, '...', totalPages];
    if (page >= totalPages - 3) return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', page - 1, page, page + 1, '...', totalPages];
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">

      {/* Page header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                d="M9 17v-2m3 2v-4m3 4v-6M4 21h16a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1z"/>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Audit Reports</h1>
            <p className="text-xs text-gray-400">
              <span className="hover:text-blue-600 cursor-pointer">Home</span>
              {' / '}
              <span className="text-gray-600">Reports</span>
            </p>
          </div>
        </div>

        {/* Export PDF button */}
        <button
          onClick={handleExportPdf}
          disabled={exporting}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition"
        >
          {exporting ? (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="2" strokeLinecap="round"
                d="M12 10v6m0 0l-3-3m3 3l3-3M3 17a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-2"/>
            </svg>
          )}
          {exporting ? 'Generating…' : 'Export PDF'}
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" strokeWidth="2"/>
            <path strokeWidth="2" strokeLinecap="round" d="M12 8v4M12 16h.01"/>
          </svg>
          {error}
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 items-center w-full sm:w-auto">

            {/* Email search */}
            <div className="relative flex-1 sm:max-w-xs">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" strokeWidth="2"/>
                <path strokeWidth="2" strokeLinecap="round" d="M21 21l-4.35-4.35"/>
              </svg>
              <input
                type="text"
                placeholder="Search by email…"
                value={email}
                onChange={e => { setEmail(e.target.value); setPage(1); }}
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Filter dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowFilter(v => !v)}
                className={`flex items-center gap-2 px-3 py-2.5 text-sm border rounded-lg font-medium transition
                  ${showFilter || activeFilters > 0
                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeWidth="2" strokeLinecap="round" d="M3 6h18M7 12h10M11 18h2"/>
                </svg>
                Filter
                {activeFilters > 0 && (
                  <span className="w-4 h-4 bg-blue-600 text-white text-[10px] rounded-full flex items-center justify-center">
                    {activeFilters}
                  </span>
                )}
              </button>

              {showFilter && (
                <div className="absolute top-full mt-2 left-0 bg-white border border-gray-200 rounded-xl shadow-lg z-20 p-4 w-72 space-y-3">
                  {/* Action */}
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Action</label>
                    <select
                      value={action}
                      onChange={e => { setAction(e.target.value); setPage(1); }}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="">All Actions</option>
                      <option value="LOGIN">Login</option>
                      <option value="LOGOUT">Logout</option>
                      <option value="LOGIN_FAILED">Login Failed</option>
                    </select>
                  </div>

                  {/* Date range */}
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">From Date</label>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={e => { setDateFrom(e.target.value); setPage(1); }}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">To Date</label>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={e => { setDateTo(e.target.value); setPage(1); }}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {activeFilters > 0 && (
                    <button
                      onClick={clearFilters}
                      className="text-xs text-red-500 hover:text-red-700 font-medium"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Record count */}
          <p className="text-xs text-gray-400 whitespace-nowrap">
            {total} record{total !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-16">#</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Date & Time</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">IP Address</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden xl:table-cell">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-3 bg-gray-100 rounded animate-pulse" style={{ width: `${60 + j * 10}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-14 text-center text-gray-400">
                    <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeWidth="1.5" strokeLinecap="round"
                        d="M9 17v-2m3 2v-4m3 4v-6M4 21h16a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1z"/>
                    </svg>
                    No audit records found
                  </td>
                </tr>
              ) : (
                logs.map((log, idx) => (
                  <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-gray-400 text-xs font-mono">
                      {(page - 1) * ROWS_PER_PAGE + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold flex-shrink-0">
                          {(log.email?.[0] ?? '?').toUpperCase()}
                        </div>
                        <span className="text-gray-700 font-medium text-xs">{log.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <ActionBadge action={log.action} />
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs hidden md:table-cell whitespace-nowrap">
                      {formatDt(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell font-mono">
                      {log.ipAddress || '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs hidden xl:table-cell max-w-xs truncate">
                      {log.detail || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-gray-100 gap-3">
          <p className="text-xs text-gray-500">
            Showing {total === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1} to{' '}
            {Math.min(page * ROWS_PER_PAGE, total)} of {total} entries
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeWidth="2.5" strokeLinecap="round" d="M15 18l-6-6 6-6"/>
              </svg>
            </button>

            {getPages().map((p, i) =>
              p === '...'
                ? <span key={`d${i}`} className="w-7 h-7 flex items-center justify-center text-xs text-gray-400">…</span>
                : (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-7 h-7 flex items-center justify-center rounded border text-xs font-medium transition
                      ${page === p
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  >{p}</button>
                )
            )}

            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeWidth="2.5" strokeLinecap="round" d="M9 18l6-6-6-6"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

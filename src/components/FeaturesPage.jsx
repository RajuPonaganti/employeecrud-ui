import React, { useState, useEffect, useCallback } from 'react';
import { featuresApi } from '../api/features';

const ROWS_PER_PAGE = 5;
const MODULES = ['CORE', 'MASTER', 'REPORTS', 'SETTINGS'];

const statusLabel = s => s === 'ACTIVE' ? 'Active' : 'Inactive';
const moduleColors = {
  CORE:     'bg-blue-100 text-blue-700',
  MASTER:   'bg-purple-100 text-purple-700',
  REPORTS:  'bg-orange-100 text-orange-700',
  SETTINGS: 'bg-gray-100 text-gray-600',
};

const emptyForm = { code: '', name: '', module: '', description: '', status: 'ACTIVE' };

export default function FeaturesPage() {
  const [rows,         setRows]         = useState([]);
  const [total,        setTotal]        = useState(0);
  const [search,       setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterModule, setFilterModule] = useState('');
  const [showFilter,   setShowFilter]   = useState(false);
  const [sortDir,      setSortDir]      = useState('asc');
  const [page,         setPage]         = useState(1);
  const [loading,      setLoading]      = useState(true);
  const [saving,       setSaving]       = useState(false);
  const [error,        setError]        = useState('');
  const [showModal,    setShowModal]    = useState(false);
  const [editRow,      setEditRow]      = useState(null);
  const [deleteConfirm,setDeleteConfirm]= useState(null);
  const [viewRow,      setViewRow]      = useState(null);
  const [form,         setForm]         = useState(emptyForm);
  const [formErrors,   setFormErrors]   = useState({});
  const [formApiError, setFormApiError] = useState('');

  const fetchRows = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const params = {
        page: page - 1, size: ROWS_PER_PAGE, sortBy: 'module', sortDir,
        ...(search       ? { search }                      : {}),
        ...(filterStatus ? { status: filterStatus }        : {}),
        ...(filterModule ? { module: filterModule }        : {}),
      };
      const res = await featuresApi.list(params);
      setRows(res.data ?? []);
      setTotal(res.page?.totalElements ?? res.data?.length ?? 0);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [page, search, filterStatus, filterModule, sortDir]);

  useEffect(() => { fetchRows(); }, [fetchRows]);

  const openAdd = () => {
    setEditRow(null); setForm(emptyForm); setFormErrors({}); setFormApiError('');
    setShowModal(true);
  };
  const openEdit = row => {
    setEditRow(row);
    setForm({ code: row.code, name: row.name, module: row.module || '',
              description: row.description || '', status: row.status });
    setFormErrors({}); setFormApiError(''); setShowModal(true);
  };

  const validate = () => {
    const e = {};
    if (!form.code.trim())   e.code   = 'Code is required (e.g. EMPLOYEES)';
    else if (!/^[A-Z0-9_]+$/.test(form.code)) e.code = 'Uppercase letters, digits, underscores only';
    if (!form.name.trim())   e.name   = 'Name is required';
    if (!form.status)        e.status = 'Status is required';
    return e;
  };

  const handleSave = async () => {
    const e = validate();
    if (Object.keys(e).length) { setFormErrors(e); return; }
    setSaving(true);
    try {
      const payload = { code: form.code.trim().toUpperCase(), name: form.name.trim(),
                        module: form.module || null, description: form.description || null,
                        status: form.status };
      if (editRow) await featuresApi.update(editRow.id, payload);
      else         await featuresApi.create(payload);
      setShowModal(false);
      fetchRows();
    } catch (err) { setFormApiError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    try {
      await featuresApi.delete(id);
      setDeleteConfirm(null);
      if (rows.length === 1 && page > 1) setPage(p => p - 1);
      else fetchRows();
    } catch (err) { setError(err.message); setDeleteConfirm(null); }
  };

  const totalPages = Math.max(1, Math.ceil(total / ROWS_PER_PAGE));
  const activeFilters = (filterStatus ? 1 : 0) + (filterModule ? 1 : 0);
  const fc = f => `w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2
    focus:ring-blue-500 transition ${formErrors[f] ? 'border-red-400' : 'border-gray-300'}`;

  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 4) return [1,2,3,4,5,'...',totalPages];
    if (page >= totalPages-3) return [1,'...',totalPages-4,totalPages-3,totalPages-2,totalPages-1,totalPages];
    return [1,'...',page-1,page,page+1,'...',totalPages];
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeWidth="2" strokeLinecap="round"
              d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/>
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Feature Management</h1>
          <p className="text-xs text-gray-400">
            <span className="hover:text-blue-600 cursor-pointer">Home</span>
            {' / '}<span className="text-gray-600">Features</span>
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}
      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 items-center w-full sm:w-auto">
            <div className="relative flex-1 sm:max-w-xs">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" strokeWidth="2"/><path strokeWidth="2" strokeLinecap="round" d="M21 21l-4.35-4.35"/>
              </svg>
              <input type="text" placeholder="Search by code or name…" value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="relative">
              <button onClick={() => setShowFilter(v => !v)}
                className={`flex items-center gap-2 px-3 py-2.5 text-sm border rounded-lg font-medium transition
                  ${showFilter || activeFilters > 0 ? 'border-blue-500 text-blue-600 bg-blue-50' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M3 6h18M7 12h10M11 18h2"/></svg>
                Filter {activeFilters > 0 && <span className="w-4 h-4 bg-blue-600 text-white text-[10px] rounded-full flex items-center justify-center">{activeFilters}</span>}
              </button>
              {showFilter && (
                <div className="absolute top-full mt-2 left-0 bg-white border border-gray-200 rounded-xl shadow-lg z-20 p-4 w-56 space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Module</label>
                    <select value={filterModule} onChange={e => { setFilterModule(e.target.value); setPage(1); }}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                      <option value="">All Modules</option>
                      {MODULES.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Status</label>
                    <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                      <option value="">All Status</option>
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </div>
                  {activeFilters > 0 && (
                    <button onClick={() => { setFilterStatus(''); setFilterModule(''); setPage(1); }}
                      className="text-xs text-red-500 hover:text-red-700 font-medium">Clear Filters</button>
                  )}
                </div>
              )}
            </div>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition whitespace-nowrap">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M12 5v14M5 12h14"/></svg>
            Add Feature
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-20">ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 select-none"
                  onClick={() => { setSortDir(d => d === 'asc' ? 'desc' : 'asc'); setPage(1); }}>
                  <span className="flex items-center gap-1">Name
                    <span className="inline-flex flex-col opacity-60">
                      <svg className={`w-2.5 h-2.5 -mb-0.5 ${sortDir==='asc'?'opacity-100':'opacity-30'}`} viewBox="0 0 8 5" fill="currentColor"><path d="M4 0L8 5H0z"/></svg>
                      <svg className={`w-2.5 h-2.5 ${sortDir==='desc'?'opacity-100':'opacity-30'}`} viewBox="0 0 8 5" fill="currentColor"><path d="M4 5L0 0h8z"/></svg>
                    </span>
                  </span>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Module</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Description</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(7)].map((_,j) => (
                    <td key={j} className="px-4 py-3"><div className="h-3 bg-gray-100 rounded animate-pulse"/></td>
                  ))}</tr>
                ))
              ) : rows.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">
                  <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeWidth="1.5" strokeLinecap="round" d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/>
                  </svg>No features found
                </td></tr>
              ) : rows.map(row => (
                <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">{row.id}</td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700 bg-blue-50/50">{row.code}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{row.name}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    {row.module
                      ? <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${moduleColors[row.module] || 'bg-gray-100 text-gray-600'}`}>{row.module}</span>
                      : <span className="text-gray-300 text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell max-w-xs truncate">{row.description || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {statusLabel(row.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setViewRow(row)} title="View" className="w-7 h-7 flex items-center justify-center rounded-lg border border-blue-200 text-blue-500 hover:bg-blue-50 transition">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3" strokeWidth="2"/></svg>
                      </button>
                      <button onClick={() => openEdit(row)} title="Edit" className="w-7 h-7 flex items-center justify-center rounded-lg border border-yellow-200 text-yellow-500 hover:bg-yellow-50 transition">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path strokeWidth="2" strokeLinecap="round" d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button onClick={() => setDeleteConfirm(row)} title="Delete" className="w-7 h-7 flex items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-gray-100 gap-3">
          <p className="text-xs text-gray-500">
            Showing {total === 0 ? 0 : (page-1)*ROWS_PER_PAGE+1} to {Math.min(page*ROWS_PER_PAGE, total)} of {total} entries
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
              className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2.5" strokeLinecap="round" d="M15 18l-6-6 6-6"/></svg>
            </button>
            {getPages().map((p,i) => p==='...'
              ? <span key={`d${i}`} className="w-7 h-7 flex items-center justify-center text-xs text-gray-400">…</span>
              : <button key={p} onClick={() => setPage(p)}
                  className={`w-7 h-7 flex items-center justify-center rounded border text-xs font-medium transition ${page===p?'bg-blue-600 text-white border-blue-600':'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{p}</button>
            )}
            <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}
              className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2.5" strokeLinecap="round" d="M9 18l6-6-6-6"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* View Modal */}
      {viewRow && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-800">View Feature</h2>
              <button onClick={() => setViewRow(null)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <div className="px-5 py-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-sm font-mono">
                  {viewRow.code?.slice(0, 3)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-base">{viewRow.name}</p>
                  {viewRow.module && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${moduleColors[viewRow.module] || 'bg-gray-100 text-gray-600'}`}>
                      {viewRow.module}
                    </span>
                  )}
                </div>
              </div>
              <table className="w-full text-sm"><tbody>
                {[['ID', viewRow.id], ['Code', viewRow.code], ['Name', viewRow.name],
                  ['Module', viewRow.module || '—'], ['Description', viewRow.description || '—'],
                  ['Status', statusLabel(viewRow.status)]].map(([l,v]) => (
                  <tr key={l} className="border-b border-gray-50 last:border-0">
                    <td className="py-2 pr-4 text-gray-500 font-medium w-28">{l}</td>
                    <td className="py-2 text-gray-400 text-xs">:</td>
                    <td className="py-2 pl-2 text-gray-700 break-words">{v}</td>
                  </tr>
                ))}
              </tbody></table>
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex justify-end">
              <button onClick={() => setViewRow(null)} className="px-6 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition font-medium">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Panel */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-start justify-end">
          <div className="bg-white h-full w-full max-w-sm shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-800">{editRow ? 'Edit Feature' : 'Add Feature'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {formApiError && <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-2">{formApiError}</div>}

              {/* Code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Code <span className="text-red-500">*</span></label>
                <input type="text" placeholder="e.g. EMPLOYEES" value={form.code}
                  onChange={e => { setForm(p=>({...p,code:e.target.value.toUpperCase()})); setFormErrors(p=>({...p,code:undefined})); }}
                  disabled={!!editRow}
                  className={`${fc('code')} ${editRow ? 'bg-gray-50 cursor-not-allowed' : ''} font-mono`} />
                {formErrors.code && <p className="text-xs text-red-500 mt-1">{formErrors.code}</p>}
                {!editRow && <p className="text-xs text-gray-400 mt-1">Auto-uppercased. Cannot be changed after creation.</p>}
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
                <input type="text" placeholder="e.g. Employee Management" value={form.name}
                  onChange={e => { setForm(p=>({...p,name:e.target.value})); setFormErrors(p=>({...p,name:undefined})); }}
                  className={fc('name')} />
                {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
              </div>

              {/* Module */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
                <select value={form.module} onChange={e => setForm(p=>({...p,module:e.target.value}))}
                  className={fc('module') + ' bg-white'}>
                  <option value="">No Module</option>
                  {MODULES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea placeholder="Optional description" value={form.description}
                  onChange={e => setForm(p=>({...p,description:e.target.value}))}
                  rows={3} className={fc('description') + ' resize-none'} />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status <span className="text-red-500">*</span></label>
                <select value={form.status} onChange={e => setForm(p=>({...p,status:e.target.value}))}
                  className={fc('status') + ' bg-white'}>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
                {formErrors.status && <p className="text-xs text-red-500 mt-1">{formErrors.status}</p>}
              </div>
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition font-medium">Cancel</button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-60 flex items-center justify-center gap-2">
                {saving && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>}
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-xs p-6">
            <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeWidth="2" strokeLinecap="round" d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              </svg>
            </div>
            <h3 className="text-base font-semibold text-gray-900 text-center mb-1">Delete Feature</h3>
            <p className="text-sm text-gray-500 text-center mb-5">
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>?<br/>
              <span className="text-xs text-orange-500">This may affect role permissions using this feature.</span>
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition font-medium">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} className="flex-1 py-2.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition font-medium">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

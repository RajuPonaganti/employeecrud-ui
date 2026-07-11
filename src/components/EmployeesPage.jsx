import React, { useState, useEffect, useCallback } from 'react';
import { employeesApi } from '../api/employees';
import { departmentsApi } from '../api/departments';
import { designationsApi } from '../api/designations';
import { rolesApi } from '../api/roles';
import ViewEmployeeModal from './ViewEmployeeModal';
import AddEmployeePanel from './AddEmployeePanel';

const ROWS_PER_PAGE = 5;

const AVATAR_BG = ['bg-blue-500','bg-pink-500','bg-green-500','bg-orange-500','bg-purple-500','bg-teal-500'];
const getAvatarBg = (name = '') => AVATAR_BG[name.charCodeAt(0) % AVATAR_BG.length];
const getInitials = (name = '') => name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || '?';

export default function EmployeesPage() {
  const [employees,        setEmployees]        = useState([]);
  const [total,            setTotal]            = useState(0);
  const [departments,      setDepartments]      = useState([]);
  const [designations,     setDesignations]     = useState([]);
  const [roles,            setRoles]            = useState([]);
  const [search,           setSearch]           = useState('');
  const [filterDept,       setFilterDept]       = useState('');
  const [filterDesig,      setFilterDesig]      = useState('');
  const [filterRole,       setFilterRole]       = useState('');
  const [filterStatus,     setFilterStatus]     = useState('');
  const [showFilter,       setShowFilter]       = useState(false);
  const [sortField,        setSortField]        = useState('name');
  const [sortDir,          setSortDir]          = useState('asc');
  const [page,             setPage]             = useState(1);
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState('');
  const [viewEmp,          setViewEmp]          = useState(null);
  const [showAdd,          setShowAdd]          = useState(false);
  const [editEmp,          setEditEmp]          = useState(null);
  const [deleteConfirm,    setDeleteConfirm]    = useState(null);

  // Load filter dropdowns once
  useEffect(() => {
    Promise.all([departmentsApi.listActive(), designationsApi.listActive(), rolesApi.listActive()])
      .then(([dRes, dgRes, rRes]) => {
        setDepartments(dRes.data  ?? []);
        setDesignations(dgRes.data ?? []);
        setRoles(rRes.data        ?? []);
      })
      .catch(() => {});
  }, []);

  const fetchEmployees = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const params = {
        page: page - 1, size: ROWS_PER_PAGE,
        sortBy: sortField, sortDir,
        ...(search       ? { search }                    : {}),
        ...(filterStatus ? { status: filterStatus }      : {}),
        ...(filterDept   ? { departmentId: filterDept }  : {}),
        ...(filterDesig  ? { designationId: filterDesig }: {}),
        ...(filterRole   ? { roleId: filterRole }        : {}),
      };
      const res = await employeesApi.list(params);
      setEmployees(res.data ?? []);
      setTotal(res.page?.totalElements ?? res.data?.length ?? 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, filterStatus, filterDept, filterDesig, filterRole, sortField, sortDir]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
    setPage(1);
  };

  const handleSave = async (data) => {
    if (editEmp) {
      await employeesApi.update(editEmp.id, data);
    } else {
      await employeesApi.create(data);
    }
    setShowAdd(false); setEditEmp(null);
    fetchEmployees();
  };

  const handleDelete = async (id) => {
    try {
      await employeesApi.delete(id);
      setDeleteConfirm(null);
      if (employees.length === 1 && page > 1) setPage(p => p - 1);
      else fetchEmployees();
    } catch (err) {
      setError(err.message); setDeleteConfirm(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / ROWS_PER_PAGE));
  const activeFilters = (filterDept ? 1 : 0) + (filterStatus ? 1 : 0) + (filterDesig ? 1 : 0) + (filterRole ? 1 : 0);

  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 4) return [1, 2, 3, 4, 5, '...', totalPages];
    if (page >= totalPages - 3) return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', page - 1, page, page + 1, '...', totalPages];
  };

  const SortIcon = ({ field }) => (
    <span className="inline-flex flex-col ml-1 opacity-60">
      <svg className={`w-2.5 h-2.5 -mb-0.5 ${sortField === field && sortDir === 'asc' ? 'opacity-100' : 'opacity-40'}`} viewBox="0 0 8 5" fill="currentColor"><path d="M4 0L8 5H0z"/></svg>
      <svg className={`w-2.5 h-2.5 ${sortField === field && sortDir === 'desc' ? 'opacity-100' : 'opacity-40'}`} viewBox="0 0 8 5" fill="currentColor"><path d="M4 5L0 0h8z"/></svg>
    </span>
  );

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeWidth="2" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4" strokeWidth="2"/>
            <path strokeWidth="2" d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Employee Management</h1>
          <p className="text-xs text-gray-400"><span className="hover:text-blue-600 cursor-pointer">Home</span> / <span className="text-gray-600">Employees</span></p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">{error}</div>
      )}

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 items-center w-full sm:w-auto">
            <div className="relative flex-1 sm:max-w-xs">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" strokeWidth="2"/><path strokeWidth="2" strokeLinecap="round" d="M21 21l-4.35-4.35"/></svg>
              <input type="text" placeholder="Search by name, email, phone..." value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            <div className="relative">
              <button onClick={() => setShowFilter(v => !v)}
                className={`flex items-center gap-2 px-3 py-2.5 text-sm border rounded-lg font-medium transition ${showFilter || activeFilters > 0 ? 'border-blue-500 text-blue-600 bg-blue-50' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M3 6h18M7 12h10M11 18h2"/></svg>
                Filter
                {activeFilters > 0 && <span className="w-4 h-4 bg-blue-600 text-white text-[10px] rounded-full flex items-center justify-center">{activeFilters}</span>}
              </button>

              {showFilter && (
                <div className="absolute top-full mt-2 left-0 bg-white border border-gray-200 rounded-xl shadow-lg z-20 p-4 w-64 space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Department</label>
                    <select value={filterDept} onChange={e => { setFilterDept(e.target.value); setPage(1); }}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                      <option value="">All Departments</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Designation</label>
                    <select value={filterDesig} onChange={e => { setFilterDesig(e.target.value); setPage(1); }}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                      <option value="">All Designations</option>
                      {designations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 mb-1 block">Role</label>
                    <select value={filterRole} onChange={e => { setFilterRole(e.target.value); setPage(1); }}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                      <option value="">All Roles</option>
                      {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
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
                    <button onClick={() => { setFilterDept(''); setFilterStatus(''); setFilterDesig(''); setFilterRole(''); setPage(1); }}
                      className="text-xs text-red-500 hover:text-red-700 font-medium">Clear Filters</button>
                  )}
                </div>
              )}
            </div>
          </div>

          <button onClick={() => { setEditEmp(null); setShowAdd(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition whitespace-nowrap">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M12 5v14M5 12h14"/></svg>
            Add Employee
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 select-none" onClick={() => handleSort('name')}>
                  <span className="flex items-center">Name <SortIcon field="name" /></span>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Email</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Phone</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Department</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Designation</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden xl:table-cell">Role</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(8)].map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-3 bg-gray-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : employees.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-400">
                  <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeWidth="1.5" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4" strokeWidth="1.5"/>
                  </svg>No employees found
                </td></tr>
              ) : employees.map(emp => (
                <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{emp.id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full ${getAvatarBg(emp.name)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                        {getInitials(emp.name)}
                      </div>
                      <span className="font-medium text-gray-900 whitespace-nowrap">{emp.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{emp.email}</td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{emp.phone}</td>
                  <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{emp.departmentName}</td>
                  <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{emp.designationName}</td>
                  <td className="px-4 py-3 hidden xl:table-cell">
                    {emp.roleName
                      ? <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">{emp.roleName}</span>
                      : <span className="text-gray-300 text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${emp.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {emp.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setViewEmp(emp)} title="View" className="w-7 h-7 flex items-center justify-center rounded-lg border border-blue-200 text-blue-500 hover:bg-blue-50 transition">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3" strokeWidth="2"/></svg>
                      </button>
                      <button onClick={() => { setEditEmp(emp); setShowAdd(true); }} title="Edit" className="w-7 h-7 flex items-center justify-center rounded-lg border border-yellow-200 text-yellow-500 hover:bg-yellow-50 transition">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path strokeWidth="2" strokeLinecap="round" d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button onClick={() => setDeleteConfirm(emp)} title="Delete" className="w-7 h-7 flex items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition">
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
            Showing {total === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1} to {Math.min(page * ROWS_PER_PAGE, total)} of {total} entries
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2.5" strokeLinecap="round" d="M15 18l-6-6 6-6"/></svg>
            </button>
            {getPages().map((p, i) =>
              p === '...' ? <span key={`d${i}`} className="w-7 h-7 flex items-center justify-center text-xs text-gray-400">…</span>
              : <button key={p} onClick={() => setPage(p)}
                  className={`w-7 h-7 flex items-center justify-center rounded border text-xs font-medium transition ${page === p ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{p}</button>
            )}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2.5" strokeLinecap="round" d="M9 18l6-6-6-6"/></svg>
            </button>
          </div>
        </div>
      </div>

      {viewEmp && <ViewEmployeeModal employee={viewEmp} onClose={() => setViewEmp(null)} />}
      {showAdd && <AddEmployeePanel
        onClose={() => { setShowAdd(false); setEditEmp(null); }}
        onSave={handleSave}
        editEmployee={editEmp}
        departments={departments}
        designations={designations}
        roles={roles}
      />}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-xs p-6">
            <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" strokeLinecap="round" d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
            </div>
            <h3 className="text-base font-semibold text-gray-900 text-center mb-1">Delete Employee</h3>
            <p className="text-sm text-gray-500 text-center mb-5">Are you sure you want to delete <strong>{deleteConfirm.name}</strong>?</p>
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

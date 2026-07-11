import React, { useState } from 'react';

const emptyForm = {
  name: '', email: '', password: '', phone: '',
  departmentId: '', designationId: '', roleId: '',
  dateOfJoining: '', status: 'ACTIVE', address: '',
};

export default function AddEmployeePanel({
  onClose, onSave, editEmployee,
  departments = [], designations = [], roles = [],
}) {
  const [form, setForm] = useState(
    editEmployee ? {
      name:          editEmployee.name,
      email:         editEmployee.email,
      password:      '',
      phone:         editEmployee.phone        || '',
      departmentId:  String(editEmployee.departmentId),
      designationId: String(editEmployee.designationId),
      roleId:        editEmployee.roleId ? String(editEmployee.roleId) : '',
      dateOfJoining: editEmployee.dateOfJoining || '',
      status:        editEmployee.status,
      address:       editEmployee.address       || '',
    } : emptyForm
  );
  const [errors,   setErrors]   = useState({});
  const [saving,   setSaving]   = useState(false);
  const [apiError, setApiError] = useState('');

  const validate = () => {
    const e = {};
    if (!form.name.trim())          e.name          = 'Full name is required';
    if (!form.email.trim())         e.email         = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!editEmployee && !form.password.trim()) e.password = 'Password is required for new employees';
    if (form.password && form.password.length < 6) e.password = 'Minimum 6 characters';
    if (!form.phone.trim())         e.phone         = 'Phone is required';
    if (!form.departmentId)         e.departmentId  = 'Select a department';
    if (!form.designationId)        e.designationId = 'Select a designation';
    if (!form.dateOfJoining)        e.dateOfJoining = 'Date of joining is required';
    if (!form.status)               e.status        = 'Select a status';
    return e;
  };

  const handleChange = (field, value) => {
    setForm(p => ({ ...p, [field]: value }));
    setErrors(p => ({ ...p, [field]: undefined }));
    setApiError('');
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      const payload = {
        name:          form.name.trim(),
        email:         form.email.trim().toLowerCase(),
        phone:         form.phone,
        departmentId:  Number(form.departmentId),
        designationId: Number(form.designationId),
        roleId:        form.roleId ? Number(form.roleId) : null,
        dateOfJoining: form.dateOfJoining,
        status:        form.status,
        address:       form.address,
        ...(form.password ? { password: form.password } : {}),
      };
      await onSave(payload);
    } catch (err) {
      setApiError(err.message || 'Failed to save employee');
    } finally {
      setSaving(false);
    }
  };

  const Field = ({ label, required, error, children }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}{required && <span className="text-red-500"> *</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );

  const ic = (field) =>
    `w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
      errors[field] ? 'border-red-400' : 'border-gray-300'
    }`;

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-start justify-end">
      <div className="bg-white h-full w-full max-w-sm shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">
            {editEmployee ? 'Edit Employee' : 'Add Employee'}
          </h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="2" strokeLinecap="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {apiError && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-2">
              {apiError}
            </div>
          )}

          <Field label="Full Name" required error={errors.name}>
            <input type="text" placeholder="Enter full name" value={form.name}
              onChange={e => handleChange('name', e.target.value)} className={ic('name')} />
          </Field>

          <Field label="Email" required error={errors.email}>
            <input type="email" placeholder="Enter email address" value={form.email}
              onChange={e => handleChange('email', e.target.value)} className={ic('email')} />
          </Field>

          <Field
            label={editEmployee ? 'New Password (leave blank to keep)' : 'Password'}
            required={!editEmployee} error={errors.password}>
            <input type="password"
              placeholder={editEmployee ? 'Leave blank to keep current' : 'Min 6 characters'}
              value={form.password}
              onChange={e => handleChange('password', e.target.value)} className={ic('password')} />
          </Field>

          <Field label="Phone" required error={errors.phone}>
            <input type="tel" placeholder="Enter phone number" value={form.phone}
              onChange={e => handleChange('phone', e.target.value)} className={ic('phone')} />
          </Field>

          <Field label="Department" required error={errors.departmentId}>
            <select value={form.departmentId}
              onChange={e => handleChange('departmentId', e.target.value)}
              className={ic('departmentId') + ' bg-white'}>
              <option value="">Select department</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>

          <Field label="Designation" required error={errors.designationId}>
            <select value={form.designationId}
              onChange={e => handleChange('designationId', e.target.value)}
              className={ic('designationId') + ' bg-white'}>
              <option value="">Select designation</option>
              {designations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>

          {/* Role — optional */}
          <Field label="Role" error={errors.roleId}>
            <select value={form.roleId}
              onChange={e => handleChange('roleId', e.target.value)}
              className={ic('roleId') + ' bg-white'}>
              <option value="">No Role</option>
              {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </Field>

          <Field label="Date of Joining" required error={errors.dateOfJoining}>
            <input type="date" value={form.dateOfJoining}
              onChange={e => handleChange('dateOfJoining', e.target.value)}
              className={ic('dateOfJoining')} />
          </Field>

          <Field label="Status" required error={errors.status}>
            <select value={form.status}
              onChange={e => handleChange('status', e.target.value)}
              className={ic('status') + ' bg-white'}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </Field>

          <Field label="Address" error={errors.address}>
            <textarea placeholder="Enter address" value={form.address}
              onChange={e => handleChange('address', e.target.value)}
              rows={3} className={ic('address') + ' resize-none'} />
          </Field>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition font-medium">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving}
            className="flex-1 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-60 flex items-center justify-center gap-2">
            {saving && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            )}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

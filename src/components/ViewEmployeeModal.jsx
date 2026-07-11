import React from 'react';

const AVATAR_BG  = ['bg-blue-500','bg-pink-500','bg-green-500','bg-orange-500','bg-purple-500','bg-teal-500'];
const getAvatarBg = (name = '') => AVATAR_BG[name.charCodeAt(0) % AVATAR_BG.length];
const getInitials = (name = '') => name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || '?';

export default function ViewEmployeeModal({ employee, onClose }) {
  if (!employee) return null;

  const statusLabel = s => s === 'ACTIVE' ? 'Active' : 'Inactive';

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">View Employee</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeWidth="2" strokeLinecap="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Profile */}
        <div className="flex flex-col items-center pt-6 pb-3 px-5">
          <div className={`w-16 h-16 rounded-full ${getAvatarBg(employee.name)} flex items-center justify-center text-white text-xl font-bold mb-3`}>
            {getInitials(employee.name)}
          </div>
          <h3 className="text-base font-semibold text-gray-900">{employee.name}</h3>
          <p className="text-sm text-blue-600 font-medium">{employee.designationName}</p>
          {employee.roleName && (
            <span className="mt-1 text-xs px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">
              {employee.roleName}
            </span>
          )}
          <span className={`mt-2 text-xs px-3 py-0.5 rounded-full font-medium ${
            employee.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
          }`}>
            {statusLabel(employee.status)}
          </span>
        </div>

        {/* Details */}
        <div className="px-5 pb-2">
          <table className="w-full text-sm">
            <tbody>
              {[
                ['Employee ID',    employee.id],
                ['Email',          employee.email],
                ['Phone',          employee.phone         || '—'],
                ['Department',     employee.departmentName],
                ['Designation',    employee.designationName],
                ['Role',           employee.roleName      || '—'],
                ['Date of Joining',employee.dateOfJoining || '—'],
                ['Address',        employee.address       || '—'],
              ].map(([label, value]) => (
                <tr key={label} className="border-b border-gray-50 last:border-0">
                  <td className="py-2 pr-4 text-gray-500 font-medium whitespace-nowrap w-36">{label}</td>
                  <td className="py-1 text-gray-400 text-xs">:</td>
                  <td className="py-2 pl-2 text-gray-700 break-words">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 flex justify-end">
          <button onClick={onClose}
            className="px-6 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition font-medium">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import CrudPage from './CrudPage';
import { rolesApi } from '../api/roles';

const icon = (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

export default function RolesPage() {
  return (
    <CrudPage
      title="Role Management"
      breadcrumb="Roles"
      addLabel="Add Role"
      fieldLabel="Role Name"
      icon={icon}
      api={rolesApi}
    />
  );
}

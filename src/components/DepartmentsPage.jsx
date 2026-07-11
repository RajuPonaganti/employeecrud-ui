import React from 'react';
import CrudPage from './CrudPage';
import { departmentsApi } from '../api/departments';

const icon = (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M3 7l9-4 9 4M4 7v14M20 7v14M9 21V9h6v12" />
  </svg>
);

export default function DepartmentsPage() {
  return (
    <CrudPage
      title="Department Management"
      breadcrumb="Departments"
      addLabel="Add Department"
      fieldLabel="Department Name"
      icon={icon}
      api={departmentsApi}
    />
  );
}

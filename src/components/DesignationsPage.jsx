import React from 'react';
import CrudPage from './CrudPage';
import { designationsApi } from '../api/designations';

const icon = (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeWidth="2" strokeLinecap="round" d="M12 2l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z" />
    <rect x="4" y="14" width="16" height="8" rx="2" strokeWidth="2" />
  </svg>
);

export default function DesignationsPage() {
  return (
    <CrudPage
      title="Designation Management"
      breadcrumb="Designations"
      addLabel="Add Designation"
      fieldLabel="Designation Name"
      icon={icon}
      api={designationsApi}
    />
  );
}

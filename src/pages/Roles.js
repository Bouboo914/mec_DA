import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import positionsService from '../services/positions.service';

const columns = [
  { key: 'position_id', label: 'Mã vai trò' },
  { key: 'position_code', label: 'Mã quyền' },
  { key: 'full_position_name', label: 'Tên vai trò' },
];

const fields = [
  { key: 'position_code', label: 'Mã quyền', required: true, maxLength: 10 },
  { key: 'full_position_name', label: 'Tên vai trò', required: true },
];

function Roles() {
  return (
    <ResourcePage
      title="Vai trò"
      description="Quản lý các vai trò trong hệ thống."
      columns={columns}
      fields={fields}
      service={positionsService}
      accessScope="manageAll"
      featureKey="role_permissions"
    />
  );
}

export default Roles;

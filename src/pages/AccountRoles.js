import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import usersService from '../services/users.service';
import positionsService from '../services/positions.service';

const columns = [
  { key: 'id', label: 'Mã tài khoản' },
  { key: 'employee_id', label: 'Mã nhân viên' },
  { key: 'username', label: 'Tên đăng nhập' },
  { key: 'permission_id', label: 'Vai trò' },
];

const fields = [
  {
    key: 'permission_id',
    label: 'Vai trò',
    type: 'searchable-select',
    optionsService: positionsService,
    optionLabel: (position) => `${position.position_code} - ${position.full_position_name}`,
  },
];

function AccountRoles() {
  return (
    <ResourcePage
      title="Gán vai trò tài khoản"
      description="Chỉ định vai trò cho từng tài khoản đăng nhập."
      columns={columns}
      fields={fields}
      service={usersService}
      accessScope="manageAll"
      featureKey="accounts"
    />
  );
}

export default AccountRoles;

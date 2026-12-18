import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import usersService from '../services/users.service';
import employeesService from '../services/employees.service';
import positionsService from '../services/positions.service';

const columns = [
  { key: 'id', label: 'Mã tài khoản' },
  { key: 'employee_id', label: 'Mã nhân viên' },
  { key: 'username', label: 'Tên đăng nhập' },
  { key: 'last_login_time', label: 'Đăng nhập gần nhất' },
  { key: 'permission_id', label: 'Vai trò' },
];

const fields = [
  {
    key: 'employee_id',
    label: 'Nhân viên',
    type: 'searchable-select',
    optionsService: employeesService,
    optionLabel: (employee) => `#${employee.id} - ${employee.full_name}`,
  },
  {
    key: 'username',
    label: 'Tên đăng nhập dự kiến',
    type: 'generated-preview',
    dependsOn: 'employee_id',
    previewService: usersService,
    excludeFromPayload: true,
    required: false,
    placeholder: 'Chọn nhân viên để xem trước',
  },
  { key: 'password', label: 'Mật khẩu', type: 'password', requiredOnCreate: true },
  {
    key: 'permission_id',
    label: 'Vai trò',
    type: 'searchable-select',
    optionsService: positionsService,
    optionLabel: (position) => `${position.position_code} - ${position.full_position_name}`,
  },
];

function Accounts() {
  return (
    <ResourcePage
      title="Quản lý tài khoản"
      description="Quản lý tài khoản đăng nhập của nhân viên."
      columns={columns}
      fields={fields}
      service={usersService}
      accessScope="manageAll"
      featureKey="accounts"
    />
  );
}

export default Accounts;

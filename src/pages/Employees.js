import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import employeeService from '../services/employees.service';
import positionsService from '../services/positions.service';

const columns = [
  { key: 'id', label: 'Mã nhân viên' },
  { key: 'full_name', label: 'Họ và tên' },
  { key: 'date_of_birth', label: 'Ngày sinh' },
  { key: 'gender', label: 'Giới tính' },
  { key: 'phone', label: 'Số điện thoại' },
  { key: 'email', label: 'Email' },
  { key: 'position_id', label: 'Mã chức vụ' },
];

const fields = [
  { key: 'full_name', label: 'Họ và tên' },
  { key: 'date_of_birth', label: 'Ngày sinh', type: 'date', required: false, nullable: true },
  {
    key: 'gender',
    label: 'Giới tính',
    type: 'select',
    valueType: 'number',
    required: false,
    nullable: true,
    options: [
      { value: 0, label: 'Nữ' },
      { value: 1, label: 'Nam' },
    ],
  },
  { key: 'address', label: 'Địa chỉ', type: 'textarea', required: false, nullable: true },
  { key: 'phone', label: 'Số điện thoại', required: false, nullable: true },
  { key: 'email', label: 'Email', type: 'email', required: false, nullable: true },
  {
    key: 'position_id',
    label: 'Chức vụ',
    type: 'searchable-select',
    optionsService: positionsService,
    optionLabel: (position) => `${position.position_code} - ${position.full_position_name}`,
  },
];

function Employees() {
  return (
    <ResourcePage
      title="Quản lý nhân viên"
      description="Quản lý thông tin nhân viên trong hệ thống."
      columns={columns}
      fields={fields}
      service={employeeService}
      accessScope="manageAll"
      featureKey="employees"
    />
  );
}

export default Employees;

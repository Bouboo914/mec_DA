import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import departmentsService from '../services/departments.service';

const columns = [
  { key: 'id', label: 'Mã khoa' },
  { key: 'name', label: 'Tên khoa' },
  { key: 'phone', label: 'Số điện thoại' },
  { key: 'deputy_head_name', label: 'Tên trưởng/phụ trách' },
];

const fields = [
  { key: 'name', label: 'Tên khoa' },
  { key: 'phone', label: 'Số điện thoại', required: false, nullable: true },
  { key: 'deputy_head_name', label: 'Tên trưởng/phụ trách', required: false, nullable: true },
];

function Departments() {
  return (
    <ResourcePage
      title="Quản lý danh mục khoa"
      description="Quản lý thông tin các khoa và phòng ban."
      columns={columns}
      fields={fields}
      service={departmentsService}
      accessScope="manageAll"
      featureKey="departments"
    />
  );
}

export default Departments;

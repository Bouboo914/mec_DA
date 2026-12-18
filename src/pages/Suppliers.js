import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import suppliersService from '../services/suppliers.service';

const columns = [
  { key: 'id', label: 'Mã nhà cung cấp' },
  { key: 'name', label: 'Tên nhà cung cấp' },
  { key: 'tax_code', label: 'Mã số thuế' },
  { key: 'phone', label: 'Số điện thoại' },
];

const fields = [
  { key: 'name', label: 'Tên nhà cung cấp' },
  { key: 'tax_code', label: 'Mã số thuế', required: false, nullable: true },
  { key: 'phone', label: 'Số điện thoại', required: false, nullable: true },
];

function Suppliers() {
  return (
    <ResourcePage
      title="Quản lý danh mục nhà cung cấp"
      description="Quản lý thông tin các đơn vị cung cấp thuốc."
      columns={columns}
      fields={fields}
      service={suppliersService}
      accessScope="manageAll"
      featureKey="suppliers"
    />
  );
}

export default Suppliers;

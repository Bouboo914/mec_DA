import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import medicineService from '../services/medicine.service';

const columns = [
  { key: 'id', label: 'Mã thuốc' },
  { key: 'name', label: 'Tên thuốc' },
  { key: 'active_ingredient', label: 'Hoạt chất' },
  { key: 'strength', label: 'Hàm lượng' },
  { key: 'unit', label: 'Đơn vị' },
  { key: 'dosage_form', label: 'Dạng bào chế' },
  { key: 'import_price', label: 'Giá nhập' },
  { key: 'sale_price', label: 'Giá bán' },
];

const fields = [
  { key: 'name', label: 'Tên thuốc' },
  { key: 'active_ingredient', label: 'Hoạt chất', required: false, nullable: true },
  { key: 'strength', label: 'Hàm lượng', type: 'number', required: false, nullable: true },
  { key: 'unit', label: 'Đơn vị', required: false, nullable: true },
  { key: 'dosage_form', label: 'Dạng bào chế', required: false, nullable: true },
  { key: 'indication', label: 'Chỉ định', type: 'textarea', required: false, nullable: true },
  { key: 'contraindication', label: 'Chống chỉ định', type: 'textarea', required: false, nullable: true },
  { key: 'import_price', label: 'Giá nhập', type: 'number', min: 0, required: false, nullable: true },
  { key: 'sale_price', label: 'Giá bán', type: 'number', min: 0, required: false, nullable: true },
];

function Medicines() {
  return (
    <ResourcePage
      title="Quản lý danh mục thuốc"
      description="Quản lý danh mục và thông tin các loại thuốc."
      columns={columns}
      fields={fields}
      service={medicineService}
      accessScope="manageAll"
      featureKey="medicines"
    />
  );
}

export default Medicines;

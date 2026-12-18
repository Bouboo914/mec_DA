import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import contractsService from '../services/contracts.service';
import suppliersService from '../services/suppliers.service';
import medicineService from '../services/medicine.service';

const contractStatuses = [
  { value: 0, label: 'Draft - Bản nháp' },
  { value: 1, label: 'Pending Approval - Chờ duyệt' },
  { value: 2, label: 'Active - Đang hiệu lực' },
  { value: 3, label: 'Suspended - Tạm ngưng' },
  { value: 4, label: 'Expired - Hết hạn' },
  { value: 5, label: 'Terminated - Đã chấm dứt' },
  { value: 6, label: 'Rejected' },
];

const formatContractStatus = (value) => (
  contractStatuses.find((status) => status.value === Number(value))?.label
  ?? String(value ?? '-')
);

const columns = [
  { key: 'id', label: 'Mã hợp đồng' },
  { key: 'supplier_id', label: 'Mã nhà cung cấp' },
  { key: 'medicine_id', label: 'Mã thuốc' },
  { key: 'unit_price', label: 'Đơn giá' },
  { key: 'effective_date', label: 'Ngày hiệu lực' },
  { key: 'total_value', label: 'Tổng giá trị' },
  { key: 'status', label: 'Trạng thái', render: formatContractStatus },
];

const fields = [
  {
    key: 'supplier_id',
    label: 'Nhà cung cấp',
    type: 'searchable-select',
    optionsService: suppliersService,
    optionLabel: (supplier) => `#${supplier.id} - ${supplier.name}`,
  },
  {
    key: 'medicine_id',
    label: 'Thuốc',
    type: 'searchable-select',
    optionsService: medicineService,
    optionLabel: (medicine) => `#${medicine.id} - ${medicine.name}`,
  },
  { key: 'unit_price', label: 'Đơn giá', type: 'number', min: 0 },
  { key: 'effective_date', label: 'Ngày hiệu lực', type: 'date' },
  {
    key: 'status',
    label: 'Trạng thái',
    type: 'select',
    valueType: 'number',
    options: contractStatuses,
  },
  { key: 'total_value', label: 'Tổng giá trị', type: 'number', min: 0 },
];

function Contracts() {
  return (
    <ResourcePage
      title="Hợp đồng"
      description="Quản lý hợp đồng cung ứng thuốc với nhà cung cấp."
      columns={columns}
      fields={fields}
      service={contractsService}
      accessScope="manageAll"
      featureKey="contracts"
    />
  );
}

export default Contracts;

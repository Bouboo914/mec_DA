import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import BatchExpiryIndicator from '../components/BatchExpiryIndicator';
import batchService from '../services/batches.service';
import medicineService from '../services/medicine.service';
import { formatBatchExpiryDate, sortBatchesByExpiry } from '../batchUtils';

const columns = [
  { key: 'id', label: 'Mã lô' },
  { key: 'medicine_id', label: 'Mã thuốc' },
  { key: 'batch_number', label: 'Số lô' },
  { key: 'manufacture_date', label: 'Ngày sản xuất' },
  {
    key: 'expiry_date',
    label: 'Hạn sử dụng',
    render: (value) => {
      return (
        <BatchExpiryIndicator expiryDate={value}>
          {formatBatchExpiryDate(value)}
        </BatchExpiryIndicator>
      );
    },
  },
  { key: 'quantity', label: 'Số lượng' },
  { key: 'storage_location', label: 'Vị trí lưu kho' },
];

const fields = [
  {
    key: 'medicine_id',
    label: 'Thuốc',
    type: 'searchable-select',
    optionsService: medicineService,
    optionLabel: (medicine) => `#${medicine.id} - ${medicine.name}`,
  },
  { key: 'batch_number', label: 'Số lô', type: 'number', min: 1 },
  { key: 'manufacture_date', label: 'Ngày sản xuất', type: 'date', required: false, nullable: true },
  { key: 'expiry_date', label: 'Hạn sử dụng', type: 'date', required: false, nullable: true },
  { key: 'quantity', label: 'Số lượng', type: 'number', min: 0 },
  { key: 'storage_location', label: 'Vị trí lưu kho', required: false, nullable: true },
];

function Batches() {
  return (
    <ResourcePage
      title="Quản lý lô thuốc"
      description="Theo dõi số lô và tồn kho; các lô gần hạn nhất hiển thị trước."
      columns={columns}
      fields={fields}
      service={batchService}
      accessScope="manageAll"
      featureKey="batches"
      sortRecords={sortBatchesByExpiry}
    />
  );
}

export default Batches;

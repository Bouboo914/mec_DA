import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import BatchExpiryIndicator from '../components/BatchExpiryIndicator';
import terminationSlipsService from '../services/termination-slips.service';
import slipDetailsService from '../services/slip-details.service';
import usersService from '../services/users.service';
import departmentsService from '../services/departments.service';
import medicineService from '../services/medicine.service';
import batchService from '../services/batches.service';
import { formatBatchOptionLabel, sortBatchesByExpiry } from '../batchUtils';

const formatSlipStatus = (value) => (
  Number(value) === 0 ? 'Bản nháp' : Number(value) === 1 ? 'Đã xác nhận' : String(value ?? '-')
);

const columns = [
  { key: 'id', label: 'Mã phiếu hủy' },
  { key: 'employee_account_id', label: 'Mã nhân viên lập' },
  { key: 'manager_account_id', label: 'Mã quản lý' },
  { key: 'department_id', label: 'Mã khoa / phòng' },
  { key: 'termination_date', label: 'Ngày hủy' },
  {
    key: 'total_amount',
    label: 'Tổng tiền',
    render: (value, slip, context = {}) => (
      context.slipTotals && context.slipTotals[String(slip.id)] !== undefined
        ? context.slipTotals[String(slip.id)]
        : 0
    ),
  },
  { key: 'status', label: 'Trạng thái', render: formatSlipStatus },
  { key: 'note', label: 'Ghi chú' },
];

const fields = [
  {
    key: 'employee_account_id',
    label: 'Nhân viên lập',
    type: 'searchable-select',
    optionsService: usersService.slipOptions,
    optionLabel: (account) => `#${account.id} - ${account.username}`,
  },
  {
    key: 'manager_account_id',
    label: 'Quản lý',
    type: 'searchable-select',
    optionsService: usersService.managerSlipOptions,
    optionLabel: (account) => `#${account.id} - ${account.username}`,
  },
  {
    key: 'department_id',
    label: 'Khoa / phòng',
    type: 'searchable-select',
    optionsService: departmentsService,
    optionLabel: (department) => `#${department.id} - ${department.name}`,
  },
  { key: 'termination_date', label: 'Ngày hủy', type: 'datetime-local' },
  { key: 'note', label: 'Lý do / ghi chú', type: 'textarea', required: false, nullable: true },
  { key: 'total_amount', label: 'Tổng tiền', type: 'number', min: 0 },
  {
    key: 'status',
    label: 'Trạng thái',
    type: 'select',
    valueType: 'number',
    hiddenForPositions: ['SE'],
    createOptions: [
      { value: 0, label: 'Bản nháp' },
    ],
    options: [
      { value: 0, label: 'Bản nháp' },
      { value: 1, label: 'Đã xác nhận' },
    ],
  },
];

const details = {
  title: 'Chi tiết phiếu hủy',
  service: slipDetailsService,
  parentKey: 'destruction_slip_id',
  parentFields: ['import_slip_id', 'export_slip_id', 'destruction_slip_id', 'contract_id'],
  medicineService,
  batchService,
  summaryFields: columns,
  columns: [
    { key: 'id', label: 'Mã chi tiết' },
    { key: 'medicine_id', label: 'Mã thuốc' },
    {
      key: 'batch_id',
      label: 'Mã lô',
      render: (value, detail, context = {}) => {
        const batch = context.batches && context.batches[String(value)];
        return batch ? (
          <BatchExpiryIndicator expiryDate={batch.expiry_date}>
            #{batch.id} - lô {batch.batch_number}
          </BatchExpiryIndicator>
        ) : `#${value}`;
      },
    },
    {
      key: 'unit_price',
      label: 'Đơn giá',
      render: (value, detail, context = {}) => (
        context.medicinePrices && context.medicinePrices[detail.medicine_id] !== undefined
          ? context.medicinePrices[detail.medicine_id]
          : '-'
      ),
    },
    { key: 'quantity', label: 'Số lượng' },
    { key: 'total_amount', label: 'Thành tiền' },
  ],
  fields: [
    {
      key: 'medicine_id',
      label: 'Thuốc',
      type: 'searchable-select',
      optionsService: medicineService,
      relatedOptionsServices: { batches: batchService },
      filterOptions: (medicines, values, relatedOptions) => {
        if (!values.batch_id) return medicines;
        const selectedBatch = (relatedOptions.batches || []).find(
          (batch) => String(batch.id) === String(values.batch_id),
        );
        return selectedBatch
          ? medicines.filter((medicine) => Number(medicine.id) === Number(selectedBatch.medicine_id))
          : [];
      },
      onSelect: (medicine, values) => (
        String(values.medicine_id) === String(medicine.id) ? {} : { batch_id: '' }
      ),
      clearFieldsOnEmpty: ['batch_id'],
      optionLabel: (medicine) => `#${medicine.id} - ${medicine.name}`,
    },
    {
      key: 'batch_id',
      label: 'Lô thuốc',
      type: 'searchable-select',
      optionsService: batchService,
      sortOptions: sortBatchesByExpiry,
      filterOptions: (batches, values) => (
        values.medicine_id
          ? batches.filter((batch) => Number(batch.medicine_id) === Number(values.medicine_id))
          : batches
      ),
      onSelect: (batch) => ({ medicine_id: String(batch.medicine_id) }),
      optionLabel: formatBatchOptionLabel,
    },
    {
      key: 'unit_price',
      label: 'Đơn giá',
      type: 'calculated-price',
      valueType: 'number',
      optionsService: medicineService,
      medicineKey: 'medicine_id',
      excludeFromPayload: true,
    },
    { key: 'quantity', label: 'Số lượng', type: 'number', min: 1 },
    {
      key: 'total_amount',
      label: 'Thành tiền (tự tính)',
      type: 'calculated-total',
      valueType: 'number',
      unitPriceKey: 'unit_price',
      quantityKey: 'quantity',
    },
  ],
  createDefaults: (slip) => ({
    import_slip_id: null,
    export_slip_id: null,
    destruction_slip_id: Number(slip.id),
    contract_id: null,
  }),
};

function TerminationSlips() {
  return (
    <ResourcePage
      title="Phiếu hủy"
      description="Quản lý các phiếu hủy thuốc trong kho."
      columns={columns}
      fields={fields}
      service={terminationSlipsService}
      createDefaults={() => ({
        employee_account_id: Number(localStorage.getItem('userid')) || '',
        total_amount: 0,
        status: 0,
      })}
      details={details}
      accessScope="manageSlips"
      featureKey="termination_slips"
    />
  );
}

export default TerminationSlips;

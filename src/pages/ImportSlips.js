import React from 'react';
import ResourcePage from '../components/ResourcePlace';
import BatchExpiryIndicator from '../components/BatchExpiryIndicator';
import importSlipsService from '../services/import-slips.service';
import slipDetailsService from '../services/slip-details.service';
import usersService from '../services/users.service';
import suppliersService from '../services/suppliers.service';
import contractsService from '../services/contracts.service';
import medicineService from '../services/medicine.service';
import batchService from '../services/batches.service';
import { formatBatchOptionLabel, sortBatchesByExpiry } from '../batchUtils';

const formatSlipStatus = (value) => (
  Number(value) === 0 ? 'Bản nháp' : Number(value) === 1 ? 'Đã xác nhận' : String(value ?? '-')
);

const columns = [
  { key: 'id', label: 'Mã phiếu nhập' },
  { key: 'employee_account_id', label: 'Mã nhân viên lập' },
  { key: 'manager_account_id', label: 'Mã quản lý' },
  { key: 'supplier_id', label: 'Mã nhà cung cấp' },
  { key: 'contract_id', label: 'Mã hợp đồng' },
  { key: 'import_date', label: 'Ngày nhập' },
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
    key: 'supplier_id',
    label: 'Nhà cung cấp',
    type: 'searchable-select',
    optionsService: suppliersService,
    optionLabel: (supplier) => `#${supplier.id} - ${supplier.name}`,
  },
  {
    key: 'contract_id',
    label: 'Hợp đồng',
    type: 'searchable-select',
    optionsService: contractsService,
    optionLabel: (contract) => `#${contract.id} - NCC ${contract.supplier_id} - thuốc ${contract.medicine_id}`,
  },
  { key: 'import_date', label: 'Ngày nhập', type: 'datetime-local' },
  { key: 'note', label: 'Ghi chú', type: 'textarea', required: false, nullable: true },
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
  title: 'Chi tiết phiếu nhập',
  service: slipDetailsService,
  parentKey: 'import_slip_id',
  parentFields: ['import_slip_id', 'export_slip_id', 'destruction_slip_id', 'contract_id'],
  medicineService,
  batchService,
  summaryFields: columns,
  columns: [
    { key: 'id', label: 'Mã chi tiết' },
    { key: 'contract_id', label: 'Mã hợp đồng' },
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
      key: 'contract_id',
      label: 'Hợp đồng',
      type: 'searchable-select',
      optionsService: contractsService,
      readOnly: true,
      optionLabel: (contract) => `#${contract.id} - NCC ${contract.supplier_id} - thuốc ${contract.medicine_id}`,
    },
    {
      key: 'medicine_id',
      label: 'Thuốc',
      type: 'searchable-select',
      optionsService: medicineService,
      relatedOptionsServices: {
        batches: batchService,
        contracts: contractsService,
      },
      filterOptions: (medicines, values, relatedOptions) => {
        const contract = (relatedOptions.contracts || []).find(
          (item) => String(item.id) === String(values.contract_id),
        );
        if (!contract) return [];

        const contractMedicines = medicines.filter(
          (medicine) => Number(medicine.id) === Number(contract.medicine_id),
        );
        if (!values.batch_id) return contractMedicines;

        const selectedBatch = (relatedOptions.batches || []).find(
          (batch) => String(batch.id) === String(values.batch_id),
        );
        return selectedBatch
          ? contractMedicines.filter((medicine) => Number(medicine.id) === Number(selectedBatch.medicine_id))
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
      relatedOptionsServices: { contracts: contractsService },
      filterOptions: (batches, values, relatedOptions) => {
        const contract = (relatedOptions.contracts || []).find(
          (item) => String(item.id) === String(values.contract_id),
        );
        if (!contract) return [];

        const medicineId = values.medicine_id || contract.medicine_id;
        return batches.filter(
          (batch) => Number(batch.medicine_id) === Number(medicineId)
            && Number(batch.medicine_id) === Number(contract.medicine_id),
        );
      },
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
    import_slip_id: Number(slip.id),
    export_slip_id: null,
    destruction_slip_id: null,
    contract_id: Number(slip.contract_id),
  }),
};

function ImportSlips() {
  return (
    <ResourcePage
      title="Phiếu nhập"
      description="Quản lý các phiếu nhập thuốc từ nhà cung cấp."
      columns={columns}
      fields={fields}
      service={importSlipsService}
      createDefaults={() => ({
        employee_account_id: Number(localStorage.getItem('userid')) || '',
        total_amount: 0,
        status: 0,
      })}
      details={details}
      accessScope="manageSlips"
      featureKey="import_slips"
    />
  );
}

export default ImportSlips;

import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { sortBatchesByExpiry } from '../batchUtils';
import ResourcePage from './ResourcePlace';

const columns = [
  { key: 'id', label: 'Mã' },
  { key: 'name', label: 'Tên' },
];

const fields = [
  { key: 'name', label: 'Tên' },
];

describe('ResourcePage', () => {
  let service;

  beforeEach(() => {
    localStorage.setItem('position_code', 'AD');
    service = {
      getAll: jest.fn().mockResolvedValue([{ id: 1, name: 'Ban đầu' }]),
      create: jest.fn().mockResolvedValue({}),
      update: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
    };
  });

  it('hides create, edit, and delete controls without the feature rights', async () => {
    localStorage.setItem('position_code', 'SE');
    localStorage.removeItem('role_id');
    localStorage.removeItem('role_permissions');
    service.getAll.mockResolvedValue([{ id: 1, name: 'Ban đầu' }]);

    render(
      <ResourcePage
        title="Tài khoản"
        description=""
        columns={columns}
        fields={fields}
        service={service}
        featureKey="accounts"
      />,
    );

    await screen.findByText('Ban đầu');
    expect(screen.queryByRole('button', { name: 'Thêm mới' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Sửa Tài khoản 1/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Xóa Tài khoản 1/ })).not.toBeInTheDocument();
  });

  it('only sends edits to the API after Save is pressed', async () => {
    render(
      <ResourcePage
        title="Danh sách"
        description=""
        columns={columns}
        fields={fields}
        service={service}
      />,
    );

    await screen.findByText('Ban đầu');
    expect(screen.getByRole('button', { name: /Sửa Danh sách 1/ }).getAttribute('title'))
      .toBe('Sửa Danh sách 1');
    fireEvent.click(screen.getByRole('button', { name: /Sửa Danh sách 1/ }));
    fireEvent.change(screen.getByLabelText('Tên'), {
      target: { value: 'Chưa lưu' },
    });
    expect(service.update).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Hủy' }));
    expect(service.update).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Sửa Danh sách 1/ }));
    fireEvent.change(screen.getByLabelText('Tên'), {
      target: { value: 'Đã lưu' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => {
      expect(service.update).toHaveBeenCalledWith(1, { name: 'Đã lưu' });
    });
  });

  it('sorts table records client-side in ascending and descending order', async () => {
    service.getAll.mockResolvedValue([
      { id: 1, name: 'Phiếu A', status: 0, export_date: '2026-12-10 10:00:00' },
      { id: 2, name: 'Phiếu B', status: 1, export_date: '2026-12-20 10:00:00' },
    ]);

    render(
      <ResourcePage
        title="Phiếu xuất"
        description=""
        columns={[
          { key: 'id', label: 'Mã' },
          { key: 'name', label: 'Tên' },
          { key: 'status', label: 'Trạng thái' },
          { key: 'export_date', label: 'Ngày xuất' },
        ]}
        fields={[
          {
            key: 'status',
            label: 'Trạng thái',
            type: 'select',
            options: [
              { value: 0, label: 'Bản nháp' },
              { value: 1, label: 'Đã xác nhận' },
            ],
          },
          { key: 'export_date', label: 'Ngày xuất', type: 'datetime-local' },
        ]}
        service={service}
      />,
    );

    await screen.findByText('Phiếu A');
    fireEvent.click(screen.getByRole('button', { name: 'Sắp xếp Tên' }));
    let rows = Array.from(document.querySelectorAll('.resource-table tbody tr'));
    expect(rows[0].textContent).toContain('Phiếu A');

    fireEvent.click(screen.getByRole('button', { name: 'Sắp xếp Tên' }));
    rows = Array.from(document.querySelectorAll('.resource-table tbody tr'));
    expect(rows[0].textContent).toContain('Phiếu B');
    expect(screen.getByText(/Showing 1–2 of 2 items/)).toBeInTheDocument();
  });

  it('normalizes untouched ISO datetime values before saving', async () => {
    const isoDateTime = '2026-07-10T03:30:00.000Z';
    const localDateTime = new Date(isoDateTime);
    const pad = (part) => String(part).padStart(2, '0');
    const expectedInputValue = `${localDateTime.getFullYear()}-${pad(localDateTime.getMonth() + 1)}`
      + `-${pad(localDateTime.getDate())}T${pad(localDateTime.getHours())}:${pad(localDateTime.getMinutes())}`;
    service.getAll.mockResolvedValue([{
      id: 1,
      name: 'Ban đầu',
      export_date: isoDateTime,
    }]);

    render(
      <ResourcePage
        title="Phiếu xuất"
        description=""
        columns={columns}
        fields={[
          { key: 'export_date', label: 'Ngày xuất', type: 'datetime-local' },
        ]}
        service={service}
      />,
    );

    await screen.findByText('Ban đầu');
    fireEvent.click(screen.getByRole('button', { name: /Sửa Phiếu xuất 1/ }));
    expect(screen.getByLabelText('Ngày xuất').value).toBe(expectedInputValue);
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => {
      expect(service.update).toHaveBeenCalledWith(1, {
        export_date: `${expectedInputValue.replace('T', ' ')}:00`,
      });
    });
  });

  it('normalizes untouched ISO date values to MySQL datetime before saving', async () => {
    const isoDate = '2026-12-10T17:00:00.000Z';
    const localDate = new Date(isoDate);
    const pad = (part) => String(part).padStart(2, '0');
    const expectedDate = `${localDate.getFullYear()}-${pad(localDate.getMonth() + 1)}`
      + `-${pad(localDate.getDate())}`;
    service.getAll.mockResolvedValue([{
      id: 1,
      name: 'Ban đầu',
      effective_date: isoDate,
    }]);

    render(
      <ResourcePage
        title="Hợp đồng"
        description=""
        columns={columns}
        fields={[
          { key: 'effective_date', label: 'Ngày hiệu lực', type: 'date' },
        ]}
        service={service}
      />,
    );

    await screen.findByText('Ban đầu');
    fireEvent.click(screen.getByRole('button', { name: /Sửa Hợp đồng 1/ }));
    expect(screen.getByLabelText('Ngày hiệu lực').value).toBe(expectedDate);
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => {
      expect(service.update).toHaveBeenCalledWith(1, {
        effective_date: `${expectedDate} 00:00:00`,
      });
    });
  });

  it('waits for delete confirmation before calling the API', async () => {
    render(
      <ResourcePage
        title="Danh sách"
        description=""
        columns={columns}
        fields={fields}
        service={service}
      />,
    );

    await screen.findByText('Ban đầu');
    expect(screen.getByRole('button', { name: /Xóa Danh sách 1/ }).getAttribute('title'))
      .toBe('Xóa Danh sách 1');
    fireEvent.click(screen.getByRole('button', { name: /Xóa Danh sách 1/ }));
    expect(service.delete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Xóa' }));
    await waitFor(() => {
      expect(service.delete).toHaveBeenCalledWith(1);
    });
  });

  it('searches related records and submits the selected numeric ID', async () => {
    const lookupService = {
      getAll: jest.fn().mockResolvedValue([
        { id: 1, name: 'Paracetamol' },
        { id: 2, name: 'Amoxicillin' },
      ]),
    };

    render(
      <ResourcePage
        title="Danh sách"
        description=""
        columns={columns}
        fields={[
          {
            key: 'medicine_id',
            label: 'Thuốc',
            type: 'searchable-select',
            optionsService: lookupService,
            optionLabel: (medicine) => `#${medicine.id} - ${medicine.name}`,
          },
        ]}
        service={service}
      />,
    );

    await screen.findByText('Ban đầu');
    fireEvent.click(screen.getByRole('button', { name: 'Thêm mới' }));

    const editor = screen.getByRole('dialog');
    const medicineInput = within(editor).getByRole('combobox', { name: 'Thuốc' });
    fireEvent.focus(medicineInput);
    await within(editor).findByRole('option', { name: '#1 - Paracetamol' });
    fireEvent.change(medicineInput, { target: { value: 'Amox' } });

    expect(within(editor).queryByRole('option', { name: '#1 - Paracetamol' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));
    expect(await screen.findByText('Chọn Thuốc từ danh sách.')).toBeTruthy();
    expect(service.create).not.toHaveBeenCalled();

    fireEvent.click(await within(editor).findByRole('option', { name: '#2 - Amoxicillin' }));
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => {
      expect(service.create).toHaveBeenCalledWith({ medicine_id: 2 });
    });
  });

  it('orders batches by nearest expiry in the list and searchable selector', async () => {
    const batchRecords = [
      { id: 1, batch_number: 'SOON', expiry_date: '2026-12-10' },
      { id: 2, batch_number: 'EXPIRED', expiry_date: '2026-11-30' },
      { id: 3, batch_number: 'LATER', expiry_date: '2027-01-01' },
      { id: 4, batch_number: 'NO-DATE', expiry_date: null },
      { id: 5, batch_number: 'INVALID', expiry_date: 'invalid' },
    ];
    const batchOptions = { getAll: jest.fn().mockResolvedValue(batchRecords) };
    service.getAll.mockResolvedValue(batchRecords);

    const { container } = render(
      <ResourcePage
        title="Lô thuốc"
        description=""
        columns={[
          { key: 'id', label: 'Mã lô' },
          { key: 'expiry_date', label: 'Hạn dùng' },
        ]}
        fields={[
          {
            key: 'batch_id',
            label: 'Lô thuốc',
            type: 'searchable-select',
            optionsService: batchOptions,
            sortOptions: sortBatchesByExpiry,
            optionLabel: (batch) => `#${batch.id} - ${batch.batch_number}`,
          },
        ]}
        service={service}
        sortRecords={sortBatchesByExpiry}
      />,
    );

    await screen.findByText('30-NOV-2026');
    const tableRows = Array.from(container.querySelectorAll('tbody tr'));
    expect(tableRows.map((row) => row.cells[0].textContent)).toEqual(['2', '1', '3', '4', '5']);

    fireEvent.click(screen.getByRole('button', { name: 'Thêm mới' }));
    const editor = screen.getByRole('dialog');
    fireEvent.focus(within(editor).getByRole('combobox', { name: 'Lô thuốc' }));

    const options = await within(editor).findAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      '#2 - EXPIRED',
      '#1 - SOON',
      '#3 - LATER',
      '#4 - NO-DATE',
      '#5 - INVALID',
    ]);
  });

  it('filters medicine and batch selectors against each other', async () => {
    const medicines = {
      getAll: jest.fn().mockResolvedValue([
        { id: 1, name: 'Medicine A' },
        { id: 2, name: 'Medicine B' },
      ]),
    };
    const batches = {
      getAll: jest.fn().mockResolvedValue([
        { id: 11, batch_number: 'A-1', medicine_id: 1 },
        { id: 22, batch_number: 'B-1', medicine_id: 2 },
      ]),
    };
    const contracts = {
      getAll: jest.fn().mockResolvedValue([
        { id: 101, medicine_id: 1 },
        { id: 202, medicine_id: 2 },
      ]),
    };
    const detailFields = [
      {
        key: 'medicine_id',
        label: 'Thuốc',
        type: 'searchable-select',
        optionsService: medicines,
        relatedOptionsServices: { batches, contracts },
        filterOptions: (options, values, relatedOptions) => {
          const contract = (relatedOptions.contracts || []).find(
            (option) => String(option.id) === String(values.contract_id),
          );
          if (!contract) return [];
          const contractMedicines = options.filter(
            (option) => Number(option.id) === Number(contract.medicine_id),
          );
          if (!values.batch_id) return contractMedicines;

          const batch = (relatedOptions.batches || []).find(
            (option) => String(option.id) === String(values.batch_id),
          );
          return batch
            ? contractMedicines.filter((option) => Number(option.id) === Number(batch.medicine_id))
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
        optionsService: batches,
        relatedOptionsServices: { contracts },
        filterOptions: (options, values, relatedOptions) => {
          const contract = (relatedOptions.contracts || []).find(
            (option) => String(option.id) === String(values.contract_id),
          );
          if (!contract) return [];
          const medicineId = values.medicine_id || contract.medicine_id;
          return options.filter(
            (option) => Number(option.medicine_id) === Number(medicineId)
              && Number(option.medicine_id) === Number(contract.medicine_id),
          );
        },
        onSelect: (batch) => ({ medicine_id: String(batch.medicine_id) }),
        optionLabel: (batch) => `#${batch.id} - lô ${batch.batch_number}`,
      },
    ];

    render(
      <ResourcePage
        title="Chi tiết phiếu"
        description=""
        columns={columns}
        fields={detailFields}
        service={service}
        createDefaults={{ contract_id: 101 }}
      />,
    );

    await screen.findByText('Ban đầu');
    fireEvent.click(screen.getByRole('button', { name: 'Thêm mới' }));

    const editor = screen.getByRole('dialog');
    const medicineInput = within(editor).getByRole('combobox', { name: 'Thuốc' });
    fireEvent.focus(medicineInput);
    fireEvent.click(await within(editor).findByRole('option', { name: '#1 - Medicine A' }));

    const batchInput = within(editor).getByRole('combobox', { name: 'Lô thuốc' });
    fireEvent.focus(batchInput);
    expect(await within(editor).findByRole('option', { name: '#11 - lô A-1' })).toBeTruthy();
    expect(within(editor).queryByRole('option', { name: '#22 - lô B-1' })).toBeNull();

    fireEvent.click(within(editor).getByRole('option', { name: '#11 - lô A-1' }));
    fireEvent.focus(medicineInput);
    expect(await within(editor).findByRole('option', { name: '#1 - Medicine A' })).toBeTruthy();
    expect(within(editor).queryByRole('option', { name: '#2 - Medicine B' })).toBeNull();
  });

  it('calculates slip detail totals from the selected medicine sale price and quantity', async () => {
    const medicineService = {
      getAll: jest.fn().mockResolvedValue([{ id: 1, name: 'Medicine A' }]),
      getById: jest.fn().mockResolvedValue([{ id: 1, sale_price: 1200 }]),
    };
    const detailFields = [
      {
        key: 'medicine_id',
        label: 'Thuốc',
        type: 'searchable-select',
        optionsService: medicineService,
        optionLabel: (medicine) => `#${medicine.id} - ${medicine.name}`,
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
    ];

    render(
      <ResourcePage
        title="Chi tiết phiếu"
        description=""
        columns={columns}
        fields={detailFields}
        service={service}
      />,
    );

    await screen.findByText('Ban đầu');
    fireEvent.click(screen.getByRole('button', { name: 'Thêm mới' }));

    const editor = screen.getByRole('dialog');
    const medicineInput = within(editor).getByRole('combobox', { name: 'Thuốc' });
    fireEvent.focus(medicineInput);
    fireEvent.click(await within(editor).findByRole('option', { name: '#1 - Medicine A' }));

    const quantityInput = screen.getByLabelText('Số lượng');
    const unitPriceInput = screen.getByLabelText('Đơn giá');
    await waitFor(() => expect(unitPriceInput.value).toBe('1200'));
    expect(unitPriceInput.readOnly).toBe(true);

    fireEvent.change(quantityInput, { target: { value: '5' } });

    const totalInput = screen.getByLabelText('Thành tiền (tự tính)');
    await waitFor(() => expect(totalInput.value).toBe('6000'));
    expect(totalInput.readOnly).toBe(true);

    fireEvent.change(quantityInput, { target: { value: '10' } });
    await waitFor(() => expect(totalInput.value).toBe('12000'));
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => {
      expect(service.create).toHaveBeenCalledWith({
        medicine_id: 1,
        quantity: 10,
        total_amount: 12000,
      });
    });
  });

  it('hides edit and delete controls for confirmed slips', async () => {
    service.getAll.mockResolvedValue([{ id: 1, name: 'Đã xác nhận', status: 1 }]);
    const details = {
      title: 'Chi tiết',
      service: { getAll: jest.fn().mockResolvedValue([]) },
      parentKey: 'import_slip_id',
      parentFields: ['import_slip_id', 'export_slip_id', 'destruction_slip_id'],
      summaryFields: columns,
      columns,
      fields: [],
      createDefaults: () => ({}),
    };

    render(
      <ResourcePage
        title="Phiếu"
        description=""
        columns={columns}
        fields={fields}
        service={service}
        details={details}
      />,
    );

    await screen.findByText('Đã xác nhận');
    expect(screen.queryByRole('button', { name: /Sửa Phiếu 1/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Xóa Phiếu 1/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Xem chi tiết Phiếu 1/ }).getAttribute('title'))
      .toBe('Xem chi tiết Phiếu 1');
  });

  it('displays slip totals from their detail rows in the list and details summary', async () => {
    service.getAll.mockResolvedValue([{
      id: 4,
      name: 'Phiếu xuất',
      status: 0,
      total_amount: 999,
    }]);
    const slipColumns = [
      ...columns,
      {
        key: 'total_amount',
        label: 'Tổng tiền',
        render: (value, slip, context = {}) => (
          context.slipTotals && context.slipTotals[String(slip.id)] !== undefined
            ? context.slipTotals[String(slip.id)]
            : 0
        ),
      },
    ];
    const detailService = {
      getAll: jest.fn().mockResolvedValue([
        { id: 1, export_slip_id: 4, total_amount: 300 },
        { id: 2, export_slip_id: 4, total_amount: 150 },
      ]),
    };
    const details = {
      title: 'Chi tiết phiếu',
      service: detailService,
      parentKey: 'export_slip_id',
      parentFields: [],
      summaryFields: slipColumns,
      columns: [],
      fields: [],
      createDefaults: () => ({}),
    };

    render(
      <ResourcePage
        title="Phiếu"
        description=""
        columns={slipColumns}
        fields={fields}
        service={service}
        details={details}
      />,
    );

    expect(await screen.findByText('450')).toBeTruthy();
    expect(screen.queryByText('999')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Xem chi tiết Phiếu 4/ }));

    expect(await screen.findByRole('heading', { name: 'Chi tiết phiếu #4' })).toBeTruthy();
    await waitFor(() => expect(screen.getAllByText('450')).toHaveLength(2));
  });

  it('hides management controls for storage employees on manager-only pages', async () => {
    localStorage.setItem('position_code', 'SE');

    render(
      <ResourcePage
        title="Danh sách"
        description=""
        columns={columns}
        fields={fields}
        service={service}
        accessScope="manageAll"
      />,
    );

    await screen.findByText('Ban đầu');
    expect(screen.queryByRole('button', { name: 'Thêm mới' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Sửa Danh sách 1/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Xóa Danh sách 1/ })).toBeNull();
  });

  it('lets storage employees manage slips without submitting a status field', async () => {
    localStorage.setItem('position_code', 'SE');
    const slipFields = [
      {
        key: 'status',
        label: 'Trạng thái',
        type: 'select',
        hiddenForPositions: ['SE'],
        options: [{ value: 0, label: 'Bản nháp' }],
      },
    ];

    render(
      <ResourcePage
        title="Phiếu"
        description=""
        columns={columns}
        fields={slipFields}
        service={service}
        accessScope="manageSlips"
      />,
    );

    await screen.findByText('Ban đầu');
    fireEvent.click(screen.getByRole('button', { name: 'Thêm mới' }));
    const editor = screen.getByRole('dialog');
    expect(within(editor).queryByLabelText('Trạng thái')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => {
      expect(service.create).toHaveBeenCalledWith({});
    });
  });
});

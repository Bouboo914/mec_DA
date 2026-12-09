import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Contracts from './Contracts';
import contractsService from '../services/contracts.service';
import suppliersService from '../services/suppliers.service';
import medicineService from '../services/medicine.service';

jest.mock('../services/contracts.service', () => ({
  __esModule: true,
  default: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('../services/suppliers.service', () => ({
  __esModule: true,
  default: {
    getAll: jest.fn(),
  },
}));

jest.mock('../services/medicine.service', () => ({
  __esModule: true,
  default: {
    getAll: jest.fn(),
  },
}));

describe('Contracts', () => {
  beforeEach(() => {
    localStorage.setItem('position_code', 'AD');
    contractsService.getAll.mockResolvedValue([{
      id: 1,
      supplier_id: 1,
      medicine_id: 1,
      unit_price: 1200,
      effective_date: '2026-12-10',
      status: 0,
      total_value: 120000,
    }]);
    contractsService.create.mockResolvedValue({});
    contractsService.update.mockResolvedValue({});
    contractsService.delete.mockResolvedValue({});
    suppliersService.getAll.mockResolvedValue([{ id: 1, name: 'Test Supplier' }]);
    medicineService.getAll.mockResolvedValue([{ id: 1, name: 'Test Medicine' }]);
  });

  it('displays and saves the selected contract status label and numeric value', async () => {
    render(<Contracts />);

    await screen.findByText('Draft - Bản nháp');
    fireEvent.click(screen.getByRole('button', { name: /Sửa hợp đồng 1/i }));

    const statusSelect = screen.getByLabelText('Trạng thái');
    expect(screen.getByRole('option', {
      name: 'Pending Approval - Chờ duyệt',
    })).toBeTruthy();
    expect(screen.getByRole('option', { name: 'Rejected' })).toBeTruthy();

    fireEvent.change(statusSelect, { target: { value: '6' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => {
      expect(contractsService.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ status: 6 }),
      );
    });
  });
});

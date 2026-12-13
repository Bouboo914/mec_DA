import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import medicineService from '../services/medicine.service';
import employeeService from '../services/employees.service';
import batchService from '../services/batches.service';
import Dashboard from './Dashboard';

jest.mock('../services/medicine.service', () => ({
  __esModule: true,
  default: {
    countAll: jest.fn(),
    getAll: jest.fn(),
  },
}));

jest.mock('../services/employees.service', () => ({
  __esModule: true,
  default: {
    countAll: jest.fn(),
  },
}));

jest.mock('../services/batches.service', () => ({
  __esModule: true,
  default: {
    countAll: jest.fn(),
    getAll: jest.fn(),
  },
}));

describe('Dashboard inventory alerts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    medicineService.countAll.mockResolvedValue(3);
    employeeService.countAll.mockResolvedValue(4);
    batchService.countAll.mockResolvedValue(4);
    medicineService.getAll.mockResolvedValue([
      { id: 1, name: 'Amoxicillin 500 mg', unit: 'viên' },
      { id: 2, name: 'Paracetamol', unit: 'viên' },
      { id: 3, name: 'Vitamin C', unit: 'viên' },
    ]);
    batchService.getAll.mockResolvedValue([
      { id: 1, medicine_id: 1, quantity: 12, expiry_date: '2027-12-31' },
      { id: 2, medicine_id: 1, quantity: 5, expiry_date: '2027-12-31' },
      { id: 3, medicine_id: 1, quantity: 100, expiry_date: '2020-01-01' },
      { id: 4, medicine_id: 2, quantity: 25, expiry_date: '2027-12-31' },
      {
        id: 5,
        medicine_id: 1,
        batch_number: 'AMX-01',
        quantity: 1,
        expiry_date: '2027-01-01',
      },
    ]);
  });

  test('lists low-stock medicines and names of expiring batches', async () => {
    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getAllByRole('listitem')).toHaveLength(4);
    });

    screen.getAllByText('2').forEach((count) => {
      expect(count).toHaveClass('expiry-count');
    });
    const alertItems = screen.getAllByRole('listitem').map(
      (item) => item.textContent.replace(/\s+/g, ' ').trim(),
    );
    expect(alertItems).toContain('Amoxicillin 500 mg: 18 viên');
    expect(alertItems).toContain('Vitamin C: 0 viên');
    expect(alertItems).not.toContain('Paracetamol: 25 viên');
    expect(alertItems).toContain('Amoxicillin 500 mg - lô AMX-01 - HSD 01-JAN-2027 - Sắp hết hạn');
  });
});

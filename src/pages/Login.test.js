import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { jwtDecode } from 'jwt-decode';
import authService from '../services/auth.service';
import Login from './Login';

jest.mock('../services/auth.service', () => ({
  __esModule: true,
  default: {
    login: jest.fn(),
  },
}));

jest.mock('jwt-decode', () => ({
  jwtDecode: jest.fn(),
}));

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('stores the login response and calls the onLogin prop', async () => {
    const onLogin = jest.fn();
    authService.login.mockResolvedValue({ access_token: 'test-token' });
    jwtDecode.mockReturnValue({ sub: 1, username: 'admin' });

    render(<Login onLogin={onLogin} />);

    fireEvent.change(screen.getByPlaceholderText('Nhập tên đăng nhập'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByPlaceholderText('Nhập mật khẩu'), {
      target: { value: 'password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'ĐĂNG NHẬP' }));

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledTimes(1);
    });

    expect(localStorage.getItem('access_token')).toBe('test-token');
    expect(localStorage.getItem('userid')).toBe('1');
    expect(localStorage.getItem('username')).toBe('admin');
  });
});

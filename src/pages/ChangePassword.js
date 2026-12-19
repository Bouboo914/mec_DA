import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import authService from '../services/auth.service';

function ChangePassword() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (form.newPassword !== form.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    if (form.newPassword === form.currentPassword) {
      setError('Mật khẩu mới phải khác mật khẩu hiện tại.');
      return;
    }

    setLoading(true);
    try {
      const result = await authService.changePassword(form);
      setSuccess(result.message || 'Đổi mật khẩu thành công.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
        'Không thể đổi mật khẩu. Vui lòng thử lại.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="change-password-card">
      <div className="change-password-heading">
        <Lock size={24} />
        <div>
          <h2>Đổi mật khẩu</h2>
          <p>Cập nhật mật khẩu đăng nhập của tài khoản hiện tại.</p>
        </div>
      </div>

      <form className="change-password-form" onSubmit={handleSubmit}>
        <label htmlFor="currentPassword">Mật khẩu hiện tại</label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          value={form.currentPassword}
          onChange={handleChange}
          autoComplete="current-password"
          minLength={8}
          required
        />

        <label htmlFor="newPassword">Mật khẩu mới</label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          value={form.newPassword}
          onChange={handleChange}
          autoComplete="new-password"
          minLength={8}
          required
        />

        <label htmlFor="confirmPassword">Xác nhận mật khẩu mới</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
          minLength={8}
          required
        />

        {error && <p className="change-password-error">{error}</p>}
        {success && <p className="change-password-success">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'ĐANG CẬP NHẬT...' : 'Đổi mật khẩu'}
        </button>
      </form>
    </section>
  );
}

export default ChangePassword;

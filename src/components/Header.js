import React from 'react';
import { Bell, UserCircle } from 'lucide-react';

function Header({ title, onNavigate }) {
  return (
    <header className="header">
      <div>
        {/* <h2>{title}</h2> */}
        {/* <p>Hệ thống quản lý kho dược phẩm</p> */}
      </div>

      <div className="header-right">
        <button className="notification-button">
          <Bell size={21} />
        </button>

        <button
          type="button"
          className="user-info user-info-button"
          onClick={() => onNavigate?.('/change-password')}
          title="Đổi mật khẩu"
        >
          <UserCircle size={35} />

          <div>
            <strong>{localStorage.getItem('username') || 'Tài khoản'}</strong>
            <span>{localStorage.getItem('employee_name') || 'Nhân viên'}</span>
          </div>
        </button>
      </div>
    </header>
  );
}

export default Header;
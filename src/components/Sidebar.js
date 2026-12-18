import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  UserCog,
  Pill,
  Truck,
  Boxes,
  Building2,
  ClipboardList,
  FileText,
  FileArchive,
  ShieldCheck,
  KeyRound,
  Link2,
  LogOut
} from 'lucide-react';
import { canUseRoleFeature, loadRolePermissions } from '../rolePermissions';

const menuItems = [
  {
    title: 'TỔNG QUAN',
    items: [
      {
        name: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        feature: 'dashboard'
      }
    ]
  },
  {
    title: 'QUẢN LÝ DANH MỤC',
    items: [
      {
        name: 'Nhân viên',
        path: '/employees',
        icon: Users,
        feature: 'employees'
      },
      {
        name: 'Tài khoản',
        path: '/accounts',
        icon: UserCog,
        feature: 'accounts'
      },
      {
        name: 'Thuốc',
        path: '/medicines',
        icon: Pill,
        feature: 'medicines'
      },
      {
        name: 'Nhà cung cấp',
        path: '/suppliers',
        icon: Truck,
        feature: 'suppliers'
      },
      {
        name: 'Lô thuốc',
        path: '/batches',
        icon: Boxes,
        feature: 'batches'
      },
      {
        name: 'Khoa',
        path: '/departments',
        icon: Building2,
        feature: 'departments'
      }
    ]
  },
  {
    title: 'QUẢN LÝ PHIẾU',
    items: [
      {
        name: 'Phiếu nhập',
        path: '/import-slips',
        icon: ClipboardList,
        feature: 'import_slips'
      },
      {
        name: 'Phiếu xuất',
        path: '/export-slips',
        icon: FileText,
        feature: 'export_slips'
      },
      {
        name: 'Phiếu hủy',
        path: '/termination-slips',
        icon: FileArchive,
        feature: 'termination_slips'
      },
      {
        name: 'Hợp đồng',
        path: '/contracts',
        icon: FileText,
        feature: 'contracts'
      }
    ]
  },
  {
    title: 'PHÂN QUYỀN',
    items: [
      {
        name: 'Vai trò',
        path: '/roles',
        icon: ShieldCheck,
        feature: 'role_permissions'
      },
      {
        name: 'Quyền vai trò',
        path: '/role-permissions',
        icon: KeyRound,
        feature: 'role_permissions'
      },
      {
        name: 'Gán vai trò',
        path: '/account-roles',
        icon: Link2,
        feature: 'accounts'
      }
    ]
  }
];

function Sidebar({ currentPath, onNavigate, onLogout }) {
  const [, setPermissionVersion] = useState(0);

  useEffect(() => {
    let active = true;
    loadRolePermissions().finally(() => {
      if (active) setPermissionVersion((value) => value + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Pill size={26} />
        </div>

        <div>
          <h2>PHARMA</h2>
          <span>WAREHOUSE SYSTEM</span>
        </div>
      </div>

      <div className="sidebar-menu">
        {menuItems.map((group, index) => (
          <div className="menu-group" key={index}>
            <p className="menu-title">{group.title}</p>

            {group.items.filter((item) =>
              !item.feature || canUseRoleFeature(item.feature, 'view')
            ).map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.path}
                  className={`menu-item ${currentPath === item.path ? 'active' : ''
                    }`}
                  onClick={() => onNavigate(item.path)}
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="sidebar-bottom">
        <button className="logout-button" onClick={onLogout}>
          <LogOut size={19} />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
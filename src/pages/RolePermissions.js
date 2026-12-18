import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import positionsService from '../services/positions.service';
import { canUseRoleFeature, loadRolePermissions } from '../rolePermissions';

const FEATURES = [
  ['dashboard', 'Dashboard'],
  ['employees', 'Nhân viên'],
  ['accounts', 'Tài khoản'],
  ['medicines', 'Thuốc'],
  ['suppliers', 'Nhà cung cấp'],
  ['batches', 'Lô thuốc'],
  ['departments', 'Khoa'],
  ['import_slips', 'Phiếu nhập'],
  ['export_slips', 'Phiếu xuất'],
  ['termination_slips', 'Phiếu hủy'],
  ['contracts', 'Hợp đồng'],
  ['role_permissions', 'Phân quyền'],
];

const ACTIONS = [
  ['view', 'Xem'],
  ['create', 'Thêm'],
  ['edit', 'Sửa'],
  ['delete', 'Xóa'],
  ['approve_confirm', 'Duyệt / xác nhận'],
];

function RolePermissions() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [, setPermissionVersion] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const matrix = await positionsService.getPermissionMatrix();
        if (!active) return;

        const roleList = Array.isArray(matrix.roles) ? matrix.roles : [];
        setRoles(roleList);
        setSelectedRoleId(String(roleList[0]?.role_id || roleList[0]?.id || ''));

        const permissionMap = {};
        (Array.isArray(matrix.permissions) ? matrix.permissions : []).forEach((item) => {
          const roleId = String(item.role_id);
          permissionMap[roleId] ||= {};
          permissionMap[roleId][`${item.feature_key}.${item.action_key}`] = Number(item.allowed) === 1;
        });
        setPermissions(permissionMap);
        await loadRolePermissions(true);
        setPermissionVersion((value) => value + 1);
      } catch (loadError) {
        if (active) setError(loadError.response?.data?.message || 'Không thể tải phân quyền.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const togglePermission = (featureKey, actionKey) => {
    const key = `${featureKey}.${actionKey}`;
    setPermissions((previous) => ({
      ...previous,
      [selectedRoleId]: {
        ...(previous[selectedRoleId] || {}),
        [key]: !previous[selectedRoleId]?.[key],
      },
    }));
  };

  const savePermissions = async () => {
    if (!selectedRoleId) return;
    setSaving(true);
    setError('');
    try {
      const rows = [];
      FEATURES.forEach(([featureKey]) => {
        ACTIONS.forEach(([actionKey]) => {
          rows.push({
            feature_key: featureKey,
            action_key: actionKey,
            allowed: Boolean(permissions[selectedRoleId]?.[`${featureKey}.${actionKey}`]),
          });
        });
      });
      await positionsService.updateRolePermissions(Number(selectedRoleId), rows);
    } catch (saveError) {
      setError(saveError.response?.data?.message || 'Không thể lưu phân quyền.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="resource-loading">Đang tải phân quyền...</p>;

  return (
    <div className="role-permissions-page">
      <div className="role-permissions-header">
        <label>
          <span>Vai trò</span>
          <select
            value={selectedRoleId}
            onChange={(event) => setSelectedRoleId(event.target.value)}
          >
            {roles.map((role) => (
              <option key={role.role_id || role.id} value={role.role_id || role.id}>
                {role.position_code} - {role.full_position_name}
              </option>
            ))}
          </select>
        </label>
        {canUseRoleFeature('role_permissions', 'edit') && <button
          type="button"
          className="primary-button"
          onClick={savePermissions}
          disabled={saving || !selectedRoleId}
        >
          <Save size={16} />
          {saving ? 'Đang lưu...' : 'Lưu quyền'}
        </button>}
      </div>

      {error && <p className="resource-error">{error}</p>}

      <div className="role-matrix-wrapper">
        <table className="role-matrix">
          <thead>
            <tr>
              <th>Chức năng</th>
              {ACTIONS.map(([, label]) => <th key={label}>{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {FEATURES.map(([featureKey, featureLabel]) => (
              <tr key={featureKey}>
                <td>{featureLabel}</td>
                {ACTIONS.map(([actionKey]) => (
                  <td key={actionKey}>
                    <input
                      type="checkbox"
                      aria-label={`${featureLabel} - ${actionKey}`}
                      checked={Boolean(
                        permissions[selectedRoleId]?.[`${featureKey}.${actionKey}`],
                      )}
                      onChange={() => togglePermission(featureKey, actionKey)}
                      disabled={!canUseRoleFeature('role_permissions', 'edit')}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RolePermissions;

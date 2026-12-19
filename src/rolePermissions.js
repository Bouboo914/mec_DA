import positionsService from './services/positions.service';

let permissionsPromise = null;

export function getStoredRolePermissions() {
  try {
    const stored = localStorage.getItem('role_permissions');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function clearStoredRolePermissions() {
  localStorage.removeItem('role_permissions');
  permissionsPromise = null;
}

export async function loadRolePermissions(force = false) {
  if (!force && permissionsPromise) return permissionsPromise;

  const roleId = localStorage.getItem('role_id');
  if (!roleId) return getStoredRolePermissions();

  permissionsPromise = positionsService.getRolePermissions(Number(roleId))
    .then((rows) => {
      const map = {};
      (Array.isArray(rows) ? rows : []).forEach((item) => {
        map[`${item.feature_key}.${item.action_key}`] = Number(item.allowed) === 1;
      });
      localStorage.setItem('role_permissions', JSON.stringify(map));
      return map;
    })
    .catch(() => getStoredRolePermissions());

  return permissionsPromise;
}

export function canUseRoleFeature(featureKey, actionKey) {
  if (actionKey === 'view') {
    return true;
  }

  const permissions = getStoredRolePermissions();
  if (permissions) {
    return permissions[`${featureKey}.${actionKey}`] === true;
  }

  const positionCode = localStorage.getItem('position_code');
  if (positionCode === 'AD' || positionCode === 'MG') return true;
  if (actionKey === 'view') {
    return ['SE', 'CM'].includes(positionCode);
  }
  if (featureKey === 'import_slips' || featureKey === 'export_slips'
    || featureKey === 'termination_slips') {
    return positionCode === 'SE';
  }
  if (featureKey === 'contracts') return positionCode === 'CM';
  return false;
}

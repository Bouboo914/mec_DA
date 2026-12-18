import { jwtDecode } from 'jwt-decode';
import { clearStoredRolePermissions } from './rolePermissions';

export function getAccessTokenExpiry(token) {
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    return Number.isFinite(decoded.exp) ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function hasValidAccessToken(token, now = Date.now()) {
  const expiry = getAccessTokenExpiry(token);
  return expiry !== null && expiry > now;
}

export function clearStoredSession() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('userid');
  localStorage.removeItem('username');
  localStorage.removeItem('employee_name');
  localStorage.removeItem('position_code');
  localStorage.removeItem('role_id');
  clearStoredRolePermissions();
}

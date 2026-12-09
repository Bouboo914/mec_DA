/**
 * @typedef {Object} Account
 * @property {number} id
 * @property {number} employee_id
 * @property {string} username
 * @property {number|null} permission_id
 * @property {string|null} last_login_time
 */

/**
 * @typedef {Object} LoginRequest
 * @property {string} username
 * @property {string} password
 */

/**
 * @typedef {Object} LoginResponse
 * @property {string} access_token
 * @property {number} userid
 * @property {string} username
 */

/**
 * @typedef {Object} RegisterRequest
 * @property {string} username
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} RegisterResponse
 * @property {string} message
 */

export { };
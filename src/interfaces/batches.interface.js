/**
 * @typedef {Object} Batch
 * @property {number} id
 * @property {number} medicine_id
 * @property {number} batch_number
 * @property {string|null} manufacture_date
 * @property {string|null} expiry_date
 * @property {number} quantity
 * @property {string|null} storage_location
 */

/**
 * @typedef {Object} CreateBatchRequest
 * @property {number} medicine_id
 * @property {number} batch_number
 * @property {string|null} manufacture_date
 * @property {string|null} expiry_date
 * @property {number} quantity
 * @property {string|null} storage_location
 */

/**
 * @typedef {Object} ExpiryDetailRequest
 * @property {number} medicine_id
 * @property {number} batch_number
 * @property {string|null} manufacture_date
 * @property {string|null} expiry_date
 * @property {number} quantity
 * @property {string|null} storage_location
 * @property {string|null} medicine_name
 */

export { };
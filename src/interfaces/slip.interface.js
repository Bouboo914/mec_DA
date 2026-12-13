/**
 * @typedef {Object} BaseSlip
 * @property {number} id
 * @property {number} employee_account_id
 * @property {number} manager_account_id
 * @property {string|null} created_at
 * @property {string|null} note
 * @property {number} total_amount
 * @property {number|null} status
 * @property {string|null} updated_at
 */

/**
 * @typedef {BaseSlip & {
 *   supplier_id: number,
 *   import_date: string|null
 * }} ImportSlip
 */

/**
 * @typedef {BaseSlip & {
 *   department_id: number,
 *   export_date: string|null
 * }} ExportSlip
 */

/**
 * @typedef {BaseSlip & {
 *   department_id: number,
 *   termination_date: string|null
 * }} TerminationSlip
 */

/**
 * @typedef {Object} SlipDetail
 * @property {number} id
 * @property {number|null} import_slip_id
 * @property {number|null} export_slip_id
 * @property {number|null} destruction_slip_id
 * @property {number|null} contract_id
 * @property {number} medicine_id
 * @property {number} batch_id
 * @property {number} quantity
 * @property {number} total_amount
 */

export { };
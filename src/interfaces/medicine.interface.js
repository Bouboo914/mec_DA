/**
 * @typedef {Object} Medicine
 * @property {number} id
 * @property {string} name
 * @property {string|null} active_ingredient
 * @property {number|null} strength
 * @property {string|null} unit
 * @property {string|null} dosage_form
 * @property {string|null} indication
 * @property {string|null} contraindication
 * @property {number|null} import_price
 * @property {number|null} sale_price
 */

/**
 * @typedef {Object} CreateMedicineRequest
 * @property {string} name
 * @property {string} [active_ingredient]
 * @property {number} [strength]
 * @property {string} [unit]
 * @property {string} [dosage_form]
 * @property {string} [indication]
 * @property {string} [contraindication]
 * @property {number} [import_price]
 * @property {number} [sale_price]
 */

export { };
import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Database,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import SearchableSelect from './SearchableSelect';
import { canUseRoleFeature, loadRolePermissions } from '../rolePermissions';
import { formatDateTime } from '../dateUtils';

function getErrorMessage(error) {
  const message = error && error.response && error.response.data
    ? error.response.data.message
    : null;

  if (Array.isArray(message)) {
    return message.join(', ');
  }

  return message || (error && error.message) || 'Đã xảy ra lỗi.';
}

function getInputValue(value, field) {
  if (value === null || value === undefined) {
    return '';
  }

  if (field.type === 'date') {
    const text = value instanceof Date ? value.toISOString() : String(value).trim();
    if (value instanceof Date || /(?:Z|[+-]\d{2}:\d{2})$/i.test(text)) {
      const date = value instanceof Date ? value : new Date(text);
      if (!Number.isNaN(date.getTime())) {
        const pad = (part) => String(part).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
      }
    }

    return text.slice(0, 10);
  }
  if (field.type === 'datetime-local') {
    const text = String(value).trim();
    const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(text);
    if (value instanceof Date || hasTimezone) {
      const date = value instanceof Date ? value : new Date(text);
      if (!Number.isNaN(date.getTime())) {
        const pad = (part) => String(part).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
          + `T${pad(date.getHours())}:${pad(date.getMinutes())}`;
      }
    }

    return text.replace(' ', 'T').slice(0, 16);
  }

  return String(value);
}

function getMySqlDateTime(value) {
  const rawValue = String(value).trim();
  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(rawValue);
  const localValue = value instanceof Date || hasTimezone
    ? getInputValue(value, { type: 'datetime-local' })
    : rawValue;
  const dateTime = localValue
    .replace('T', ' ')
    .replace(/\.\d+(?=(?:Z|[+-]\d{2}:\d{2})?$)/, '')
    .replace(/(?:Z|[+-]\d{2}:\d{2})$/, '');

  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(dateTime)) {
    return `${dateTime}:00`;
  }

  return dateTime.slice(0, 19);
}

function getFieldValue(value, field) {
  if (
    field.type === 'number'
    || field.type === 'searchable-select'
    || field.valueType === 'number'
  ) {
    return value === '' ? null : Number(value);
  }
  if (field.type === 'date' && value) {
    return `${getInputValue(value, field)} 00:00:00`;
  }
  if (field.type === 'datetime-local' && value) {
    return getMySqlDateTime(value);
  }
  if (value === '' && field.nullable) {
    return null;
  }

  return value;
}

function buildPayload(values, fields, preservedFields = []) {
  const payload = {};
  const payloadFields = fields.filter((field) => !field.excludeFromPayload);
  const keys = [...new Set([
    ...payloadFields.map((field) => field.key),
    ...preservedFields,
  ])];

  keys.forEach((key) => {
    const field = payloadFields.find((item) => item.key === key);
    payload[key] = field
      ? getFieldValue(values[key], field)
      : values[key] ?? null;
  });

  return payload;
}

function GeneratedPreviewField({ field, mode, value, dependentValue }) {
  const [preview, setPreview] = useState(value || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    if (mode !== 'create') {
      setPreview(value || '');
      return () => {
        active = false;
      };
    }

    if (!dependentValue) {
      setPreview('');
      setLoading(false);
      setError('');
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError('');
    field.previewService.getUsernamePreview(Number(dependentValue))
      .then((result) => {
        if (active) setPreview(result.username || '');
      })
      .catch((failure) => {
        if (active) setError(getErrorMessage(failure));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dependentValue, field.previewService, mode, value]);

  return (
    <>
      <input
        type="text"
        value={preview}
        readOnly
        placeholder={loading ? 'Đang tạo tên đăng nhập...' : field.placeholder}
      />
      {error && <span className="resource-error">{error}</span>}
    </>
  );
}

function MedicineUnitPriceField({ field, values, disabled, setValues }) {
  const medicineId = values[field.medicineKey];
  const [salePrice, setSalePrice] = useState(null);
  const [priceMedicineId, setPriceMedicineId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    if (medicineId === '' || medicineId === null || medicineId === undefined) {
      setSalePrice(null);
      setPriceMedicineId(null);
      setLoading(false);
      setError('');
      return () => {
        active = false;
      };
    }

    setSalePrice(null);
    setPriceMedicineId(null);
    setLoading(true);
    setError('');
    field.optionsService.getById(Number(medicineId))
      .then((result) => {
        const medicine = Array.isArray(result) ? result[0] : result;
        const rawPrice = medicine && medicine.sale_price;
        const price = Number(rawPrice);
        if (
          rawPrice === null
          || rawPrice === undefined
          || rawPrice === ''
          || !Number.isFinite(price)
          || price < 0
        ) {
          throw new Error('Giá bán của thuốc không hợp lệ.');
        }
        if (active) {
          setSalePrice(price);
          setPriceMedicineId(medicineId);
        }
      })
      .catch((failure) => {
        if (active) setError(getErrorMessage(failure));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [field.optionsService, medicineId]);

  const currentSalePrice = String(priceMedicineId) === String(medicineId)
    ? salePrice
    : null;

  useEffect(() => {
    setValues((previous) => (
      String(previous[field.key] ?? '') === String(currentSalePrice ?? '')
        ? previous
        : { ...previous, [field.key]: currentSalePrice ?? '' }
    ));
  }, [currentSalePrice, field.key, setValues]);

  return (
    <>
      <input
        type="number"
        value={getInputValue(values[field.key], field)}
        readOnly
        required
        disabled={disabled}
        placeholder={loading ? 'Đang tải giá bán...' : 'Giá bán mỗi đơn vị'}
      />
      {error && <span className="resource-error">{error}</span>}
    </>
  );
}

function CalculatedTotalField({ field, values, disabled, setValues }) {
  const unitPrice = values[field.unitPriceKey];
  const quantity = values[field.quantityKey];

  useEffect(() => {
    const unitPriceNumber = Number(unitPrice);
    const quantityNumber = Number(quantity);
    const total = unitPrice !== '' && unitPrice !== null && unitPrice !== undefined
      && quantity !== '' && quantity !== null && quantity !== undefined
      && Number.isFinite(unitPriceNumber)
      && Number.isFinite(quantityNumber)
      && quantityNumber >= 0
      ? unitPriceNumber * quantityNumber
      : '';

    setValues((previous) => (
      String(previous[field.key] ?? '') === String(total)
        ? previous
        : { ...previous, [field.key]: total }
    ));
  }, [field.key, quantity, setValues, unitPrice]);

  return (
    <input
      type="number"
      value={getInputValue(values[field.key], field)}
      readOnly
      required
      disabled={disabled}
      placeholder="Tự tính theo đơn giá × số lượng"
    />
  );
}

function renderCell(value, column, item, context = {}) {
  if (column.render) {
    return column.render(value, item, context);
  }
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  if (value instanceof Date) {
    return formatDateTime(value);
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return formatDateTime(value);
}

function getSlipDetailTotals(details, parentKey) {
  return details.reduce((totals, detail) => {
    const parentId = detail[parentKey];
    if (parentId === null || parentId === undefined) {
      return totals;
    }

    const rawAmount = detail.total_amount;
    const amount = Number(rawAmount);
    if (
      rawAmount === null
      || rawAmount === undefined
      || rawAmount === ''
      || !Number.isFinite(amount)
    ) {
      throw new Error('Chi tiết phiếu có thành tiền không hợp lệ.');
    }

    const key = String(parentId);
    totals[key] = (totals[key] || 0) + amount;
    return totals;
  }, {});
}

function getDateOnly(value) {
  if (value === null || value === undefined || value === '') return '';
  const text = String(value).trim();
  const match = text.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];

  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function compareSortValues(firstValue, secondValue) {
  const first = firstValue === null || firstValue === undefined ? '' : firstValue;
  const second = secondValue === null || secondValue === undefined ? '' : secondValue;

  const firstNumber = typeof first === 'number' ? first : Number(first);
  const secondNumber = typeof second === 'number' ? second : Number(second);
  if (
    String(first).trim() !== ''
    && String(second).trim() !== ''
    && Number.isFinite(firstNumber)
    && Number.isFinite(secondNumber)
  ) {
    return firstNumber - secondNumber;
  }

  const firstDate = getDateOnly(first);
  const secondDate = getDateOnly(second);
  if (firstDate && secondDate) return firstDate.localeCompare(secondDate);

  return String(first).localeCompare(String(second), 'vi', {
    numeric: true,
    sensitivity: 'base',
  });
}

function RecordEditor({
  title,
  fields,
  mode,
  record,
  defaults,
  preservedFields,
  busy,
  error,
  onCancel,
  onSave,
}) {
  const [validationError, setValidationError] = useState('');
  const positionCode = localStorage.getItem('position_code');
  const visibleFields = fields.filter(
    (field) => !(field.hiddenForPositions || []).includes(positionCode),
  );
  const [values, setValues] = useState(() => {
    const initialValues = { ...defaults, ...(record || {}) };

    fields.forEach((field) => {
      if (field.key === 'password' && mode === 'edit') {
        initialValues[field.key] = '';
      } else if (initialValues[field.key] === undefined || initialValues[field.key] === null) {
        initialValues[field.key] = field.defaultValue ?? '';
      }
    });

    return initialValues;
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const missingSelection = visibleFields.find((field) => {
      const isRequired = field.requiredOnCreate
        ? mode === 'create'
        : field.required !== false;
      const value = values[field.key];
      return field.type === 'searchable-select'
        && isRequired
        && (value === '' || value === null || value === undefined);
    });

    if (missingSelection) {
      setValidationError(`Chọn ${missingSelection.label} từ danh sách.`);
      return;
    }

    const missingCalculatedValue = visibleFields.find(
      (field) => ['calculated-price', 'calculated-total'].includes(field.type)
        && (values[field.key] === '' || values[field.key] === null || values[field.key] === undefined),
    );
    if (missingCalculatedValue) {
      setValidationError(`${missingCalculatedValue.label} chưa thể tính được. Kiểm tra thuốc và số lượng.`);
      return;
    }

    setValidationError('');
    onSave(buildPayload(values, visibleFields, preservedFields));
  };

  return (
    <div className="resource-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel();
    }}>
      <section
        className="resource-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resource-editor-title"
      >
        <div className="resource-modal-heading">
          <h3 id="resource-editor-title">{title}</h3>
          <button type="button" className="icon-button" onClick={onCancel} disabled={busy} aria-label="Đóng" title="Đóng">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="resource-form-grid">
            {visibleFields.map((field) => {
              const isRequired = field.requiredOnCreate
                ? mode === 'create'
                : field.required !== false;
              const value = getInputValue(values[field.key], field);
              const isReadOnly = field.readOnly
                || (mode === 'edit' && field.readOnlyOnEdit);

              return (
                <label className="resource-form-field" key={field.key}>
                  <span>{field.label}</span>
                  {field.type === 'textarea' ? (
                    <textarea
                      name={field.key}
                      value={value}
                      required={isRequired}
                      onChange={(event) => setValues((previous) => ({
                        ...previous,
                        [field.key]: event.target.value,
                      }))}
                    />
                  ) : field.type === 'searchable-select' ? (
                    <SearchableSelect
                      field={field}
                      value={values[field.key]}
                      values={values}
                      required={isRequired}
                      disabled={busy || isReadOnly}
                      onChange={(value, option) => {
                        setValidationError('');
                        setValues((previous) => {
                          const dependentValues = option && field.onSelect
                            ? field.onSelect(option, previous)
                            : {};
                          const nextValues = {
                            ...previous,
                            ...dependentValues,
                            [field.key]: value,
                          };

                          if (value === '') {
                            (field.clearFieldsOnEmpty || []).forEach((key) => {
                              nextValues[key] = '';
                            });
                          }

                          return nextValues;
                        });
                      }}
                    />
                  ) : field.type === 'generated-preview' ? (
                    <GeneratedPreviewField
                      field={field}
                      mode={mode}
                      value={values[field.key]}
                      dependentValue={values[field.dependsOn]}
                    />
                  ) : field.type === 'calculated-price' ? (
                    <MedicineUnitPriceField
                      field={field}
                      values={values}
                      disabled={busy}
                      setValues={setValues}
                    />
                  ) : field.type === 'calculated-total' ? (
                    <CalculatedTotalField
                      field={field}
                      values={values}
                      disabled={busy}
                      setValues={setValues}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      name={field.key}
                      value={value}
                      required={isRequired}
                      disabled={busy || isReadOnly}
                      onChange={(event) => setValues((previous) => ({
                        ...previous,
                        [field.key]: event.target.value,
                      }))}
                    >
                      <option value="">-- Chọn --</option>
                      {(mode === 'create' && field.createOptions
                        ? field.createOptions
                        : field.options).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name={field.key}
                      type={field.type || 'text'}
                      value={value}
                      required={isRequired}
                      min={field.min}
                      step={field.step}
                      readOnly={isReadOnly}
                      disabled={busy || field.disabled}
                      autoComplete={field.type === 'password' ? 'new-password' : undefined}
                      onChange={(event) => setValues((previous) => ({
                        ...previous,
                        [field.key]: event.target.value,
                      }))}
                    />
                  )}
                </label>
              );
            })}
          </div>

          {(error || validationError) && (
            <p className="resource-error">{error || validationError}</p>
          )}

          <div className="resource-modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel} disabled={busy}>
              Hủy
            </button>
            <button type="submit" className="primary-button" disabled={busy}>
              {busy ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function DeleteConfirmation({ label, busy, error, onCancel, onConfirm }) {
  return (
    <div className="resource-modal-backdrop">
      <section
        className="resource-modal resource-confirm-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="resource-delete-title"
      >
        <h3 id="resource-delete-title">Xác nhận xóa</h3>
        <p>Bạn có chắc muốn xóa {label} này không? Thao tác này không thể hoàn tác.</p>
        {error && <p className="resource-error">{error}</p>}
        <div className="resource-modal-actions">
          <button type="button" className="secondary-button" onClick={onCancel} disabled={busy}>
            Hủy
          </button>
          <button type="button" className="danger-button" onClick={onConfirm} disabled={busy}>
            {busy ? 'Đang xóa...' : 'Xóa'}
          </button>
        </div>
      </section>
    </div>
  );
}

function SlipDetailsModal({
  slip,
  config,
  canManage,
  canCreate,
  canEdit,
  canDelete,
  onClose,
}) {
  const [details, setDetails] = useState([]);
  const [medicinePrices, setMedicinePrices] = useState({});
  const [batches, setBatches] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [editor, setEditor] = useState(null);
  const [editorError, setEditorError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const isDraft = Number(slip.status) === 0;
  const canEditDetails = canManage && isDraft;
  const canAddDetails = canCreate && isDraft;
  const canModifyDetails = canEdit && isDraft;
  const canRemoveDetails = canDelete && isDraft;
  const detailTotals = getSlipDetailTotals(details, config.parentKey);

  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      setLoading(true);
      setError('');
      setMedicinePrices({});
      setBatches({});
      try {
        const response = await config.service.getAll();
        if (!Array.isArray(response)) {
          throw new Error('Dữ liệu chi tiết phiếu không đúng định dạng.');
        }

        const matchingDetails = response.filter(
          (detail) => Number(detail[config.parentKey]) === Number(slip.id),
        );
        if (active) setDetails(matchingDetails);

        if (config.medicineService) {
          const medicines = await config.medicineService.getAll();
          if (!Array.isArray(medicines)) {
            throw new Error('Dữ liệu giá thuốc không đúng định dạng.');
          }

          const prices = {};
          medicines.forEach((medicine) => {
            prices[medicine.id] = medicine.sale_price;
          });
          if (active) setMedicinePrices(prices);
        }

        if (config.batchService) {
          const batchRecords = await config.batchService.getAll();
          if (!Array.isArray(batchRecords)) {
            throw new Error('Dữ liệu lô thuốc không đúng định dạng.');
          }

          const batchMap = {};
          batchRecords.forEach((batch) => {
            batchMap[String(batch.id)] = batch;
          });
          if (active) setBatches(batchMap);
        }
      } catch (loadError) {
        console.error('Failed to load slip details:', loadError);
        if (active) setError(getErrorMessage(loadError));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetails();
    return () => {
      active = false;
    };
  }, [config, refreshKey, slip.id]);

  const openEditor = (mode, record = null) => {
    const defaults = mode === 'create'
      ? config.createDefaults(slip)
      : {};
    setEditor({ mode, record, defaults });
    setEditorError('');
  };

  const saveDetail = async (values) => {
    setSaving(true);
    setEditorError('');

    try {
      if (editor.mode === 'create') {
        await config.service.create(values);
      } else {
        await config.service.update(editor.record.id, values);
      }
      setEditor(null);
      setRefreshKey((key) => key + 1);
    } catch (saveError) {
      console.error('Failed to save slip detail:', saveError);
      setEditorError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await config.service.delete(deleteTarget.id);
      setDeleteTarget(null);
      setRefreshKey((key) => key + 1);
    } catch (deleteFailure) {
      console.error('Failed to delete slip detail:', deleteFailure);
      setDeleteError(getErrorMessage(deleteFailure));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="resource-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className="resource-modal resource-slip-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="slip-details-title"
      >
        <div className="resource-modal-heading">
          <div>
            <h3 id="slip-details-title">{config.title} #{slip.id}</h3>
            <span className={`slip-status ${isDraft ? 'draft' : 'confirmed'}`}>
              {isDraft ? 'Bản nháp' : 'Đã xác nhận'}
            </span>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Đóng" title="Đóng">
            <X size={18} />
          </button>
        </div>

        <div className="slip-summary">
          {config.summaryFields.map((field) => (
            <div className="slip-summary-field" key={field.key}>
              <span>{field.label}</span>
              <strong>
                {renderCell(slip[field.key], field, slip, {
                  medicinePrices,
                  batches,
                  slipTotals: detailTotals,
                })}
              </strong>
            </div>
          ))}
        </div>

        <div className="slip-detail-heading">
          <h4>Chi tiết thuốc</h4>
          {canAddDetails && (
            <button type="button" className="primary-button" onClick={() => openEditor('create')}>
              <Plus size={16} />
              Thêm chi tiết
            </button>
          )}
        </div>

        {error && <p className="resource-error">{error}</p>}
        {loading ? (
          <p className="resource-loading">Đang tải chi tiết phiếu...</p>
        ) : (
          <div className="resource-table-wrapper">
            <table className="resource-table resource-detail-table">
              <thead>
                <tr>
                  {config.columns.map((column) => <th key={column.key}>{column.label}</th>)}
                  {(canModifyDetails || canRemoveDetails) && <th>Thao tác</th>}
                </tr>
              </thead>
              <tbody>
                {details.length === 0 ? (
                  <tr>
                    <td colSpan={config.columns.length + ((canModifyDetails || canRemoveDetails) ? 1 : 0)}>
                      <div className="empty-data">
                        <Database size={26} />
                        <p>Phiếu chưa có chi tiết thuốc.</p>
                      </div>
                    </td>
                  </tr>
                ) : details.map((detail) => (
                  <tr key={detail.id}>
                    {config.columns.map((column) => (
                      <td key={column.key}>
                        {renderCell(detail[column.key], column, detail, {
                          medicinePrices,
                          batches,
                          slipTotals: detailTotals,
                        })}
                      </td>
                    ))}
                    {(canModifyDetails || canRemoveDetails) && (
                      <td className="resource-row-actions">
                        {canModifyDetails && <button
                          type="button"
                          className="icon-button edit"
                          aria-label={`Sửa chi tiết ${detail.id}`}
                          title={`Sửa chi tiết ${detail.id}`}
                          onClick={() => openEditor('edit', detail)}
                        >
                          <Pencil size={16} />
                        </button>}
                        {canRemoveDetails && <button
                          type="button"
                          className="icon-button delete"
                          aria-label={`Xóa chi tiết ${detail.id}`}
                          title={`Xóa chi tiết ${detail.id}`}
                          onClick={() => {
                            setDeleteError('');
                            setDeleteTarget(detail);
                          }}
                        >
                          <Trash2 size={16} />
                        </button>}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!canEditDetails && (
          <p className="resource-readonly-note">
            {!canManage
              ? 'Bạn chỉ có thể xem chi tiết phiếu.'
              : 'Chi tiết chỉ có thể sửa hoặc xóa khi phiếu ở trạng thái bản nháp.'}
          </p>
        )}

        <div className="resource-modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>Đóng</button>
        </div>
      </section>

      {editor && (
        <RecordEditor
          key={`${editor.mode}-${editor.record ? editor.record.id : 'new'}`}
          title={editor.mode === 'create' ? 'Thêm chi tiết phiếu' : 'Sửa chi tiết phiếu'}
          fields={config.fields}
          mode={editor.mode}
          record={editor.record}
          defaults={editor.defaults}
          preservedFields={config.parentFields}
          busy={saving}
          error={editorError}
          onCancel={() => setEditor(null)}
          onSave={saveDetail}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmation
          label="chi tiết phiếu"
          busy={deleting}
          error={deleteError}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}

function ResourcePage({
  title,
  description,
  columns,
  fields,
  service,
  createDefaults = {},
  preservedFields = [],
  details,
  accessScope,
  sortRecords,
  featureKey,
}) {
  const [records, setRecords] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [editor, setEditor] = useState(null);
  const [editorError, setEditorError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [slipTotals, setSlipTotals] = useState({});
  const [, setPermissionVersion] = useState(0);
  const positionCode = localStorage.getItem('position_code');
  const legacyCanManage = positionCode === 'AD'
    || positionCode === 'MG'
    || (accessScope === 'manageSlips' && positionCode === 'SE');
  const canCreate = featureKey
    ? canUseRoleFeature(featureKey, 'create')
    : legacyCanManage;
  const canEdit = featureKey
    ? canUseRoleFeature(featureKey, 'edit')
    : legacyCanManage;
  const canDelete = featureKey
    ? canUseRoleFeature(featureKey, 'delete')
    : legacyCanManage;
  const canManage = canCreate || canEdit || canDelete;

  useEffect(() => {
    let active = true;
    loadRolePermissions().finally(() => {
      if (active) setPermissionVersion((value) => value + 1);
    });
    return () => {
      active = false;
    };
  }, [featureKey]);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [response, detailRows] = await Promise.all([
        service.getAll(),
        details ? details.service.getAll() : Promise.resolve(null),
      ]);
      if (!Array.isArray(response)) {
        throw new Error(`Dữ liệu ${title} không đúng định dạng.`);
      }
      if (details && !Array.isArray(detailRows)) {
        throw new Error('Dữ liệu chi tiết phiếu không đúng định dạng.');
      }

      const totals = details
        ? getSlipDetailTotals(detailRows, details.parentKey)
        : {};
      setRecords(response);
      setSlipTotals(totals);
    } catch (loadError) {
      console.error(`Failed to load ${title}:`, loadError);
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [details, service, title]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords, refreshKey]);

  const orderedRecords = sortRecords ? sortRecords(records) : records;
  const filteredData = orderedRecords.filter((item) =>
    Object.values({
      ...item,
      ...(details ? { total_amount: slipTotals[String(item.id)] ?? 0 } : {}),
    }).some((value) =>
      String(value ?? '').toLowerCase().includes(keyword.toLowerCase()),
    ),
  );

  const displayedRecords = sortConfig.key
    ? [...filteredData].sort((first, second) => {
      const comparison = compareSortValues(
        first[sortConfig.key],
        second[sortConfig.key],
      );
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    })
    : filteredData;

  const handleSort = (key) => {
    setSortConfig((previous) => ({
      key,
      direction: previous.key === key && previous.direction === 'asc'
        ? 'desc'
        : 'asc',
    }));
  };

  const openEditor = (mode, record = null) => {
    const defaults = { ...(typeof createDefaults === 'function'
      ? createDefaults()
      : createDefaults) };
    setEditor({ mode, record, defaults });
    setEditorError('');
  };

  const saveRecord = async (values) => {
    setSaving(true);
    setEditorError('');

    try {
      if (editor.mode === 'create') {
        await service.create(values);
      } else {
        await service.update(editor.record.id, values);
      }
      setEditor(null);
      setRefreshKey((key) => key + 1);
    } catch (saveError) {
      console.error(`Failed to save ${title}:`, saveError);
      setEditorError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await service.delete(deleteTarget.id);
      setDeleteTarget(null);
      setRefreshKey((key) => key + 1);
    } catch (deleteFailure) {
      console.error(`Failed to delete ${title}:`, deleteFailure);
      setDeleteError(getErrorMessage(deleteFailure));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="resource-page">
      <div className="resource-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="resource-heading-actions">
          <span className="resource-count">{displayedRecords.length} bản ghi</span>
          {canCreate && (
            <button type="button" className="primary-button" onClick={() => openEditor('create')}>
              <Plus size={16} />
              Thêm mới
            </button>
          )}
        </div>
      </div>

      <div className="resource-toolbar">
        <div className="resource-search">
          <Search size={18} />
          <input
            type="text"
            placeholder={`Tìm kiếm ${title.toLowerCase()}...`}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>
      </div>

      {error && <p className="resource-error">{error}</p>}
      {loading ? (
        <p className="resource-loading">Đang tải dữ liệu...</p>
      ) : (
        <div className="resource-table-wrapper">
          <table className="resource-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key}>
                    <button
                      type="button"
                      className={`resource-sort-button ${
                        sortConfig.key === column.key ? 'active' : ''
                      }`}
                      onClick={() => handleSort(column.key)}
                      aria-label={`Sắp xếp ${column.label}`}
                      title={`Sắp xếp ${column.label}`}
                    >
                      <span>{column.label}</span>
                      {sortConfig.key === column.key
                        ? sortConfig.direction === 'asc'
                          ? <ArrowUp size={13} />
                          : <ArrowDown size={13} />
                        : <ArrowUpDown size={13} />}
                    </button>
                  </th>
                ))}
                {(canManage || details) && <th>Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {displayedRecords.length > 0 ? displayedRecords.map((item) => (
                <tr
                  key={item.id}
                  className={details ? 'resource-clickable-row' : ''}
                  onClick={details ? () => setSelectedSlip(item) : undefined}
                  onKeyDown={details ? (event) => {
                    if (event.key === 'Enter') setSelectedSlip(item);
                  } : undefined}
                  tabIndex={details ? 0 : undefined}
                >
                  {columns.map((column) => (
                    <td key={column.key}>
                      {renderCell(item[column.key], column, item, { slipTotals })}
                    </td>
                  ))}
                  {(canManage || details) && (
                    <td className="resource-row-actions">
                    {canEdit && (!details || Number(item.status) === 0) && (
                      <button
                        type="button"
                        className="icon-button edit"
                        aria-label={`Sửa ${title} ${item.id}`}
                        title={`Sửa ${title} ${item.id}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          openEditor('edit', item);
                        }}
                      >
                        <Pencil size={16} />
                      </button>
                    )}
                    {details && (
                      <button
                        type="button"
                        className="icon-button view"
                        aria-label={`Xem chi tiết ${title} ${item.id}`}
                        title={`Xem chi tiết ${title} ${item.id}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedSlip(item);
                        }}
                      >
                        <Database size={16} />
                      </button>
                    )}
                    {canDelete && (!details || Number(item.status) === 0) && (
                      <button
                        type="button"
                        className="icon-button delete"
                        aria-label={`Xóa ${title} ${item.id}`}
                        title={`Xóa ${title} ${item.id}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          setDeleteError('');
                          setDeleteTarget(item);
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                    </td>
                  )}
                </tr>
              )) : (
                <tr>
                  <td colSpan={columns.length + (canManage || details ? 1 : 0)}>
                    <div className="empty-data">
                      <Database size={30} />
                      <p>{records.length === 0 ? 'Chưa có dữ liệu' : 'Không tìm thấy dữ liệu'}</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <div className="resource-table-footer">
            <span>
              Showing {displayedRecords.length === 0 ? 0 : 1}–
              {displayedRecords.length} of {displayedRecords.length} items
            </span>
            <span>
              Showing {columns.length} of {columns.length} columns
            </span>
          </div>
        </div>
      )}

      {editor && (
        <RecordEditor
          key={`${editor.mode}-${editor.record ? editor.record.id : 'new'}`}
          title={`${editor.mode === 'create' ? 'Thêm' : 'Sửa'} ${title.toLowerCase()}`}
          fields={fields}
          mode={editor.mode}
          record={editor.record}
          defaults={editor.defaults}
          preservedFields={preservedFields}
          busy={saving}
          error={editorError}
          onCancel={() => setEditor(null)}
          onSave={saveRecord}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmation
          label={title.toLowerCase()}
          busy={deleting}
          error={deleteError}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}

      {selectedSlip && details && (
        <SlipDetailsModal
          slip={selectedSlip}
          config={details}
          canManage={canManage}
          canCreate={canCreate}
          canEdit={canEdit}
          canDelete={canDelete}
          onClose={() => {
            setSelectedSlip(null);
            setRefreshKey((key) => key + 1);
          }}
        />
      )}
    </div>
  );
}

export default ResourcePage;

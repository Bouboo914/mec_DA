import React, { useEffect, useId, useMemo, useState } from 'react';

function SearchableSelect({ field, value, values, required, disabled, onChange }) {
  const listboxId = useId();
  const [options, setOptions] = useState([]);
  const [relatedOptions, setRelatedOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const relatedServices = field.relatedOptionsServices || {};
    const relatedEntries = Object.entries(relatedServices);

    const optionRequests = [
      field.optionsService.getAll(),
      ...relatedEntries.map(([, service]) => service.getAll()),
    ];

    Promise.all(optionRequests)
      .then(([records, ...relatedRecords]) => {
        if (!Array.isArray(records)) {
          throw new Error(`Invalid options response for ${field.label}`);
        }

        const nextRelatedOptions = {};
        relatedEntries.forEach(([key], index) => {
          if (!Array.isArray(relatedRecords[index])) {
            throw new Error(`Invalid related options response for ${field.label}`);
          }
          nextRelatedOptions[key] = relatedRecords[index];
        });

        if (active) {
          setOptions(records);
          setRelatedOptions(nextRelatedOptions);
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(error.message || `Unable to load ${field.label} options.`);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [field.label, field.optionsService, field.relatedOptionsServices]);

  const selectedOption = options.find(
    (option) => String(option.id) === String(value),
  );
  const selectedLabel = selectedOption
    ? field.optionLabel(selectedOption)
    : value === null || value === undefined || value === ''
      ? ''
      : String(value);

  const filteredOptions = useMemo(() => {
    const search = query.trim().toLowerCase();
    const availableOptions = field.filterOptions
      ? field.filterOptions(options, values, relatedOptions)
      : options;
    const orderedOptions = field.sortOptions
      ? field.sortOptions(availableOptions)
      : availableOptions;
    if (!search) return orderedOptions;

    return orderedOptions.filter((option) => {
      const label = field.optionLabel(option);
      return `${option.id} ${label}`.toLowerCase().includes(search);
    });
  }, [field, options, query, relatedOptions, values]);

  const handleInputChange = (event) => {
    setQuery(event.target.value);
    onChange('');
    setIsOpen(true);
  };

  const selectOption = (option) => {
    onChange(String(option.id), option);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div
      className="searchable-select"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <input
        type="text"
        role="combobox"
        aria-controls={listboxId}
        aria-expanded={isOpen}
        aria-required={required}
        aria-autocomplete="list"
        autoComplete="off"
        value={isOpen && query ? query : selectedLabel}
        disabled={disabled}
        placeholder={loading ? 'Đang tải...' : 'Tìm và chọn...'}
        onFocus={() => {
          setQuery('');
          setIsOpen(true);
        }}
        onClick={() => {
          if (!isOpen) {
            setQuery('');
            setIsOpen(true);
          }
        }}
        onChange={handleInputChange}
      />
      {isOpen && (
        <div
          id={listboxId}
          className="searchable-select-menu"
          role="listbox"
        >
          {loading ? (
            <div className="searchable-select-message">Đang tải danh sách...</div>
          ) : loadError ? (
            <div className="searchable-select-message error">{loadError}</div>
          ) : filteredOptions.length === 0 ? (
            <div className="searchable-select-message">Không tìm thấy kết quả.</div>
          ) : filteredOptions.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={String(option.id) === String(value)}
              className="searchable-select-option"
              key={option.id}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectOption(option)}
            >
              {field.optionLabel(option)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchableSelect;

import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Check, ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Custom dropdown supporting:
 *  - mode="checkbox" (multi-select with "All" reset option & optional Custom Range date picker)
 *  - mode="radio" (single-select sorting / window dropdown)
 */
export default function FilterDropdown({
  mode = 'radio',
  icon,
  label,
  options,
  value,
  onChange,
  allValue = 'All',
  align = 'left',
  compact = false,
  wide = false,
  customRange,
  onCustomRangeChange,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleOptionClick = (optValue) => {
    if (mode === 'radio') {
      onChange(optValue);
      setOpen(false);
      return;
    }

    // Multi-select checkbox logic with "All" exclusive toggle
    const current = Array.isArray(value) ? value : [allValue];
    if (optValue === allValue) {
      onChange([allValue]);
      return;
    }

    const withoutAll = current.filter((item) => item !== allValue);
    let next;
    if (withoutAll.includes(optValue)) {
      next = withoutAll.filter((item) => item !== optValue);
      if (next.length === 0) next = [allValue];
    } else {
      next = [...withoutAll, optValue];
    }
    onChange(next);
  };

  const isSelected = (optValue) => {
    if (mode === 'radio') {
      return value === optValue;
    }
    return Array.isArray(value) && value.includes(optValue);
  };

  const showCustomRange =
    mode === 'checkbox' &&
    Array.isArray(value) &&
    value.includes('Custom Range') &&
    typeof onCustomRangeChange === 'function';

  return (
    <div className="dropdown-container" ref={rootRef}>
      <button
        type="button"
        className={`dropdown-trigger ${open ? 'open' : ''} ${compact ? 'compact' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {icon && <span className="dropdown-trigger-icon">{icon}</span>}
        <span>{label}</span>
        {open ? <ChevronUp size={15} strokeWidth={2.2} /> : <ChevronDown size={15} strokeWidth={2.2} />}
      </button>

      {open && (
        <div
          className={`dropdown-menu ${align === 'right' ? 'align-right' : ''} ${wide ? 'wide' : ''}`}
          role="listbox"
        >
          {options.map((opt) => {
            const selected = isSelected(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                className={`dropdown-option ${selected ? 'selected' : ''}`}
                onClick={() => handleOptionClick(opt.value)}
                role="option"
                aria-selected={selected}
              >
                {mode === 'checkbox' ? (
                  opt.isDateTrigger ? (
                    <Calendar size={16} strokeWidth={1.9} color="#364e5a" style={{ flexShrink: 0 }} />
                  ) : (
                    <span className={`custom-checkbox ${selected ? 'checked' : ''}`}>
                      {selected && <Check size={11} strokeWidth={3} />}
                    </span>
                  )
                ) : (
                  <span className={`custom-radio ${selected ? 'checked' : ''}`} />
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}

          {showCustomRange && (
            <div className="custom-range-box">
              <label className="custom-range-row">
                From
                <input
                  type="date"
                  value={customRange?.start || ''}
                  onChange={(e) =>
                    onCustomRangeChange({
                      ...customRange,
                      start: e.target.value,
                    })
                  }
                />
              </label>
              <label className="custom-range-row">
                To
                <input
                  type="date"
                  value={customRange?.end || ''}
                  onChange={(e) =>
                    onCustomRangeChange({
                      ...customRange,
                      end: e.target.value,
                    })
                  }
                />
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Search } from 'lucide-react';

/**
 * Custom architectural dropdown supporting glassmorphism (hero) and warm-ivory (catalog) variants
 * with grouped options, keyboard navigation, and optional live search filtering.
 */
export default function AveronSelect({
  id,
  value = '',
  onChange,
  options = [],
  groups = [],
  placeholder = 'Select',
  variant = 'ivory',
  searchable,
  searchPlaceholder = 'Filter options...',
  align = 'left',
  ariaLabel,
  className = '',
}) {
  const autoId = useId();
  const controlId = id || `averon-select-${autoId}`;
  const isGlass = variant === 'glass';
  const wrapRef = useRef(null);
  const searchInputRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState('down');
  const [query, setQuery] = useState('');

  const allItems = useMemo(() => {
    const flat = [...options];
    groups.forEach((group) => {
      (group.options || []).forEach((opt) => flat.push(opt));
    });
    return flat;
  }, [options, groups]);

  const showSearch = searchable ?? allItems.length >= 10;

  const selectedOption = useMemo(
    () => allItems.find((opt) => opt.value === value),
    [allItems, value]
  );

  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  const normalizedQuery = query.trim().toLowerCase();

  const filteredTopOptions = useMemo(() => {
    if (!normalizedQuery) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(normalizedQuery));
  }, [options, normalizedQuery]);

  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return groups;
    return groups
      .map((group) => ({
        ...group,
        options: (group.options || []).filter((opt) =>
          opt.label.toLowerCase().includes(normalizedQuery)
        ),
      }))
      .filter((group) => group.options.length > 0);
  }, [groups, normalizedQuery]);

  const hasMatches = filteredTopOptions.length > 0 || filteredGroups.length > 0;

  useEffect(() => {
    if (!open) return undefined;

    const handleOutside = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
        setQuery('');
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  useEffect(() => {
    if (open && showSearch && searchInputRef.current) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [open, showSearch]);

  const handleToggle = () => {
    if (!open && wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setPlacement(spaceBelow < 270 && spaceAbove > spaceBelow ? 'up' : 'down');
      setQuery('');
    }
    setOpen((prev) => !prev);
  };

  const handleSelect = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
    setQuery('');
  };

  const triggerClass = [
    'averon-select-trigger',
    isGlass ? 'is-glass' : variant === 'ivory-sm' ? 'is-ivory is-sm' : 'is-ivory',
    open ? 'is-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const menuClass = [
    'averon-select-menu',
    isGlass ? 'theme-glass' : 'theme-ivory',
    placement === 'up' ? 'pos-up' : 'pos-down',
    align === 'right' ? 'align-right' : 'align-left',
  ].join(' ');

  return (
    <div ref={wrapRef} className={`averon-select-wrap ${open ? 'is-open' : ''} ${className}`}>
      <button
        id={controlId}
        type="button"
        onClick={handleToggle}
        className={triggerClass}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || placeholder}
      >
        <span className="averon-select-value">{displayLabel}</span>
        <ChevronDown
          size={14}
          className={`averon-select-chevron ${open ? 'is-rotated' : ''}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: placement === 'up' ? 6 : -6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: placement === 'up' ? 6 : -6, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={menuClass}
            role="listbox"
            aria-labelledby={controlId}
          >
            {showSearch && (
              <div className="averon-select-search-box">
                <Search size={13} className="averon-select-search-icon" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="averon-select-search-input"
                  aria-label={searchPlaceholder}
                />
              </div>
            )}

            <div className="averon-select-scroll">
              {!hasMatches ? (
                <div className="averon-select-empty">No matching options</div>
              ) : (
                <>
                  {filteredTopOptions.map((opt) => {
                    const isSelected = opt.value === value;
                    return (
                      <button
                        key={`opt-${opt.value}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelect(opt.value)}
                        className={`averon-select-option ${isSelected ? 'is-selected' : ''}`}
                      >
                        <span>{opt.label}</span>
                        {isSelected && <Check size={14} className="averon-select-check" />}
                      </button>
                    );
                  })}

                  {filteredGroups.map((group) => (
                    <div key={group.label} className="averon-select-group">
                      <div className="averon-select-group-label">{group.label}</div>
                      {(group.options || []).map((opt) => {
                        const isSelected = opt.value === value;
                        return (
                          <button
                            key={`${group.label}-${opt.value}`}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelect(opt.value)}
                            className={`averon-select-option ${isSelected ? 'is-selected' : ''}`}
                          >
                            <span>{opt.label}</span>
                            {isSelected && <Check size={14} className="averon-select-check" />}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

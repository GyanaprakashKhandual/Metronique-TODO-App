'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Search,
  X,
  Check,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  useDropdown,
  useFetchOptions,
  useSmartPosition,
  useKeyboardNavigation,
} from './Dropdown.context';
import './Dropdown.asset.css';

/**
 * Professional Dropdown Component - Enterprise Level
 * 
 * @param {Object} props - Component props
 * @param {Array} props.options - Static options array
 * @param {string} props.apiUrl - API endpoint URL for fetching options
 * @param {Object} props.apiConfig - API configuration (method, headers, dataPath, etc.)
 * @param {Function} props.onChange - Change handler for selected value(s)
 * @param {any} props.value - Selected value (single) or array (multiple)
 * @param {boolean} props.multiple - Enable multi-select mode
 * @param {boolean} props.searchable - Enable search functionality
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.searchPlaceholder - Search input placeholder
 * @param {string} props.label - Dropdown label
 * @param {boolean} props.disabled - Disabled state
 * @param {boolean} props.required - Required field
 * @param {string} props.className - Custom class for container
 * @param {string} props.triggerClassName - Custom class for trigger
 * @param {string} props.listClassName - Custom class for dropdown list
 * @param {string} props.optionClassName - Custom class for options
 * @param {string} props.searchClassName - Custom class for search input
 * @param {React.ReactNode} props.customTrigger - Custom trigger element
 * @param {Function} props.renderOption - Custom option renderer
 * @param {string} props.valueKey - Key for option value (default: 'value')
 * @param {string} props.labelKey - Key for option label (default: 'label')
 * @param {string} props.emptyMessage - Message when no options
 * @param {string} props.loadingMessage - Message during loading
 * @param {boolean} props.clearable - Show clear button
 * @param {string} props.size - Size variant (small, medium, large)
 * @param {React.ReactNode} props.startIcon - Icon at start
 * @param {React.ReactNode} props.endIcon - Custom dropdown icon
 * @param {number} props.maxHeight - Max height of dropdown list
 */
const Dropdown = forwardRef(({
  options: optionsProp = [],
  apiUrl = null,
  apiConfig = {},
  onChange,
  value,
  multiple = false,
  searchable = true,
  placeholder = 'Select option...',
  searchPlaceholder = 'Search...',
  label = '',
  disabled = false,
  required = false,
  className = '',
  triggerClassName = '',
  listClassName = '',
  optionClassName = '',
  searchClassName = '',
  customTrigger = null,
  renderOption = null,
  valueKey = 'value',
  labelKey = 'label',
  emptyMessage = 'No options available',
  loadingMessage = 'Loading...',
  clearable = true,
  size = 'medium',
  startIcon = null,
  endIcon = null,
  maxHeight = 300,
  ...rest
}, ref) => {
  const dropdownId = useRef(`dropdown-${Math.random().toString(36).substr(2, 9)}`).current;
  const { setActiveDropdown, registerDropdown } = useDropdown?.() || {};
  
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);
  const optionsContainerRef = useRef(null);
  const containerRef = useRef(null);

  // Fetch options from various sources
  const { data: fetchedOptions, loading, error } = useFetchOptions(
    optionsProp,
    apiUrl,
    apiConfig
  );

  // Normalize options to consistent format
  const normalizedOptions = useMemo(() => {
    const opts = fetchedOptions.length > 0 ? fetchedOptions : optionsProp;
    return opts.map((opt) => {
      if (typeof opt === 'string' || typeof opt === 'number') {
        return { [valueKey]: opt, [labelKey]: opt };
      }
      return opt;
    });
  }, [fetchedOptions, optionsProp, valueKey, labelKey]);

  // Filter options based on search
  const filteredOptions = useMemo(() => {
    if (!searchQuery || !searchable) return normalizedOptions;
    
    const query = searchQuery.toLowerCase();
    return normalizedOptions.filter((opt) =>
      opt[labelKey]?.toString().toLowerCase().includes(query)
    );
  }, [normalizedOptions, searchQuery, searchable, labelKey]);

  // Get selected options
  const selectedOptions = useMemo(() => {
    if (multiple) {
      const values = Array.isArray(value) ? value : [];
      return normalizedOptions.filter((opt) =>
        values.includes(opt[valueKey])
      );
    }
    return normalizedOptions.find((opt) => opt[valueKey] === value);
  }, [value, normalizedOptions, multiple, valueKey]);

  // Calculate smart position
  const position = useSmartPosition(triggerRef, dropdownRef, isOpen);

  // Register dropdown in context
  useEffect(() => {
    if (registerDropdown) {
      return registerDropdown(dropdownId, containerRef);
    }
  }, [dropdownId, registerDropdown]);

  // Handle opening dropdown
  const handleOpen = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
    setHighlightedIndex(0);
    if (setActiveDropdown) {
      setActiveDropdown(dropdownId);
    }
  }, [disabled, dropdownId, setActiveDropdown]);

  // Handle closing dropdown
  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSearchQuery('');
    setHighlightedIndex(-1);
    if (setActiveDropdown) {
      setActiveDropdown(null);
    }
  }, [setActiveDropdown]);

  // Toggle dropdown
  const handleToggle = useCallback(() => {
    if (isOpen) {
      handleClose();
    } else {
      handleOpen();
    }
  }, [isOpen, handleOpen, handleClose]);

  // Handle option selection
  const handleSelect = useCallback((option) => {
    if (multiple) {
      const values = Array.isArray(value) ? value : [];
      const optValue = option[valueKey];
      const isSelected = values.includes(optValue);
      
      const newValues = isSelected
        ? values.filter((v) => v !== optValue)
        : [...values, optValue];
      
      onChange?.(newValues);
    } else {
      onChange?.(option[valueKey]);
      handleClose();
    }
  }, [multiple, value, valueKey, onChange, handleClose]);

  // Handle clear
  const handleClear = useCallback((e) => {
    e.stopPropagation();
    onChange?.(multiple ? [] : null);
    setSearchQuery('');
  }, [multiple, onChange]);

  // Handle search
  const handleSearch = useCallback((e) => {
    setSearchQuery(e.target.value);
    setHighlightedIndex(0);
  }, []);

  // Auto-focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, searchable]);

  // Scroll highlighted option into view
  useEffect(() => {
    if (highlightedIndex >= 0 && optionsContainerRef.current) {
      const highlightedElement = optionsContainerRef.current.children[highlightedIndex];
      if (highlightedElement) {
        highlightedElement.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth',
        });
      }
    }
  }, [highlightedIndex]);

  // Keyboard navigation
  useKeyboardNavigation({
    isOpen,
    options: filteredOptions,
    highlightedIndex,
    setHighlightedIndex,
    onSelect: handleSelect,
    onClose: handleClose,
    searchable,
    searchInputRef,
  });

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    open: handleOpen,
    close: handleClose,
    toggle: handleToggle,
    contains: (target) => containerRef.current?.contains(target),
  }));

  // Check if option is selected
  const isOptionSelected = useCallback((option) => {
    if (multiple) {
      const values = Array.isArray(value) ? value : [];
      return values.includes(option[valueKey]);
    }
    return value === option[valueKey];
  }, [multiple, value, valueKey]);

  // Render display value
  const renderDisplayValue = () => {
    if (multiple) {
      const selected = Array.isArray(selectedOptions) ? selectedOptions : [];
      if (selected.length === 0) return placeholder;
      
      return (
        <div className="dropdown-multi-value">
          {selected.slice(0, 2).map((opt) => (
            <span key={opt[valueKey]} className="dropdown-badge">
              {opt[labelKey]}
            </span>
          ))}
          {selected.length > 2 && (
            <span className="dropdown-badge dropdown-badge--more">
              +{selected.length - 2}
            </span>
          )}
        </div>
      );
    }
    
    return selectedOptions?.[labelKey] || placeholder;
  };

  const hasValue = multiple
    ? Array.isArray(value) && value.length > 0
    : value !== null && value !== undefined && value !== '';

  return (
    <div
      ref={containerRef}
      className={`dropdown-wrapper dropdown-wrapper--${size} ${className}`}
      {...rest}
    >
      {/* Label */}
      {label && (
        <label className="dropdown-label">
          {label}
          {required && <span className="dropdown-required">*</span>}
        </label>
      )}

      {/* Trigger */}
      <div
        ref={triggerRef}
        className={`
          dropdown-trigger
          dropdown-trigger--${size}
          ${isOpen ? 'dropdown-trigger--open' : ''}
          ${disabled ? 'dropdown-trigger--disabled' : ''}
          ${hasValue ? 'dropdown-trigger--has-value' : ''}
          ${triggerClassName}
        `}
        onClick={handleToggle}
        role="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
      >
        {customTrigger || (
          <>
            {startIcon && <div className="dropdown-start-icon">{startIcon}</div>}
            
            <div className="dropdown-value">
              {renderDisplayValue()}
            </div>

            <div className="dropdown-actions">
              {clearable && hasValue && !disabled && (
                <motion.button
                  type="button"
                  className="dropdown-clear-btn"
                  onClick={handleClear}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  tabIndex={-1}
                  aria-label="Clear selection"
                >
                  <X size={16} />
                </motion.button>
              )}
              
              <motion.div
                className="dropdown-icon"
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                {endIcon || <ChevronDown size={18} />}
              </motion.div>
            </div>
          </>
        )}
      </div>

      {/* Dropdown List */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={dropdownRef}
            className={`dropdown-list ${listClassName}`}
            style={{
              position: 'absolute',
              top: position.top,
              left: position.left,
              width: position.width,
              maxHeight,
              zIndex: 9999,
            }}
            initial={{ opacity: 0, y: position.placement.includes('top') ? 10 : -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: position.placement.includes('top') ? 10 : -10, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          >
            {/* Search Input */}
            {searchable && (
              <div className={`dropdown-search ${searchClassName}`}>
                <Search size={16} className="dropdown-search-icon" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={handleSearch}
                  placeholder={searchPlaceholder}
                  className="dropdown-search-input"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}

            {/* Options Container */}
            <div
              ref={optionsContainerRef}
              className="dropdown-options"
              role="listbox"
              aria-multiselectable={multiple}
            >
              {/* Loading State */}
              {loading && (
                <div className="dropdown-state dropdown-state--loading">
                  <Loader2 size={20} className="dropdown-loader" />
                  <span>{loadingMessage}</span>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="dropdown-state dropdown-state--error">
                  <AlertCircle size={20} />
                  <span>{error}</span>
                </div>
              )}

              {/* Empty State */}
              {!loading && !error && filteredOptions.length === 0 && (
                <div className="dropdown-state dropdown-state--empty">
                  {emptyMessage}
                </div>
              )}

              {/* Options */}
              {!loading && !error && filteredOptions.map((option, index) => {
                const isSelected = isOptionSelected(option);
                const isHighlighted = index === highlightedIndex;

                return (
                  <motion.div
                    key={option[valueKey]}
                    className={`
                      dropdown-option
                      ${isSelected ? 'dropdown-option--selected' : ''}
                      ${isHighlighted ? 'dropdown-option--highlighted' : ''}
                      ${optionClassName}
                    `}
                    onClick={() => handleSelect(option)}
                    role="option"
                    aria-selected={isSelected}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                  >
                    {multiple && (
                      <div className={`dropdown-checkbox ${isSelected ? 'dropdown-checkbox--checked' : ''}`}>
                        {isSelected && <Check size={14} />}
                      </div>
                    )}

                    {renderOption ? (
                      renderOption(option, isSelected, isHighlighted)
                    ) : (
                      <span className="dropdown-option-label">
                        {option[labelKey]}
                      </span>
                    )}

                    {!multiple && isSelected && (
                      <Check size={16} className="dropdown-check-icon" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

Dropdown.displayName = 'Dropdown';

export default Dropdown;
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
  
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetchedOptions, setFetchedOptions] = useState([]);
  
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);
  const optionsContainerRef = useRef(null);
  const containerRef = useRef(null);

  // Fetch options from API if provided
  useEffect(() => {
    if (apiUrl) {
      setLoading(true);
      setError(null);
      fetch(apiUrl, {
        method: apiConfig.method || 'GET',
        headers: apiConfig.headers || {},
      })
        .then((res) => res.json())
        .then((data) => {
          const dataPath = apiConfig.dataPath || [];
          const options = dataPath.length > 0
            ? dataPath.reduce((obj, key) => obj?.[key], data)
            : data;
          setFetchedOptions(Array.isArray(options) ? options : []);
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message || 'Failed to fetch options');
          setLoading(false);
        });
    }
  }, [apiUrl, apiConfig]);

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

  // Handle opening dropdown
  const handleOpen = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
    setHighlightedIndex(0);
  }, [disabled]);

  // Handle closing dropdown
  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSearchQuery('');
    setHighlightedIndex(-1);
  }, []);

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
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setHighlightedIndex((prev) =>
            prev < filteredOptions.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (highlightedIndex >= 0) {
            handleSelect(filteredOptions[highlightedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          handleClose();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, highlightedIndex, filteredOptions, handleSelect, handleClose]);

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
        <div className="flex flex-wrap gap-2">
          {selected.slice(0, 2).map((opt) => (
            <span key={opt[valueKey]} className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded">
              {opt[labelKey]}
            </span>
          ))}
          {selected.length > 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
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

  const sizeClasses = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-4 py-2 text-sm',
    large: 'px-4 py-3 text-base',
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${className}`}
      {...rest}
    >
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-500 dark:text-red-400 ml-1">*</span>}
        </label>
      )}

      {/* Trigger */}
      <div
        ref={triggerRef}
        className={`
          flex items-center justify-between w-full
          ${sizeClasses[size]}
          bg-white dark:bg-gray-900
          border border-gray-300 dark:border-gray-700
          rounded-lg
          cursor-pointer
          transition-all duration-200
          ${isOpen ? 'border-blue-500 dark:border-blue-400 ring-2 ring-blue-100 dark:ring-blue-900' : 'hover:border-gray-400 dark:hover:border-gray-600'}
          ${disabled ? 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 cursor-not-allowed opacity-60 text-gray-400 dark:text-gray-600' : 'text-gray-900 dark:text-gray-100'}
          ${hasValue ? '' : 'text-gray-500 dark:text-gray-400'}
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
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {startIcon && <div className="flex-shrink-0 text-gray-600 dark:text-gray-400">{startIcon}</div>}
              
              <div className="flex-1 min-w-0 overflow-hidden">
                {renderDisplayValue()}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 ml-2">
              {clearable && hasValue && !disabled && (
                <motion.button
                  type="button"
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors duration-200"
                  onClick={handleClear}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  tabIndex={-1}
                  aria-label="Clear selection"
                >
                  <X size={16} className="text-gray-500 dark:text-gray-400" />
                </motion.button>
              )}
              
              <motion.div
                className="flex items-center justify-center text-gray-600 dark:text-gray-400"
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
            className={`absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden z-50 ${listClassName}`}
            style={{
              maxHeight: `${maxHeight}px`,
            }}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          >
            {/* Search Input */}
            {searchable && (
              <div className={`flex items-center gap-2 px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky top-0 z-10 ${searchClassName}`}>
                <Search size={16} className="text-gray-400 dark:text-gray-600 flex-shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={handleSearch}
                  placeholder={searchPlaceholder}
                  className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 outline-none"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}

            {/* Options Container */}
            <div
              ref={optionsContainerRef}
              className="overflow-y-auto"
              style={{ maxHeight: `${maxHeight - (searchable ? 60 : 0)}px` }}
              role="listbox"
              aria-multiselectable={multiple}
            >
              {/* Loading State */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-gray-400">
                  <Loader2 size={20} className="animate-spin mb-2" />
                  <span className="text-sm">{loadingMessage}</span>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="flex flex-col items-center justify-center py-8 text-red-500 dark:text-red-400">
                  <AlertCircle size={20} className="mb-2" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {/* Empty State */}
              {!loading && !error && filteredOptions.length === 0 && (
                <div className="py-8 text-center text-gray-500 dark:text-gray-400 text-sm">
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
                      flex items-center gap-3 px-4 py-3 cursor-pointer transition-all duration-150 border-l-4 border-transparent
                      ${isSelected ? 'bg-blue-50 dark:bg-blue-900 border-l-blue-500 dark:border-l-blue-400' : isHighlighted ? 'bg-gray-100 dark:bg-gray-800' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}
                      ${isSelected ? 'text-blue-900 dark:text-blue-100' : 'text-gray-900 dark:text-gray-100'}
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
                      <div className={`flex items-center justify-center w-5 h-5 border-2 rounded transition-all duration-150 flex-shrink-0 ${isSelected ? 'bg-blue-500 dark:bg-blue-600 border-blue-500 dark:border-blue-600' : 'border-gray-300 dark:border-gray-600'}`}>
                        {isSelected && <Check size={14} className="text-white" />}
                      </div>
                    )}

                    {renderOption ? (
                      renderOption(option, isSelected, isHighlighted)
                    ) : (
                      <span className="flex-1 text-sm">
                        {option[labelKey]}
                      </span>
                    )}

                    {!multiple && isSelected && (
                      <Check size={16} className="text-blue-500 dark:text-blue-400 flex-shrink-0" />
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
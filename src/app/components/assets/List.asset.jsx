'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Loader2, AlertCircle, Check } from 'lucide-react';

/**
 * Professional List Dropdown Component - Simplified & Enterprise Level
 * 
 * @param {Object} props - Component props
 * @param {Array} props.options - Static options array
 * @param {string} props.apiUrl - API endpoint URL for fetching options
 * @param {Object} props.apiConfig - API configuration (method, headers, dataPath)
 * @param {Function} props.onChange - Change handler for selected value
 * @param {any} props.value - Selected value (single only)
 * @param {string} props.placeholder - Button placeholder text
 * @param {string} props.label - List label
 * @param {boolean} props.disabled - Disabled state
 * @param {boolean} props.required - Required field
 * @param {string} props.className - Custom container class
 * @param {string} props.buttonClassName - Custom button class
 * @param {string} props.listClassName - Custom list class
 * @param {string} props.optionClassName - Custom option class
 * @param {React.ReactNode} props.buttonIcon - Custom button icon
 * @param {React.ReactNode} props.customButton - Fully custom button element
 * @param {Function} props.renderOption - Custom option renderer
 * @param {string} props.valueKey - Key for option value (default: 'value')
 * @param {string} props.labelKey - Key for option label (default: 'label')
 * @param {string} props.iconKey - Key for option icon (default: 'icon')
 * @param {string} props.emptyMessage - Message when no options
 * @param {string} props.loadingMessage - Message during loading
 * @param {string} props.size - Size variant (small, medium, large)
 * @param {number} props.maxHeight - Max height of list
 * @param {string} props.variant - Button variant (default, outlined, text)
 */
const List = forwardRef(({
  options: optionsProp = [],
  apiUrl = null,
  apiConfig = {},
  onChange,
  value,
  placeholder = 'Select option',
  label = '',
  disabled = false,
  required = false,
  className = '',
  buttonClassName = '',
  listClassName = '',
  optionClassName = '',
  buttonIcon = null,
  customButton = null,
  renderOption = null,
  valueKey = 'value',
  labelKey = 'label',
  iconKey = 'icon',
  emptyMessage = 'No options available',
  loadingMessage = 'Loading...',
  size = 'medium',
  maxHeight = 300,
  variant = 'default',
  ...rest
}, ref) => {
  const listId = useRef(`list-${Math.random().toString(36).substr(2, 9)}`).current;
  
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fetchedOptions, setFetchedOptions] = useState([]);
  
  const triggerRef = useRef(null);
  const listRef = useRef(null);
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

  // Get selected option
  const selectedOption = useMemo(() => {
    return normalizedOptions.find((opt) => opt[valueKey] === value);
  }, [value, normalizedOptions, valueKey]);

  // Handle opening list
  const handleOpen = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
    setHighlightedIndex(
      selectedOption 
        ? normalizedOptions.findIndex(opt => opt[valueKey] === value)
        : 0
    );
  }, [disabled, selectedOption, normalizedOptions, value, valueKey]);

  // Handle closing list
  const handleClose = useCallback(() => {
    setIsOpen(false);
    setHighlightedIndex(-1);
  }, []);

  // Toggle list
  const handleToggle = useCallback(() => {
    if (isOpen) {
      handleClose();
    } else {
      handleOpen();
    }
  }, [isOpen, handleOpen, handleClose]);

  // Handle option selection
  const handleSelect = useCallback((option) => {
    onChange?.(option[valueKey]);
    handleClose();
  }, [valueKey, onChange, handleClose]);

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
            prev < normalizedOptions.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (highlightedIndex >= 0) {
            handleSelect(normalizedOptions[highlightedIndex]);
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
  }, [isOpen, highlightedIndex, normalizedOptions, handleSelect, handleClose]);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    open: handleOpen,
    close: handleClose,
    toggle: handleToggle,
    contains: (target) => containerRef.current?.contains(target),
  }));

  // Check if option is selected
  const isOptionSelected = useCallback((option) => {
    return value === option[valueKey];
  }, [value, valueKey]);

  // Render button display value
  const renderButtonValue = () => {
    if (selectedOption) {
      return (
        <span className="text-gray-900 dark:text-gray-100 font-medium">
          {selectedOption[labelKey]}
        </span>
      );
    }
    return (
      <span className="text-gray-500 dark:text-gray-400">
        {placeholder}
      </span>
    );
  };

  const hasValue = value !== null && value !== undefined && value !== '';

  const sizeClasses = {
    small: 'px-3 py-2 text-sm',
    medium: 'px-4 py-2.5 text-sm',
    large: 'px-4 py-3 text-base',
  };

  const variantClasses = {
    default: 'bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600',
    outlined: 'bg-transparent border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500',
    text: 'bg-transparent border-none hover:bg-gray-100 dark:hover:bg-gray-800',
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

      {/* Button Trigger */}
      <button
        ref={triggerRef}
        type="button"
        className={`
          relative flex items-center justify-between w-full gap-3
          ${sizeClasses[size]}
          ${variantClasses[variant]}
          rounded-lg
          transition-all duration-200
          ${isOpen ? 'border-blue-500 dark:border-blue-400 ring-2 ring-blue-100 dark:ring-blue-900 ring-offset-0' : ''}
          ${disabled ? 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 cursor-not-allowed opacity-60 text-gray-400 dark:text-gray-600' : ''}
          ${buttonClassName}
        `}
        onClick={handleToggle}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-disabled={disabled}
      >
        {customButton || (
          <>
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {buttonIcon && (
                <span className="flex-shrink-0 text-gray-600 dark:text-gray-400">
                  {buttonIcon}
                </span>
              )}
              
              <div className="min-w-0 flex-1 text-left">
                {renderButtonValue()}
              </div>
            </div>

            <motion.span
              className="flex-shrink-0 text-gray-600 dark:text-gray-400"
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
            >
              <ChevronDown size={18} />
            </motion.span>
          </>
        )}
      </button>

      {/* List Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={listRef}
            className={`absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden z-50 ${listClassName}`}
            style={{
              maxHeight: `${maxHeight}px`,
            }}
            initial={{ 
              opacity: 0, 
              y: -10,
              scale: 0.95 
            }}
            animate={{ 
              opacity: 1, 
              y: 0,
              scale: 1 
            }}
            exit={{ 
              opacity: 0, 
              y: -10,
              scale: 0.95 
            }}
            transition={{ 
              duration: 0.15, 
              ease: [0.4, 0, 0.2, 1]
            }}
          >
            {/* Options Container */}
            <div
              ref={optionsContainerRef}
              className="overflow-y-auto"
              style={{ maxHeight: `${maxHeight}px` }}
              role="listbox"
              aria-label={label || 'List options'}
            >
              {/* Loading State */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-gray-400">
                  <Loader2 size={18} className="animate-spin mb-2" />
                  <span className="text-sm">{loadingMessage}</span>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="flex flex-col items-center justify-center py-8 text-red-500 dark:text-red-400">
                  <AlertCircle size={18} className="mb-2" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {/* Empty State */}
              {!loading && !error && normalizedOptions.length === 0 && (
                <div className="py-8 text-center text-gray-500 dark:text-gray-400 text-sm">
                  {emptyMessage}
                </div>
              )}

              {/* Options */}
              {!loading && !error && normalizedOptions.map((option, index) => {
                const isSelected = isOptionSelected(option);
                const isHighlighted = index === highlightedIndex;

                return (
                  <motion.button
                    key={option[valueKey]}
                    type="button"
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer transition-all duration-150 border-l-4 border-transparent
                      ${isSelected ? 'bg-blue-50 dark:bg-blue-900 border-l-blue-500 dark:border-l-blue-400 text-blue-900 dark:text-blue-100' : isHighlighted ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100'}
                      ${optionClassName}
                    `}
                    onClick={() => handleSelect(option)}
                    role="option"
                    aria-selected={isSelected}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ 
                      delay: index * 0.02,
                      duration: 0.15,
                      ease: 'easeOut'
                    }}
                  >
                    {/* Option Icon (if exists) */}
                    {option[iconKey] && (
                      <span className="flex-shrink-0 flex items-center justify-center text-gray-600 dark:text-gray-400">
                        {option[iconKey]}
                      </span>
                    )}

                    {/* Custom or Default Rendering */}
                    <div className="min-w-0 flex-1">
                      {renderOption ? (
                        renderOption(option, isSelected, isHighlighted)
                      ) : (
                        <span className="text-sm font-medium block truncate">
                          {option[labelKey]}
                        </span>
                      )}
                    </div>

                    {/* Check Icon for Selected */}
                    {isSelected && (
                      <Check size={16} className="flex-shrink-0 text-blue-500 dark:text-blue-400" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

List.displayName = 'List';

export default List;
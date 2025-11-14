'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Loader2, AlertCircle, Check } from 'lucide-react';
import {
  useList,
  useFetchListOptions,
  useSmartListPosition,
  useListKeyboardNavigation,
} from './List.context';
import './List.asset.css';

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
  const { setActiveList, registerList } = useList?.() || {};
  
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const optionsContainerRef = useRef(null);
  const containerRef = useRef(null);

  // Fetch options from various sources
  const { data: fetchedOptions, loading, error } = useFetchListOptions(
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

  // Get selected option
  const selectedOption = useMemo(() => {
    return normalizedOptions.find((opt) => opt[valueKey] === value);
  }, [value, normalizedOptions, valueKey]);

  // Calculate smart position
  const position = useSmartListPosition(triggerRef, listRef, isOpen);

  // Register list in context
  useEffect(() => {
    if (registerList) {
      return registerList(listId, containerRef);
    }
  }, [listId, registerList]);

  // Handle opening list
  const handleOpen = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
    setHighlightedIndex(
      selectedOption 
        ? normalizedOptions.findIndex(opt => opt[valueKey] === value)
        : 0
    );
    if (setActiveList) {
      setActiveList(listId);
    }
  }, [disabled, listId, setActiveList, selectedOption, normalizedOptions, value, valueKey]);

  // Handle closing list
  const handleClose = useCallback(() => {
    setIsOpen(false);
    setHighlightedIndex(-1);
    if (setActiveList) {
      setActiveList(null);
    }
  }, [setActiveList]);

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
  useListKeyboardNavigation({
    isOpen,
    options: normalizedOptions,
    highlightedIndex,
    setHighlightedIndex,
    onSelect: handleSelect,
    onClose: handleClose,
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
    return value === option[valueKey];
  }, [value, valueKey]);

  // Render button display value
  const renderButtonValue = () => {
    if (selectedOption) {
      return (
        <span className="list-button-text">
          {selectedOption[labelKey]}
        </span>
      );
    }
    return (
      <span className="list-button-placeholder">
        {placeholder}
      </span>
    );
  };

  const hasValue = value !== null && value !== undefined && value !== '';

  return (
    <div
      ref={containerRef}
      className={`list-wrapper list-wrapper--${size} ${className}`}
      {...rest}
    >
      {/* Label */}
      {label && (
        <label className="list-label">
          {label}
          {required && <span className="list-required">*</span>}
        </label>
      )}

      {/* Button Trigger */}
      <button
        ref={triggerRef}
        type="button"
        className={`
          list-button
          list-button--${variant}
          list-button--${size}
          ${isOpen ? 'list-button--open' : ''}
          ${disabled ? 'list-button--disabled' : ''}
          ${hasValue ? 'list-button--has-value' : ''}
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
            {buttonIcon && (
              <span className="list-button-icon">
                {buttonIcon}
              </span>
            )}
            
            {renderButtonValue()}

            <motion.span
              className="list-button-chevron"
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
            className={`list-dropdown ${listClassName}`}
            style={{
              position: 'absolute',
              top: position.top,
              left: position.left,
              width: position.width,
              maxHeight: position.maxHeight,
              zIndex: 9999,
            }}
            initial={{ 
              opacity: 0, 
              y: position.placement.includes('top') ? 10 : -10,
              scale: 0.95 
            }}
            animate={{ 
              opacity: 1, 
              y: 0,
              scale: 1 
            }}
            exit={{ 
              opacity: 0, 
              y: position.placement.includes('top') ? 10 : -10,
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
              className="list-options"
              role="listbox"
              aria-label={label || 'List options'}
            >
              {/* Loading State */}
              {loading && (
                <div className="list-state list-state--loading">
                  <Loader2 size={18} className="list-loader" />
                  <span>{loadingMessage}</span>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="list-state list-state--error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              {/* Empty State */}
              {!loading && !error && normalizedOptions.length === 0 && (
                <div className="list-state list-state--empty">
                  {emptyMessage}
                </div>
              )}

              {/* Options */}
              {!loading && !error && normalizedOptions.map((option, index) => {
                const isSelected = isOptionSelected(option);
                const isHighlighted = index === highlightedIndex;

                return (
                  <motion.div
                    key={option[valueKey]}
                    className={`
                      list-option
                      ${isSelected ? 'list-option--selected' : ''}
                      ${isHighlighted ? 'list-option--highlighted' : ''}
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
                      <span className="list-option-icon">
                        {option[iconKey]}
                      </span>
                    )}

                    {/* Custom or Default Rendering */}
                    {renderOption ? (
                      renderOption(option, isSelected, isHighlighted)
                    ) : (
                      <span className="list-option-label">
                        {option[labelKey]}
                      </span>
                    )}

                    {/* Check Icon for Selected */}
                    {isSelected && (
                      <Check size={16} className="list-option-check" />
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

List.displayName = 'List';

export default List;
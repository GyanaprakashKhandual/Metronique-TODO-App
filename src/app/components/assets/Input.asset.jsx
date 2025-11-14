/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, CheckCircle2, X } from 'lucide-react';
import './Input.asset.css';

/**
 * Professional Input Component - Google-inspired Design
 * 
 * @param {Object} props - Component props
 * @param {string} props.type - Input type (text, email, password, etc.)
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.label - Floating label text
 * @param {string} props.value - Input value
 * @param {Function} props.onChange - Change handler
 * @param {Function} props.onFocus - Focus handler
 * @param {Function} props.onBlur - Blur handler
 * @param {string} props.className - Custom class names
 * @param {string} props.containerClassName - Container custom class names
 * @param {string} props.labelClassName - Label custom class names
 * @param {string} props.inputClassName - Input field custom class names
 * @param {string} props.errorClassName - Error message custom class names
 * @param {string} props.helperClassName - Helper text custom class names
 * @param {boolean} props.disabled - Disabled state
 * @param {boolean} props.required - Required field
 * @param {boolean} props.error - Error state
 * @param {string} props.errorMessage - Error message text
 * @param {string} props.helperText - Helper text
 * @param {boolean} props.success - Success state
 * @param {string} props.successMessage - Success message text
 * @param {boolean} props.showClearButton - Show clear button
 * @param {React.ReactNode} props.startIcon - Icon at the start
 * @param {React.ReactNode} props.endIcon - Icon at the end
 * @param {string} props.variant - Input variant (outlined, filled, standard)
 * @param {string} props.size - Input size (small, medium, large)
 * @param {number} props.maxLength - Maximum length
 * @param {boolean} props.autoFocus - Auto focus on mount
 * @param {string} props.autoComplete - Autocomplete attribute
 * @param {string} props.name - Input name
 * @param {string} props.id - Input id
 */
const Input = forwardRef(({
    type = 'text',
    placeholder = '',
    label = '',
    value = '',
    onChange,
    onFocus,
    onBlur,
    className = '',
    containerClassName = '',
    labelClassName = '',
    inputClassName = '',
    errorClassName = '',
    helperClassName = '',
    disabled = false,
    required = false,
    error = false,
    errorMessage = '',
    helperText = '',
    success = false,
    successMessage = '',
    showClearButton = false,
    startIcon = null,
    endIcon = null,
    variant = 'outlined',
    size = 'medium',
    maxLength,
    autoFocus = false,
    autoComplete = 'off',
    name,
    id,
    ...rest
}, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [internalValue, setInternalValue] = useState(value);
    const inputRef = useRef(null);
    const isControlled = value !== undefined && onChange !== undefined;
    const currentValue = isControlled ? value : internalValue;

    useEffect(() => {
        if (!isControlled) {
            setInternalValue(value);
        }
    }, [value, isControlled]);

    const handleFocus = (e) => {
        setIsFocused(true);
        onFocus?.(e);
    };

    const handleBlur = (e) => {
        setIsFocused(false);
        onBlur?.(e);
    };

    const handleChange = (e) => {
        if (isControlled) {
            onChange(e);
        } else {
            setInternalValue(e.target.value);
            onChange?.(e);
        }
    };

    const handleClear = () => {
        if (isControlled) {
            onChange?.({ target: { value: '' } });
        } else {
            setInternalValue('');
        }
        inputRef.current?.focus();
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const hasValue = currentValue && currentValue.length > 0;
    const isFloating = isFocused || hasValue;

    const inputType = type === 'password' && showPassword ? 'text' : type;

    return (
        <div className={`input-wrapper ${containerClassName}`}>
            <div
                className={`
          input-container
          input-container--${variant}
          input-container--${size}
          ${isFocused ? 'input-container--focused' : ''}
          ${error ? 'input-container--error' : ''}
          ${success ? 'input-container--success' : ''}
          ${disabled ? 'input-container--disabled' : ''}
          ${hasValue ? 'input-container--filled' : ''}
          ${className}
        `}
            >
                {/* Start Icon */}
                {startIcon && (
                    <div className="input-icon input-icon--start">
                        {startIcon}
                    </div>
                )}

                {/* Input Field Container */}
                <div className="input-field-container">
                    {/* Floating Label */}
                    {label && (
                        <motion.label
                            htmlFor={id || name}
                            className={`input-label ${isFloating ? 'input-label--floating' : ''} ${labelClassName}`}
                            initial={false}
                            animate={{
                                y: isFloating ? -24 : 0,
                                scale: isFloating ? 0.85 : 1,
                            }}
                            transition={{
                                type: 'spring',
                                stiffness: 300,
                                damping: 25,
                            }}
                        >
                            {label}
                            {required && <span className="input-required">*</span>}
                        </motion.label>
                    )}

                    {/* Input Element */}
                    <input
                        ref={(node) => {
                            inputRef.current = node;
                            if (ref) {
                                if (typeof ref === 'function') {
                                    ref(node);
                                } else {
                                    ref.current = node;
                                }
                            }
                        }}
                        type={inputType}
                        id={id || name}
                        name={name}
                        value={currentValue}
                        onChange={handleChange}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        placeholder={!label || isFloating ? placeholder : ''}
                        disabled={disabled}
                        required={required}
                        maxLength={maxLength}
                        autoFocus={autoFocus}
                        autoComplete={autoComplete}
                        className={`input-field ${inputClassName}`}
                        aria-invalid={error}
                        aria-describedby={
                            error ? `${id || name}-error` : helperText ? `${id || name}-helper` : undefined
                        }
                        {...rest}
                    />
                </div>

                {/* End Icons & Actions */}
                <div className="input-actions">
                    {/* Clear Button */}
                    <AnimatePresence>
                        {showClearButton && hasValue && !disabled && (
                            <motion.button
                                type="button"
                                onClick={handleClear}
                                className="input-action-btn input-clear-btn"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ duration: 0.15 }}
                                tabIndex={-1}
                                aria-label="Clear input"
                            >
                                <X size={16} />
                            </motion.button>
                        )}
                    </AnimatePresence>

                    {/* Password Toggle */}
                    {type === 'password' && (
                        <button
                            type="button"
                            onClick={togglePasswordVisibility}
                            className="input-action-btn input-password-toggle"
                            tabIndex={-1}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    )}

                    {/* Status Icons */}
                    {error && (
                        <motion.div
                            className="input-status-icon input-status-icon--error"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                        >
                            <AlertCircle size={18} />
                        </motion.div>
                    )}

                    {success && !error && (
                        <motion.div
                            className="input-status-icon input-status-icon--success"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                        >
                            <CheckCircle2 size={18} />
                        </motion.div>
                    )}

                    {/* End Icon */}
                    {endIcon && !error && !success && (
                        <div className="input-icon input-icon--end">
                            {endIcon}
                        </div>
                    )}
                </div>

                {/* Focus Ring Animation */}
                <motion.div
                    className="input-focus-ring"
                    initial={false}
                    animate={{
                        scaleX: isFocused ? 1 : 0,
                    }}
                    transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 30,
                    }}
                />
            </div>

            {/* Helper Text & Error Message */}
            <AnimatePresence mode="wait">
                {error && errorMessage && (
                    <motion.p
                        id={`${id || name}-error`}
                        className={`input-message input-message--error ${errorClassName}`}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                    >
                        {errorMessage}
                    </motion.p>
                )}

                {success && successMessage && !error && (
                    <motion.p
                        className="input-message input-message--success"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                    >
                        {successMessage}
                    </motion.p>
                )}

                {helperText && !error && !success && (
                    <motion.p
                        id={`${id || name}-helper`}
                        className={`input-message input-message--helper ${helperClassName}`}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                    >
                        {helperText}
                    </motion.p>
                )}
            </AnimatePresence>

            {/* Character Count */}
            {maxLength && hasValue && (
                <motion.p
                    className="input-char-count"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    {currentValue.length} / {maxLength}
                </motion.p>
            )}
        </div>
    );
});

Input.displayName = 'Input';

export default Input;
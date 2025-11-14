/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, CheckCircle2, X } from 'lucide-react';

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

    const sizeClasses = {
        small: 'px-3 py-2 text-sm',
        medium: 'px-4 py-2.5 text-sm',
        large: 'px-4 py-3 text-base',
    };

    const variantClasses = {
        outlined: 'border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950',
        filled: 'border-b-2 border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900',
        standard: 'border-b-2 border-gray-300 dark:border-gray-700 bg-transparent',
    };

    return (
        <div className={`w-full ${containerClassName}`}>
            <div
                className={`
                    relative flex items-center gap-2
                    ${sizeClasses[size]}
                    ${variantClasses[variant]}
                    rounded-lg transition-all duration-200
                    ${isFocused ? 'border-blue-500 dark:border-blue-400 shadow-md shadow-blue-100 dark:shadow-blue-900' : ''}
                    ${error ? 'border-red-500 dark:border-red-400 bg-red-50 dark:bg-red-900/20' : ''}
                    ${success ? 'border-green-500 dark:border-green-400 bg-green-50 dark:bg-green-900/20' : ''}
                    ${disabled ? 'bg-gray-100 dark:bg-gray-800 cursor-not-allowed opacity-60 border-gray-200 dark:border-gray-700' : 'hover:border-gray-400 dark:hover:border-gray-600'}
                    ${className}
                `}
            >
                {/* Start Icon */}
                {startIcon && (
                    <div className="flex-shrink-0 text-gray-600 dark:text-gray-400">
                        {startIcon}
                    </div>
                )}

                {/* Input Field Container */}
                <div className="relative flex-1 min-w-0">
                    {/* Floating Label */}
                    {label && (
                        <motion.label
                            htmlFor={id || name}
                            className={`
                                absolute left-0 origin-left cursor-text
                                text-gray-600 dark:text-gray-400 font-medium
                                transition-colors duration-200
                                ${isFocused ? 'text-blue-600 dark:text-blue-400' : ''}
                                ${error ? 'text-red-600 dark:text-red-400' : ''}
                                ${success ? 'text-green-600 dark:text-green-400' : ''}
                                ${isFloating ? 'text-xs' : 'text-sm'}
                                ${labelClassName}
                            `}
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
                            {required && <span className="text-red-500 dark:text-red-400 ml-1">*</span>}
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
                        className={`
                            w-full bg-transparent outline-none text-gray-900 dark:text-gray-100
                            placeholder-gray-400 dark:placeholder-gray-600
                            disabled:text-gray-500 dark:disabled:text-gray-600
                            ${inputClassName}
                        `}
                        aria-invalid={error}
                        aria-describedby={
                            error ? `${id || name}-error` : helperText ? `${id || name}-helper` : undefined
                        }
                        {...rest}
                    />
                </div>

                {/* End Icons & Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                    {/* Clear Button */}
                    <AnimatePresence>
                        {showClearButton && hasValue && !disabled && (
                            <motion.button
                                type="button"
                                onClick={handleClear}
                                className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors duration-200 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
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
                            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors duration-200 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                            tabIndex={-1}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    )}

                    {/* Status Icons */}
                    {error && (
                        <motion.div
                            className="flex-shrink-0 text-red-500 dark:text-red-400"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                        >
                            <AlertCircle size={18} />
                        </motion.div>
                    )}

                    {success && !error && (
                        <motion.div
                            className="flex-shrink-0 text-green-500 dark:text-green-400"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                        >
                            <CheckCircle2 size={18} />
                        </motion.div>
                    )}

                    {/* End Icon */}
                    {endIcon && !error && !success && (
                        <div className="flex-shrink-0 text-gray-600 dark:text-gray-400">
                            {endIcon}
                        </div>
                    )}
                </div>

                {/* Focus Ring Animation */}
                <motion.div
                    className="absolute bottom-0 left-1/2 h-1 bg-gradient-to-r from-blue-400 to-blue-600 dark:from-blue-500 dark:to-blue-400 rounded-t-lg transform -translate-x-1/2"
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
                        className={`
                            mt-2 text-xs font-medium text-red-600 dark:text-red-400
                            ${errorClassName}
                        `}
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
                        className="mt-2 text-xs font-medium text-green-600 dark:text-green-400"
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
                        className={`
                            mt-2 text-xs text-gray-600 dark:text-gray-400
                            ${helperClassName}
                        `}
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
                    className="mt-2 text-xs text-gray-500 dark:text-gray-500 text-right"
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
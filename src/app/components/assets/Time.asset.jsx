/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Clock, X } from 'lucide-react';

const TimePicker = ({
    value = null,
    onChange = () => { },
    placeholder = 'Select Time',
    icon: Icon = Clock,
    label = 'Time',
    onTimeSelect = () => { },
    format = '12h',
    clearable = true,
    className = '',
    dropdownClassName = '',
    disabled = false,
    customClasses = {},
    showToday = true,
    todayLabel = 'Today',
}) => {
    const [isOpen, setIsOpen] = useState(false);
    
    // Ensure value is a Date object
    const normalizedValue = React.useMemo(() => {
        if (!value) return null;
        if (value instanceof Date) return value;
        if (typeof value === 'string') {
            const parsed = new Date(value);
            return isNaN(parsed.getTime()) ? null : parsed;
        }
        return null;
    }, [value]);
    
    const [selectedTime, setSelectedTime] = useState(normalizedValue);
    const [hours, setHours] = useState(
        normalizedValue ? normalizedValue.getHours() : format === '12h' ? 12 : 0
    );
    const [minutes, setMinutes] = useState(normalizedValue ? normalizedValue.getMinutes() : 0);
    const [period, setPeriod] = useState(normalizedValue ? (normalizedValue.getHours() >= 12 ? 'PM' : 'AM') : 'AM');
    const triggerRef = useRef(null);
    const dropdownRef = useRef(null);
    const [dropdownPosition, setDropdownPosition] = useState({
        top: 0,
        left: 0,
        placement: 'bottom',
    });

    // Calculate optimal dropdown position
    const calculatePosition = useCallback(() => {
        if (!triggerRef.current) return;

        const triggerRect = triggerRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;
        const gap = 8;
        const dropdownWidth = 300;
        const dropdownHeight = 340;

        let top = triggerRect.bottom + gap;
        let left = triggerRect.left;
        let placement = 'bottom';

        const spaceBelow = viewportHeight - triggerRect.bottom;
        const spaceAbove = triggerRect.top;

        if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
            top = triggerRect.top - dropdownHeight - gap;
            placement = 'top';
        }

        if (left + dropdownWidth > viewportWidth) {
            left = viewportWidth - dropdownWidth - 16;
        }

        if (left < 0) {
            left = 16;
        }

        setDropdownPosition({
            top: Math.max(0, top),
            left: Math.max(0, left),
            placement,
        });
    }, []);

    // Handle opening/closing
    useEffect(() => {
        if (!isOpen) return;

        calculatePosition();

        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                triggerRef.current &&
                !dropdownRef.current.contains(event.target) &&
                !triggerRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleScroll = () => {
            calculatePosition();
        };

        window.addEventListener('resize', calculatePosition);
        window.addEventListener('scroll', handleScroll, true);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            window.removeEventListener('resize', calculatePosition);
            window.removeEventListener('scroll', handleScroll, true);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, calculatePosition]);

    // Format time display
    const formatTimeDisplay = (time) => {
        if (!time) return '';
        const h = String(time.getHours()).padStart(2, '0');
        const m = String(time.getMinutes()).padStart(2, '0');

        if (format === '12h') {
            const hour12 = time.getHours() % 12 || 12;
            const period = time.getHours() >= 12 ? 'PM' : 'AM';
            return `${String(hour12).padStart(2, '0')}:${m} ${period}`;
        }

        return `${h}:${m}`;
    };

    // Handle hours change
    const handleHoursChange = (e) => {
        let value = parseInt(e.target.value);

        if (format === '12h') {
            if (value < 1) value = 12;
            if (value > 12) value = 1;
        } else {
            if (value < 0) value = 0;
            if (value > 23) value = 23;
        }

        setHours(value);
    };

    // Handle minutes change
    const handleMinutesChange = (e) => {
        let value = parseInt(e.target.value);

        if (value < 0) value = 0;
        if (value > 59) value = 59;

        setMinutes(value);
    };

    // Handle period change (AM/PM)
    const handlePeriodChange = (newPeriod) => {
        setPeriod(newPeriod);
    };

    // Select time
    const selectTime = () => {
        let finalHours = hours;

        if (format === '12h') {
            finalHours = period === 'PM' ? (hours === 12 ? 12 : hours + 12) : hours === 12 ? 0 : hours;
        }

        const newTime = new Date();
        newTime.setHours(finalHours, minutes, 0, 0);

        setSelectedTime(newTime);
        onChange(newTime);
        onTimeSelect(newTime);
        setIsOpen(false);
    };

    // Select today's time (current time)
    const selectToday = () => {
        const now = new Date();
        setSelectedTime(now);
        setHours(now.getHours());
        setMinutes(now.getMinutes());
        setPeriod(now.getHours() >= 12 ? 'PM' : 'AM');
        onChange(now);
        onTimeSelect(now);
        setIsOpen(false);
    };

    // Increment/Decrement hours
    const incrementHours = () => {
        let newHours = hours + 1;
        if (format === '12h') {
            if (newHours > 12) newHours = 1;
        } else {
            if (newHours > 23) newHours = 0;
        }
        setHours(newHours);
    };

    const decrementHours = () => {
        let newHours = hours - 1;
        if (format === '12h') {
            if (newHours < 1) newHours = 12;
        } else {
            if (newHours < 0) newHours = 23;
        }
        setHours(newHours);
    };

    // Increment/Decrement minutes
    const incrementMinutes = () => {
        let newMinutes = minutes + 5;
        if (newMinutes > 59) newMinutes = 0;
        setMinutes(newMinutes);
    };

    const decrementMinutes = () => {
        let newMinutes = minutes - 5;
        if (newMinutes < 0) newMinutes = 55;
        setMinutes(newMinutes);
    };

    return (
        <div className="relative w-full">
            <div
                ref={triggerRef}
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={`flex items-center justify-between w-full px-3 py-1.5 text-xs font-normal text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded transition-all duration-200 gap-2 hover:border-gray-400 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 ${disabled ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-60' : 'cursor-pointer'} ${className}`}
            >
                <div className="flex items-center gap-1 min-w-0">
                    {Icon && <Icon size={14} className="flex-shrink-0 text-gray-600 dark:text-gray-400 transition-colors duration-200" />}
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap">{label}</span>
                </div>
                <span className={`grow text-right text-xs font-medium whitespace-nowrap overflow-hidden text-ellipsis ${selectedTime && selectedTime instanceof Date ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
                    {selectedTime && selectedTime instanceof Date ? formatTimeDisplay(selectedTime) : placeholder}
                </span>
                {clearable && selectedTime && (
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTime(null);
                            onChange(null);
                            onTimeSelect(null);
                        }}
                        className="flex items-center justify-center p-0 bg-transparent border-none cursor-pointer text-gray-500 dark:text-gray-400 transition-all duration-200 flex-shrink-0 w-4 h-4 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900 dark:hover:text-red-300 rounded"
                        role="button"
                        tabIndex={0}
                        aria-label="Clear time"
                    >
                        <X size={14} />
                    </div>
                )}
            </div>

            {isOpen && (
                <div
                    ref={dropdownRef}
                    className={`bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden animate-in fade-in duration-200 ${dropdownClassName}`}
                    style={{
                        position: 'fixed',
                        top: `${dropdownPosition.top}px`,
                        left: `${dropdownPosition.left}px`,
                        zIndex: 50,
                        minWidth: '280px',
                        maxWidth: 'calc(100vw - 32px)',
                    }}
                >
                    {/* Time Display */}
                    <div className="p-3 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 border-b border-gray-200 dark:border-gray-700">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 font-mono tracking-wider">
                                {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}
                                {format === '12h' && <span className="text-lg ml-2 text-blue-500 dark:text-blue-300">{period}</span>}
                            </div>
                        </div>
                    </div>

                    {/* Time Input Section */}
                    <div className="p-4 space-y-4">
                        {/* Time Inputs */}
                        <div className="flex items-center justify-center gap-2 flex-wrap">
                            {/* Hours */}
                            <div className="flex flex-col items-center gap-1">
                                <button
                                    onClick={incrementHours}
                                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors duration-200 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 active:scale-90"
                                    aria-label="Increment hours"
                                >
                                    <span className="text-sm font-bold">▲</span>
                                </button>
                                <input
                                    type="number"
                                    min={format === '12h' ? 1 : 0}
                                    max={format === '12h' ? 12 : 23}
                                    value={String(hours).padStart(2, '0')}
                                    onChange={handleHoursChange}
                                    className="w-16 px-2 py-1 text-center text-lg font-bold font-mono text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900"
                                    aria-label="Hours"
                                />
                                <button
                                    onClick={decrementHours}
                                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors duration-200 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 active:scale-90"
                                    aria-label="Decrement hours"
                                >
                                    <span className="text-sm font-bold">▼</span>
                                </button>
                            </div>

                            {/* Separator */}
                            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400 pb-1">:</div>

                            {/* Minutes */}
                            <div className="flex flex-col items-center gap-1">
                                <button
                                    onClick={incrementMinutes}
                                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors duration-200 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 active:scale-90"
                                    aria-label="Increment minutes"
                                >
                                    <span className="text-sm font-bold">▲</span>
                                </button>
                                <input
                                    type="number"
                                    min="0"
                                    max="59"
                                    value={String(minutes).padStart(2, '0')}
                                    onChange={handleMinutesChange}
                                    className="w-16 px-2 py-1 text-center text-lg font-bold font-mono text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900"
                                    aria-label="Minutes"
                                />
                                <button
                                    onClick={decrementMinutes}
                                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors duration-200 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 active:scale-90"
                                    aria-label="Decrement minutes"
                                >
                                    <span className="text-sm font-bold">▼</span>
                                </button>
                            </div>

                            {/* AM/PM Toggle */}
                            {format === '12h' && (
                                <div className="flex flex-col gap-1 ml-1">
                                    <button
                                        onClick={() => handlePeriodChange('AM')}
                                        className={`px-2.5 py-1 rounded text-xs font-semibold transition-all duration-200 ${period === 'AM' ? 'bg-blue-500 dark:bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
                                    >
                                        AM
                                    </button>
                                    <button
                                        onClick={() => handlePeriodChange('PM')}
                                        className={`px-2.5 py-1 rounded text-xs font-semibold transition-all duration-200 ${period === 'PM' ? 'bg-blue-500 dark:bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
                                    >
                                        PM
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Divider */}
                        <div className="h-px bg-gray-200 dark:bg-gray-700" />

                        {/* Action Buttons */}
                        <div className="flex gap-2 flex-wrap">
                            {showToday && (
                                <button
                                    onClick={selectToday}
                                    className="flex-1 min-w-[80px] px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all duration-200 border border-blue-200 dark:border-blue-700 active:scale-95"
                                >
                                    {todayLabel}
                                </button>
                            )}
                            <button
                                onClick={selectTime}
                                className="flex-1 min-w-[80px] px-3 py-1.5 text-xs font-semibold text-white bg-blue-500 dark:bg-blue-600 rounded-lg hover:bg-blue-600 dark:hover:bg-blue-700 transition-all duration-200 active:scale-95"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TimePicker;
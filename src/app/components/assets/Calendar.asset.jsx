/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const Calendar = ({
    value = null,
    onChange = () => { },
    placeholder = 'Select Date',
    icon: Icon = null,
    label = 'Date',
    searchPlaceholder = 'Search or type date...',
    minDate = null,
    maxDate = null,
    disabledDates = [],
    onDateSelect = () => { },
    dateFormat = 'MMM DD, YYYY',
    clearable = true,
    className = '',
    dropdownClassName = '',
    disabled = false,
    showMonthYear = true,
    highlightToday = true,
    allowYearNavigation = false,
    customClasses = {},
    showSearch = false,
    searchEnabled = false,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [searchInput, setSearchInput] = useState('');
    const [selectedDate, setSelectedDate] = useState(value);
    const triggerRef = useRef(null);
    const dropdownRef = useRef(null);
    const searchInputRef = useRef(null);
    const [dropdownPosition, setDropdownPosition] = useState({
        top: 0,
        left: 0,
        placement: 'bottom',
    });

    const isSearchEnabled = showSearch || searchEnabled;

    // Calculate optimal dropdown position
    const calculatePosition = useCallback(() => {
        if (!triggerRef.current) return;

        const triggerRect = triggerRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;
        const gap = 8;
        const dropdownWidth = 288;
        const dropdownHeight = 360;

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
        setTimeout(() => {
            if (isSearchEnabled) {
                searchInputRef.current?.focus();
            }
        }, 100);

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
    }, [isOpen, calculatePosition, isSearchEnabled]);

    // Parse search input for dates
    const parseSearchDate = (input) => {
        if (!input.trim()) return null;

        const cleanInput = input.trim();
        const patterns = [
            /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/,
            /^(\d{1,2})[-\/](\d{1,2})$/,
            /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
        ];

        for (let pattern of patterns) {
            const match = cleanInput.match(pattern);
            if (match) {
                const day = parseInt(match[1]);
                const month = parseInt(match[2]) - 1;
                const year = match[3] ? parseInt(match[3]) : currentMonth.getFullYear();

                const date = new Date(year, month, day);
                if (!isNaN(date.getTime())) {
                    return date;
                }
            }
        }

        return null;
    };

    // Handle search input
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchInput(value);

        const parsedDate = parseSearchDate(value);
        if (parsedDate) {
            setCurrentMonth(parsedDate);
        }
    };

    // Handle search enter
    const handleSearchKeyDown = (e) => {
        if (e.key === 'Enter') {
            const parsedDate = parseSearchDate(searchInput);
            if (parsedDate && !isDateDisabled(parsedDate)) {
                selectDate(parsedDate);
            }
        }
    };

    // Format date helper
    const formatDate = (date) => {
        if (!date) return '';
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    };

    // Check if date is disabled
    const isDateDisabled = (date) => {
        if (minDate && date < minDate) return true;
        if (maxDate && date > maxDate) return true;
        return disabledDates.some(
            (d) =>
                d.getFullYear() === date.getFullYear() &&
                d.getMonth() === date.getMonth() &&
                d.getDate() === date.getDate()
        );
    };

    // Select date
    const selectDate = (date) => {
        if (isDateDisabled(date)) return;

        setSelectedDate(date);
        onChange(date);
        onDateSelect(date);
        setIsOpen(false);
        setSearchInput('');
    };

    // Generate calendar days
    const generateCalendarDays = () => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        const days = [];
        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(null);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            days.push(new Date(year, month, day));
        }

        return days;
    };

    // Check if date is today
    const isToday = (date) => {
        const today = new Date();
        return (
            date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth() &&
            date.getDate() === today.getDate()
        );
    };

    // Check if date is selected
    const isSelected = (date) => {
        return (
            selectedDate &&
            date.getFullYear() === selectedDate.getFullYear() &&
            date.getMonth() === selectedDate.getMonth() &&
            date.getDate() === selectedDate.getDate()
        );
    };

    const calendarDays = generateCalendarDays();
    const monthYear = currentMonth.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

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
                <span className={`flex-grow text-right text-xs font-medium whitespace-nowrap overflow-hidden text-ellipsis ${selectedDate ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
                    {selectedDate ? formatDate(selectedDate) : placeholder}
                </span>
                {clearable && selectedDate && (
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDate(null);
                            onChange(null);
                            onDateSelect(null);
                        }}
                        className="flex items-center justify-center p-0 bg-transparent border-none cursor-pointer text-gray-500 dark:text-gray-400 transition-all duration-200 flex-shrink-0 w-4 h-4 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900 dark:hover:text-red-300 rounded"
                        role="button"
                        tabIndex={0}
                        aria-label="Clear date"
                    >
                        <X size={14} />
                    </div>
                )}
            </div>

            {isOpen && (
                <div
                    ref={dropdownRef}
                    className={`bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg min-w-72 animate-in fade-in duration-200 ${dropdownClassName}`}
                    style={{
                        position: 'fixed',
                        top: `${dropdownPosition.top}px`,
                        left: `${dropdownPosition.left}px`,
                        zIndex: 50,
                    }}
                >
                    {isSearchEnabled && (
                        <div className="p-2.5 border-b border-gray-200 dark:border-gray-700 animate-in fade-in duration-200">
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder={searchPlaceholder}
                                value={searchInput}
                                onChange={handleSearchChange}
                                onKeyDown={handleSearchKeyDown}
                                className="w-full px-3 py-1.5 text-xs font-normal text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 transition-all duration-200 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:bg-white dark:focus:bg-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 font-inherit"
                            />
                        </div>
                    )}

                    {showMonthYear && (
                        <div className="flex items-center justify-between p-2.5 border-b border-gray-200 dark:border-gray-700">
                            <button
                                onClick={() =>
                                    setCurrentMonth(
                                        new Date(
                                            currentMonth.getFullYear(),
                                            currentMonth.getMonth() - 1
                                        )
                                    )
                                }
                                className="flex items-center justify-center w-6 h-6 border-none bg-transparent rounded cursor-pointer text-gray-600 dark:text-gray-400 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100 active:bg-gray-200 dark:active:bg-gray-700 active:scale-95"
                                aria-label="Previous month"
                            >
                                <ChevronLeft size={14} />
                            </button>

                            <span className="text-xs font-semibold text-gray-900 dark:text-gray-100 text-center flex-grow">
                                {monthYear}
                            </span>

                            <button
                                onClick={() =>
                                    setCurrentMonth(
                                        new Date(
                                            currentMonth.getFullYear(),
                                            currentMonth.getMonth() + 1
                                        )
                                    )
                                }
                                className="flex items-center justify-center w-6 h-6 border-none bg-transparent rounded cursor-pointer text-gray-600 dark:text-gray-400 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100 active:bg-gray-200 dark:active:bg-gray-700 active:scale-95"
                                aria-label="Next month"
                            >
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    )}

                    <div className="grid grid-cols-7 gap-0.5 p-2.5 pb-2 border-b border-gray-200 dark:border-gray-700">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                            <div key={day} className="text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide py-1">
                                {day}
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-0.5 p-2.5">
                        {calendarDays.map((date, index) => (
                            <button
                                key={index}
                                onClick={() => date && selectDate(date)}
                                disabled={!date || isDateDisabled(date)}
                                className={`aspect-square flex items-center justify-center border border-transparent rounded text-xs font-normal text-gray-900 dark:text-gray-100 bg-transparent cursor-pointer transition-all duration-150 relative overflow-hidden
                                    ${!date ? 'cursor-default pointer-events-none' : ''}
                                    ${date && isSelected(date) ? 'bg-blue-500 dark:bg-blue-600 text-white border-blue-500 dark:border-blue-600 font-semibold shadow-md shadow-blue-200 dark:shadow-blue-900' : ''}
                                    ${date && isToday(date) && highlightToday && !isSelected(date) ? 'border-blue-500 dark:border-blue-400 border-2 font-semibold text-blue-600 dark:text-blue-400' : ''}
                                    ${date && isDateDisabled(date) ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-50' : ''}
                                    ${date && !isDateDisabled(date) && !isSelected(date) ? 'hover:border-gray-400 dark:hover:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 active:scale-90' : ''}
                                `}
                            >
                                {date && date.getDate()}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Calendar;
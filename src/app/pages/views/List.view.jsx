'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    Plus, Trash2, RefreshCw, ChevronDown, Link as LinkIcon,
    User, CheckCircle2, Circle, Clock, AlertCircle, X, 
    MessageSquare, Send, Loader2, Calendar, ArrowRight, Check
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api/v1';

const STATUS_OPTIONS = ['pending', 'in-progress', 'completed', 'cancelled'];
const STATUS_COLORS = {
    'pending': 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800',
    'in-progress': 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800',
    'completed': 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800',
    'cancelled': 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800'
};

const STATUS_ICONS = {
    'pending': Circle,
    'in-progress': Clock,
    'completed': CheckCircle2,
    'cancelled': AlertCircle
};

const PRIORITY_OPTIONS = ['low', 'medium', 'high'];

const TodoListSystem = () => {
    const router = useRouter();
    const [todos, setTodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState({});
    const [newTodo, setNewTodo] = useState({
        title: '',
        description: '',
        status: 'pending',
        priority: 'medium',
        startDate: '',
        endDate: '',
        tags: []
    });

    const autoSaveTimers = useRef({});

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    const fetchTodos = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE}/to-do?limit=100`, {
                headers: getAuthHeaders()
            });
            const data = await response.json();
            if (data.success) {
                setTodos(data.data.todos);
            }
        } catch (error) {
            console.error('Error fetching todos:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTodos();
    }, [fetchTodos]);

    const autoSave = useCallback((todoId, field, value) => {
        if (autoSaveTimers.current[todoId]) {
            clearTimeout(autoSaveTimers.current[todoId]);
        }

        autoSaveTimers.current[todoId] = setTimeout(async () => {
            setSaving(prev => ({ ...prev, [todoId]: true }));

            try {
                const response = await fetch(`${API_BASE}/to-do/${todoId}`, {
                    method: 'PUT',
                    headers: getAuthHeaders(),
                    body: JSON.stringify({ [field]: value })
                });
                const data = await response.json();

                if (data.success) {
                    setTodos(prev => prev.map(t => t._id === todoId ? data.data.todo : t));
                }
            } catch (error) {
                console.error('Auto-save error:', error);
            } finally {
                setSaving(prev => ({ ...prev, [todoId]: false }));
            }
        }, 1000);
    }, []);

    const createTodo = async (todoData) => {
        try {
            setSaving(prev => ({ ...prev, new: true }));

            const response = await fetch(`${API_BASE}/to-do`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(todoData)
            });

            const data = await response.json();

            if (data.success) {
                setTodos(prev => [data.data.todo, ...prev]);
                setNewTodo({
                    title: '',
                    description: '',
                    status: 'pending',
                    priority: 'medium',
                    startDate: '',
                    endDate: '',
                    tags: []
                });
                return true;
            }
        } catch (error) {
            console.error('Create error:', error);
        } finally {
            setSaving(prev => ({ ...prev, new: false }));
        }
        return false;
    };

    const deleteTodo = async (todoId) => {
        if (!confirm('Delete this task?')) return;

        try {
            await fetch(`${API_BASE}/to-do/${todoId}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            setTodos(prev => prev.filter(t => t._id !== todoId));
        } catch (error) {
            console.error('Delete error:', error);
        }
    };

    return (
        <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-sky-50 dark:from-gray-900 dark:via-slate-900 dark:to-gray-900">
            <div className="max-w-full h-[calc(100vh-69px)] overflow-hidden">
                <div className="bg-white dark:bg-gray-800 border border-blue-100 dark:border-gray-700 shadow-xl overflow-hidden h-full flex flex-col">
                    
                    {/* Table Header - Sticky */}
                    <div className="sticky top-0 z-10 overflow-hidden border-b border-gray-200 dark:border-gray-700">
                        <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-950 dark:via-purple-950 dark:to-pink-950 border-b-2 border-indigo-400 dark:border-indigo-800">
                            <div className="col-span-3 text-xs font-bold text-white uppercase tracking-wider flex items-center">
                                <span className="bg-white/20 dark:bg-white/10 px-2 py-1 rounded backdrop-blur-sm">Title</span>
                            </div>
                            <div className="col-span-3 text-xs font-bold text-white uppercase tracking-wider flex items-center">
                                <span className="bg-white/20 dark:bg-white/10 px-2 py-1 rounded backdrop-blur-sm">Description</span>
                            </div>
                            <div className="col-span-1 text-xs font-bold text-white uppercase tracking-wider flex items-center">
                                <span className="bg-white/20 dark:bg-white/10 px-2 py-1 rounded backdrop-blur-sm">Status</span>
                            </div>
                            <div className="col-span-1 text-xs font-bold text-white uppercase tracking-wider flex items-center">
                                <span className="bg-white/20 dark:bg-white/10 px-2 py-1 rounded backdrop-blur-sm">Priority</span>
                            </div>
                            <div className="col-span-2 text-xs font-bold text-white uppercase tracking-wider flex items-center">
                                <span className="bg-white/20 dark:bg-white/10 px-2 py-1 rounded backdrop-blur-sm">Timeline</span>
                            </div>
                            <div className="col-span-2 text-xs font-bold text-white uppercase tracking-wider flex items-center justify-center">
                                <span className="bg-white/20 dark:bg-white/10 px-2 py-1 rounded backdrop-blur-sm">Actions</span>
                            </div>
                        </div>
                    </div>

                    {/* Table Body */}
                    <div className="flex-1 overflow-y-auto">
                        {/* New Todo Row */}
                        <NewTodoRow
                            todo={newTodo}
                            saving={saving.new}
                            onChange={(field, value) => setNewTodo(prev => ({ ...prev, [field]: value }))}
                            onCreate={createTodo}
                        />

                        {/* Todo Rows */}
                        {loading ? (
                            <div className="p-12 text-center">
                                <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400 mx-auto mb-4" />
                                <p className="text-gray-500 dark:text-gray-400">Loading tasks...</p>
                            </div>
                        ) : todos.length === 0 ? (
                            <div className="p-12 text-center text-gray-500 dark:text-gray-400">
                                <Circle className="w-12 h-12 mx-auto mb-4 opacity-30" />
                                <p>No tasks found</p>
                            </div>
                        ) : (
                            todos.map((todo) => (
                                <TodoRow
                                    key={todo._id}
                                    todo={todo}
                                    saving={saving[todo._id]}
                                    onChange={(field, value) => autoSave(todo._id, field, value)}
                                    onDelete={() => deleteTodo(todo._id)}
                                    router={router}
                                />
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Custom Calendar Component
const CustomCalendar = ({ value, onChange, onClose, position }) => {
    const [currentMonth, setCurrentMonth] = useState(value ? new Date(value) : new Date());
    const calendarRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (calendarRef.current && !calendarRef.current.contains(event.target)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        const days = [];
        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(null);
        }
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(i);
        }
        return days;
    };

    const handleDateClick = (day) => {
        if (day) {
            const selectedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
            const localDate = new Date(selectedDate.getTime() - (selectedDate.getTimezoneOffset() * 60000));
            const formattedDate = localDate.toISOString().split('T')[0];
            onChange(formattedDate);
            onClose();
        }
    };

    const changeMonth = (direction) => {
        setCurrentMonth(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(prev.getMonth() + direction);
            return newDate;
        });
    };

    const days = getDaysInMonth(currentMonth);
    const monthYear = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const selectedDay = value ? new Date(value).getDate() : null;
    const selectedMonth = value ? new Date(value).getMonth() : null;
    const selectedYear = value ? new Date(value).getFullYear() : null;

    return (
        <motion.div
            ref={calendarRef}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border-2 border-blue-200 dark:border-blue-700 p-4 w-72"
            style={{
                top: '100%',
                left: position === 'end' ? 'auto' : '0',
                right: position === 'end' ? '0' : 'auto',
                marginTop: '8px'
            }}
        >
            <div className="flex items-center justify-between mb-3">
                <button
                    onClick={() => changeMonth(-1)}
                    className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition-colors"
                >
                    <ChevronDown className="w-4 h-4 rotate-90 text-blue-600 dark:text-blue-400" />
                </button>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    {monthYear}
                </span>
                <button
                    onClick={() => changeMonth(1)}
                    className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition-colors"
                >
                    <ChevronDown className="w-4 h-4 -rotate-90 text-blue-600 dark:text-blue-400" />
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                    <div key={day} className="text-center text-xs font-medium text-gray-600 dark:text-gray-400 py-1">
                        {day}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {days.map((day, index) => {
                    const isSelected = day &&
                        day === selectedDay &&
                        currentMonth.getMonth() === selectedMonth &&
                        currentMonth.getFullYear() === selectedYear;
                    const isToday = day &&
                        day === new Date().getDate() &&
                        currentMonth.getMonth() === new Date().getMonth() &&
                        currentMonth.getFullYear() === new Date().getFullYear();

                    return (
                        <button
                            key={index}
                            onClick={() => handleDateClick(day)}
                            disabled={!day}
                            className={`
                                h-8 text-xs rounded-lg transition-all duration-200
                                ${!day ? 'invisible' : ''}
                                ${isSelected
                                    ? 'bg-blue-600 text-white font-semibold shadow-md'
                                    : isToday
                                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-medium'
                                        : 'hover:bg-blue-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                }
                            `}
                        >
                            {day}
                        </button>
                    );
                })}
            </div>
        </motion.div>
    );
};

// Timeline Date Selector Component
const TimelineDateSelector = ({ startDate, endDate, onStartChange, onEndChange, saving }) => {
    const [showStartCalendar, setShowStartCalendar] = useState(false);
    const [showEndCalendar, setShowEndCalendar] = useState(false);

    const formatDisplayDate = (dateStr) => {
        if (!dateStr) return 'Select';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="relative flex items-center gap-2">
            <div className="relative flex-1">
                <button
                    onClick={() => setShowStartCalendar(!showStartCalendar)}
                    title={startDate ? `Start: ${new Date(startDate).toLocaleDateString()}` : 'Select start date'}
                    className="w-full px-2 py-1.5 text-xs font-medium border-2 border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-center gap-1 bg-white dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 transition-all duration-200 hover:shadow-sm"
                >
                    {saving ? (
                        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
                    ) : (
                        <Calendar className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                    )}
                    <span className="truncate">{formatDisplayDate(startDate)}</span>
                </button>
                <AnimatePresence>
                    {showStartCalendar && (
                        <CustomCalendar
                            value={startDate}
                            onChange={onStartChange}
                            onClose={() => setShowStartCalendar(false)}
                            position="start"
                        />
                    )}
                </AnimatePresence>
            </div>

            <div className="flex items-center">
                <ArrowRight className="w-3 h-3 text-blue-500 dark:text-blue-400" />
            </div>

            <div className="relative flex-1">
                <button
                    onClick={() => setShowEndCalendar(!showEndCalendar)}
                    title={endDate ? `End: ${new Date(endDate).toLocaleDateString()}` : 'Select end date'}
                    className="w-full px-2 py-1.5 text-xs font-medium border-2 border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-center gap-1 bg-white dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 transition-all duration-200 hover:shadow-sm"
                >
                    {saving ? (
                        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
                    ) : (
                        <Calendar className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                    )}
                    <span className="truncate">{formatDisplayDate(endDate)}</span>
                </button>
                <AnimatePresence>
                    {showEndCalendar && (
                        <CustomCalendar
                            value={endDate}
                            onChange={onEndChange}
                            onClose={() => setShowEndCalendar(false)}
                            position="end"
                        />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

// New Todo Row Component
const NewTodoRow = ({ todo, saving, onChange, onCreate }) => {
    const [isFocused, setIsFocused] = useState(false);
    const [localSaving, setLocalSaving] = useState(false);

    const handleKeyPress = async (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (todo.title.trim()) {
                setLocalSaving(true);
                const success = await onCreate(todo);
                setLocalSaving(false);
                if (success) {
                    setIsFocused(false);
                }
            }
        }
    };

    const handleDateChange = async (field, value) => {
        onChange(field, value);
        if (todo.title.trim()) {
            setLocalSaving(true);
            setTimeout(() => setLocalSaving(false), 500);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-12 gap-4 px-6 py-1 border-b-2 border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50/50 to-sky-50/50 dark:from-blue-900/10 dark:to-sky-900/10"
        >
            {/* Title */}
            <div className="col-span-3 relative">
                <input
                    type="text"
                    value={todo.title}
                    onChange={(e) => onChange('title', e.target.value)}
                    onKeyPress={handleKeyPress}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => !todo.title && setIsFocused(false)}
                    placeholder="Task title... (Press Enter to save)"
                    className="w-full px-3 py-1 text-sm border-2 border-blue-200 dark:border-blue-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-200"
                />
                {(saving || localSaving) && (
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                        <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                    </div>
                )}
            </div>

            {/* Description */}
            <div className="col-span-3 relative">
                <textarea
                    value={todo.description}
                    onChange={(e) => onChange('description', e.target.value)}
                    onKeyPress={handleKeyPress}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => !todo.description && setIsFocused(false)}
                    placeholder="Description..."
                    rows={1}
                    style={{
                        minHeight: '30px',
                        maxHeight: isFocused ? '90px' : '30px'
                    }}
                    className="w-full px-3 py-1 text-sm border-2 border-blue-200 dark:border-blue-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-300 overflow-hidden"
                />
            </div>

            {/* Status */}
            <div className="col-span-1 relative">
                <Dropdown
                    trigger={
                        <button className={`w-full px-3 py-2 text-xs font-semibold rounded-lg border-2 flex items-center justify-center gap-2 transition-all duration-200 hover:shadow-md ${STATUS_COLORS[todo.status]}`}>
                            {React.createElement(STATUS_ICONS[todo.status], { className: "w-4 h-4" })}
                            {todo.status}
                        </button>
                    }
                    items={STATUS_OPTIONS.map(s => ({ label: s, value: s }))}
                    onSelect={(item) => onChange('status', item.value)}
                />
            </div>

            {/* Priority */}
            <div className="col-span-1 relative">
                <Dropdown
                    trigger={
                        <button className="w-full px-3 py-2 text-xs font-semibold rounded-lg border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-white transition-all duration-200">
                            {todo.priority}
                        </button>
                    }
                    items={PRIORITY_OPTIONS.map(p => ({ label: p, value: p }))}
                    onSelect={(item) => onChange('priority', item.value)}
                />
            </div>

            {/* Timeline Dates */}
            <div className="col-span-2">
                <TimelineDateSelector
                    startDate={todo.startDate?.split('T')[0] || ''}
                    endDate={todo.endDate?.split('T')[0] || ''}
                    onStartChange={(value) => handleDateChange('startDate', value)}
                    onEndChange={(value) => handleDateChange('endDate', value)}
                    saving={localSaving}
                />
            </div>

            {/* Actions */}
            <div className="col-span-2 flex items-center justify-center gap-1">
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={async () => {
                        if (!todo.title || !todo.title.trim()) return;
                        setLocalSaving(true);
                        await onCreate(todo);
                        setLocalSaving(false);
                    }}
                    className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-all duration-200"
                    title="Create Task"
                >
                    <Send className="w-3 h-3" />
                </motion.button>

                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                        onChange('title', '');
                        onChange('description', '');
                        onChange('status', 'pending');
                        onChange('priority', 'medium');
                        onChange('startDate', '');
                        onChange('endDate', '');
                        onChange('tags', []);
                        setIsFocused(false);
                    }}
                    className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 rounded-md"
                    title="Reset"
                >
                    <X className="w-3 h-3" />
                </motion.button>
            </div>
        </motion.div>
    );
};

// Todo Row Component (renders existing todos)
const TodoRow = ({ todo, saving, onChange, onDelete, router }) => {
    const [localSaving, setLocalSaving] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-12 gap-4 px-6 py-2 border-b border-gray-100 dark:border-gray-700"
        >
            <div className="col-span-3">
                <input
                    type="text"
                    value={todo.title}
                    onChange={(e) => onChange('title', e.target.value)}
                    className="w-full px-3 py-1 text-sm border-2 border-transparent rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
            </div>
            <div className="col-span-3">
                <textarea
                    value={todo.description}
                    onChange={(e) => onChange('description', e.target.value)}
                    rows={1}
                    className="w-full px-3 py-1 text-sm border-2 border-transparent rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                />
            </div>
            <div className="col-span-1">
                <Dropdown
                    trigger={
                        <button className={`w-full px-3 py-2 text-xs font-semibold rounded-lg border-2 flex items-center justify-center gap-2 transition-all duration-200 ${STATUS_COLORS[todo.status]}`}>
                            {React.createElement(STATUS_ICONS[todo.status], { className: "w-4 h-4" })}
                            {todo.status}
                        </button>
                    }
                    items={STATUS_OPTIONS.map(s => ({ label: s, value: s }))}
                    onSelect={(item) => onChange('status', item.value)}
                />
            </div>
            <div className="col-span-1">
                <Dropdown
                    trigger={<button className="w-full px-3 py-2 text-xs font-semibold rounded-lg border-2 border-gray-200 bg-white text-gray-900">{todo.priority}</button>}
                    items={PRIORITY_OPTIONS.map(p => ({ label: p, value: p }))}
                    onSelect={(item) => onChange('priority', item.value)}
                />
            </div>
            <div className="col-span-2">
                <TimelineDateSelector
                    startDate={todo.startDate?.split('T')[0] || ''}
                    endDate={todo.endDate?.split('T')[0] || ''}
                    onStartChange={(value) => onChange('startDate', value)}
                    onEndChange={(value) => onChange('endDate', value)}
                    saving={saving || localSaving}
                />
            </div>
            <div className="col-span-2 flex items-center justify-center gap-1">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => router?.push(`/app/to-do/${todo.slugPath}`)}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md"
                    title="View"
                >
                    <MessageSquare className="w-3 h-3" />
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onDelete}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                    title="Delete"
                >
                    <Trash2 className="w-3 h-3" />
                </motion.button>
            </div>
        </motion.div>
    );
};

// Dropdown Component
const Dropdown = ({ trigger, items, onSelect }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({ top: true, left: true });
    const dropdownRef = useRef(null);
    const triggerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen && triggerRef.current) {
            const triggerRect = triggerRef.current.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            const viewportWidth = window.innerWidth;

            const spaceBelow = viewportHeight - triggerRect.bottom;
            const spaceAbove = triggerRect.top;
            const spaceRight = viewportWidth - triggerRect.left;
            const spaceLeft = triggerRect.left;

            setDropdownPosition({
                top: spaceBelow > 320 || spaceBelow > spaceAbove,
                left: spaceRight > 200 || spaceRight > spaceLeft
            });
        }
    }, [isOpen]);

    const getDropdownPositionClasses = () => {
        const baseClasses = "absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 min-w-[180px] max-h-64 overflow-auto";
        const positionClasses = [];

        if (dropdownPosition.top) {
            positionClasses.push("top-full mt-1");
        } else {
            positionClasses.push("bottom-full mb-1");
        }

        if (dropdownPosition.left) {
            positionClasses.push("left-0");
        } else {
            positionClasses.push("right-0");
        }

        return `${baseClasses} ${positionClasses.join(' ')}`;
    };

    return (
        <div ref={dropdownRef} className="relative">
            <div ref={triggerRef} onClick={() => setIsOpen(!isOpen)}>
                {trigger}
            </div>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className={getDropdownPositionClasses()}
                    >
                        {items.map((item, idx) => (
                            <motion.button
                                key={idx}
                                whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                                onClick={() => {
                                    onSelect(item);
                                    setIsOpen(false);
                                }}
                                className="w-full px-3 py-2 text-left text-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 first:rounded-t-lg last:rounded-b-lg border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                            >
                                <span className="font-medium text-gray-900 dark:text-white block">{item.label}</span>
                                {item.subtitle && (
                                    <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 block">{item.subtitle}</span>
                                )}
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TodoListSystem;


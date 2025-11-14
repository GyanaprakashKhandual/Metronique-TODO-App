'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    Eye,
    Trash2,
    ExternalLink,
    X,
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Clock,
    Tag,
    FileText,
    Save,
    AlertCircle,
    Paperclip,
    Image as ImageIcon,
    Link as LinkIcon,
    Loader2,
    Plus,
    Download,
    Trash
} from 'lucide-react';

// Import your custom components
import Dropdown from '@/app/components/assets/Dropdown.asset';
import Calendar from '@/app/components/assets/Calendar.asset';
import Time from '@/app/components/assets/Time.asset';

const API_BASE = 'http://localhost:5000/api/v1';

const STATUS_COLUMNS = [
    { id: 'pending', title: 'Pending', color: 'bg-yellow-500', darkColor: 'dark:bg-yellow-600' },
    { id: 'in-progress', title: 'In Progress', color: 'bg-blue-500', darkColor: 'dark:bg-blue-600' },
    { id: 'completed', title: 'Completed', color: 'bg-green-500', darkColor: 'dark:bg-green-600' },
    { id: 'cancelled', title: 'Cancelled', color: 'bg-red-500', darkColor: 'dark:bg-red-600' }
];

const PRIORITY_OPTIONS = [
    { value: 'low', label: 'Low Priority', color: 'text-green-600 dark:text-green-400' },
    { value: 'medium', label: 'Medium Priority', color: 'text-yellow-600 dark:text-yellow-400' },
    { value: 'high', label: 'High Priority', color: 'text-red-600 dark:text-red-400' }
];

export default function KanbanBoard() {
    const router = useRouter();
    const [todos, setTodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [draggedCard, setDraggedCard] = useState(null);
    const [dragOverColumn, setDragOverColumn] = useState(null);
    const [selectedTodo, setSelectedTodo] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [editedTodo, setEditedTodo] = useState(null);
    const [saving, setSaving] = useState(false);
    const [loadingStates, setLoadingStates] = useState({});
    const [newLink, setNewLink] = useState({ url: '', title: '' });
    const dragCounter = useRef({});

    useEffect(() => {
        fetchTodos();
        processPendingUpdates();
    }, []);

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    const fetchTodos = async () => {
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
    };

    const processPendingUpdates = async () => {
        const pending = JSON.parse(localStorage.getItem('pendingStatusUpdates') || '[]');

        for (const update of pending) {
            try {
                await fetch(`${API_BASE}/to-do/${update.id}`, {
                    method: 'PUT',
                    headers: getAuthHeaders(),
                    body: JSON.stringify({ status: update.status })
                });

                const newPending = JSON.parse(localStorage.getItem('pendingStatusUpdates') || '[]');
                const filtered = newPending.filter(u => u.id !== update.id);
                localStorage.setItem('pendingStatusUpdates', JSON.stringify(filtered));
            } catch (error) {
                console.error('Error processing pending update:', error);
            }
        }
    };

    const setLoadingState = (key, value) => {
        setLoadingStates(prev => ({ ...prev, [key]: value }));
    };

    const updateTodoRealtime = async (todoId, updates) => {
        // Convert Date objects to ISO strings to avoid React serialization issues
        const normalizedUpdates = Object.entries(updates).reduce((acc, [key, value]) => {
            if (value instanceof Date) {
                acc[key] = value.toISOString();
            } else {
                acc[key] = value;
            }
            return acc;
        }, {});

        setTodos(prev => prev.map(todo =>
            todo._id === todoId ? { ...todo, ...normalizedUpdates } : todo
        ));

        if (selectedTodo && selectedTodo._id === todoId) {
            setSelectedTodo(prev => ({ ...prev, ...normalizedUpdates }));
            setEditedTodo(prev => ({ ...prev, ...normalizedUpdates }));
        }

        try {
            await fetch(`${API_BASE}/to-do/${todoId}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(normalizedUpdates)
            });
        } catch (error) {
            console.error('Error updating todo:', error);
            fetchTodos();
        }
    };

    const updateTodoStatus = async (todoId, newStatus) => {
        setTodos(prev => prev.map(todo =>
            todo._id === todoId ? { ...todo, status: newStatus } : todo
        ));

        const pending = JSON.parse(localStorage.getItem('pendingStatusUpdates') || '[]');
        pending.push({ id: todoId, status: newStatus, timestamp: Date.now() });
        localStorage.setItem('pendingStatusUpdates', JSON.stringify(pending));

        try {
            await fetch(`${API_BASE}/to-do/${todoId}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ status: newStatus })
            });

            const newPending = JSON.parse(localStorage.getItem('pendingStatusUpdates') || '[]');
            const filtered = newPending.filter(u => u.id !== todoId);
            localStorage.setItem('pendingStatusUpdates', JSON.stringify(filtered));
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const deleteTodo = async (todoId) => {
        if (!confirm('Are you sure you want to delete this todo?')) return;

        setLoadingState('delete', true);
        setTodos(prev => prev.filter(todo => todo._id !== todoId));

        try {
            await fetch(`${API_BASE}/to-do/${todoId}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
        } catch (error) {
            console.error('Error deleting todo:', error);
            fetchTodos();
        } finally {
            setLoadingState('delete', false);
        }
    };

    const updateTodo = async () => {
        if (!editedTodo) return;

        setSaving(true);
        try {
            const response = await fetch(`${API_BASE}/to-do/${editedTodo._id}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(editedTodo)
            });

            const data = await response.json();
            if (data.success) {
                setTodos(prev => prev.map(todo =>
                    todo._id === editedTodo._id ? data.data.todo : todo
                ));
                setSelectedTodo(data.data.todo);
                setEditMode(false);
            }
        } catch (error) {
            console.error('Error updating todo:', error);
        } finally {
            setSaving(false);
        }
    };

    const addLink = async () => {
        if (!newLink.url || !selectedTodo) return;

        setLoadingState('addLink', true);
        const updatedLinks = [...(selectedTodo.links || []), { ...newLink, addedAt: new Date() }];

        await updateTodoRealtime(selectedTodo._id, { links: updatedLinks });
        setNewLink({ url: '', title: '' });
        setLoadingState('addLink', false);
    };

    const removeLink = async (index) => {
        if (!selectedTodo) return;

        setLoadingState(`removeLink-${index}`, true);
        const updatedLinks = selectedTodo.links.filter((_, i) => i !== index);
        await updateTodoRealtime(selectedTodo._id, { links: updatedLinks });
        setLoadingState(`removeLink-${index}`, false);
    };

    const handleDragStart = (e, todo) => {
        setDraggedCard(todo);
        e.dataTransfer.effectAllowed = 'move';
        e.currentTarget.style.opacity = '0.4';
    };

    const handleDragEnd = (e) => {
        e.currentTarget.style.opacity = '1';
        setDraggedCard(null);
        setDragOverColumn(null);
        dragCounter.current = {};
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDragEnter = (e, columnId) => {
        e.preventDefault();
        dragCounter.current[columnId] = (dragCounter.current[columnId] || 0) + 1;
        setDragOverColumn(columnId);
    };

    const handleDragLeave = (e, columnId) => {
        dragCounter.current[columnId] = (dragCounter.current[columnId] || 0) - 1;
        if (dragCounter.current[columnId] === 0) {
            setDragOverColumn(null);
        }
    };

    const handleDrop = (e, columnId) => {
        e.preventDefault();
        dragCounter.current = {};
        setDragOverColumn(null);

        if (draggedCard && draggedCard.status !== columnId) {
            updateTodoStatus(draggedCard._id, columnId);
        }
    };

    const openModal = (todo) => {
        setSelectedTodo(todo);
        setEditedTodo({ ...todo });
        setModalOpen(true);
        setEditMode(false);
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedTodo(null);
        setEditedTodo(null);
        setEditMode(false);
    };

    const navigateCard = (direction) => {
        const currentIndex = todos.findIndex(t => t._id === selectedTodo._id);
        const newIndex = direction === 'next'
            ? (currentIndex + 1) % todos.length
            : (currentIndex - 1 + todos.length) % todos.length;

        const newTodo = todos[newIndex];
        setSelectedTodo(newTodo);
        setEditedTodo({ ...newTodo });
        setEditMode(false);
    };

    const formatDate = (date) => {
        if (!date) return 'Not set';
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const formatTime = (time) => {
        if (!time) return 'Not set';
        return time;
    };

    const getTodosByStatus = (status) => {
        return todos.filter(todo => todo.status === status);
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'text-red-600 dark:text-red-400';
            case 'medium': return 'text-yellow-600 dark:text-yellow-400';
            case 'low': return 'text-green-600 dark:text-green-400';
            default: return 'text-gray-600 dark:text-gray-400';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 dark:border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-black dark:text-white">Loading your tasks...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-h-[calc(100vh-65px)] bg-white dark:bg-gray-900 p-4 md:p-6 lg:p-2">
            <div className="max-w-full mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    {STATUS_COLUMNS.map(column => (
                        <div
                            key={column.id}
                            className="bg-gray-50 dark:bg-gray-800 rounded-lg"
                            onDragOver={handleDragOver}
                            onDragEnter={(e) => handleDragEnter(e, column.id)}
                            onDragLeave={(e) => handleDragLeave(e, column.id)}
                            onDrop={(e) => handleDrop(e, column.id)}
                        >
                            <div className={`${column.color} ${column.darkColor} text-white px-4 py-3 rounded-t-lg`}>
                                <h2 className="font-semibold text-sm md:text-base flex items-center justify-between">
                                    {column.title}
                                    <span className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white bg-opacity-30 dark:bg-opacity-50 px-2 py-1 rounded-full text-xs">
                                        {getTodosByStatus(column.id).length}
                                    </span>
                                </h2>
                            </div>

                            <div
                                className={`min-h-[calc(100vh-145px)] max-h-[calc(100vh-145px)] overflow-y-auto p-2 sm:p-3 space-y-2 sm:space-y-3 transition-colors duration-200 ${dragOverColumn === column.id ? 'bg-blue-100 dark:bg-blue-900 border-2 border-blue-400 dark:border-blue-500' : ''
                                    }`}
                            >
                                <AnimatePresence>
                                    {getTodosByStatus(column.id).map(todo => (
                                        <motion.div
                                            key={todo._id}
                                            layout
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.8 }}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, todo)}
                                            onDragEnd={handleDragEnd}
                                            className="bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 p-4 cursor-move hover:shadow-md transition-shadow min-h-[180px] max-h-[280px] min-w-full"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <h3 className="font-semibold text-black dark:text-white text-sm flex-1 line-clamp-2 break-words">
                                                    {todo.title && todo.title.length > 50 ? `${todo.title.substring(0, 50)}...` : todo.title}
                                                </h3>
                                                <div className="flex gap-1 ml-2 flex-shrink-0">
                                                    <button
                                                        onClick={() => openModal(todo)}
                                                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors"
                                                        title="View Details"
                                                    >
                                                        <Eye className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                                                    </button>
                                                    <button
                                                        onClick={() => router.push(`/app/to-do/${todo.slugPath}`)}
                                                        className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900 rounded transition-colors"
                                                        title="Open Full Page"
                                                    >
                                                        <ExternalLink className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteTodo(todo._id)}
                                                        className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900 rounded transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                                                    </button>
                                                </div>
                                            </div>

                                            {todo.description && (
                                                <p className="text-xs text-gray-600 dark:text-gray-300 mb-3 line-clamp-2 break-words">
                                                    {todo.description && todo.description.length > 80 ? `${todo.description.substring(0, 80)}...` : todo.description}
                                                </p>
                                            )}

                                            <div className="space-y-2">
                                                {todo.endDate && (
                                                    <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                                                        <CalendarIcon className="w-3.5 h-3.5" />
                                                        <span>{new Date(todo.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' })}</span>
                                                        {todo.endTime && (
                                                            <>
                                                                <Clock className="w-3.5 h-3.5 ml-1" />
                                                                <span>{formatTime(todo.endTime)}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                )}

                                                {todo.priority && (
                                                    <div className="flex items-center gap-2">
                                                        <span className={`text-xs font-medium ${getPriorityColor(todo.priority)} capitalize`}>
                                                            {todo.priority} Priority
                                                        </span>
                                                    </div>
                                                )}

                                                {todo.tags && todo.tags.length > 0 && (
                                                    <div className="flex flex-wrap gap-1">
                                                        {todo.tags.slice(0, 3).map((tag, idx) => (
                                                            <span
                                                                key={idx}
                                                                className="bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded text-xs"
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                        {todo.tags.length > 3 && (
                                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                                +{todo.tags.length - 3}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>

                                {getTodosByStatus(column.id).length === 0 && (
                                    <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
                                        No tasks in {column.title.toLowerCase()}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <AnimatePresence>
                {modalOpen && selectedTodo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50"
                        onClick={closeModal}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white dark:bg-gray-800 w-full min-h-screen max-h-screen overflow-y-auto shadow-2xl"
                        >
                            {/* Header */}
                            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 z-10">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => navigateCard('prev')}
                                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                            title="Previous Task"
                                        >
                                            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                                        </button>
                                        <h2 className="text-xl font-bold text-black dark:text-white">Task Details</h2>
                                        <button
                                            onClick={() => navigateCard('next')}
                                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                            title="Next Task"
                                        >
                                            <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                                        </button>
                                    </div>
                                
                                    <div className="flex items-center gap-2">
                                            {/* Edit Mode Actions */}
                                {editMode && (
                                    <div className="flex items-center justify-between gap-1">
                                        <button
                                            onClick={() => {
                                                setEditMode(false);
                                                setEditedTodo({ ...selectedTodo });
                                            }}
                                            className="px-6 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={updateTodo}
                                            disabled={saving}
                                            className="px-6 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {saving ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4" />
                                                    Save Changes
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}

                                {/* Enable Edit Mode Button */}
                                {!editMode && (
                                    <div className="dark:border-gray-700">
                                        <button
                                            onClick={() => setEditMode(true)}
                                            className="px-6 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors flex items-center gap-2"
                                        >
                                            <FileText className="w-4 h-4" />
                                            Edit Task
                                        </button>
                                    </div>
                                )}
                                        <button
                                            onClick={() => router.push(`/app/to-do/${selectedTodo.slugPath}`)}
                                            disabled={loadingStates.openFull}
                                            className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {loadingStates.openFull ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <ExternalLink className="w-4 h-4" />
                                            )}
                                            Open Full
                                        </button>
                                        <button
                                            onClick={() => {
                                                deleteTodo(selectedTodo._id);
                                                closeModal();
                                            }}
                                            disabled={loadingStates.delete}
                                            className="px-4 py-2 bg-red-600 dark:bg-red-500 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {loadingStates.delete ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Trash2 className="w-4 h-4" />
                                            )}
                                            Delete
                                        </button>
                                        <button
                                            onClick={closeModal}
                                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                        >
                                            <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                                        </button>
                                    </div>
                                </div>

                                {/* Quick Controls */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Status</label>
                                        <Dropdown
                                            options={STATUS_COLUMNS.map(col => ({ value: col.id, label: col.title }))}
                                            value={selectedTodo.status}
                                            onChange={(value) => updateTodoRealtime(selectedTodo._id, { status: value })}
                                            placeholder="Select Status"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Priority</label>
                                        <Dropdown
                                            options={PRIORITY_OPTIONS}
                                            value={selectedTodo.priority}
                                            onChange={(value) => updateTodoRealtime(selectedTodo._id, { priority: value })}
                                            placeholder="Select Priority"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Start Date</label>
                                        <Calendar
                                            value={selectedTodo.startDate ? new Date(selectedTodo.startDate) : null}
                                            onChange={(date) => updateTodoRealtime(selectedTodo._id, { startDate: date })}
                                            placeholder="Select Start Date"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">End Date</label>
                                        <Calendar
                                            value={selectedTodo.endDate ? new Date(selectedTodo.endDate) : null}
                                            onChange={(date) => updateTodoRealtime(selectedTodo._id, { endDate: date })}
                                            placeholder="Select End Date"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Start Time</label>
                                        <Time
                                            value={selectedTodo.startTime ? (selectedTodo.startTime instanceof Date ? selectedTodo.startTime : new Date(selectedTodo.startTime)) : null}
                                            onChange={(time) => updateTodoRealtime(selectedTodo._id, { startTime: time })}
                                            placeholder="Start Time"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">End Time</label>
                                        <Time
                                            value={selectedTodo.endTime ? (selectedTodo.endTime instanceof Date ? selectedTodo.endTime : new Date(selectedTodo.endTime)) : null}
                                            onChange={(time) => updateTodoRealtime(selectedTodo._id, { endTime: time })}
                                            placeholder="End Time"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-6 space-y-6">
                                {/* Title & Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Title
                                    </label>
                                    {editMode ? (
                                        <input
                                            type="text"
                                            value={editedTodo.title}
                                            onChange={(e) => setEditedTodo({ ...editedTodo, title: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        />
                                    ) : (
                                        <h3 className="text-2xl font-bold text-black dark:text-white">{selectedTodo.title}</h3>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description
                                    </label>
                                    {editMode ? (
                                        <textarea
                                            value={editedTodo.description || ''}
                                            onChange={(e) => setEditedTodo({ ...editedTodo, description: e.target.value })}
                                            rows={4}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        />
                                    ) : (
                                        <p className="text-gray-700 dark:text-gray-300">{selectedTodo.description || 'No description'}</p>
                                    )}
                                </div>

                                {/* Tags */}
                                {selectedTodo.tags && selectedTodo.tags.length > 0 && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Tags
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTodo.tags.map((tag, idx) => (
                                                <span
                                                    key={idx}
                                                    className="bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-sm flex items-center gap-1"
                                                >
                                                    <Tag className="w-3 h-3" />
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Notes */}
                                {(selectedTodo.notes || editMode) && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Notes
                                        </label>
                                        {editMode ? (
                                            <textarea
                                                value={editedTodo.notes || ''}
                                                onChange={(e) => setEditedTodo({ ...editedTodo, notes: e.target.value })}
                                                rows={3}
                                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                            />
                                        ) : (
                                            <div className="flex items-start gap-2 text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                                <FileText className="w-4 h-4 mt-1 flex-shrink-0" />
                                                <p className="whitespace-pre-wrap">{selectedTodo.notes}</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Files Section */}
                                {selectedTodo.files && selectedTodo.files.length > 0 && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <Paperclip className="w-4 h-4 inline mr-1" />
                                            Files ({selectedTodo.files.length})
                                        </label>
                                        <div className="space-y-2">
                                            {selectedTodo.files.map((file, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                                                >
                                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                                        <Paperclip className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                                                {file.filename}
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                {(file.size / 1024).toFixed(2)} KB • {new Date(file.uploadedAt).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <a
                                                            href={file.path}
                                                            download
                                                            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-500 rounded transition-colors"
                                                            title="Download"
                                                        >
                                                            <Download className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                                                        </a>
                                                        {editMode && (
                                                            <button
                                                                onClick={() => {/* Handle file removal */ }}
                                                                className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-colors"
                                                                title="Remove"
                                                            >
                                                                <Trash className="w-4 h-4 text-red-600 dark:text-red-400" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Images Section */}
                                {selectedTodo.images && selectedTodo.images.length > 0 && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <ImageIcon className="w-4 h-4 inline mr-1" />
                                            Images ({selectedTodo.images.length})
                                        </label>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                            {selectedTodo.images.map((image, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    initial={{ opacity: 0, scale: 0.9 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700"
                                                >
                                                    <img
                                                        src={image.path}
                                                        alt={image.filename}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                                                        <div className="flex gap-2">
                                                            <a
                                                                href={image.path}
                                                                download
                                                                className="p-2 bg-white dark:bg-gray-800 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                                                title="Download"
                                                            >
                                                                <Download className="w-4 h-4 text-gray-900 dark:text-white" />
                                                            </a>
                                                            {editMode && (
                                                                <button
                                                                    onClick={() => {/* Handle image removal */ }}
                                                                    className="p-2 bg-white dark:bg-gray-800 rounded-full hover:bg-red-100 dark:hover:bg-red-900 transition-colors"
                                                                    title="Remove"
                                                                >
                                                                    <Trash className="w-4 h-4 text-red-600 dark:text-red-400" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-2">
                                                        <p className="text-xs text-white truncate">{image.filename}</p>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Links Section */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        <LinkIcon className="w-4 h-4 inline mr-1" />
                                        Links {selectedTodo.links && `(${selectedTodo.links.length})`}
                                    </label>

                                    {/* Add New Link */}
                                    {editMode && (
                                        <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                                <input
                                                    type="url"
                                                    value={newLink.url}
                                                    onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                                                    placeholder="Enter URL"
                                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                                                />
                                                <input
                                                    type="text"
                                                    value={newLink.title}
                                                    onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                                                    placeholder="Link Title (optional)"
                                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                                                />
                                            </div>
                                            <button
                                                onClick={addLink}
                                                disabled={!newLink.url || loadingStates.addLink}
                                                className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
                                            >
                                                {loadingStates.addLink ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <Plus className="w-4 h-4" />
                                                )}
                                                Add Link
                                            </button>
                                        </div>
                                    )}

                                    {/* Links List */}
                                    {selectedTodo.links && selectedTodo.links.length > 0 ? (
                                        <div className="space-y-2">
                                            {selectedTodo.links.map((link, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors group"
                                                >
                                                    <a
                                                        href={link.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-3 flex-1 min-w-0"
                                                    >
                                                        <LinkIcon className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-blue-600 dark:text-blue-400 truncate hover:underline">
                                                                {link.title || link.url}
                                                            </p>
                                                            {link.title && (
                                                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                                                    {link.url}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </a>
                                                    {editMode && (
                                                        <button
                                                            onClick={() => removeLink(idx)}
                                                            disabled={loadingStates[`removeLink-${idx}`]}
                                                            className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-colors opacity-0 group-hover:opacity-100"
                                                            title="Remove Link"
                                                        >
                                                            {loadingStates[`removeLink-${idx}`] ? (
                                                                <Loader2 className="w-4 h-4 text-red-600 dark:text-red-400 animate-spin" />
                                                            ) : (
                                                                <Trash className="w-4 h-4 text-red-600 dark:text-red-400" />
                                                            )}
                                                        </button>
                                                    )}
                                                </motion.div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                                            No links added yet
                                        </p>
                                    )}
                                </div>

                                
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
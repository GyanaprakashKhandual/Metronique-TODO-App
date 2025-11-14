'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Filter,
  Search,
  X,
  Loader2,
  Calendar as CalendarViewIcon,
  List,
  BarChart3,
  Sun,
  Sunset,
  Moon,
  Tag,
  Circle,
  Star,
} from 'lucide-react';

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api/v1/calendar';

// Utility Functions
const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

const apiCall = async (endpoint, options = {}) => {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response.json();
};

// Date Utilities
const formatDate = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

const getMonthName = (month) => {
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return months[month];
};

const getDaysInMonth = (year, month) => {
  return new Date(year, month + 1, 0).getDate();
};

const getFirstDayOfMonth = (year, month) => {
  return new Date(year, month, 1).getDay();
};

// Priority Colors
const getPriorityColor = (priority) => {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-700 border-red-300';
    case 'medium':
      return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    case 'low':
      return 'bg-green-100 text-green-700 border-green-300';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300';
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-700 border-green-300';
    case 'in-progress':
      return 'bg-blue-100 text-blue-700 border-blue-300';
    case 'pending':
      return 'bg-gray-100 text-gray-700 border-gray-300';
    case 'cancelled':
      return 'bg-red-100 text-red-700 border-red-300';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300';
  }
};

// Main Component
export default function CalendarTodoApp() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [view, setView] = useState('calendar'); // calendar, list, statistics
  const [todos, setTodos] = useState({});
  const [selectedDateTodos, setSelectedDateTodos] = useState([]);
  const [upcomingTodos, setUpcomingTodos] = useState([]);
  const [overdueTodos, setOverdueTodos] = useState([]);
  const [todaysTodos, setTodaysTodos] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Fetch Calendar Todos
  const fetchCalendarTodos = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/?year=${year}&month=${month + 1}`);
      setTodos(response.data.todosByDate || {});
    } catch (err) {
      setError('Failed to fetch calendar todos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Today's Todos
  const fetchTodaysTodos = async () => {
    try {
      const response = await apiCall('/today');
      setTodaysTodos(response.data.todos || []);
    } catch (err) {
      console.error('Failed to fetch today\'s todos', err);
    }
  };

  // Fetch Upcoming Todos
  const fetchUpcomingTodos = async () => {
    try {
      const response = await apiCall('/upcoming?days=7');
      setUpcomingTodos(response.data.todos || []);
    } catch (err) {
      console.error('Failed to fetch upcoming todos', err);
    }
  };

  // Fetch Overdue Todos
  const fetchOverdueTodos = async () => {
    try {
      const response = await apiCall('/overdue');
      setOverdueTodos(response.data.todos || []);
    } catch (err) {
      console.error('Failed to fetch overdue todos', err);
    }
  };

  // Fetch Statistics
  const fetchStatistics = async () => {
    try {
      const response = await apiCall(`/statistics?year=${year}&month=${month + 1}`);
      setStatistics(response.data);
    } catch (err) {
      console.error('Failed to fetch statistics', err);
    }
  };

  // Fetch Todos for Selected Date
  const fetchTodosByDate = async (date) => {
    setLoading(true);
    try {
      const response = await apiCall(`/date/${date}`);
      setSelectedDateTodos(response.data.todos || []);
    } catch (err) {
      console.error('Failed to fetch todos by date', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarTodos();
    fetchTodaysTodos();
    fetchUpcomingTodos();
    fetchOverdueTodos();
    fetchStatistics();
  }, [year, month]);

  useEffect(() => {
    if (selectedDate) {
      fetchTodosByDate(selectedDate);
    }
  }, [selectedDate]);

  // Calendar Grid Generation
  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const days = [];

    // Previous month days
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  }, [year, month]);

  // Navigation
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Filter todos
  const filterTodos = (todoList) => {
    return todoList.filter((todo) => {
      const matchesSearch =
        todo.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        todo.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' || todo.status === filterStatus;
      const matchesPriority = filterPriority === 'all' || todo.priority === filterPriority;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  };

  // Calendar View
  const CalendarView = () => (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="grid grid-cols-7 gap-2 mb-4">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center font-semibold text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="aspect-square" />;
          }

          const dateKey = formatDate(new Date(year, month, day));
          const dayTodos = todos[dateKey] || [];
          const isToday =
            day === new Date().getDate() &&
            month === new Date().getMonth() &&
            year === new Date().getFullYear();
          const isSelected = selectedDate === dateKey;

          return (
            <motion.button
              key={day}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedDate(dateKey)}
              className={`aspect-square rounded-lg p-2 flex flex-col items-start justify-start border-2 transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : isToday
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              }`}
            >
              <span className={`text-sm font-semibold ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
                {day}
              </span>
              {dayTodos.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {dayTodos.slice(0, 3).map((todo, idx) => (
                    <div
                      key={idx}
                      className={`w-2 h-2 rounded-full ${
                        todo.priority === 'high'
                          ? 'bg-red-500'
                          : todo.priority === 'medium'
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                    />
                  ))}
                  {dayTodos.length > 3 && (
                    <span className="text-xs text-gray-500">+{dayTodos.length - 3}</span>
                  )}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );

  // Todo Card Component
  const TodoCard = ({ todo, showDate = false }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500 hover:shadow-lg transition-shadow"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900 text-lg">{todo.title}</h3>
        <div className="flex gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(todo.priority)}`}>
            {todo.priority}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(todo.status)}`}>
            {todo.status}
          </span>
        </div>
      </div>
      {todo.description && <p className="text-gray-600 text-sm mb-3">{todo.description}</p>}
      <div className="flex flex-wrap gap-3 text-sm text-gray-500">
        {showDate && todo.startDate && (
          <div className="flex items-center gap-1">
            <CalendarIcon className="w-4 h-4" />
            <span>{new Date(todo.startDate).toLocaleDateString()}</span>
          </div>
        )}
        {todo.startTime && (
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>
              {todo.startTime}
              {todo.endTime && ` - ${todo.endTime}`}
            </span>
          </div>
        )}
        {todo.subTodosCount > 0 && (
          <div className="flex items-center gap-1">
            <List className="w-4 h-4" />
            <span>{todo.subTodosCount} subtasks</span>
          </div>
        )}
      </div>
      {todo.tags && todo.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {todo.tags.map((tag, idx) => (
            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {tag}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );

  // Statistics View
  const StatisticsView = () => {
    if (!statistics || !statistics.data) return null;

    const { statistics: stats, busiestDays } = statistics.data;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Total Todos</h3>
              <CalendarViewIcon className="w-8 h-8 text-blue-500" />
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats?.total || 0}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Completed</h3>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats?.completed || 0}</p>
            <p className="text-sm text-gray-500 mt-2">Completion Rate: {stats?.completionRate || 0}%</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">In Progress</h3>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats?.inProgress || 0}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Pending</h3>
              <Circle className="w-8 h-8 text-yellow-500" />
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats?.pending || 0}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">High Priority</h3>
              <Star className="w-8 h-8 text-red-500" />
            </div>
            <p className="text-4xl font-bold text-gray-900">{stats?.highPriority || 0}</p>
          </motion.div>
        </div>

        {busiestDays && busiestDays.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Busiest Days</h3>
            <div className="space-y-3">
              {busiestDays.map((day, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-gray-700">{new Date(day.date).toLocaleDateString()}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-48 h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${(day.count / Math.max(...busiestDays.map((d) => d.count))) * 100}%` }}
                      />
                    </div>
                    <span className="text-gray-900 font-semibold w-8">{day.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
         

          {/* Calendar Navigation */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-xl shadow-md p-4">
            <button
              onClick={goToPreviousMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-gray-700" />
            </button>
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-gray-900">
                {getMonthName(month)} {year}
              </h2>
              <button
                onClick={goToToday}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
              >
                Today
              </button>
            </div>
            <button
              onClick={goToNextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-6 h-6 text-gray-700" />
            </button>
          </div>

          
          
        </motion.header>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2"
          >
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        )}

        {/* Main Content */}
        {!loading && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Calendar or List View */}
            <div className="lg:col-span-2">
              {view === 'calendar' && <CalendarView />}
              {view === 'statistics' && <StatisticsView />}
              {view === 'list' && (
                <div className="space-y-4">
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">All Todos</h3>
                    <div className="space-y-3">
                      {Object.entries(todos).map(([date, dateTodos]) =>
                        filterTodos(dateTodos).map((todo) => (
                          <TodoCard key={todo.id} todo={todo} showDate={true} />
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              {/* Today's Todos */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-lg p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Sun className="w-6 h-6 text-yellow-500" />
                  <h3 className="text-lg font-bold text-gray-900">Today's Tasks</h3>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {filterTodos(todaysTodos).length > 0 ? (
                    filterTodos(todaysTodos).map((todo) => <TodoCard key={todo._id} todo={todo} />)
                  ) : (
                    <p className="text-gray-500 text-sm">No tasks for today</p>
                  )}
                </div>
              </motion.div>

              {/* Upcoming Todos */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-6 h-6 text-blue-500" />
                  <h3 className="text-lg font-bold text-gray-900">Upcoming (7 days)</h3>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {filterTodos(upcomingTodos).length > 0 ? (
                    filterTodos(upcomingTodos).slice(0, 5).map((todo) => <TodoCard key={todo._id} todo={todo} showDate={true} />)
                  ) : (
                    <p className="text-gray-500 text-sm">No upcoming tasks</p>
                  )}
                </div>
              </motion.div>

              {/* Overdue Todos */}
              {overdueTodos.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <AlertCircle className="w-6 h-6 text-red-500" />
                    <h3 className="text-lg font-bold text-gray-900">Overdue</h3>
                  </div>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {filterTodos(overdueTodos).slice(0, 5).map((todo) => (
                      <TodoCard key={todo._id} todo={todo} showDate={true} />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Selected Date Todos */}
              {selectedDate && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="w-6 h-6 text-blue-500" />
                      <h3 className="text-lg font-bold text-gray-900">
                        {new Date(selectedDate).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </h3>
                    </div>
                    <button
                      onClick={() => setSelectedDate(null)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {filterTodos(selectedDateTodos).length > 0 ? (
                      filterTodos(selectedDateTodos).map((todo) => (
                        <TodoCard key={todo._id} todo={todo} />
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No tasks for this date</p>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Quick Stats Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white"
              >
                <h3 className="text-lg font-bold mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-100">Today's Tasks</span>
                    <span className="text-2xl font-bold">{todaysTodos.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-blue-100">Upcoming</span>
                    <span className="text-2xl font-bold">{upcomingTodos.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-blue-100">Overdue</span>
                    <span className="text-2xl font-bold text-red-200">{overdueTodos.length}</span>
                  </div>
                  {statistics?.data?.statistics && (
                    <>
                      <div className="border-t border-blue-400 pt-3 mt-3">
                        <div className="flex justify-between items-center">
                          <span className="text-blue-100">Monthly Completion</span>
                          <span className="text-xl font-bold">
                            {statistics.data.statistics.completionRate}%
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>

              {/* Time of Day Breakdown (Today) */}
              {todaysTodos.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white rounded-xl shadow-lg p-6"
                >
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Today by Time</h3>
                  <div className="space-y-4">
                    {/* Morning */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Sun className="w-5 h-5 text-yellow-500" />
                        <span className="font-semibold text-gray-700">Morning</span>
                        <span className="text-sm text-gray-500">
                          ({todaysTodos.filter((t) => {
                            if (!t.startTime) return false;
                            const hour = parseInt(t.startTime.split(':')[0]);
                            return hour < 12;
                          }).length})
                        </span>
                      </div>
                      <div className="pl-7 space-y-1">
                        {todaysTodos
                          .filter((t) => {
                            if (!t.startTime) return false;
                            const hour = parseInt(t.startTime.split(':')[0]);
                            return hour < 12;
                          })
                          .slice(0, 3)
                          .map((todo) => (
                            <div key={todo._id} className="text-sm text-gray-600 flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${
                                todo.priority === 'high' ? 'bg-red-500' :
                                todo.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                              }`} />
                              <span>{todo.startTime}</span>
                              <span className="truncate">{todo.title}</span>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Afternoon */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Sunset className="w-5 h-5 text-orange-500" />
                        <span className="font-semibold text-gray-700">Afternoon</span>
                        <span className="text-sm text-gray-500">
                          ({todaysTodos.filter((t) => {
                            if (!t.startTime) return false;
                            const hour = parseInt(t.startTime.split(':')[0]);
                            return hour >= 12 && hour < 17;
                          }).length})
                        </span>
                      </div>
                      <div className="pl-7 space-y-1">
                        {todaysTodos
                          .filter((t) => {
                            if (!t.startTime) return false;
                            const hour = parseInt(t.startTime.split(':')[0]);
                            return hour >= 12 && hour < 17;
                          })
                          .slice(0, 3)
                          .map((todo) => (
                            <div key={todo._id} className="text-sm text-gray-600 flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${
                                todo.priority === 'high' ? 'bg-red-500' :
                                todo.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                              }`} />
                              <span>{todo.startTime}</span>
                              <span className="truncate">{todo.title}</span>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Evening */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Moon className="w-5 h-5 text-indigo-500" />
                        <span className="font-semibold text-gray-700">Evening</span>
                        <span className="text-sm text-gray-500">
                          ({todaysTodos.filter((t) => {
                            if (!t.startTime) return false;
                            const hour = parseInt(t.startTime.split(':')[0]);
                            return hour >= 17;
                          }).length})
                        </span>
                      </div>
                      <div className="pl-7 space-y-1">
                        {todaysTodos
                          .filter((t) => {
                            if (!t.startTime) return false;
                            const hour = parseInt(t.startTime.split(':')[0]);
                            return hour >= 17;
                          })
                          .slice(0, 3)
                          .map((todo) => (
                            <div key={todo._id} className="text-sm text-gray-600 flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${
                                todo.priority === 'high' ? 'bg-red-500' :
                                todo.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                              }`} />
                              <span>{todo.startTime}</span>
                              <span className="truncate">{todo.title}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center text-gray-500 text-sm"
        >
          <p>© 2024 Calendar & Tasks. Enterprise-grade todo management system.</p>
          <p className="mt-1">Built with Next.js, Tailwind CSS, and Framer Motion</p>
        </motion.footer>
      </div>
    </div>
  );
}
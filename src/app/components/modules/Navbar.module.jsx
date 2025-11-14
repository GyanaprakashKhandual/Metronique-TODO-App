'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Menu,
  X,
  Search,
  ChevronDown,
  Check,
  Mail,
  LayoutGrid,
  Calendar,
  List,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { FaCoffee } from 'react-icons/fa';
import InvitationModal from './Invite.module';
import AddTodoModal from './Add.TODO.module';
import UserProfileModal from './Profile.module';

const Navbar = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedView, setSelectedView] = useState('');
  const [selectedTheme, setSelectedTheme] = useState('light');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isViewDropdownOpen, setIsViewDropdownOpen] = useState(false);
  const [isThemeDropdownOpen, setIsThemeDropdownOpen] = useState(false);

  // Modal States
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isAddTodoModalOpen, setIsAddTodoModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  // View Types Options
  const viewTypes = [
    { value: 'card-view', label: 'Card View', },
    { value: 'list-view', label: 'List View' },
    { value: 'split-view', label: 'Split View' },
  ];

  // Theme Options
  const themes = [
    { value: 'light', label: 'Light Theme' },
    { value: 'dark', label: 'Dark Theme' },
  ];

  const getSelectedThemeLabel = () => {
    const theme = themes.find((t) => t.value === selectedTheme);
    return theme ? theme.label : 'Select Theme';
  };

  const getSelectedViewLabel = () => {
    const view = viewTypes.find((v) => v.value === selectedView);
    return view ? view.label : 'View Types';
  };

  const handleThemeChange = (value) => {
    setSelectedTheme(value);
    setIsThemeDropdownOpen(false);
    
    if (value === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleViewChange = (value) => {
    setSelectedView(value);
    setIsViewDropdownOpen(false);
    router.push(`/${value}`);
  };

  const handleAddTodo = () => {
    setIsAddTodoModalOpen(true);
    setIsMobileMenuOpen(false);
  };

  const handleInvite = () => {
    setIsInviteModalOpen(true);
    setIsMobileMenuOpen(false);
  };

  const handleUserProfile = () => {
    setIsUserModalOpen(true);
    setIsMobileMenuOpen(false);
  };

  const handleKanban = () => {
    router.push('/app/kanban');
    setIsMobileMenuOpen(false);
  };

  const handleCalendar = () => {
    router.push('/app/calendar');
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLogout = () => {
    setIsUserModalOpen(false);
    localStorage.removeItem('token');
    router.push('/auth');
  };

  return (
    <>
      {/* Main Navbar */}
      <nav className="sticky top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 backdrop-blur-sm">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Left Section - Logo & Brand */}
            <div className="flex items-center gap-4">
              {/* Mobile Menu Toggle */}
              <button
                onClick={toggleMobileMenu}
                className="lg:hidden p-2 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>

              {/* Logo & Brand */}
              <div className="flex items-center gap-3 cursor-pointer select-none">
                <FaCoffee size={28} className="text-blue-600 dark:text-blue-400" />
                <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                  TODO
                </span>
              </div>
            </div>

            {/* Center Section - Desktop */}
            <div className="hidden lg:flex items-center gap-3 flex-1 max-w-7xl mx-8">
              {/* Search Bar */}
              <div className="relative flex-1 max-w-lg">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                <input
                  type="search"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 focus:border-transparent transition-all"
                />
              </div>
              {/* Kanban Button */}
              <button
                onClick={handleKanban}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors active:scale-95"
              >
                <LayoutGrid size={18} />
                <span>Dashboard</span>
              </button>

              {/* Add Button */}
              <button
                onClick={handleAddTodo}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-md transition-colors active:scale-95"
              >
                <Plus size={18} />
                <span>Add</span>
              </button>

              {/* Kanban Button */}
              <button
                onClick={handleKanban}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors active:scale-95"
              >
                <LayoutGrid size={18} />
                <span>Kanban</span>
              </button>

              {/* Calendar Button */}
              <button
                onClick={handleCalendar}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors active:scale-95"
              >
                <Calendar size={18} />
                <span>Calendar</span>
              </button>

              {/* Invite Button */}
              <button
                onClick={handleInvite}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors active:scale-95"
              >
                <Mail size={18} />
                <span>Invite</span>
              </button>

              {/* View Types Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsViewDropdownOpen(!isViewDropdownOpen)}
                  className="flex items-center justify-between gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors min-w-[140px]"
                >
                  <span className="truncate">{getSelectedViewLabel()}</span>
                  <ChevronDown size={16} className={`transition-transform ${isViewDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isViewDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg overflow-hidden z-50">
                    {viewTypes.map((view) => (
                      <button
                        key={view.value}
                        onClick={() => {handleViewChange(view.value), router.push(`${view.value}`)}}
                        className={`w-full flex items-center justify-between px-4 py-2 text-sm text-left transition-colors ${
                          selectedView === view.value
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <span>{view.label}</span>
                        {selectedView === view.value && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Theme Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsThemeDropdownOpen(!isThemeDropdownOpen)}
                  className="flex items-center justify-between gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors min-w-[140px]"
                >
                  {selectedTheme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                  <span className="truncate">{getSelectedThemeLabel()}</span>
                  <ChevronDown size={16} className={`transition-transform ${isThemeDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isThemeDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg overflow-hidden z-50">
                    {themes.map((theme) => (
                      <button
                        key={theme.value}
                        onClick={() => handleThemeChange(theme.value)}
                        className={`w-full flex items-center justify-between px-4 py-2 text-sm text-left transition-colors ${
                          selectedTheme === theme.value
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <span>{theme.label}</span>
                        {selectedTheme === theme.value && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Section - User */}
            <button
              onClick={handleUserProfile}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors active:scale-95"
              aria-label="User profile"
            >
              <User size={20} />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="px-4 py-4 space-y-3 max-h-[calc(100vh-64px)] overflow-y-auto">
              {/* Mobile Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                <input
                  type="search"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              {/* Mobile Add Button */}
              <button
                onClick={handleAddTodo}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-md transition-colors"
              >
                <Plus size={18} />
                <span>Add Todo</span>
              </button>

              {/* Mobile Kanban Button */}
              <button
                onClick={handleKanban}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              >
                <LayoutGrid size={18} />
                <span>Kanban</span>
              </button>

              {/* Mobile Calendar Button */}
              <button
                onClick={handleCalendar}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              >
                <Calendar size={18} />
                <span>Calendar</span>
              </button>

              {/* Mobile Invite Button */}
              <button
                onClick={handleInvite}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              >
                <Mail size={18} />
                <span>Invite</span>
              </button>

              {/* Mobile View Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsViewDropdownOpen(!isViewDropdownOpen)}
                  className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                >
                  <span>{getSelectedViewLabel()}</span>
                  <ChevronDown size={16} className={`transition-transform ${isViewDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isViewDropdownOpen && (
                  <div className="mt-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden">
                    {viewTypes.map((view) => (
                      <button
                        key={view.value}
                        onClick={() => handleViewChange(view.value)}
                        className={`w-full flex items-center justify-between px-4 py-2 text-sm text-left transition-colors ${
                          selectedView === view.value
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <span>{view.label}</span>
                        {selectedView === view.value && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Theme Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsThemeDropdownOpen(!isThemeDropdownOpen)}
                  className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {selectedTheme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                    <span>{getSelectedThemeLabel()}</span>
                  </div>
                  <ChevronDown size={16} className={`transition-transform ${isThemeDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isThemeDropdownOpen && (
                  <div className="mt-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden">
                    {themes.map((theme) => (
                      <button
                        key={theme.value}
                        onClick={() => handleThemeChange(theme.value)}
                        className={`w-full flex items-center justify-between px-4 py-2 text-sm text-left transition-colors ${
                          selectedTheme === theme.value
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <span>{theme.label}</span>
                        {selectedTheme === theme.value && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile User Profile Button */}
              <button
                onClick={handleUserProfile}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              >
                <User size={18} />
                <span>Profile</span>
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          onClick={toggleMobileMenu}
          className="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Modals */}
      <InvitationModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
      />
      <AddTodoModal
        isOpen={isAddTodoModalOpen}
        onClose={() => setIsAddTodoModalOpen(false)}
      />
      <UserProfileModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onLogout={handleLogout}
      />
    </>
  );
};

export default Navbar;
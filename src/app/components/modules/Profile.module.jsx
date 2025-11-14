'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  LogOut,
  Lock,
  Trash2,
  Loader2,
  Camera,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Globe,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAlert } from '@/app/scripts/Alert.context';
import { useConfirm } from '@/app/scripts/Confirm.context';
import Input from '../assets/Input.asset';
import { motion } from 'framer-motion';

const UserProfileModal = ({ isOpen, onClose, onLogout }) => {
  const { showAlert } = useAlert();
  const { showConfirm } = useConfirm();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    phone: '',
    jobTitle: '',
    department: '',
    location: '',
    timezone: '',
    language: '',
    country: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const BASE_URL = 'http://localhost:5000/api/v1/users';
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  // Fetch current user
  useEffect(() => {
    if (isOpen) {
      fetchCurrentUser();
    }
  }, [isOpen]);

  const fetchCurrentUser = async () => {
    setLoading(true);
    try {
      console.log('[DEBUG] Fetching current user...');
      const response = await fetch(`${BASE_URL}/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      console.log('[DEBUG] User fetch response:', data);

      if (data.success) {
        console.log('[DEBUG] User avatar URL:', data.data.user.avatar);
        setUser(data.data.user);
        setFormData({
          name: data.data.user.name || '',
          bio: data.data.user.bio || '',
          phone: data.data.user.phone || '',
          jobTitle: data.data.user.jobTitle || '',
          department: data.data.user.department || '',
          location: data.data.user.location || '',
          timezone: data.data.user.timezone || 'UTC',
          language: data.data.user.language || 'en',
          country: data.data.user.country || '',
        });
      } else {
        console.log('[DEBUG] Failed to load profile:', data.message);
        showAlert('error', 'Failed to load profile');
      }
    } catch (error) {
      console.error('[DEBUG] Error loading profile:', error);
      showAlert('error', 'Error loading profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAvatarClick = () => {
    console.log('[DEBUG] Avatar click triggered');
    fileInputRef.current?.click();
  };

  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    console.log('[DEBUG] File selected:', file?.name, file?.size);
    
    if (!file) {
      console.log('[DEBUG] No file selected');
      return;
    }

    // Create FormData for file upload
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    try {
      console.log('[DEBUG] Uploading file...');
      const response = await fetch('http://localhost:5000/api/v1/files/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataUpload,
      });

      const data = await response.json();
      console.log('[DEBUG] Upload response:', data);

      if (data.success) {
        console.log('[DEBUG] File uploaded successfully. URL:', data.data.fileUrl);
        // Update avatar with the file URL
        await updateAvatar(data.data.fileUrl);
      } else {
        console.log('[DEBUG] Upload failed:', data.message);
        showAlert('error', 'Failed to upload avatar');
      }
    } catch (error) {
      console.error('[DEBUG] Error uploading avatar:', error);
      showAlert('error', 'Error uploading avatar');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const updateAvatar = async (avatarUrl) => {
    try {
      console.log('[DEBUG] Updating avatar with URL:', avatarUrl);
      const response = await fetch(`${BASE_URL}/avatar`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar: avatarUrl }),
      });

      const data = await response.json();
      console.log('[DEBUG] Avatar update response:', data);

      if (data.success) {
        console.log('[DEBUG] Avatar updated successfully. New user object:', data.data.user);
        setUser(data.data.user);
        showAlert('success', 'Avatar updated successfully');
        // Refresh user data to ensure avatar is updated
        await fetchCurrentUser();
      } else {
        console.log('[DEBUG] Avatar update failed:', data.message);
        showAlert('error', 'Failed to update avatar');
      }
    } catch (error) {
      console.error('[DEBUG] Error updating avatar:', error);
      showAlert('error', 'Error updating avatar');
    }
  };

  const handleUpdateProfile = async () => {
    try {
      console.log('[DEBUG] Updating profile with data:', formData);
      const response = await fetch(`${BASE_URL}/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      console.log('[DEBUG] Profile update response:', data);

      if (data.success) {
        console.log('[DEBUG] Profile updated successfully');
        setUser(data.data.user);
        setIsEditing(false);
        showAlert('success', 'Profile updated successfully');
      } else {
        console.log('[DEBUG] Profile update failed:', data.message);
        showAlert('error', data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('[DEBUG] Error updating profile:', error);
      showAlert('error', 'Error updating profile');
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      showAlert('error', 'All fields are required');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showAlert('error', 'New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      showAlert('error', 'Password must be at least 8 characters');
      return;
    }

    try {
      console.log('[DEBUG] Changing password...');
      const response = await fetch(`${BASE_URL}/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
          confirmPassword: passwordData.confirmPassword,
        }),
      });

      const data = await response.json();
      console.log('[DEBUG] Password change response:', data);

      if (data.success) {
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        showAlert('success', 'Password changed successfully');
      } else {
        console.log('[DEBUG] Password change failed:', data.message);
        showAlert('error', data.message || 'Failed to change password');
      }
    } catch (error) {
      console.error('[DEBUG] Error changing password:', error);
      showAlert('error', 'Error changing password');
    }
  };

  const handleLogout = async () => {
    showConfirm({
      title: 'Logout',
      message: 'Are you sure you want to logout?',
      confirmText: 'Logout',
      cancelText: 'Cancel',
      type: 'warning',
      onConfirm: async () => {
        setLoading(true);
        try {
          console.log('[DEBUG] Logging out...');
          const response = await fetch(`${BASE_URL}/logout`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          const data = await response.json();
          console.log('[DEBUG] Logout response:', data);

          if (data.success) {
            localStorage.removeItem('token');
            if (onLogout) onLogout();
            onClose();
            showAlert('success', 'Logged out successfully');
          }
        } catch (error) {
          console.error('[DEBUG] Error during logout:', error);
          showAlert('error', 'Error during logout');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const handleDeleteAccount = async () => {
    showConfirm({
      title: 'Delete Account',
      message: 'Are you sure you want to delete your account? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      type: 'danger',
      onConfirm: async () => {
        setLoading(true);
        try {
          console.log('[DEBUG] Deleting account...');
          const response = await fetch(`${BASE_URL}/me`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          const data = await response.json();
          console.log('[DEBUG] Account delete response:', data);

          if (data.success) {
            localStorage.removeItem('token');
            if (onLogout) onLogout();
            onClose();
            showAlert('success', 'Account deleted successfully');
          }
        } catch (error) {
          console.error('[DEBUG] Error deleting account:', error);
          showAlert('error', 'Error deleting account');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-9999 flex items-center justify-center p-4">
      <div
        className="bg-white dark:bg-gray-950 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-black dark:text-white">Profile Settings</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 px-6 py-3 text-sm font-semibold transition-all duration-200 ${
              activeTab === 'profile'
                ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-gray-900'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`flex-1 px-6 py-3 text-sm font-semibold transition-all duration-200 ${
              activeTab === 'security'
                ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-gray-900'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            <Lock className="w-4 h-4 inline mr-2" />
            Security
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {loading && !user ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400" />
            </div>
          ) : activeTab === 'profile' ? (
            // Profile Tab
            <div className="space-y-6">
              {/* Avatar Section */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    key={user?.avatar}
                    src={user?.avatar || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect fill="%23e5e7eb" width="100" height="100"/%3E%3Ccircle cx="50" cy="35" r="20" fill="%23d1d5db"/%3E%3Cpath d="M 25 80 Q 25 60 50 60 Q 75 60 75 80" fill="%23d1d5db"/%3E%3C/svg%3E'}
                    alt="Avatar"
                    className="w-20 h-20 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700"
                    onError={(e) => {
                      console.log('[DEBUG] Avatar image failed to load. URL:', e.target.src);
                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect fill="%23e5e7eb" width="100" height="100"/%3E%3Ccircle cx="50" cy="35" r="20" fill="%23d1d5db"/%3E%3Cpath d="M 25 80 Q 25 60 50 60 Q 75 60 75 80" fill="%23d1d5db"/%3E%3C/svg%3E';
                    }}
                    onLoad={() => console.log('[DEBUG] Avatar image loaded successfully:', user?.avatar)}
                  />
                  <button
                    onClick={handleAvatarClick}
                    className="absolute bottom-0 right-0 bg-blue-600 dark:bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 dark:hover:bg-blue-700 transition-colors"
                    title="Change avatar"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleAvatarSelect}
                    className="hidden"
                    accept="image/*"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-black dark:text-white">{user?.name}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1 mt-1">
                    <Mail className="w-3 h-3" />
                    {user?.email}
                  </p>
                </div>
              </div>

              {/* Profile Fields */}
              {isEditing ? (
                <div className="space-y-4">
                  <Input
                    label="Full Name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter full name"
                    required
                  />

                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-black dark:text-white">
                      Bio
                    </label>
                    <textarea
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="Tell us about yourself"
                      maxLength={500}
                      rows="3"
                      className="w-full px-4 py-2.5 text-sm font-normal text-black dark:text-white bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg transition-all duration-200 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/50 resize-none"
                    />
                  </div>

                  <Input
                    label="Phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="Enter phone number"
                  />

                  <Input
                    label="Job Title"
                    value={formData.jobTitle}
                    onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                    placeholder="Enter job title"
                  />

                  <Input
                    label="Department"
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                    placeholder="Enter department"
                  />

                  <Input
                    label="Location"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="Enter location"
                  />

                  <Input
                    label="Country"
                    value={formData.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                    placeholder="Enter country"
                  />

                  <Input
                    label="Timezone"
                    value={formData.timezone}
                    onChange={(e) => handleInputChange('timezone', e.target.value)}
                    placeholder="Enter timezone"
                  />

                  <Input
                    label="Language"
                    value={formData.language}
                    onChange={(e) => handleInputChange('language', e.target.value)}
                    placeholder="Enter language"
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  {user?.bio && (
                    <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg">
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Bio</p>
                      <p className="text-sm text-black dark:text-white mt-1">{user.bio}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    {user?.phone && (
                      <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          Phone
                        </p>
                        <p className="text-sm text-black dark:text-white mt-1">{user.phone}</p>
                      </div>
                    )}

                    {user?.jobTitle && (
                      <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1">
                          <Briefcase className="w-3 h-3" />
                          Job Title
                        </p>
                        <p className="text-sm text-black dark:text-white mt-1">{user.jobTitle}</p>
                      </div>
                    )}

                    {user?.location && (
                      <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          Location
                        </p>
                        <p className="text-sm text-black dark:text-white mt-1">{user.location}</p>
                      </div>
                    )}

                    {user?.timezone && (
                      <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1">
                          <Globe className="w-3 h-3" />
                          Timezone
                        </p>
                        <p className="text-sm text-black dark:text-white mt-1">{user.timezone}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Security Tab
            <div className="space-y-6">
              {/* Change Password */}
              <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 space-y-4">
                <h3 className="font-semibold text-black dark:text-white">Change Password</h3>

                <div className="relative">
                  <Input
                    label="Current Password"
                    value={passwordData.currentPassword}
                    onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                    placeholder="Enter current password"
                    type={showPasswords.current ? 'text' : 'password'}
                  />
                  <button
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        current: !prev.current,
                      }))
                    }
                    className="absolute right-3 top-8 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                  >
                    {showPasswords.current ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="relative">
                  <Input
                    label="New Password"
                    value={passwordData.newPassword}
                    onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                    placeholder="Enter new password"
                    type={showPasswords.new ? 'text' : 'password'}
                  />
                  <button
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        new: !prev.new,
                      }))
                    }
                    className="absolute right-3 top-8 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                  >
                    {showPasswords.new ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="relative">
                  <Input
                    label="Confirm Password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                    placeholder="Confirm new password"
                    type={showPasswords.confirm ? 'text' : 'password'}
                  />
                  <button
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        confirm: !prev.confirm,
                      }))
                    }
                    className="absolute right-3 top-8 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                  >
                    {showPasswords.confirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <button
                  onClick={handleChangePassword}
                  className="w-full px-4 py-2.5 bg-blue-600 dark:bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 dark:hover:bg-blue-700 transition-colors"
                >
                  Update Password
                </button>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2.5 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 text-xs font-semibold rounded-lg border border-yellow-200 dark:border-yellow-800 hover:bg-yellow-200 dark:hover:bg-yellow-900/40 transition-colors flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>

              {/* Delete Account */}
              <button
                onClick={handleDeleteAccount}
                className="w-full px-4 py-2.5 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-xs font-semibold rounded-lg border border-red-200 dark:border-red-800 hover:bg-red-200 dark:hover:bg-red-900/40 transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete Account
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {activeTab === 'profile' && (
          <div className="sticky bottom-0 bg-gradient-to-t from-gray-50 dark:from-gray-900 to-transparent border-t border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-end gap-3">
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-black dark:text-white bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateProfile}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-600 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-700 transition-all duration-200 flex items-center gap-2"
                >
                  Save Changes
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-600 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-700 transition-all duration-200"
              >
                Edit Profile
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfileModal;
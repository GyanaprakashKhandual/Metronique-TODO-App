'use client';

import React, { useState, useEffect } from 'react';
import { X, Send, Loader2, Mail, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useAlert } from '@/app/scripts/Alert.context';
import Input from '../assets/Input.asset';
import { motion } from 'framer-motion';

const InvitationModal = ({ isOpen, onClose, onInvitationSent }) => {
  const { showAlert } = useAlert();
  const [formData, setFormData] = useState({
    email: '',
    message: '',
  });
  const [sentInvitations, setSentInvitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [activeTab, setActiveTab] = useState('send');

  const BASE_URL = 'http://localhost:5000/api/v1/invite';
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  // Fetch sent invitations
  const fetchSentInvitations = async () => {
    setLoadingHistory(true);
    try {
      const response = await fetch(`${BASE_URL}?page=1&limit=10`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        setSentInvitations(data.data.invitations || []);
      } else {
        showAlert('error', 'Failed to fetch invitations');
      }
    } catch (error) {
      showAlert('error', 'Error fetching invitations');
    } finally {
      setLoadingHistory(false);
    }
  };

  // Fetch invitations when tab changes
  useEffect(() => {
    if (isOpen && activeTab === 'history') {
      fetchSentInvitations();
    }
  }, [activeTab, isOpen]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.email.trim()) {
      showAlert('error', 'Email is required');
      return;
    }

    if (!validateEmail(formData.email)) {
      showAlert('error', 'Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: formData.email.toLowerCase(),
          message: formData.message || '',
        }),
      });

      const data = await response.json();

      if (data.success) {
        showAlert('success', 'Invitation sent successfully!');
        setFormData({ email: '', message: '' });
        if (onInvitationSent) onInvitationSent();
        // Refresh history if visible
        if (activeTab === 'history') {
          fetchSentInvitations();
        }
      } else {
        showAlert('error', data.message || 'Failed to send invitation');
      }
    } catch (error) {
      showAlert('error', 'Error sending invitation');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (invitationId) => {
    try {
      const response = await fetch(`${BASE_URL}/${invitationId}/cancel`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        showAlert('success', 'Invitation cancelled');
        fetchSentInvitations();
      } else {
        showAlert('error', 'Failed to cancel invitation');
      }
    } catch (error) {
      showAlert('error', 'Error cancelling invitation');
    }
  };

  const handleResend = async (invitationId) => {
    try {
      const response = await fetch(`${BASE_URL}/${invitationId}/resend`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        showAlert('success', 'Invitation resent successfully');
        fetchSentInvitations();
      } else {
        showAlert('error', 'Failed to resend invitation');
      }
    } catch (error) {
      showAlert('error', 'Error resending invitation');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400';
      case 'accepted':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400';
      case 'expired':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400';
      case 'cancelled':
        return 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-400';
      default:
        return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'accepted':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'expired':
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Mail className="w-4 h-4" />;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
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
          <h2 className="text-lg font-bold text-black dark:text-white">Send Invitation</h2>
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
            onClick={() => setActiveTab('send')}
            className={`flex-1 px-6 py-3 text-sm font-semibold transition-all duration-200 ${
              activeTab === 'send'
                ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-gray-900'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            <Send className="w-4 h-4 inline mr-2" />
            Send Invitation
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 px-6 py-3 text-sm font-semibold transition-all duration-200 ${
              activeTab === 'history'
                ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-gray-900'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            <Mail className="w-4 h-4 inline mr-2" />
            History
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 overflow-y-auto max-h-[calc(90vh-140px)]">
          {activeTab === 'send' ? (
            // Send Tab
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                  💡 Send invitations to friends or colleagues to join your workspace
                </p>
              </div>

              {/* Email Input */}
              <Input
                label="Email Address"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter email address"
                type="email"
                required
              />

              {/* Message Textarea */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-black dark:text-white">
                  Message (Optional)
                </label>
                <textarea
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  placeholder="Add a personal message..."
                  maxLength={300}
                  rows="4"
                  className="w-full px-4 py-2.5 text-sm font-normal text-black dark:text-white bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg transition-all duration-200 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/50 resize-none"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 text-right">
                  {formData.message.length}/300
                </p>
              </div>
            </div>
          ) : (
            // History Tab
            <div className="space-y-3">
              {loadingHistory ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600 dark:text-blue-400" />
                </div>
              ) : sentInvitations.length === 0 ? (
                <div className="text-center py-8">
                  <Mail className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    No invitations sent yet
                  </p>
                </div>
              ) : (
                sentInvitations.map((invitation) => (
                  <div
                    key={invitation._id}
                    className={`border rounded-lg p-4 transition-all duration-200 ${getStatusColor(
                      invitation.status
                    )}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusIcon(invitation.status)}
                          <p className="text-sm font-semibold truncate">
                            {invitation.invitedEmail}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs opacity-75">
                            <strong>Status:</strong> {invitation.status.charAt(0).toUpperCase() + invitation.status.slice(1)}
                          </p>
                          <p className="text-xs opacity-75">
                            <strong>Sent:</strong> {formatDate(invitation.createdAt)}
                          </p>
                          {invitation.expiresAt && invitation.status === 'pending' && (
                            <p className="text-xs opacity-75">
                              <strong>Expires:</strong> {formatDate(invitation.expiresAt)}
                            </p>
                          )}
                          {invitation.acceptedAt && (
                            <p className="text-xs opacity-75">
                              <strong>Accepted:</strong> {formatDate(invitation.acceptedAt)}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 flex-shrink-0">
                        {invitation.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleResend(invitation._id)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 dark:bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-700 transition-colors"
                              title="Resend invitation"
                            >
                              Resend
                            </button>
                            <button
                              onClick={() => handleCancel(invitation._id)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/70 transition-colors"
                              title="Cancel invitation"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {activeTab === 'send' && (
          <div className="sticky bottom-0 bg-gradient-to-t from-gray-50 dark:from-gray-900 to-transparent border-t border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 text-xs font-semibold text-black dark:text-white bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-600 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Sending...' : 'Send Invitation'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvitationModal;
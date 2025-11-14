'use client';

import React, { useState, useRef } from 'react';
import { X, Upload, Trash2, Loader2 } from 'lucide-react';
import { useAlert } from '@/app/scripts/Alert.context';
import { useCalendarContext } from '@/app/scripts/Calendar.context';
import { useTimeRange } from '@/app/scripts/Time.context';
import Calendar from '../assets/Calendar.asset';
import TimePicker from '../assets/Time.asset';
import Input from '../assets/Input.asset';
import Dropdown from '../assets/Dropdown.asset';
import List from '../assets/List.asset';



const AddTodoModal = ({ isOpen, onClose }) => {
  const { showAlert } = useAlert();
  const { updateDatePickerState } = useCalendarContext();
  const { updateTimePickerState } = useTimeRange();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    tags: '',
    notes: '',
    startDate: null,
    endDate: null,
    startTime: null,
    endTime: null,
  });

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const BASE_URL = 'http://localhost:5000/api/v1';
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const handleFileSelect = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    for (const file of selectedFiles) {
      try {
        const formDataUpload = new FormData();
        formDataUpload.append('file', file);

        const response = await fetch(`${BASE_URL}/files/upload`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formDataUpload,
        });

        const data = await response.json();

        if (data.success) {
          setFiles((prev) => [...prev, data.data]);
          showAlert('success', `${file.name} uploaded successfully`);
        } else {
          showAlert('error', `Failed to upload ${file.name}`);
        }
      } catch (error) {
        showAlert('error', `Error uploading ${file.name}`);
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (fileId) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

   const handleDateChange = (field, date) => {
    handleInputChange(field, date);
  };

  const handleTimeChange = (field, time) => {
    handleInputChange(field, time);
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      showAlert('error', 'Title is required');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        status: formData.status,
        priority: formData.priority,
        tags: formData.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter((tag) => tag),
        notes: formData.notes,
        startDate: formData.startDate,
        endDate: formData.endDate,
        startTime: formData.startTime ? formData.startTime.toISOString() : null,
        endTime: formData.endTime ? formData.endTime.toISOString() : null,
        links: files.map((file) => ({
          url: file.fileUrl,
          title: file.filename,
        })),
      };

      const response = await fetch(`${BASE_URL}/to-do/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        showAlert('success', 'Todo created successfully');
        setTimeout(() => {
          resetForm();
          onClose();
        }, 1500);
      } else {
        showAlert('error', data.message || 'Failed to create todo');
      }
    } catch (error) {
      showAlert('error', 'Error creating todo');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      status: 'pending',
      priority: 'medium',
      tags: '',
      notes: '',
      startDate: null,
      endDate: null,
      startTime: null,
      endTime: null,
    });
    setFiles([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-9999 flex items-center justify-center p-4">
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-black">Add Todo</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-black" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Title */}
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            placeholder="Enter todo title"
            required
            maxLength={100}
          />

          {/* Description */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-black">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Enter description (optional)"
              maxLength={500}
              rows="3"
              className="w-full px-4 py-2.5 text-sm font-normal text-black bg-white border border-gray-300 rounded-lg transition-all duration-200 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 resize-none"
            />
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <Dropdown
              label="Status"
              value={formData.status}
              onChange={(value) => handleInputChange('status', value)}
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'in-progress', label: 'In Progress' },
                { value: 'completed', label: 'Completed' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
              placeholder="Select status"
            />

            <Dropdown
              label="Priority"
              value={formData.priority}
              onChange={(value) => handleInputChange('priority', value)}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
              ]}
              placeholder="Select priority"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <Calendar
              label="Start Date"
              value={formData.startDate}
              onChange={(date) => handleDateChange('startDate', date)}
              placeholder="Select start date"
            />

            <Calendar
              label="End Date"
              value={formData.endDate}
              onChange={(date) => handleDateChange('endDate', date)}
              placeholder="Select end date"
            />
          </div>

          {/* Times */}
          <div className="grid grid-cols-2 gap-4">
            <TimePicker
              label="Start Time"
              value={formData.startTime}
              onChange={(time) => handleTimeChange('startTime', time)}
              placeholder="Select start time"
            />

            <TimePicker
              label="End Time"
              value={formData.endTime}
              onChange={(time) => handleTimeChange('endTime', time)}
              placeholder="Select end time"
            />
          </div>

          {/* Tags */}
          <Input
            label="Tags"
            value={formData.tags}
            onChange={(e) => handleInputChange('tags', e.target.value)}
            placeholder="Enter tags (comma separated)"
            maxLength={200}
          />

          {/* Notes */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-black">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Add notes (optional)"
              maxLength={500}
              rows="3"
              className="w-full px-4 py-2.5 text-sm font-normal text-black bg-white border border-gray-300 rounded-lg transition-all duration-200 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 resize-none"
            />
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-black">
              Attachments
            </label>
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
              <p className="text-xs font-medium text-gray-700">
                Click to upload files
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Images, videos, documents supported
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx"
              />
            </div>

            {/* Uploaded Files List */}
            {files.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="text-xs font-semibold text-black">
                  Uploaded Files ({files.length})
                </p>
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-black truncate">
                        {file.filename}
                      </p>
                      <p className="text-xs text-gray-500">
                        {file.sizeFormatted}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFile(file.id)}
                      className="ml-3 p-1.5 hover:bg-red-100 rounded-lg transition-colors flex-shrink-0"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gradient-to-t from-gray-50 to-transparent border-t border-gray-200 px-6 py-4 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 text-xs font-semibold text-black bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'Creating...' : 'Create Todo'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddTodoModal;
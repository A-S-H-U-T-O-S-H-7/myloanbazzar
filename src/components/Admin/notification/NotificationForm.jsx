'use client';
import React, { useState } from 'react';
import { Send, ChevronDown, ChevronUp } from 'lucide-react';
import FormFields from './FormFields';
import RichTextEditor from '../RichTextEditor';
import { notificationAPI } from '@/lib/services/NotificationServices';
import toast from 'react-hot-toast';
 
const NotificationForm = ({ emailOptions, onSuccess, isDark }) => {
  const [customerType, setCustomerType] = useState('all');
  const [emails, setEmails] = useState('');
  const [subject, setSubject] = useState(''); 
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!subject.trim()) {
    toast.error("Please enter a subject");
    return;
  }

  if (!comment.trim()) {
    toast.error("Please enter a message");
    return;
  }

  setIsSubmitting(true);
  
  try {
    // Strip HTML tags before sending
    const stripHtml = (html) => {
      if (!html) return '';
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return doc.body.textContent || '';
    };

    const plainMessage = stripHtml(comment.trim());
    
    if (!plainMessage.trim()) {
      toast.error("Please enter a valid message");
      setIsSubmitting(false);
      return;
    }
    
    let payload;
    
    if (customerType === 'all') {
      payload = {
        users: "All",
        subject: subject.trim(),
        message: plainMessage,
      };
    } else {
      let userIds = [];
      try {
        userIds = emails ? JSON.parse(emails) : [];
      } catch (error) {
        toast.error("Invalid user selection format");
        setIsSubmitting(false);
        return;
      }
      
      if (!userIds || userIds.length === 0) {
        toast.error("Please select at least one user");
        setIsSubmitting(false);
        return;
      }
      
      payload = {
        users: "Custom",
        user_ids: userIds,
        subject: subject.trim(),
        message: plainMessage,
      };
    }
    
    const response = await notificationAPI.sendNotification(payload);
    
    if (response?.success) {
      toast.success(
        `Notification sent successfully to ${response.count || 0} users!`,
        { duration: 4000 }
      );
      
      setCustomerType('all');
      setEmails('');
      setSubject('');
      setComment('');
      setIsFormOpen(false);
      
      if (onSuccess) {
        onSuccess();
      }
    } else {
      toast.error(response?.message || "Failed to send notification");
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message || "Failed to send notification";
    toast.error(errorMessage);
  } finally {
    setIsSubmitting(false);
  }
};

  const headerBgStyle = isFormOpen
    ? isDark
      ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50 hover:bg-gray-800"
      : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300 hover:bg-emerald-50"
    : "";

  return (
    <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
      isFormOpen
        ? isDark
          ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20"
          : "bg-white border-emerald-300 shadow-emerald-500/10"
        : isDark
          ? "bg-gray-800 border-emerald-600/30"
          : "bg-white border-emerald-200"
    }`}>
      {/* Card Header with Toggle */}
      <button
        onClick={() => setIsFormOpen(!isFormOpen)}
        className={`w-full px-6 py-5 border-b-2 flex items-center justify-between transition-all duration-200 hover:bg-opacity-80 ${headerBgStyle}`}
      >
        <div className="text-left">
          <h2 className={`text-xl font-bold ${
            isFormOpen
              ? isDark ? "text-gray-100" : "text-gray-700"
              : isDark ? "text-gray-300" : "text-gray-600"
          }`}>
            Send New Notification
          </h2>
          <p className={`text-xs mt-1 ${
            isFormOpen
              ? isDark ? "text-gray-400" : "text-gray-500"
              : isDark ? "text-gray-500" : "text-gray-400"
          }`}>
            {isFormOpen ? 'Fill in the details below' : 'Click to expand form'}
          </p>
        </div>
        <div className={`flex items-center gap-2 ${
          isFormOpen
            ? isDark ? "text-emerald-400" : "text-emerald-600"
            : isDark ? "text-gray-400" : "text-gray-500"
        }`}>
          <span className="text-sm font-medium">{isFormOpen ? 'Collapse' : 'Expand'}</span>
          {isFormOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {/* Collapsible Form Content */}
      <div className={`transition-all duration-300 ease-in-out ${
        isFormOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
      }`}>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-8">
            <FormFields
              customerType={customerType}
              setCustomerType={setCustomerType}
              emails={emails}
              setEmails={setEmails}
              subject={subject}
              setSubject={setSubject}
              emailOptions={emailOptions}
              isDark={isDark}
            />

            <RichTextEditor 
              value={comment} 
              onChange={setComment}
              label="Notification Message"
              placeholder="Write your notification message here..."
              minHeight="150px" 
            />

            <div className="flex justify-end pt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-8 py-4 rounded-xl text-white font-bold transition-all duration-200 transform hover:scale-105 flex items-center gap-3 ${
                  isSubmitting
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg hover:shadow-xl"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    <span>Send Notification</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NotificationForm;
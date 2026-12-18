"use client";
import React, { useState, useEffect } from "react";
import { RefreshCw } from "lucide-react";
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { notificationAPI } from '@/lib/services/NotificationServices';
import NotificationTable from "./NotificationTable";

const ManageNotifications = ({ isDark }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [pagination, setPagination] = useState({
    total: 0,
    current_page: 1,
    per_page: 10,
    total_pages: 1
  });

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const response = await notificationAPI.getNotifications({ 
        per_page: itemsPerPage, 
        page: currentPage 
      });
      
      if (response?.success) {
        const formattedNotifications = response.notifications.map(notif => ({
          notification_id: notif.notification_id,
          user_id: notif.user_id,
          userName: notif.user_name || null,
          user_email: notif.user_email || null,
          crnno: notif.crnno || null,
          subject: notif.subject,
          comment: notif.message || notif.comment || '',
          created_at: notif.created_at,
          updated_at: notif.updated_at || null,
          status: notif.status || 0,
          sender: notif.sender || 'Admin',
          admin_id: notif.admin_id || null
        }));
        
        setNotifications(formattedNotifications);
        setTotalCount(response.pagination?.total || formattedNotifications.length);
        setPagination(response.pagination || {
          total: formattedNotifications.length,
          current_page: currentPage,
          per_page: itemsPerPage,
          total_pages: Math.ceil(formattedNotifications.length / itemsPerPage)
        });
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [itemsPerPage]);

  const handleDeleteNotification = async (notification) => {
    const result = await Swal.fire({
      title: 'Delete Notification?',
      html: `
        <div style="text-align: left; padding: 10px;">
          <p style="margin-bottom: 10px;"><strong>This will permanently delete the notification:</strong></p>
          <div style="background: ${isDark ? '#374151' : '#f3f4f6'}; padding: 12px; border-radius: 8px; margin-top: 10px;">
            <p style="margin: 4px 0;"><strong>User:</strong> ${notification.userName || 'N/A'}</p>
            <p style="margin: 4px 0;"><strong>User ID:</strong> ${notification.user_id}</p>
            <p style="margin: 4px 0;"><strong>Subject:</strong> ${notification.subject}</p>
            <p style="margin: 4px 0;"><strong>Status:</strong> ${notification.status === 1 ? 'Read' : 'Unread'}</p>
          </div>
          <p style="margin-top: 12px; font-size: 13px; color: ${isDark ? '#9ca3af' : '#6b7280'};">
            This will delete from both MySQL and Firebase databases.
          </p>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: isDark ? '#4b5563' : '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      background: isDark ? '#1f2937' : '#ffffff',
      color: isDark ? '#e5e7eb' : '#374151',
      customClass: {
        popup: 'rounded-xl',
        title: 'text-lg font-bold',
        confirmButton: 'rounded-lg px-4 py-2 font-medium',
        cancelButton: 'rounded-lg px-4 py-2 font-medium'
      }
    });

    if (result.isConfirmed) {
      try {
        const response = await notificationAPI.deleteNotification(
          notification.user_id, 
          notification.notification_id
        );
        
        if (response?.success) {
          toast.success('Notification deleted successfully');
          // Reload current page data
          loadNotifications();
        } else {
          toast.error(response?.message || 'Failed to delete notification');
        }
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete notification');
      }
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
  };

  const handleRefresh = () => {
    loadNotifications();
  };

  return (
    <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${isDark ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20" : "bg-white border-emerald-300 shadow-emerald-500/10"}`}>
      {/* Header Section */}
      <div className={`px-4 sm:px-6 py-4 sm:py-5 border-b-2 ${isDark ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50" : "bg-gradient-to-r from-emerald-50 to-emerald-50/80 border-emerald-300"}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Title Section */}
          <div>
            <h2 className={`text-lg sm:text-xl font-bold ${isDark ? "text-gray-100" : "text-gray-700"}`}>
              All Notifications ({totalCount})
            </h2>
            <p className={`text-xs sm:text-sm mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
              Showing {notifications.length} of {totalCount} notifications
            </p>
          </div>
          
          {/* Controls Section */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Refresh Button */}
            <div className="flex">
              <button
                onClick={handleRefresh}
                disabled={loading}
                className={`flex-1 sm:flex-none px-3 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                  isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
                <span className="sm:hidden">Reload</span>
              </button>
            </div>

            {/* Items Per Page Selector */}
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <span className={`text-sm font-medium whitespace-nowrap ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                Show:
              </span>
              <select
                value={itemsPerPage}
                onChange={handleItemsPerPageChange}
                className={`px-3 py-2 rounded-lg border-2 font-medium transition-all w-full sm:w-auto ${
                  isDark
                    ? "bg-gray-700 border-emerald-600/50 text-white"
                    : "bg-white border-emerald-300 text-gray-900"
                }`}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <NotificationTable
        notifications={notifications}
        loading={loading}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        totalCount={totalCount}
        isDark={isDark}
        onPageChange={handlePageChange}
        onDeleteNotification={handleDeleteNotification}
      />
    </div>
  );
};

export default ManageNotifications;
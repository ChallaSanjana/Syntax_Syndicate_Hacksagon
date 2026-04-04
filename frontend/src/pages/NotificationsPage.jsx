import React, { useState } from "react";
import { Bell, Check, CheckCheck, Filter, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import toast from "react-hot-toast";

import { api } from "../services/api";
import Button from "../components/ui/Button";
import LoadingSpinner from "../components/ui/LoadingSpinner";

const NotificationsPage = () => {
  const [filter, setFilter] = useState("all");
  const queryClient = useQueryClient();

  const { data: notificationsData, isLoading } = useQuery(
    ["notifications", filter],
    () =>
      api.notifications.getNotifications({
        page: 1,
        limit: 50,
        unread: filter === "unread" ? true : undefined,
      })
  );

  const markAsReadMutation = useMutation((id) => api.notifications.markAsRead(id), {
    onSuccess: () => queryClient.invalidateQueries("notifications"),
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to mark as read");
    },
  });

  const markAllAsReadMutation = useMutation(() => api.notifications.markAllAsRead(), {
    onSuccess: () => {
      queryClient.invalidateQueries("notifications");
      toast.success("All notifications marked as read");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to mark all as read");
    },
  });

  const deleteMutation = useMutation((id) => api.notifications.deleteNotification(id), {
    onSuccess: () => {
      queryClient.invalidateQueries("notifications");
      toast.success("Notification deleted");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete notification");
    },
  });

  const notifications = notificationsData?.data?.notifications || [];
  const unreadCount = notificationsData?.data?.unreadCount || 0;

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "unread") {
      return !notification.read;
    }
    if (filter === "read") {
      return notification.read;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
            <p className="text-gray-600 mt-2">All updates from your activity</p>
          </div>

          {unreadCount > 0 && (
            <Button
              variant="outline"
              onClick={() => markAllAsReadMutation.mutate()}
              loading={markAllAsReadMutation.isLoading}
            >
              <CheckCheck className="w-4 h-4 mr-2" />
              Mark All Read
            </Button>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            {[
              { key: "all", label: `All (${notifications.length})` },
              { key: "unread", label: `Unread (${unreadCount})` },
              { key: "read", label: `Read (${notifications.length - unreadCount})` },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setFilter(item.key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  filter === item.key
                    ? "bg-primary-100 text-primary-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredNotifications.length > 0 ? (
          <div className="space-y-2">
            {filteredNotifications.map((notification) => (
              <div
                key={notification._id}
                className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 ${
                  !notification.read ? "border-l-4 border-l-primary-500" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">
                      {notification.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    {!notification.read && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsReadMutation.mutate(notification._id)}
                        loading={markAsReadMutation.isLoading}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => deleteMutation.mutate(notification._id)}
                      loading={deleteMutation.isLoading}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
            <p className="text-gray-600">You are all caught up.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;

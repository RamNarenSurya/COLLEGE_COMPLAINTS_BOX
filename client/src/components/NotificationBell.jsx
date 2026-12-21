import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
  X,
  Info,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Settings
} from 'lucide-react';
import { api } from '../services/api';

function formatTimeAgo(dateString) {
  if (!dateString) return '';
  const timestamp = new Date(dateString).getTime();
  if (Number.isNaN(timestamp)) return '';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

function getTypeMeta(type) {
  switch (type) {
    case 'success':
      return { Icon: CheckCircle2, className: 'notif-icon-success' };
    case 'warning':
      return { Icon: AlertCircle, className: 'notif-icon-warning' };
    case 'critical':
      return { Icon: AlertTriangle, className: 'notif-icon-critical' };
    default:
      return { Icon: Info, className: 'notif-icon-info' };
  }
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const containerRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(Number(data.unreadCount || 0));
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications(true);
    const interval = setInterval(() => fetchNotifications(false), 20000);

    const onWindowFocus = () => fetchNotifications(false);
    window.addEventListener('focus', onWindowFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onWindowFocus);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      fetchNotifications(false);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.is_read) {
      setNotifications((prev) =>
        prev.map((item) => (item.id === notif.id ? { ...item, is_read: 1 } : item))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      api.markNotificationRead(notif.id).catch(() => {});
    }
    setOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: 1 })));
    setUnreadCount(0);
    try {
      await api.markAllNotificationsRead();
    } catch {
      fetchNotifications(false);
    }
  };

  const handleDismiss = async (event, id, wasUnread) => {
    event.stopPropagation();
    setNotifications((prev) => prev.filter((item) => item.id !== id));
    if (wasUnread) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
    try {
      await api.deleteNotification(id);
    } catch {
      fetchNotifications(false);
    }
  };

  const handleClearAll = async () => {
    if (notifications.length === 0) return;
    setNotifications([]);
    setUnreadCount(0);
    try {
      await api.clearAllNotifications();
    } catch {
      fetchNotifications(false);
    }
  };

  const visibleItems = filter === 'unread'
    ? notifications.filter((n) => !n.is_read)
    : notifications;

  return (
    <div className="notif-wrapper" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        className={`notif-bell-btn ${open ? 'active' : ''}`}
        aria-label="Toggle Notifications"
        title="Notifications"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="notif-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notif-dropdown" role="dialog" aria-label="Notifications">
          {/* Header */}
          <div className="notif-dropdown-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--heading-color)' }}>
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="notif-unread-pill">{unreadCount} new</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="notif-header-action"
                  title="Mark all as read"
                >
                  <CheckCheck size={14} /> Mark read
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="notif-header-action danger"
                  title="Clear all notifications"
                >
                  <Trash2 size={14} />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/settings');
                }}
                className="notif-header-action"
                title="Notification Settings"
              >
                <Settings size={14} />
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="notif-tabs">
            <button
              type="button"
              className={`notif-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              className={`notif-tab ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* Notification Items List */}
          <div className="notif-list">
            {loading && notifications.length === 0 ? (
              <div className="notif-empty">Loading notifications...</div>
            ) : visibleItems.length === 0 ? (
              <div className="notif-empty">
                <Bell size={28} style={{ opacity: 0.35, marginBottom: '0.5rem' }} />
                <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                  {filter === 'unread' ? 'No unread notifications' : "You're all caught up!"}
                </div>
                <div style={{ fontSize: '0.78rem', marginTop: '0.2rem' }}>
                  {filter === 'unread'
                    ? 'Switch to All to see previous updates.'
                    : 'Ticket updates, assignments, and replies will appear here.'}
                </div>
              </div>
            ) : (
              visibleItems.map((notif) => {
                const { Icon, className } = getTypeMeta(notif.type);
                const isUnread = !notif.is_read;

                return (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`notif-item ${isUnread ? 'unread' : ''}`}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleNotificationClick(notif);
                      }
                    }}
                  >
                    <div className={`notif-item-icon ${className}`}>
                      <Icon size={17} />
                    </div>

                    <div className="notif-item-content">
                      <div className="notif-item-top">
                        <span className="notif-item-title">{notif.title}</span>
                        {isUnread && <span className="notif-unread-dot" aria-label="Unread" />}
                      </div>
                      <p className="notif-item-msg">{notif.message}</p>
                      <span className="notif-item-time">{formatTimeAgo(notif.created_at)}</span>
                    </div>

                    <button
                      type="button"
                      className="notif-dismiss-btn"
                      onClick={(e) => handleDismiss(e, notif.id, isUnread)}
                      aria-label="Dismiss notification"
                      title="Dismiss"
                    >
                      <X size={14} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { Bell, CheckCheck, Ticket, FileText, ArrowUpRight, CheckCircle } from 'lucide-react';
import './NotificationPanel.scss';

const typeConfig = {
  ticket_raised: { icon: <Ticket size={16} />, color: '#3B82F6', label: 'New Ticket' },
  ticket_forwarded: { icon: <ArrowUpRight size={16} />, color: '#F59E0B', label: 'Forwarded' },
  ticket_resolved: { icon: <CheckCircle size={16} />, color: '#10B981', label: 'Resolved' },
  ticket_updated: { icon: <Ticket size={16} />, color: '#8B5CF6', label: 'Updated' },
  feedback_form: { icon: <FileText size={16} />, color: '#0E9F8E', label: 'Feedback' },
};

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const NotificationPanel = ({ notifications, onMarkRead, onMarkAllRead, onClose }) => {
  return (
    <div className="notif-panel">
      <div className="notif-panel__header">
        <div className="notif-panel__title">
          <Bell size={16} />
          <span>Notifications</span>
        </div>
        {notifications.some(n => !n.isRead) && (
          <button className="notif-panel__mark-all" onClick={onMarkAllRead}>
            <CheckCheck size={14} />
            Mark all read
          </button>
        )}
      </div>

      <div className="notif-panel__list">
        {notifications.length === 0 ? (
          <div className="notif-panel__empty">
            <Bell size={32} />
            <p>No notifications yet</p>
          </div>
        ) : (
          notifications.map((n) => {
            const cfg = typeConfig[n.type] || typeConfig.ticket_updated;
            return (
              <div
                key={n._id}
                className={`notif-item ${!n.isRead ? 'notif-item--unread' : ''}`}
                onClick={() => !n.isRead && onMarkRead(n._id)}
              >
                <div
                  className="notif-item__icon"
                  style={{ backgroundColor: `${cfg.color}20`, color: cfg.color }}
                >
                  {cfg.icon}
                </div>
                <div className="notif-item__body">
                  <span className="notif-item__label" style={{ color: cfg.color }}>
                    {cfg.label}
                  </span>
                  <p className="notif-item__message">{n.message}</p>
                  <span className="notif-item__time">{timeAgo(n.createdAt)}</span>
                </div>
                {!n.isRead && <span className="notif-item__dot" />}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;

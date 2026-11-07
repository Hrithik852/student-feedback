import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, HelpCircle, Bell, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '@/utils/axios';
import NotificationPanel from './NotificationPanel';
import './Header.scss';

const profileRoutes = {
  Student: '/student-profile',
  Faculty: '/faculty-profile',
  HOD: '/hod-profile',
  Principal: '/principal-profile',
};

const Header = ({ userRole }) => {
  const navigate = useNavigate();
  const [panelOpen, setPanelOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const wrapperRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get('/notifications');
      if (data.success) {
        setNotifications(data.data);
        setUnreadCount(data.unreadCount);
      }
    } catch {
      // silently fail if not authenticated yet
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Close panel on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleBellClick = () => {
    setPanelOpen(prev => !prev);
  };

  const handleMarkRead = async (id) => {
    try {
      await axiosInstance.patch(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* ignore */ }
  };

  const handleMarkAllRead = async () => {
    try {
      await axiosInstance.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch { /* ignore */ }
  };

  const handleProfileClick = () => {
    const route = profileRoutes[userRole];
    if (route) navigate(route);
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="header-brand">Feedback</h1>
      </div>

      <div className="header-right">
        <div className="search-container">
          <input type="text" placeholder="Search" className="search-input" />
          <button className="search-button">
            <Search size={18} color="white" />
          </button>
        </div>

        <div className="header-actions">
          <button className="icon-btn">
            <HelpCircle size={22} color="#9CA3AF" />
          </button>

          <div className="notification-wrapper" ref={wrapperRef}>
            <button className="icon-btn" onClick={handleBellClick}>
              <Bell size={22} color={panelOpen ? '#0E9F8E' : '#9CA3AF'} />
            </button>
            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
            {panelOpen && (
              <NotificationPanel
                notifications={notifications}
                onMarkRead={handleMarkRead}
                onMarkAllRead={handleMarkAllRead}
                onClose={() => setPanelOpen(false)}
              />
            )}
          </div>

          <button className="profile-btn" onClick={handleProfileClick}>
            <User size={20} color="#0E9F8E" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Settings, LogOut, MoreVertical,
  MessageSquare, User, Ticket, ListTodo, List, Layers, Home, FileBarChart
} from 'lucide-react';
import axios from '@/utils/axios';
import './Sidebar.scss';

const Sidebar = ({ activePage = 'profile', userRole = 'Student', isExpanded, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post('/auth/logout');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      // Fallback: clear local storage anyway
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  const getNavItems = () => {
    switch (userRole) {
      case 'Student':
        return [
          { id: 'Home', icon: Home, label: 'Home', to: '/student-home' },
          // { id: 'profile', icon: User, label: 'Profile', to: '/student-profile' },
          { id: 'feedback', icon: MessageSquare, label: 'Feedback', to: '/feedback' },
          { id: 'tickets', icon: Ticket, label: 'Ticket Status', to: '/tickets' },
          { id: 'settings', icon: Settings, label: 'Settings', to: '/student-settings' },
        ];
      case 'Faculty':
        return [
          { id: 'Home', icon: Home, label: 'Home', to: '/faculty-home' },
          { id: 'feedback', icon: MessageSquare, label: 'Feedback', to: '/faculty-feedback' },
          { id: 'list', icon: ListTodo, label: 'Student List', to: '/student-list' },
          { id: 'settings', icon: Settings, label: 'Settings', to: '/faculty-settings' },
        ];
      case 'HOD':
        return [
          { id: 'Home', icon: Home, label: 'Home', to: '/hod-home' },
          // { id: 'profile', icon: User, label: 'Profile', to: '/hod-profile' },
          { id: 'feedback-monitoring', icon: FileBarChart, label: 'Feedback Monitor', to: '/hod-feedback-monitoring' },
          { id: 'records', icon: Layers, label: 'Grievance Records', to: '/grievance-records' },
          { id: 'faculty-list', icon: List, label: 'Faculty List', to: '/faculty-list' },
          { id: 'student-list', icon: ListTodo, label: 'Student List', to: '/hod-student-list' },
          { id: 'settings', icon: Settings, label: 'Settings', to: '/hod-settings' },
        ];
      case 'Principal':
        return [
          { id: 'Home', icon: Home, label: 'Home', to: '/principal-home' },
          // { id: 'profile', icon: User, label: 'Profile', to: '/principal-profile' },
          { id: 'records', icon: Layers, label: 'Institutional Records', to: '/institutional-records' },
          { id: 'list', icon: List, label: 'HOD List', to: '/hod-list' },
          { id: 'faculty-list', icon: ListTodo, label: 'Faculty List', to: '/principal-faculty-list' },
          { id: 'settings', icon: Settings, label: 'Settings', to: '/principal-settings' },
        ];
      default:
        return [
          // { id: 'profile', icon: User, label: 'Profile', to: '/student-profile' },
          { id: 'tickets', icon: Ticket, label: 'Tickets', to: '/tickets' },
          { id: 'settings', icon: Settings, label: 'Settings', to: '/student-settings' },
        ];
    }
  };

  const navItems = getNavItems();

  const isRouteActive = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname === to;
  };

  return (
    <aside className={`sidebar ${isExpanded ? 'expanded' : ''}`}>
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <div className="logo-circle"></div>
        </div>
        <button className="icon-btn toggle-btn" onClick={onToggle}>
          <MoreVertical size={20} color="white" />
        </button>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = isRouteActive(item.to);
          return (
            <Link 
              key={item.id} 
              className={`nav-item ${isActive ? 'active' : ''}`}
              title={item.label}
              to={item.to}
            >
              <div className="icon-wrapper">
                <Icon size={24} color={isActive ? '#0E9F8E' : 'white'} />
              </div>
              {isExpanded && <span className="nav-label">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button onClick={handleLogout} className="nav-item logout-btn" title="logout" style={{background: 'none', border: 'none', width: '100%'}}>
          <div className="icon-wrapper">
            <LogOut size={24} color="white" />
          </div>
          {isExpanded && <span className="nav-label">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

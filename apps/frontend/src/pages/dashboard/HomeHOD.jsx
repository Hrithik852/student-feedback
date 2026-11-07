import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { 
  Users, AlertCircle, ChevronRight, FileBarChart, MessageSquare, 
  UserCheck, ShieldCheck
} from 'lucide-react';
import axios from '@/utils/axios';
import './Dashboard.scss'; 
import hodImage from '@/assets/hodimage.png';

const HomeHOD = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [facultyCount, setFacultyCount] = useState(0);
  const [studentCount, setStudentCount] = useState(0);
  const [tickets, setTickets] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [facultyRes, studentRes, ticketRes, feedbackRes] = await Promise.all([
          axios.get('/hod/faculty'),
          axios.get('/hod/students'),
          axios.get('/hod/tickets'),
          axios.get('/hod/faculty-feedback')
        ]);
        
        setFacultyCount(facultyRes.data.count || 0);
        setStudentCount(studentRes.data.count || 0);
        setTickets(ticketRes.data.data || []);
        setFeedbacks(feedbackRes.data.data || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching HOD dashboard data:', err);
        setError('Failed to load dashboard data. Please check your connection or role.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout activePage="Home" userRole="HOD">
        <div className="student-home-container" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%'}}>
          <p>Loading HOD Dashboard...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout activePage="Home" userRole="HOD">
        <div className="student-home-container" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%'}}>
          <div style={{textAlign: 'center'}}>
            <p style={{color: 'red'}}>{error}</p>
            <button onClick={() => window.location.reload()} style={{marginTop: '10px', padding: '5px 15px', cursor: 'pointer'}}>Retry</button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const pendingTickets = (tickets || []).filter(t => t.status === 'Pending');
  const resolvedTicketsCount = (tickets || []).filter(t => t.status === 'Resolved').length;

  return (
    <DashboardLayout activePage="Home" userRole="HOD">
      <div className="student-home-container">
        <div className="home-main-content">
          <div className="welcome-banner">
            <div className=" princi banner-image">
              <img src={hodImage} alt="HOD Dashboard" />
            </div>
            <div className="banner-text">
              <h1>Welcome HOD, {user.firstName || user.username}!</h1>
              <p>Monitor department performance, manage grievances, and oversee faculty feedback — all from your dashboard.</p>
            </div>
          </div>

          <div className="quick-stats">
            <div className="stat-card">
              <div className="stat-icon feedback-bg">
                <Users color="#0E9F8E" size={24} />
              </div>
              <div className="stat-info">
                <h3>Department Faculty</h3>
                <p className="stat-number">{facultyCount}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon grievance-bg">
                <UserCheck color="#0E9F8E" size={24} />
              </div>
              <div className="stat-info">
                <h3>Total Students</h3>
                <p className="stat-number">{studentCount}</p>
              </div>
            </div>
          </div>

          <div className="content-card feedback-forms">
            <div className="card-header">
              <div className="header-title">
                <AlertCircle size={20} color="#0E9F8E" />
                <h3>Recent Grievance Tickets</h3>
              </div>
              <button className="view-all" onClick={() => navigate('/grievance-records')}>Manage All <ChevronRight size={16} /></button>
            </div>
            <div className="forms-list">
              {pendingTickets.slice(0, 3).map((ticket) => (
                <div
                  className="form-item"
                  key={ticket._id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate('/grievance-records')}
                >
                  <div className="item-main">
                    <h4>{ticket.ticketId}: {ticket.subject}</h4>
                    <span className="subtitle">Raised by: {ticket.student?.firstName} {ticket.student?.lastName}</span>
                    <div className="item-meta">
                      <span>Category: {ticket.category} | {new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="item-status">
                    <span className={`status-badge ${ticket.status.toLowerCase().replace(' ', '-')}`}>
                      {ticket.status}
                    </span>
                  </div>
                </div>
              ))}
              {pendingTickets.length === 0 && <p>No pending grievances in your department!</p>}
            </div>
          </div>
        </div>

        <div className="home-sidebar">
          <div className="content-card updates-card">
            <div className="card-header">
              <div className="header-title">
                <FileBarChart size={20} color="#0E9F8E" />
                <h3>Feedback Monitoring</h3>
              </div>
              <button className="view-all" onClick={() => navigate('/hod-feedback-monitoring')}>
                View All <ChevronRight size={16} />
              </button>
            </div>
            <div className="updates-list">
              {feedbacks.slice(0, 3).map(f => (
                <div className="update-item success" key={f._id}>
                  <div className="update-icon">
                    <MessageSquare size={16} color="#0E9F8E" />
                  </div>
                  <div className="update-content">
                    <p>{f.title}</p>
                    <span className="subtitle" style={{fontSize: '0.75rem', color: '#666'}}>
                        By: {f.createdBy?.firstName} {f.createdBy?.lastName}
                    </span>
                  </div>
                </div>
              ))}
              {feedbacks.length === 0 && <p>No feedback forms created yet.</p>}
            </div>
          </div>

          <div className="content-card stats-card">
            <div className="card-header">
              <div className="header-title">
                <ShieldCheck size={20} color="#0E9F8E" />
                <h3>Resolution Rate</h3>
              </div>
            </div>
            <div className="chart-container">
              <div className="donut-chart">
                <div className="donut-hole">
                  <span className="number">
                    {tickets.length > 0 ? Math.round((resolvedTicketsCount / tickets.length) * 100) : 0}%
                  </span>
                  <span className="label">RESOLVED</span>
                </div>
              </div>
            </div>
            <div className="chart-legend">
              <span className="legend-item solved">RESOLVED: {resolvedTicketsCount}</span>
              <span className="legend-item unchecked">TOTAL: {tickets.length}</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HomeHOD;

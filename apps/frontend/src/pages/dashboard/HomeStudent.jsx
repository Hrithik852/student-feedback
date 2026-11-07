import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { 
  FileText, AlertCircle, ChevronRight, CheckCircle2, MessageSquare, 
  Clock, ArrowUpRight
} from 'lucide-react';
import axios from '@/utils/axios';
import studentImage from '@/assets/studentimage.png';

import './Dashboard.scss';

const HomeStudent = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [feedbacks, setFeedbacks] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [feedbackRes, ticketRes] = await Promise.all([
          axios.get('/student/feedbacks'),
          axios.get('/student/tickets')
        ]);
        setFeedbacks(feedbackRes.data);
        setTickets(ticketRes.data);
      } catch (error) {
        console.error('Error fetching student data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const pendingFeedbacks = feedbacks.filter(f => !f.isSubmitted);
  const pendingTickets = tickets.filter(t => t.status === 'Pending');

  return (
    <DashboardLayout activePage="Home" userRole="Student">
      <div className="student-home-container">
        <div className="home-main-content">
          {/* Welcome Banner */}
          <div className="welcome-banner">
            <div className="student banner-image">
              <img src={studentImage} alt="Students" />
            </div>
            <div className="banner-text">
              <h1>Hello {user.username}!</h1>
              <p>Access your feedback forms, track grievances, and stay updated — all in one place.</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="quick-stats">
            <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/feedback')}>
              <div className="stat-icon feedback-bg">
                <FileText color="#0E9F8E" size={24} />
              </div>
              <div className="stat-info">
                <h3>Pending Feedback Forms</h3>
                <p className="stat-number">{pendingFeedbacks.length}</p>
              </div>
            </div>
            <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/tickets')}>
              <div className="stat-icon grievance-bg">
                <AlertCircle color="#0E9F8E" size={24} />
              </div>
              <div className="stat-info">
                <h3>Pending Grievance Ticket</h3>
                <p className="stat-number">{pendingTickets[0]?.ticketId || 'None'}</p>
              </div>
            </div>
          </div>

          {/* Feedback Forms List */}
          <div className="content-card feedback-forms">
            <div className="card-header">
              <div className="header-title">
                <MessageSquare size={20} color="#0E9F8E" />
                <h3>Feedback Forms</h3>
              </div>
              <button className="view-all" onClick={() => navigate('/feedback')}>View All <ChevronRight size={16} /></button>
            </div>
            <div className="forms-list">
              {pendingFeedbacks.slice(0, 2).map((form, index) => (
                <div
                  className="form-item"
                  key={form._id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate('/feedback-fill', { state: { feedback: form } })}
                >
                  <div className="item-main">
                    <h4>{index + 1}. {form.title}</h4>
                    <span className="subtitle">{form.subject}, {form.batch}</span>
                    <div className="item-meta">
                      <span>Deadline : {new Date(form.deadline).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="item-status">
                    <span className="status-badge pending">Pending</span>
                  </div>
                </div>
              ))}
              {pendingFeedbacks.length === 0 && <p>No pending feedbacks!</p>}
            </div>
          </div>
        </div>

        <div className="home-sidebar">
          {/* My Updates */}
          <div className="content-card updates-card">
            <div className="card-header">
              <div className="header-title">
                <CheckCircle2 size={20} color="#0E9F8E" />
                <h3>My Updates</h3>
              </div>
            </div>
            <div className="updates-list">
              {feedbacks.filter(f => f.isSubmitted).slice(0, 1).map(f => (
                <div className="update-item success" key={f._id}>
                  <div className="update-icon">
                    <FileText size={16} color="#0E9F8E" />
                  </div>
                  <p>Your {f.title} was submitted successfully.</p>
                </div>
              ))}
              {tickets.slice(0, 1).map(t => (
                <div
                  className="update-item grievance"
                  key={t._id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate('/tickets')}
                >
                  <div className="update-icon">
                    <MessageSquare size={16} color="#0E9F8E" />
                  </div>
                  <div className="update-content">
                    <p>Latest Grievance Update {t.ticketId} : {t.subject}......</p>
                    <div className="update-meta">
                      <span>Status:</span>
                      <span className={`status-badge small ${t.status.toLowerCase()}`}>{t.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ticket Stats */}
          <div className="content-card stats-card">
            <div className="card-header">
              <div className="header-title">
                <FileText size={20} color="#0E9F8E" />
                <h3>Ticket Stats</h3>
              </div>
            </div>
            <div className="chart-container">
              <div className="donut-chart">
                <div className="donut-hole">
                  <span className="number">{tickets.length}</span>
                  <span className="label">TICKETS</span>
                </div>
              </div>
            </div>
            <div className="chart-legend">
              <span className="legend-item solved">SOLVED</span>
              <span className="legend-item solving">SOLVING</span>
              <span className="legend-item unchecked">UNCHECKED</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HomeStudent;

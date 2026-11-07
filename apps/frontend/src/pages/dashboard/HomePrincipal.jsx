import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import {
  Users, AlertCircle, ChevronRight, ShieldCheck,
  Building2, BarChart3, Briefcase
} from 'lucide-react';
import axios from '@/utils/axios';
import './Dashboard.scss'; 
import { useNavigate } from 'react-router-dom';
import principalImage from '@/assets/principalimage.png';


const HomePrincipal = () => {
  const Navigate=useNavigate()
  const [user] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [stats, setStats] = useState({
    studentCount: 0,
    facultyCount: 0,
    hodCount: 0,
    ticketCount: 0,
    resolutionRate: 0,
    resolvedTickets: 0
  });
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [statsRes, ticketsRes] = await Promise.all([
          axios.get('/principal/dashboard-stats'),
          axios.get('/principal/tickets')
        ]);
        
        if (statsRes.data && statsRes.data.data) {
          setStats(statsRes.data.data);
        }
        
        if (ticketsRes.data && Array.isArray(ticketsRes.data.data)) {
          setRecentTickets(ticketsRes.data.data.slice(0, 3));
        }
        setError(null);
      } catch (err) {
        console.error('Error fetching principal dashboard data:', err);
        setError('Failed to load institutional data. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout activePage="Home" userRole="Principal">
        <div className="student-home-container" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%'}}>
          <p>Loading Institutional Dashboard...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout activePage="Home" userRole="Principal">
        <div className="student-home-container" style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%'}}>
          <div style={{textAlign: 'center'}}>
            <p style={{color: 'red'}}>{error}</p>
            <button onClick={() => window.location.reload()} style={{marginTop: '10px', padding: '5px 15px', cursor: 'pointer'}}>Retry</button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activePage="Home" userRole="Principal">
      <div className="student-home-container">
        <div className="home-main-content">
          {/* Welcome Banner */}
          <div  className=" welcome-banner">
            <div className=" princi banner-image">
              <img src={principalImage} alt="Principal Dashboard" />
            </div>
            <div className="banner-text">
              <h1>Welcome Principal, {user.firstName || user.username}!</h1>
              <p>Institutional oversight: Monitoring all departments, managing leadership roles, and tracking grievance resolutions.</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="quick-stats">
            <div className="stat-card" onClick={() => Navigate('/hod-list')} style={{cursor: 'pointer'}}>
              <div className="stat-icon feedback-bg">
                <Building2 color="#0E9F8E" size={24} />
              </div>
              <div className="stat-info">
                <h3>Total HODs</h3>
                <p className="stat-number">{stats.hodCount}</p>
              </div>
            </div>
            <div className="stat-card" onClick={() => Navigate('/principal-faculty-list')} style={{cursor: 'pointer'}}>
              <div className="stat-icon grievance-bg">
                <Users color="#0E9F8E" size={24} />
              </div>
              <div className="stat-info">
                <h3>Total Faculties</h3>
                <p className="stat-number">{stats.facultyCount}</p>
              </div>
            </div>
          </div>

          {/* Institutional Records List */}
          <div className="content-card feedback-forms">
            <div className="card-header">
              <div className="header-title">
                <AlertCircle size={20} color="#0E9F8E" />
                <h3>Recent Institutional Grievances</h3>
              </div>
              <button onClick={()=>{
                Navigate('/institutional-records')
              }} className="view-all">View All Records <ChevronRight size={16} /></button>
            </div>
            <div className="forms-list">
              {recentTickets.map((ticket) => (
                <div className="form-item" key={ticket._id}>
                  <div className="item-main">
                    <h4>{ticket.ticketId}: {ticket.subject}</h4>
                    <span className="subtitle">
                      Dept: {ticket.student?.department?.toUpperCase()} | Student: {ticket.student?.firstName} {ticket.student?.lastName}
                    </span>
                    <div className="item-meta">
                      <span>Category: {ticket.category} | Filed on: {new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="item-status">
                    <span className={`status-badge ${ticket.status.toLowerCase().replace(' ', '-')}`}>
                      {ticket.status}
                    </span>
                  </div>
                </div>
              ))}
              {recentTickets.length === 0 && <p>No grievances recorded yet.</p>}
            </div>
          </div>
        </div>

        <div className="home-sidebar">
          {/* Quick Links / Role Management Stats */}
          <div className="content-card updates-card">
            <div className="card-header">
              <div className="header-title">
                <Briefcase size={20} color="#0E9F8E" />
                <h3>Leadership Summary</h3>
              </div>
            </div>
            <div className="updates-list">
                <div className="update-item success">
                    <div className="update-icon"><Users size={16} color="#0E9F8E" /></div>
                    <div className="update-content">
                        <p>Total Faculty: {stats.facultyCount}</p>
                    </div>
                </div>
                <div className="update-item grievance">
                    <div className="update-icon"><BarChart3 size={16} color="#0E9F8E" /></div>
                    <div className="update-content">
                        <p>Active Departments: 5</p>
                    </div>
                </div>
            </div>
            <button className="view-all" onClick={() => Navigate('/hod-list')} style={{width: '100%', padding: '1rem', color: '#0E9F8E', fontWeight: '600', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px'}}>
                Management Tools <ChevronRight size={16} />
            </button>
          </div>

          {/* Global Resolution Stats */}
          <div className="content-card stats-card">
            <div className="card-header">
              <div className="header-title">
                <ShieldCheck size={20} color="#0E9F8E" />
                <h3>Global Resolution</h3>
              </div>
            </div>
            <div className="chart-container">
              <div className="donut-chart">
                <div className="donut-hole">
                  <span className="number">{stats.resolutionRate}%</span>
                  <span className="label">RESOLVED</span>
                </div>
              </div>
            </div>
            <div className="chart-legend">
              <span className="legend-item solved">SOLVED: {stats.resolvedTickets}</span>
              <span className="legend-item unchecked">TOTAL: {stats.ticketCount}</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HomePrincipal;

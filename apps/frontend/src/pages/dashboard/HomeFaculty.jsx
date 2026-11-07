import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import {
  FileText, ClipboardList, MessageSquare, ChevronRight, RefreshCw, TrendingUp, Star
} from 'lucide-react';
import axios from '@/utils/axios';
import facultyImage from '@/assets/facultyimage.png';
import './HomeFaculty.scss';

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
};

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric'
  });
};

// Simple SVG bar chart
const RatingBarChart = ({ feedbacks }) => {
  const MAX = 5;
  const CHART_H = 160;
  const BAR_W = 28;
  const GAP = 20;

  const items = feedbacks
    .filter(f => f.averageRating !== null)
    .slice(0, 5)
    .map(f => ({
      label: f.title.split(' ')[0],
      value: f.averageRating || 0,
    }));

  // Add "Average" bar
  if (items.length > 0) {
    const avg = parseFloat(
      (items.reduce((s, i) => s + i.value, 0) / items.length).toFixed(1)
    );
    items.push({ label: 'Average', value: avg });
  }

  if (items.length === 0) {
    return <div className="chart-empty">No rating data yet</div>;
  }

  const totalW = items.length * (BAR_W + GAP) + GAP;
  const colors = ['#88D5CB', '#0E9F8E', '#5CC4B8', '#0D8C7D', '#A8E0D9', '#7CC4BC'];

  return (
    <div className="rating-chart">
      <svg width="100%" viewBox={`0 0 ${totalW} ${CHART_H + 40}`} preserveAspectRatio="xMidYMid meet">
        {/* Y-axis labels */}
        {[0, 3, 4, 5].map((v) => {
          const y = CHART_H - (v / MAX) * CHART_H;
          return (
            <g key={v}>
              <text x="0" y={y + 4} fontSize="9" fill="#9CA3AF" textAnchor="start">{v}.0</text>
              <line x1="22" y1={y} x2={totalW} y2={y} stroke="#F3F4F6" strokeWidth="1" />
            </g>
          );
        })}

        {/* Bars */}
        {items.map((item, i) => {
          const barH = (item.value / MAX) * CHART_H;
          const x = 24 + GAP + i * (BAR_W + GAP);
          const y = CHART_H - barH;
          const color = colors[i % colors.length];
          return (
            <g key={i}>
              <rect x={x} y={y} width={BAR_W} height={barH} rx="4" fill={color} />
              <text
                x={x + BAR_W / 2}
                y={CHART_H + 14}
                fontSize="8"
                fill="#6B7280"
                textAnchor="middle"
              >
                {item.label.length > 6 ? item.label.slice(0, 6) : item.label}
              </text>
              <text
                x={x + BAR_W / 2}
                y={y - 4}
                fontSize="8"
                fill={color}
                textAnchor="middle"
                fontWeight="700"
              >
                {item.value}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const HomeFaculty = () => {
  const navigate = useNavigate();
  const [user] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState({ totalFeedbacks: 0, pendingCount: 0, overallAvg: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await axios.get('/faculty/feedbacks');
        if (data.success) {
          setFeedbacks(data.data);
          setStats(data.stats);
        }
      } catch (err) {
        console.error('Error fetching faculty data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const recentCreated = feedbacks.find(f => f.submissionCount === 0);
  const latestPending = feedbacks.find(f => f.isPending && f.submissionCount > 0);

  return (
    <DashboardLayout activePage="Home" userRole="Faculty">
      <div className="faculty-home">
        <div className="faculty-home__main">

          {/* Welcome Banner */}
          <div className="fh-banner">
            <div className="fh-banner__illustration">
              <img src={facultyImage} alt="Faculty" />
            </div>
            <div className="fh-banner__text">
              <h1>Hello {user.firstName || user.username}!</h1>
              <p>Create feedback forms, manage sessions, and review student responses with ease.</p>
            </div>
          </div>

          {/* Stats Row */}
          <div className="fh-stats">
            <div className="fh-stat-card">
              <div className="fh-stat-card__icon">
                <FileText size={26} color="#0E9F8E" />
              </div>
              <div className="fh-stat-card__info">
                <span className="fh-stat-card__label">Pending Feedback Forms</span>
                <span className="fh-stat-card__value">
                  {loading ? '—' : stats.pendingCount}
                </span>
              </div>
            </div>

            <div className="fh-stat-card">
              <div className="fh-stat-card__icon alt">
                <MessageSquare size={26} color="#0E9F8E" />
              </div>
              <div className="fh-stat-card__info">
                <span className="fh-stat-card__label">Total Feedback Created</span>
                <span className="fh-stat-card__value">
                  {loading ? '—' : stats.totalFeedbacks}
                </span>
                {stats.overallAvg !== null && (
                  <span className="fh-stat-card__rating">
                    Average Rating :
                    <span className="rating-pill">
                      {stats.overallAvg} <Star size={11} fill="#0E9F8E" color="#0E9F8E" />
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Feedback Forms List */}
          <div className="fh-card">
            <div className="fh-card__header">
              <div className="fh-card__title">
                <ClipboardList size={18} color="#0E9F8E" />
                <h3>Feedback Forms</h3>
              </div>
              <button className="fh-view-all" onClick={() => navigate('/faculty-feedback')}>
                View All <ChevronRight size={15} />
              </button>
            </div>

            <div className="fh-forms-list">
              {loading ? (
                <p className="fh-empty">Loading...</p>
              ) : feedbacks.length === 0 ? (
                <p className="fh-empty">No feedback forms created yet.</p>
              ) : (
                feedbacks.slice(0, 3).map((form, idx) => (
                  <div className="fh-form-item" key={form._id}>
                    <div className="fh-form-item__main">
                      <h4>{idx + 1}. {form.title}</h4>
                      <span className="fh-form-item__sub">{form.subject}, {form.batch?.toUpperCase()}</span>
                      <div className="fh-form-item__meta">
                        <span>Last Updated : {timeAgo(form.updatedAt)}</span>
                        <span className="sep">|</span>
                        <span>Deadline : {formatDate(form.deadline)}</span>
                      </div>
                    </div>
                    <span className={`fh-badge ${form.isPending ? 'pending' : 'completed'}`}>
                      {form.isPending ? 'Pending' : 'Completed'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="faculty-home__sidebar">

          {/* My Updates */}
          <div className="fh-card">
            <div className="fh-card__header">
              <div className="fh-card__title">
                <RefreshCw size={18} color="#0E9F8E" />
                <h3>My Updates</h3>
              </div>
            </div>
            <div className="fh-updates">
              {recentCreated ? (
                <div className="fh-update fh-update--success">
                  <div className="fh-update__icon">
                    <FileText size={15} />
                  </div>
                  <p>Your <strong>{recentCreated.title}</strong> Feedback was created successfully.</p>
                </div>
              ) : feedbacks[0] ? (
                <div className="fh-update fh-update--success">
                  <div className="fh-update__icon">
                    <FileText size={15} />
                  </div>
                  <p>Your <strong>{feedbacks[0].title}</strong> Feedback was created successfully.</p>
                </div>
              ) : null}

              {latestPending ? (
                <div className="fh-update fh-update--info">
                  <div className="fh-update__icon">
                    <MessageSquare size={15} />
                  </div>
                  <div>
                    <p className="fh-update__title">
                      Latest Feedback Update : {latestPending.title}......
                    </p>
                    <div className="fh-update__meta">
                      <span>All Students not completed, still</span>
                      <span className="fh-badge pending small">Pending</span>
                    </div>
                  </div>
                </div>
              ) : null}

              {!recentCreated && !latestPending && !loading && (
                <p className="fh-empty">No updates yet.</p>
              )}
            </div>
          </div>

          {/* Latest Rating */}
          <div className="fh-card">
            <div className="fh-card__header">
              <div className="fh-card__title">
                <TrendingUp size={18} color="#0E9F8E" />
                <h3>Latest Rating</h3>
              </div>
            </div>
            <RatingBarChart feedbacks={feedbacks} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HomeFaculty;

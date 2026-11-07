import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';
import {
  MessageSquare, Users, Star, Trash2, X, ChevronLeft, TrendingUp, Smile
} from 'lucide-react';
import axios from '@/utils/axios';
import './HODFeedbackMonitoring.scss';

const RATING_COLORS = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#0E9F8E'];
const SENTIMENT_COLORS = { positive: '#22C55E', neutral: '#9CA3AF', negative: '#EF4444' };

const StarRating = ({ value }) => {
  if (value === null) return <span className="no-rating">No responses</span>;
  return (
    <span className="star-rating">
      <Star size={14} fill="#EAB308" color="#EAB308" />
      <strong>{value}</strong><span>/5</span>
    </span>
  );
};

const HODFeedbackMonitoring = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [forms, setForms] = useState([]);
  const [summary, setSummary] = useState(null);
  const [resultsModal, setResultsModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/hod/feedbacks-dashboard');
      setForms(res.data.data || []);
      setSummary(res.data.summary || null);
    } catch (err) {
      console.error('Error fetching HOD feedback dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const handleFormClick = async (form) => {
    setResultsModal({ loading: true, feedbackTitle: form.title });
    try {
      const res = await axios.get(`/hod/feedback-results/${form._id}`);
      setResultsModal({ ...res.data.data, options: form.questions?.[0]?.options });
    } catch (err) {
      console.error('Error fetching results:', err);
      setResultsModal(null);
    }
  };

  const handleDelete = async (formId) => {
    try {
      await axios.delete(`/hod/feedbacks/${formId}`);
      setDeleteConfirm(null);
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting feedback form');
    }
  };

  // Build chart data
  const barData = forms
    .filter(f => f.averageRating !== null)
    .map(f => ({
      name: f.title.length > 18 ? f.title.slice(0, 16) + '…' : f.title,
      rating: f.averageRating
    }));

  const sentimentTotal = summary
    ? summary.overallSentiment.positive + summary.overallSentiment.neutral + summary.overallSentiment.negative
    : 0;

  const pieData = sentimentTotal > 0 && summary ? [
    { name: 'Positive', value: summary.overallSentiment.positive, color: SENTIMENT_COLORS.positive },
    { name: 'Neutral',  value: summary.overallSentiment.neutral,  color: SENTIMENT_COLORS.neutral },
    { name: 'Negative', value: summary.overallSentiment.negative, color: SENTIMENT_COLORS.negative },
  ].filter(d => d.value > 0) : [];

  if (loading) return (
    <DashboardLayout activePage="feedback-monitoring" userRole="HOD">
      <div className="hod-fm-container"><p className="loading-msg">Loading feedback dashboard...</p></div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout activePage="feedback-monitoring" userRole="HOD">
      <div className="hod-fm-container">
        <div className="hod-fm-header">
          <button className="back-btn" onClick={() => navigate('/hod-home')}>
            <ChevronLeft size={28} />
          </button>
          <h2>Feedback Monitoring</h2>
        </div>

        {/* Summary Stats */}
        {summary && (
          <div className="summary-strip">
            <div className="summary-card">
              <MessageSquare size={22} color="#0E9F8E" />
              <div>
                <span className="s-label">Total Forms</span>
                <span className="s-value">{summary.totalForms}</span>
              </div>
            </div>
            <div className="summary-card">
              <Users size={22} color="#0E9F8E" />
              <div>
                <span className="s-label">Total Responses</span>
                <span className="s-value">{summary.totalResponses}</span>
              </div>
            </div>
            <div className="summary-card">
              <Star size={22} color="#EAB308" />
              <div>
                <span className="s-label">Dept. Avg Rating</span>
                <span className="s-value">{summary.overallAvgRating ?? '—'}<span className="s-unit">/5</span></span>
              </div>
            </div>
            <div className="summary-card">
              <Smile size={22} color="#22C55E" />
              <div>
                <span className="s-label">Positive Sentiment</span>
                <span className="s-value">
                  {sentimentTotal > 0
                    ? `${Math.round((summary.overallSentiment.positive / sentimentTotal) * 100)}%`
                    : '—'}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="hod-fm-body">
          {/* Forms list — left column */}
          <div className="forms-panel">
            <h3 className="panel-title">
              <TrendingUp size={18} color="#0E9F8E" />
              Faculty Feedback Forms ({forms.length})
            </h3>
            {forms.length === 0 && <p className="empty-msg">No feedback forms have been created yet.</p>}
            <div className="forms-list">
              {forms.map(form => (
                <div className="fm-card" key={form._id} onClick={() => handleFormClick(form)}>
                  <div className="fm-card-body">
                    <div className="fm-icon-wrap">
                      <MessageSquare size={20} color="#0E9F8E" />
                    </div>
                    <div className="fm-info">
                      <h4>{form.title}</h4>
                      <span className="fm-meta">
                        {form.subject} • {form.batchYear} •{' '}
                        By {form.createdBy?.firstName} {form.createdBy?.lastName}
                      </span>
                      <div className="fm-badges">
                        <span className="badge badge-responses">
                          <Users size={12} /> {form.submissionCount} responses
                        </span>
                        <span className="badge badge-rating">
                          <StarRating value={form.averageRating} />
                        </span>
                        {form.sentiment && form.sentiment.positive + form.sentiment.neutral + form.sentiment.negative > 0 && (
                          <span className="badge badge-sentiment positive">
                            {Math.round((form.sentiment.positive / (form.sentiment.positive + form.sentiment.neutral + form.sentiment.negative)) * 100)}% positive
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    className="delete-btn"
                    title="Delete this feedback form"
                    onClick={(e) => { e.stopPropagation(); setDeleteConfirm(form); }}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Charts — right column */}
          <div className="charts-panel">
            {barData.length > 0 && (
              <div className="chart-card">
                <h3 className="panel-title">
                  <Star size={18} color="#EAB308" />
                  Average Rating per Form
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData} margin={{ top: 8, right: 10, left: -20, bottom: 20 }}>
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#6B7280' }}
                      angle={-20}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: '#6B7280' }} />
                    <Tooltip
                      formatter={(v) => [`${v}/5`, 'Avg Rating']}
                      contentStyle={{ borderRadius: 10, fontSize: 12 }}
                    />
                    <Bar dataKey="rating" radius={[6, 6, 0, 0]}>
                      {barData.map((entry, i) => (
                        <Cell key={i} fill={RATING_COLORS[Math.round(entry.rating) - 1] || '#0E9F8E'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="rating-legend">
                  {[1,2,3,4,5].map((v, i) => (
                    <span key={v} style={{ color: RATING_COLORS[i] }}>
                      ● {v === 1 ? 'Poor' : v === 2 ? 'Below Avg' : v === 3 ? 'Average' : v === 4 ? 'Good' : 'Excellent'}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {pieData.length > 0 && (
              <div className="chart-card">
                <h3 className="panel-title">
                  <Smile size={18} color="#22C55E" />
                  Overall Sentiment Analysis
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Legend iconType="circle" iconSize={10} formatter={(v) => <span style={{ fontSize: 12 }}>{v}</span>} />
                    <Tooltip formatter={(v) => [v, 'Comments']} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <p className="chart-note">Based on NLP analysis of {sentimentTotal} student comment{sentimentTotal !== 1 ? 's' : ''}</p>
              </div>
            )}

            {barData.length === 0 && pieData.length === 0 && (
              <div className="chart-card empty-chart">
                <p>Charts will appear once students submit feedback responses.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Poll Results Modal */}
      {resultsModal && (
        <div className="modal-overlay" onClick={() => setResultsModal(null)}>
          <div className="results-modal" onClick={e => e.stopPropagation()}>
            <div className="results-modal-header">
              <div>
                <h3>{resultsModal.feedbackTitle}</h3>
                {resultsModal.subject && (
                  <p className="results-subtitle">{resultsModal.subject} • Batch {resultsModal.batchYear}</p>
                )}
              </div>
              <button className="close-btn" onClick={() => setResultsModal(null)}><X size={24} /></button>
            </div>
            {resultsModal.loading ? (
              <div className="results-loading">Loading results...</div>
            ) : (
              <div className="results-body">
                <div className="total-responses-badge">
                  <Users size={15} />
                  <span>{resultsModal.totalSubmissions} response{resultsModal.totalSubmissions !== 1 ? 's' : ''}</span>
                </div>
                {resultsModal.analysis && resultsModal.analysis.map((item, qi) => (
                  <div className="poll-question" key={qi}>
                    <p className="poll-question-text">
                      <span className="q-num">Q{qi + 1}.</span> {item.question}
                    </p>
                    <div className="poll-options">
                      {Object.entries(item.counts).map(([opt, count]) => {
                        const pct = item.totalResponses > 0 ? Math.round((count / item.totalResponses) * 100) : 0;
                        return (
                          <div className="poll-option-row" key={opt}>
                            <span className="opt-label">{opt}</span>
                            <div className="opt-bar-wrap">
                              <div className="opt-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="opt-stats">{count} ({pct}%)</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {resultsModal.comments && resultsModal.comments.length > 0 && (
                  <div className="comments-section">
                    <h4>Student Comments</h4>
                    <ul>
                      {resultsModal.comments.map((c, i) => (
                        <li key={i}>{typeof c === 'object' ? c.text : c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="confirm-modal" onClick={e => e.stopPropagation()}>
            <Trash2 size={40} color="#EF4444" />
            <h3>Delete Feedback Form?</h3>
            <p>
              "<strong>{deleteConfirm.title}</strong>" and all its {deleteConfirm.submissionCount} response{deleteConfirm.submissionCount !== 1 ? 's' : ''} will be permanently deleted.
            </p>
            <div className="confirm-actions">
              <button className="btn-cancel" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn-delete" onClick={() => handleDelete(deleteConfirm._id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default HODFeedbackMonitoring;

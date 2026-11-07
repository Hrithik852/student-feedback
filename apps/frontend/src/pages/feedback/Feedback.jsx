import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import {
  MessageSquare, Plus, ChevronRight, Search, Clock, X, Users, BarChart2
} from 'lucide-react';
import axios from '@/utils/axios';
import './Feedback.scss';

const Feedback = ({ userRole = 'Student' }) => {
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resultsModal, setResultsModal] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const endpoint = userRole === 'Student' ? '/student/feedbacks' : '/faculty/feedbacks';
        const res = await axios.get(endpoint);
        setFeedbacks(userRole === 'Faculty' ? (res.data.data || []) : res.data);
      } catch (error) {
        console.error('Error fetching feedbacks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbacks();
  }, [userRole]);

  const handleFormClick = async (form) => {
    if (userRole === 'Student' && !form.isSubmitted) {
      navigate('/feedback-fill', { state: { feedback: form } });
    } else if (userRole === 'Faculty') {
      setResultsModal({ loading: true, feedbackTitle: form.title });
      try {
        const res = await axios.get(`/faculty/feedbacks/${form._id}/results`);
        setResultsModal(res.data.data);
      } catch (error) {
        console.error('Error fetching results:', error);
        setResultsModal(null);
      }
    }
  };

  const filteredFeedbacks = feedbacks.filter(form => {
    const matchesSearch = !searchTerm ||
      form.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      form.subject?.toLowerCase().includes(searchTerm.toLowerCase());

    const isCompleted = form.isSubmitted || form.isPending === false;
    const matchesFilter =
      activeFilter === 'All' ||
      (activeFilter === 'Completed' && isCompleted) ||
      (activeFilter === 'Pending' && !isCompleted);

    return matchesSearch && matchesFilter;
  });

  return (
    <DashboardLayout activePage="feedback" userRole={userRole}>
      <div className="feedback-container">
        <div className="feedback-header">
          <h2 className="page-title">{userRole === 'Student' ? 'Feedback Forms' : 'Manage Feedbacks'}</h2>
          <div className="header-actions">
            <div className="search-box">
              <Search size={18} />
              <input type="text" placeholder="Search forms..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            {userRole === 'Faculty' && (
              <button className="create-btn" onClick={() => navigate('/feedback-create')}>
                <Plus size={18} />
                Create New
              </button>
            )}
          </div>
        </div>

        <div className="feedback-list-content">
          <div className="list-filters">
            {['All', 'Pending', 'Completed'].map(f => (
              <button
                key={f}
                className={`filter-chip ${activeFilter === f ? 'active' : ''}`}
                onClick={() => setActiveFilter(f)}
              >{f}</button>
            ))}
          </div>

          <div className="forms-grid">
            {filteredFeedbacks.map((form, index) => (
              <div
                key={form._id}
                className={`form-card ${form.isSubmitted ? 'completed' : 'pending'} ${(userRole === 'Faculty' || !form.isSubmitted) ? 'clickable' : ''}`}
                onClick={() => handleFormClick(form)}
              >
                <div className="form-info">
                  <div className="icon-circle">
                    <MessageSquare size={20} color="#0E9F8E" />
                  </div>
                  <div>
                    <h4>{index + 1}. {form.title}</h4>
                    <span>{form.subject} • {form.batchYear || '-'} • {form.batch}</span>
                  </div>
                </div>

                <div className="form-meta">
                  <div className="deadline">
                    <Clock size={14} />
                    <span>Deadline: {new Date(form.deadline).toLocaleDateString()}</span>
                  </div>
                  {userRole === 'Faculty' && (
                    <div className="submission-count">
                      <Users size={14} />
                      <span>{form.submissionCount || 0} responses</span>
                    </div>
                  )}
                  <div className={`status-badge ${form.isSubmitted || form.isPending === false ? 'completed' : 'pending'}`}>
                    {form.isSubmitted || form.isPending === false ? 'Completed' : 'Pending'}
                  </div>
                </div>

                <div className="arrow-hint">
                  {userRole === 'Faculty' ? <BarChart2 size={20} color="#0E9F8E" /> : <ChevronRight size={20} />}
                </div>
              </div>
            ))}
            {filteredFeedbacks.length === 0 && <p>No feedback forms available.</p>}
          </div>
        </div>
      </div>

      {/* Faculty: Poll Results Modal */}
      {resultsModal && (
        <div className="modal-overlay" onClick={() => setResultsModal(null)}>
          <div className="results-modal" onClick={(e) => e.stopPropagation()}>
            <div className="results-modal-header">
              <div>
                <h3>{resultsModal.feedbackTitle}</h3>
                {resultsModal.subject && (
                  <p className="results-subtitle">{resultsModal.subject} • Batch {resultsModal.batchYear}</p>
                )}
              </div>
              <button className="close-btn" onClick={() => setResultsModal(null)}>
                <X size={24} />
              </button>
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
                      {item.options.map((opt) => {
                        const count = item.counts[opt] || 0;
                        const pct = item.totalResponses > 0
                          ? Math.round((count / item.totalResponses) * 100)
                          : 0;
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
                        <li key={i}>
                          <span className={`sentiment-badge sentiment-${c.sentiment.label}`}>
                            {c.sentiment.label}
                          </span>
                          {c.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Feedback;

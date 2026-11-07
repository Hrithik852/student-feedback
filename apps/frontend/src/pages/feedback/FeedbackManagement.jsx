import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { 
  ChevronLeft, Edit3, Plus, Trash2, Save, X, MoreVertical, ChevronDown
} from 'lucide-react';
import axios from '@/utils/axios';
import './FeedbackManagement.scss';

const FeedbackManagement = ({ userRole = 'Faculty', mode = 'edit' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const feedbackData = location.state?.feedback;

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const isCseDept = currentUser.department === 'cse';

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    batchYear: '2023',
    csSection: '',
    questions: [
      { text: 'How effective was I in teaching the course?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] },
      { text: 'How knowledgeable was I in the course?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] },
      { text: 'How well was I prepared and organized for class?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] },
      { text: 'How effectively did I use instructional methods to attain the course outcomes?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] },
      { text: 'How well did I adhere to the academic calendar?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] },
      { text: 'How well did I interact and respond to your questions?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] },
      { text: 'How well was I able to create interest in the course?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] },
      { text: 'How well did I manage class time?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] },
      { text: 'How effective was I in classroom management?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] },
      { text: 'How punctual was I?', options: ['Excellent', 'Good', 'Average', 'Below Average', 'Poor'] }
    ],
    deadline: ''
  });

  const [responses, setResponses] = useState({});
  const [comment, setComment] = useState('');

  const handleResponseChange = (questionId, value) => {
    setResponses({ ...responses, [questionId]: value });
  };

  const handleSubmitFeedback = async () => {
    try {
      const responseArray = Object.keys(responses).map(qId => ({
        questionId: qId,
        answer: responses[qId]
      }));

      await axios.post(`/student/feedbacks/${feedbackData._id}/submit`, {
        responses: responseArray,
        comment: comment.trim() || undefined
      });
      alert('Feedback submitted successfully!');
      navigate('/feedback');
    } catch (error) {
      alert(error.response?.data?.message || 'Error submitting feedback');
    }
  };

  const handleCreateForm = async () => {
    try {
      await axios.post('/faculty/feedbacks', formData); // Assuming faculty route exists
      alert('Feedback form created successfully!');
      navigate('/faculty-feedback');
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating form');
    }
  };

  const renderQuestions = feedbackData?.questions || formData.questions;

  return (
    <DashboardLayout activePage="feedback" userRole={userRole}>
      <div className="feedback-mgmt-container">
        <div className="mgmt-header">
          <div className="title-section">
            <button className="back-btn" onClick={() => navigate(-1)}>
              <ChevronLeft size={32} />
            </button>
            <h2 className="mgmt-title">{mode === 'edit' ? 'Create Feedback' : feedbackData?.title || 'Feedback'}</h2>
          </div>
          
          {mode === 'edit' && (
            <div className="mgmt-actions">
              <button className="btn-primary" onClick={() => setFormData({...formData, questions: [...formData.questions, { text: '', options: ['Excellent', 'Above average', 'Average', 'Below Average', 'Poor'] }] })}>
                <Plus size={18} />
                Add Question
              </button>
            </div>
          )}
        </div>

        {mode === 'edit' && (
          <div className="creation-fields-card">
            <div className="form-row">
              <div className="form-group">
                <label>Title</label>
                <input type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} placeholder="e.g. Lab Feedback" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Batch Year</label>
                <div className="select-wrapper">
                  <select value={formData.batchYear} onChange={(e) => setFormData({...formData, batchYear: e.target.value})}>
                    <option value="2022">2022</option>
                    <option value="2023">2023</option>
                    <option value="2024">2024</option>
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                  </select>
                  <ChevronDown size={18} className="arrow" />
                </div>
              </div>
              {isCseDept && (
                <div className="form-group">
                  <label>CS Section</label>
                  <div className="select-wrapper">
                    <select value={formData.csSection} onChange={(e) => setFormData({...formData, csSection: e.target.value})} required>
                      <option value="" disabled>Select Section</option>
                      <option value="CS A">CS A</option>
                      <option value="CS B">CS B</option>
                      <option value="DS">DS</option>
                    </select>
                    <ChevronDown size={18} className="arrow" />
                  </div>
                </div>
              )}
              <div className="form-group">
                <label>Subject</label>
                <input type="text" value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} placeholder="e.g. Data Structure" />
              </div>
              <div className="form-group">
                <label>Deadline</label>
                <input type="date" value={formData.deadline} onChange={(e) => setFormData({...formData, deadline: e.target.value})} />
              </div>
            </div>
          </div>
        )}

        <div className="questions-container">
          {renderQuestions.map((q, qIndex) => (
            <div className="question-card" key={q._id || qIndex}>
              <div className="question-header">
                {mode === 'edit' ? (
                  <input 
                    className="question-input" 
                    value={q.text} 
                    onChange={(e) => {
                      const newQs = [...formData.questions];
                      newQs[qIndex].text = e.target.value;
                      setFormData({...formData, questions: newQs});
                    }}
                    placeholder="Enter question text..."
                  />
                ) : (
                  <h3>{q.text}</h3>
                )}
              </div>
              <div className="options-list">
                {q.options.map((opt, i) => (
                  <label className="option-item" key={i}>
                    <input 
                      type="radio" 
                      name={`question-${q._id || qIndex}`} 
                      disabled={mode === 'edit'} 
                      onChange={() => handleResponseChange(q._id || qIndex, opt)}
                    />
                    <span className="radio-custom"></span>
                    <span className="option-label">{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mgmt-footer">
          {mode === 'fill' && (
            <div className="comment-section">
              <label>Additional Comments (optional)</label>
              <textarea
                placeholder="Share any additional thoughts or feedback..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
              />
            </div>
          )}
          <button className="submit-form-btn" onClick={mode === 'edit' ? handleCreateForm : handleSubmitFeedback}>
            {mode === 'edit' ? 'Create Form' : 'Submit Feedback'}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FeedbackManagement;

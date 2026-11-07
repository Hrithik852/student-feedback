import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import {
  Ticket as TicketIcon, Filter, Calendar,
  X, UploadCloud, ChevronRight, CheckCircle2, ChevronDown, Image as ImageIcon, User
} from 'lucide-react';
import axios from '@/utils/axios';
import './Tickets.scss';

const Tickets = ({ userRole = 'Student' }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [createdTicketId, setCreatedTicketId] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  // Create Ticket State
  const [newTicket, setNewTicket] = useState({
    category: '',
    subject: '',
    description: '',
    attachment: null
  });

  // HOD resolve/respond form state
  const [resolveForm, setResolveForm] = useState({
    status: 'In Progress',
    actionTaken: '',
    remarks: ''
  });

  const fetchTickets = async () => {
    try {
      if (userRole === 'Student') {
        const res = await axios.get('/student/tickets');
        setTickets(res.data);
      } else if (userRole === 'HOD') {
        const res = await axios.get('/hod/tickets');
        setTickets(res.data.data);
      } else if (userRole === 'Principal') {
        const res = await axios.get('/principal/tickets');
        setTickets(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [userRole]);

  const openModal = (type, ticket = null) => {
    setModalType(type);
    if (ticket) {
      setSelectedTicket(ticket);
      if (type === 'hod-action') {
        setResolveForm({
          status: ticket.status || 'In Progress',
          actionTaken: ticket.resolution?.actionTaken || '',
          remarks: ticket.resolution?.remarks || ''
        });
      }
    }
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedTicket(null);
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('category', newTicket.category);
    formData.append('subject', newTicket.subject);
    formData.append('description', newTicket.description);
    if (newTicket.attachment) {
      formData.append('attachment', newTicket.attachment);
    }

    try {
      const res = await axios.post('/student/tickets', formData, {
        headers: { 'Content-Type': undefined }
      });
      setCreatedTicketId(res.data.ticketId || res.data._id || '');
      setNewTicket({ category: '', subject: '', description: '', attachment: null });
      openModal('confirm');
      fetchTickets();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating ticket');
    }
  };

  const handleHODAction = async (e) => {
    e.preventDefault();
    try {
      await axios.patch(`/hod/tickets/${selectedTicket._id}/status`, resolveForm);
      closeModal();
      fetchTickets();
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating ticket');
    }
  };

  const handleForwardToPrincipal = async () => {
    try {
      await axios.post(`/hod/tickets/${selectedTicket._id}/forward`);
      closeModal();
      fetchTickets();
    } catch (error) {
      alert(error.response?.data?.message || 'Error forwarding ticket');
    }
  };

  const handlePrincipalAction = async (e) => {
    e.preventDefault();
    try {
      await axios.patch(`/principal/tickets/${selectedTicket._id}/resolve`, resolveForm);
      closeModal();
      fetchTickets();
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating ticket');
    }
  };

  const getStatusClass = (status) => {
    switch(status?.toLowerCase()) {
      case 'pending': return 'status-pending';
      case 'in progress': return 'status-unresolved';
      case 'resolved': return 'status-solved';
      default: return '';
    }
  };

  const getPageTitle = () => {
    if (userRole === 'Student') return 'Your Tickets';
    if (userRole === 'HOD') return 'Grievance Records';
    if (userRole === 'Principal') return 'Institutional Records';
    return 'Manage Tickets';
  };

  const totalTickets = tickets.length;
  const resolvedTickets = tickets.filter(t => t.status?.toLowerCase() === 'resolved').length;
  const inProgressTickets = tickets.filter(t => t.status?.toLowerCase() === 'in progress').length;
  const pendingTicketsCount = tickets.filter(t => t.status?.toLowerCase() === 'pending').length;
  const checkedByHOD = tickets.filter(t => t.status?.toLowerCase() !== 'pending').length;

  const filteredTickets = statusFilter === 'All'
    ? tickets
    : tickets.filter(t => t.status?.toLowerCase() === statusFilter.toLowerCase());

  return (
    <DashboardLayout activePage="tickets" userRole={userRole}>
      <div className="tickets-container">
        <div className="tickets-header">
          <h2 className="page-title">{getPageTitle()}</h2>
          <div className="header-actions">
            {userRole === 'Student' && (
              <button className="action-btn primary" onClick={() => openModal('create')}>
                <TicketIcon size={18} />
                Raise New Ticket
              </button>
            )}
            <button className="action-btn outline" onClick={() => setShowFilters(v => !v)}>
              <Filter size={18} />
              Filter
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="filter-chips-row">
            {['All', 'Pending', 'In Progress', 'Resolved'].map(f => (
              <button
                key={f}
                className={`filter-chip ${statusFilter === f ? 'active' : ''}`}
                onClick={() => setStatusFilter(f)}
              >{f}</button>
            ))}
          </div>
        )}

        <div className="tickets-content">
          <div className="tickets-grid-section">
            <div className="tickets-grid">
              {filteredTickets.map((ticket, index) => (
                <div className="ticket-card" key={ticket._id || index}>
                  <div className="ticket-id">
                    <TicketIcon size={20} color="var(--primary-color)" />
                    <span>: {ticket.ticketId}</span>
                  </div>
                  {userRole !== 'Student' && ticket.student && (
                    <div className="ticket-id">
                      <User size={18} color="var(--primary-color)" />
                      <span>: {ticket.student.firstName} {ticket.student.lastName}</span>
                    </div>
                  )}
                  <div className="ticket-date">
                    <Calendar size={18} color="var(--primary-color)" />
                    <span>: {new Date(ticket.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className={`ticket-status ${getStatusClass(ticket.status)}`}>
                    {ticket.status}
                  </div>
                  {ticket.urgency === 'high' && (
                    <div className="urgency-badge">URGENT</div>
                  )}
                  <button
                    className="view-btn"
                    onClick={() => openModal(
                      (userRole === 'HOD' || userRole === 'Principal') ? 'hod-action' : (ticket.status === 'Pending' ? 'details' : 'progress'),
                      ticket
                    )}
                  >
                    {(userRole === 'HOD' || userRole === 'Principal') ? 'MANAGE TICKET' : (ticket.status === 'Pending' ? 'VIEW DETAILS' : 'VIEW PROGRESS')}
                  </button>
                </div>
              ))}
              {filteredTickets.length === 0 && <p>No tickets found!</p>}
            </div>
          </div>

          <div className="tickets-sidebar">
            <div className="stats-card progress-stats">
              <h3>Ticket Progress</h3>
              <div className="stat-row"><span>Total Tickets Raised : </span><strong>{String(totalTickets).padStart(2, '0')}</strong></div>
              <div className="stat-row"><span>Tickets resolved : </span><strong>{String(resolvedTickets).padStart(2, '0')}</strong></div>
              <div className="stat-row"><span>Checked By HOD : </span><strong>{String(checkedByHOD).padStart(2, '0')}</strong></div>
              <div className="stat-row"><span>In Progress Tickets : </span><strong>{String(inProgressTickets).padStart(2, '0')}</strong></div>
              <div className="stat-row"><span>Pending Tickets : </span><strong>{String(pendingTicketsCount).padStart(2, '0')}</strong></div>
            </div>

            <div className="stats-card chart-stats">
              <h3>Ticket Stats</h3>
              <div className="chart-container">
                <div className="donut-chart">
                  <div className="donut-hole">
                    <span className="number">{totalTickets}</span>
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
      </div>

      {/* Student: Create Ticket Modal */}
      {modalType === 'create' && (
        <div className="modal-overlay">
          <div className="modal-content create-modal">
            <div className="modal-header">
              <div>
                <h3>Raise a Ticket</h3>
                <p>Report issues to the concerned department</p>
              </div>
              <button className="close-btn" onClick={closeModal}><X size={24} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Select Category <span>*</span></label>
                <div className="select-wrapper">
                  <select
                    value={newTicket.category}
                    onChange={(e) => setNewTicket({...newTicket, category: e.target.value})}
                    required
                  >
                    <option value="" disabled>Select a category</option>
                    <option value="infrastructure">Infrastructure</option>
                    <option value="academics">Academics</option>
                    <option value="hygiene">Hygiene</option>
                  </select>
                  <ChevronDown size={18} className="arrow" />
                </div>
              </div>
              <div className="form-group">
                <label>Subject <span>*</span></label>
                <input
                  type="text"
                  placeholder="Describe the issue...."
                  value={newTicket.subject}
                  onChange={(e) => setNewTicket({...newTicket, subject: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Provide more details..."
                  value={newTicket.description}
                  onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                  className="modal-textarea"
                />
              </div>
              <div className="form-group">
                <label>Attachment</label>
                <div className="upload-area" onClick={() => document.getElementById('file-upload').click()}>
                  <input
                    type="file"
                    id="file-upload"
                    hidden
                    onChange={(e) => setNewTicket({...newTicket, attachment: e.target.files[0]})}
                  />
                  <UploadCloud size={40} color="var(--primary-color)" />
                  <p>
                    {newTicket.attachment ? newTicket.attachment.name : <>Drag & drop files or <span>Browse</span></>}
                  </p>
                  <span className="support-text">Supported formates: JPEG, PNG</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>Cancel</button>
              <button className="btn-submit" onClick={handleCreateTicket}>Submit</button>
            </div>
          </div>
        </div>
      )}

      {/* Student: Ticket Created Confirmation */}
      {modalType === 'confirm' && (
        <div className="modal-overlay">
          <div className="modal-content confirm-modal">
            <div className="success-icon-container">
              <CheckCircle2 size={80} color="var(--primary-color)" strokeWidth={1.5} />
            </div>
            <h3 className="ticket-id-large">{createdTicketId}</h3>
            <h2 className="success-title">Created Successfully</h2>
            <p className="success-subtitle">Ticket has been created</p>
            <button className="btn-submit btn-large" onClick={closeModal}>Done</button>
          </div>
        </div>
      )}

      {/* Student: View Pending Ticket Details */}
      {modalType === 'details' && selectedTicket && (
        <div className="modal-overlay">
          <div className="modal-content details-modal">
            <div className="modal-header">
              <div>
                <h3>Ticket Details</h3>
                <p>Your grievance submission</p>
              </div>
              <button className="close-btn" onClick={closeModal}><X size={24} /></button>
            </div>
            <div className="details-header-info">
              <div>
                <h4>{selectedTicket.subject}</h4>
                <span className="ticket-subid">Ticket # {selectedTicket.ticketId}</span>
              </div>
              <div className="created-time">
                <span>Created : {new Date(selectedTicket.createdAt).toLocaleDateString()}</span>
                <ChevronRight size={16} />
              </div>
            </div>
            <div className="details-status-row">
              <div className="id-block">
                <TicketIcon size={20} color="var(--primary-color)" />
                <strong>Ticket ID</strong> <span className="hash-id">{selectedTicket.ticketId}</span>
              </div>
              <div className={`status-chip ${selectedTicket.status?.toLowerCase().replace(' ', '-')}`}>
                {selectedTicket.status}
              </div>
            </div>
            <div className="details-body">
              <div className="info-row"><strong>Category :</strong> {selectedTicket.category}</div>
              <div className="info-row"><strong>Date Filed :</strong> {new Date(selectedTicket.createdAt).toLocaleString()}</div>
              <div className="description-section">
                <h4>Description</h4>
                <div className="desc-box">
                  {selectedTicket.description || 'No description provided.'}
                </div>
              </div>
              {selectedTicket.imageUrl && selectedTicket.imageUrl.startsWith('http') && (
                <div className="attachment-box">
                  <div className="attachment-icon">
                    <ImageIcon size={20} color="white" />
                  </div>
                  <div className="attachment-info">
                    <span className="filename">Attachment</span>
                  </div>
                  <a href={selectedTicket.imageUrl} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#0E9F8E' }}>View</a>
                </div>
              )}
              {selectedTicket.imageUrl && selectedTicket.imageUrl.startsWith('http') && (
                <div style={{ marginTop: '1rem' }}>
                  <img src={selectedTicket.imageUrl} alt="Ticket attachment" style={{ maxWidth: '100%', borderRadius: '8px', border: '1px solid #e0e0e0' }} />
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Student: View Ticket Progress */}
      {modalType === 'progress' && selectedTicket && (
        <div className="modal-overlay">
          <div className="modal-content progress-modal">
            <div className="modal-header">
              <div>
                <h3>Ticket Status</h3>
                <p>{selectedTicket.subject}</p>
              </div>
              <button className="close-btn" onClick={closeModal}><X size={24} /></button>
            </div>
            <div className="details-header-info">
              <div>
                <h4>{selectedTicket.subject}</h4>
                <span className="ticket-subid">Ticket # {selectedTicket.ticketId}</span>
              </div>
              <div className="created-time">
                <span>Created : {new Date(selectedTicket.createdAt).toLocaleDateString()}</span>
                <ChevronRight size={16} />
              </div>
            </div>

            <div className="timeline-container">
              <div className="timeline-item completed">
                <div className="timeline-marker"><CheckCircle2 size={20} color="white" /></div>
                <div className="timeline-content">
                  <div className="timeline-title-row">
                    <h4>Ticket Created</h4>
                    <span className="time">{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                  </div>
                  <p>Ticket was created by you</p>
                </div>
              </div>
              <div className={`timeline-item ${selectedTicket.status !== 'Pending' ? 'completed' : 'active'}`}>
                <div className="timeline-marker">
                  {selectedTicket.status !== 'Pending'
                    ? <CheckCircle2 size={20} color="white" />
                    : <div className="active-dot"></div>
                  }
                </div>
                <div className="timeline-content">
                  <div className="timeline-title-row">
                    <h4>Assigned to HOD</h4>
                  </div>
                  <div className={`status-chip ${selectedTicket.status?.toLowerCase().replace(' ', '-')} small`}>
                    {selectedTicket.status}
                  </div>
                  <p>HOD is reviewing your ticket</p>
                </div>
              </div>
              <div className={`timeline-item ${selectedTicket.status === 'Resolved' ? 'completed' : 'pending-future'}`}>
                <div className="timeline-marker">
                  {selectedTicket.status === 'Resolved'
                    ? <CheckCircle2 size={20} color="white" />
                    : <div className="empty-dot"></div>
                  }
                </div>
                <div className="timeline-content">
                  <div className="timeline-title-row">
                    <h4>Resolved</h4>
                    {selectedTicket.resolution?.resolvedAt && (
                      <span className="time">{new Date(selectedTicket.resolution.resolvedAt).toLocaleString()}</span>
                    )}
                  </div>
                  {selectedTicket.resolution?.actionTaken && (
                    <p className="highlight">{selectedTicket.resolution.actionTaken}</p>
                  )}
                  {selectedTicket.resolution?.remarks && (
                    <p>{selectedTicket.resolution.remarks}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>Close</button>
              <button className="btn-submit" onClick={closeModal}>Done</button>
            </div>
          </div>
        </div>
      )}

      {/* HOD: Manage / Resolve Ticket Modal */}
      {modalType === 'hod-action' && selectedTicket && (
        <div className="modal-overlay">
          <div className="modal-content details-modal">
            <div className="modal-header">
              <div>
                <h3>Manage Ticket</h3>
                <p>Review and respond to this grievance</p>
              </div>
              <button className="close-btn" onClick={closeModal}><X size={24} /></button>
            </div>

            <div className="details-header-info">
              <div>
                <h4>{selectedTicket.subject}</h4>
                <span className="ticket-subid">Ticket # {selectedTicket.ticketId}</span>
              </div>
              <div className="created-time">
                <span>Filed : {new Date(selectedTicket.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="details-status-row">
              <div className="id-block">
                <TicketIcon size={20} color="var(--primary-color)" />
                <strong>Ticket ID</strong> <span className="hash-id">{selectedTicket.ticketId}</span>
              </div>
              <div className={`status-chip ${selectedTicket.status?.toLowerCase().replace(' ', '-')}`}>
                {selectedTicket.status}
              </div>
            </div>

            <div className="details-body">
              <div className="info-row">
                <strong>Raised By :</strong>{' '}
                {selectedTicket.student
                  ? `${selectedTicket.student.firstName || ''} ${selectedTicket.student.lastName || ''}`.trim() || selectedTicket.student.email
                  : 'Student'}
              </div>
              <div className="info-row"><strong>Category :</strong> {selectedTicket.category}</div>
              <div className="description-section">
                <h4>Description</h4>
                <div className="desc-box">
                  {selectedTicket.description || 'No description provided.'}
                </div>
              </div>
              {selectedTicket.imageUrl && selectedTicket.imageUrl.startsWith('http') && (
                <div className="attachment-box" style={{ marginTop: '1rem' }}>
                  <div className="attachment-icon">
                    <ImageIcon size={20} color="white" />
                  </div>
                  <div className="attachment-info">
                    <span className="filename">Attachment</span>
                  </div>
                  <a href={selectedTicket.imageUrl} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#0E9F8E' }}>View</a>
                </div>
              )}
              {selectedTicket.imageUrl && selectedTicket.imageUrl.startsWith('http') && (
                <div style={{ marginTop: '1rem' }}>
                  <img src={selectedTicket.imageUrl} alt="Ticket attachment" style={{ maxWidth: '100%', borderRadius: '8px', border: '1px solid #e0e0e0' }} />
                </div>
              )}
            </div>

            <form onSubmit={userRole === 'Principal' ? handlePrincipalAction : handleHODAction}>
              <div className="details-body" style={{ borderTop: '1px solid #eee', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <h4 style={{ marginBottom: '0.75rem' }}>{userRole === 'Principal' ? 'Principal Response' : 'HOD Response'}</h4>
                <div className="form-group">
                  <label>Update Status</label>
                  <div className="select-wrapper">
                    <select
                      value={resolveForm.status}
                      onChange={(e) => setResolveForm({ ...resolveForm, status: e.target.value })}
                      required
                    >
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <ChevronDown size={18} className="arrow" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Action Taken</label>
                  <input
                    type="text"
                    placeholder="Describe the action taken..."
                    value={resolveForm.actionTaken}
                    onChange={(e) => setResolveForm({ ...resolveForm, actionTaken: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Remarks</label>
                  <textarea
                    placeholder="Add any remarks..."
                    value={resolveForm.remarks}
                    onChange={(e) => setResolveForm({ ...resolveForm, remarks: e.target.value })}
                    className="modal-textarea"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={closeModal}>Cancel</button>
                {userRole === 'HOD' && !selectedTicket.forwardedToPrincipal && (
                  <button type="button" className="btn-cancel" onClick={handleForwardToPrincipal}>
                    Forward to Principal
                  </button>
                )}
                <button type="submit" className="btn-submit">
                  {resolveForm.status === 'Resolved' ? 'Resolve Ticket' : 'Update Status'} <ChevronRight size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
};

export default Tickets;

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import {
  Bell, User, Settings as SettingsIcon,
  ChevronDown, X, Eye, EyeOff, Monitor, Check, Lock, Clock
} from 'lucide-react';
import axios from '@/utils/axios';
import './SettingsPage.scss';

const STORAGE_KEY = 'app_settings';

const SettingsPage = ({ userRole }) => {
  const getDefaults = () => ({
    emailAlerts: true,
    smsAlerts: false,
    notifyOptions: {},
    darkTheme: false,
    fontSize: 'Medium',
    language: 'English',
    feedbackReminder: true,
    twoStep: false,
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...getDefaults(), ...JSON.parse(saved) } : getDefaults();
    } catch { return getDefaults(); }
  });

  const [saveStatus, setSaveStatus] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showLoginActivity, setShowLoginActivity] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', newPw: '', confirm: '' });
  const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const getNotifyOptions = () => {
    switch (userRole) {
      case 'Student': return ['New Feedbacks', 'New Grievance Records', 'Ticket Status Updates', 'System Announcements'];
      case 'Faculty': return ['Feedbacks Updates', 'System Announcements'];
      case 'HOD': return ['New Grievance Records', 'Ticket Status Updates', 'System Announcements'];
      case 'Principal': return ['New Grievance Records', 'Ticket Status Updates', 'System Announcements'];
      default: return ['System Announcements'];
    }
  };

  const set = (key, value) => setSettings(s => ({ ...s, [key]: value }));
  const setNotify = (opt, val) => setSettings(s => ({
    ...s, notifyOptions: { ...s.notifyOptions, [opt]: val }
  }));
  const getNotify = (opt) => settings.notifyOptions[opt] !== undefined ? settings.notifyOptions[opt] : true;

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    setPasswordSuccess('');
    if (!passwordForm.current || !passwordForm.newPw || !passwordForm.confirm) {
      return setPasswordError('All fields are required');
    }
    if (passwordForm.newPw !== passwordForm.confirm) {
      return setPasswordError('New passwords do not match');
    }
    if (passwordForm.newPw.length < 6) {
      return setPasswordError('Password must be at least 6 characters');
    }
    try {
      const res = await axios.patch('/auth/change-password', {
        currentPassword: passwordForm.current,
        newPassword: passwordForm.newPw
      });
      setPasswordSuccess(res.data.message || 'Password changed successfully');
      setPasswordForm({ current: '', newPw: '', confirm: '' });
      setTimeout(() => { setShowPasswordModal(false); setPasswordSuccess(''); }, 2000);
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Error changing password');
    }
  };

  const Toggle = ({ checked, onChange }) => (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className="slider"></span>
    </label>
  );

  const PwField = ({ label, field }) => (
    <div className="pw-field">
      <label>{label}</label>
      <div className="pw-input-wrap">
        <input
          type={showPw[field] ? 'text' : 'password'}
          value={passwordForm[field]}
          onChange={e => setPasswordForm(f => ({ ...f, [field]: e.target.value }))}
          placeholder={label}
        />
        <button type="button" onClick={() => setShowPw(p => ({ ...p, [field]: !p[field] }))}>
          {showPw[field] ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );

  return (
    <DashboardLayout activePage="settings" userRole={userRole}>
      <div className="settings-container">
        <div className="settings-header">
          <h2 className="welcome-text">Settings</h2>
          {saveStatus === 'saved' && (
            <div className="save-success-banner">
              <Check size={15} /> Settings saved successfully
            </div>
          )}
        </div>

        <div className="settings-content">
          {/* Left Column */}
          <div className="settings-column">
            {/* Notification Settings */}
            <div className="settings-section">
              <div className="section-header">
                <Bell />
                <span>Notification Settings :</span>
              </div>
              <div className="settings-card">
                <div className="setting-row">
                  <span className="setting-label">Enable E-mail Alerts</span>
                  <Toggle checked={settings.emailAlerts} onChange={v => set('emailAlerts', v)} />
                </div>
                <div className="setting-row">
                  <span className="setting-label">Enable SMS Alerts</span>
                  <Toggle checked={settings.smsAlerts} onChange={v => set('smsAlerts', v)} />
                </div>
                <div className="sub-section">
                  <span className="sub-label">Notify For :</span>
                  <div className="sub-rows">
                    {getNotifyOptions().map((option, index) => (
                      <div key={index} className="sub-setting-row">
                        <span className="label">{option}</span>
                        <Toggle checked={getNotify(option)} onChange={v => setNotify(option, v)} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Account & Settings */}
            <div className="settings-section">
              <div className="section-header">
                <User />
                <span>Account & Settings</span>
              </div>
              <div className="settings-card">
                <div className="setting-row clickable-row" onClick={() => setShowPasswordModal(true)}>
                  <span className="setting-label">Change Password</span>
                  <div className="setting-action">
                    <Lock size={18} color="#0E9F8E" />
                  </div>
                </div>
                <div className="setting-row">
                  <span className="setting-label">Two-Step Verification</span>
                  <Toggle checked={settings.twoStep} onChange={v => set('twoStep', v)} />
                </div>
                <div className="setting-row clickable-row" onClick={() => setShowLoginActivity(true)}>
                  <span className="setting-label">Login Activity</span>
                  <div className="setting-action">
                    <Clock size={18} color="#0E9F8E" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="settings-column">
            {/* Preference */}
            <div className="settings-section">
              <div className="section-header">
                <SettingsIcon />
                <span>Preference</span>
              </div>
              <div className="settings-card">
                <div className="setting-row">
                  <span className="setting-label">Language Preference</span>
                  <div className="setting-action dropdown">
                    <select
                      value={settings.language}
                      onChange={e => set('language', e.target.value)}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.9rem', color: '#374151' }}
                    >
                      <option>English</option>
                      <option>Hindi</option>
                      <option>Tamil</option>
                    </select>
                    <ChevronDown size={14} />
                  </div>
                </div>
                <div className="setting-row">
                  <span className="setting-label">Feedback Reminder</span>
                  <Toggle checked={settings.feedbackReminder} onChange={v => set('feedbackReminder', v)} />
                </div>
              </div>
            </div>

            {/* Interface */}
            <div className="settings-section">
              <div className="section-header">
                <Monitor />
                <span>Interface</span>
              </div>
              <div className="settings-card">
                <div className="setting-row">
                  <span className="setting-label">Dark Theme</span>
                  <Toggle checked={settings.darkTheme} onChange={v => set('darkTheme', v)} />
                </div>
                <div className="setting-row">
                  <span className="setting-label">Font Size</span>
                  <div className="setting-action dropdown">
                    <select
                      value={settings.fontSize}
                      onChange={e => set('fontSize', e.target.value)}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.9rem', color: '#374151' }}
                    >
                      <option>Small</option>
                      <option>Medium</option>
                      <option>Large</option>
                    </select>
                    <ChevronDown size={14} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="save-button-container">
          <button className="save-btn" onClick={handleSave}>Save Changes</button>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => { setShowPasswordModal(false); setPasswordError(''); setPasswordSuccess(''); }}>
          <div className="settings-modal" onClick={e => e.stopPropagation()}>
            <div className="settings-modal-header">
              <h3>Change Password</h3>
              <button className="close-btn" onClick={() => { setShowPasswordModal(false); setPasswordError(''); setPasswordSuccess(''); }}>
                <X size={22} />
              </button>
            </div>
            <div className="settings-modal-body">
              <PwField label="Current Password" field="current" />
              <PwField label="New Password" field="newPw" />
              <PwField label="Confirm New Password" field="confirm" />
              {passwordError && <p className="pw-error">{passwordError}</p>}
              {passwordSuccess && <p className="pw-success">{passwordSuccess}</p>}
            </div>
            <div className="settings-modal-footer">
              <button className="btn-cancel-sm" onClick={() => { setShowPasswordModal(false); setPasswordError(''); }}>Cancel</button>
              <button className="btn-save-sm" onClick={handleChangePassword}>Update Password</button>
            </div>
          </div>
        </div>
      )}

      {/* Login Activity Modal */}
      {showLoginActivity && (
        <div className="modal-overlay" onClick={() => setShowLoginActivity(false)}>
          <div className="settings-modal" onClick={e => e.stopPropagation()}>
            <div className="settings-modal-header">
              <h3>Login Activity</h3>
              <button className="close-btn" onClick={() => setShowLoginActivity(false)}><X size={22} /></button>
            </div>
            <div className="settings-modal-body">
              <div className="activity-row">
                <span className="activity-label">Username</span>
                <span className="activity-value">{user.username || '—'}</span>
              </div>
              <div className="activity-row">
                <span className="activity-label">Email</span>
                <span className="activity-value">{user.email || '—'}</span>
              </div>
              <div className="activity-row">
                <span className="activity-label">Role</span>
                <span className="activity-value" style={{ textTransform: 'capitalize' }}>{user.role || '—'}</span>
              </div>
              <div className="activity-row">
                <span className="activity-label">Department</span>
                <span className="activity-value" style={{ textTransform: 'uppercase' }}>{user.department || 'N/A'}</span>
              </div>
              <div className="activity-row">
                <span className="activity-label">Session</span>
                <span className="activity-value" style={{ color: '#22C55E', fontWeight: 700 }}>Active</span>
              </div>
            </div>
            <div className="settings-modal-footer">
              <button className="btn-save-sm" onClick={() => setShowLoginActivity(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default SettingsPage;

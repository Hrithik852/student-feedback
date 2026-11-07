import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, X } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import axios from '@/utils/axios';
import './Login.css';

const DEPARTMENTS = ['cse', 'mech', 'eee', 'ece'];

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Google OAuth — modal for new staff users who need role/dept info
  const [googleModal, setGoogleModal] = useState(false);
  const [googleToken, setGoogleToken] = useState('');
  const [googleName, setGoogleName] = useState('');
  const [googleForm, setGoogleForm] = useState({ role: 'faculty', department: '', username: '' });
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const redirectByRole = (role) => {
    if (role === 'student') navigate('/student-home');
    else if (role === 'faculty') navigate('/faculty-home');
    else if (role === 'hod') navigate('/hod-home');
    else if (role === 'principal') navigate('/principal-home');
    else navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await axios.post('/auth/login', {
        identifier: formData.identifier,
        password: formData.password
      });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      redirectByRole(response.data.user.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (accessToken, extraData = {}) => {
    try {
      const response = await axios.post('/auth/google', { accessToken, ...extraData });

      if (response.data.needsMoreInfo) {
        setGoogleToken(accessToken);
        setGoogleName(response.data.name || '');
        setGoogleModal(true);
        return;
      }

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      setGoogleModal(false);
      redirectByRole(response.data.user.role);
    } catch (err) {
      const msg = err.response?.data?.message || 'Google sign-in failed';
      if (googleModal) setGoogleError(msg);
      else setError(msg);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => handleGoogleSuccess(tokenResponse.access_token),
    onError: () => setError('Google sign-in was cancelled or failed')
  });

  const handleGoogleModalSubmit = async () => {
    setGoogleError('');
    if (googleForm.role !== 'principal' && !googleForm.department) {
      return setGoogleError('Please select a department');
    }
    setGoogleLoading(true);
    await handleGoogleSuccess(googleToken, {
      role: googleForm.role,
      department: googleForm.role !== 'principal' ? googleForm.department : undefined,
      username: googleForm.username || undefined
    });
    setGoogleLoading(false);
  };

  return (
    <div className="login-container">
      <div className="left-panel">
        <div className="logo">
          <span className="logo-dot"></span> Feedback
        </div>
        <div className="hero-text">
          <h1>Shape your Learning Experience</h1>
          <p>
            Welcome back! Sign in to access your feedback dashboard and track
            your grievance tickets.
          </p>
        </div>
      </div>

      <div className="right-panel">
        <div className="form-card">
          <h2>Sign In</h2>
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email or Username</label>
              <div className="input-with-icon">
                <Mail className="icon" size={20} />
                <input
                  type="text"
                  name="identifier"
                  placeholder="Enter your email or username"
                  value={formData.identifier}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock className="icon" size={20} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <div className="forgot-password">
                <Link to="/forgot-password">Forgot Password?</Link>
              </div>
            </div>

            <button type="submit" className="signin-btn" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            <div className="checkbox-group">
              <input type="checkbox" id="remember" />
              <label htmlFor="remember">Remember me</label>
            </div>

            <div className="divider">
              <span>Or</span>
            </div>

            <button type="button" className="google-btn" onClick={() => googleLogin()}>
              <img height={30} src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" />
              Sign In with Google
            </button>

            <p className="signup-link">
              Don't have an account? <Link to="/signup">Sign up</Link>
            </p>
          </form>
        </div>
      </div>

      {/* Role/department modal for new staff signing in with Google */}
      {googleModal && (
        <div className="modal-overlay" onClick={() => { setGoogleModal(false); setGoogleError(''); }}>
          <div className="settings-modal" onClick={e => e.stopPropagation()}>
            <div className="settings-modal-header">
              <h3>Complete Registration{googleName ? ` — ${googleName}` : ''}</h3>
              <button className="close-btn" onClick={() => { setGoogleModal(false); setGoogleError(''); }}>
                <X size={22} />
              </button>
            </div>
            <div className="settings-modal-body">
              <div className="pw-field">
                <label>Role</label>
                <select
                  value={googleForm.role}
                  onChange={e => setGoogleForm(f => ({ ...f, role: e.target.value, department: '' }))}
                  style={{ width: '100%', padding: '0.65rem 0.9rem', border: '1.5px solid #E5E7EB', borderRadius: 10, fontSize: '0.9rem', background: '#F9FAFB' }}
                >
                  <option value="faculty">Faculty</option>
                  <option value="hod">HOD</option>
                  <option value="principal">Principal</option>
                </select>
              </div>
              {googleForm.role !== 'principal' && (
                <div className="pw-field">
                  <label>Department</label>
                  <select
                    value={googleForm.department}
                    onChange={e => setGoogleForm(f => ({ ...f, department: e.target.value }))}
                    style={{ width: '100%', padding: '0.65rem 0.9rem', border: '1.5px solid #E5E7EB', borderRadius: 10, fontSize: '0.9rem', background: '#F9FAFB' }}
                  >
                    <option value="" disabled>Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d.toUpperCase()}</option>)}
                  </select>
                </div>
              )}
              <div className="pw-field">
                <label>Username (optional — defaults to email prefix)</label>
                <div className="pw-input-wrap">
                  <input
                    type="text"
                    value={googleForm.username}
                    onChange={e => setGoogleForm(f => ({ ...f, username: e.target.value }))}
                    placeholder="e.g. john_doe"
                  />
                </div>
              </div>
              {googleError && <p className="pw-error">{googleError}</p>}
            </div>
            <div className="settings-modal-footer">
              <button className="btn-cancel-sm" onClick={() => { setGoogleModal(false); setGoogleError(''); }}>Cancel</button>
              <button className="btn-save-sm" onClick={handleGoogleModalSubmit} disabled={googleLoading}>
                {googleLoading ? 'Creating...' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;

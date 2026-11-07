import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Building, Calendar } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import axios from '@/utils/axios';
import './SignupForm.css';

const SignupForm = () => {
  const { role } = useParams();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: '',
    csSection: '',
    batch: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const departments = ['cse', 'mech', 'eee', 'ece'];
  const csSections = ['CS A', 'CS B', 'DS'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'department' && value !== 'cse') {
      setFormData({ ...formData, department: value, csSection: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const redirectByRole = (userRole) => {
    if (userRole === 'student') navigate('/student-home');
    else if (userRole === 'faculty') navigate('/faculty-home');
    else if (userRole === 'hod') navigate('/hod-home');
    else if (userRole === 'principal') navigate('/principal-home');
    else navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    if (role === 'student' && formData.department === 'cse' && !formData.csSection) {
      return setError('Please select a CS section (CS A, CS B, or DS)');
    }

    setLoading(true);
    try {
      const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: role,
        department: formData.department
      };

      if (role === 'student' && formData.department === 'cse') {
        payload.csSection = formData.csSection;
      }

      if (role === 'student') {
        payload.batch = formData.batch;
      }

      const response = await axios.post('/auth/register', payload);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      redirectByRole(role);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setError('');
      try {
        const payload = { accessToken: tokenResponse.access_token, role };
        if (role !== 'principal' && formData.department) payload.department = formData.department;
        if (formData.username) payload.username = formData.username;

        const response = await axios.post('/auth/google', payload);

        if (response.data.needsMoreInfo) {
          setError('Please fill in your department above and try Sign Up with Google again.');
          return;
        }

        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        redirectByRole(response.data.user.role);
      } catch (err) {
        setError(err.response?.data?.message || 'Google sign-up failed');
      }
    },
    onError: () => setError('Google sign-up was cancelled or failed')
  });

  return (
    <div className="signup-form-container ">
      <div className="left-panel">
        <div className="logo">
          <span className="logo-dot"></span> Feedback
        </div>
        <div className="hero-text">
          <h1>Shape your Learning Experience</h1>
          <p>
            Create an account to provide feedback and track your grievances.
            Select your department and enter your details to get started.
          </p>
        </div>
      </div>

      <div className="right-panel">
        <div className="form-card">
          <h2>Sign Up as {role?.charAt(0).toUpperCase() + role?.slice(1)}</h2>
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Username</label>
              <div className="input-with-icon">
                <User className="icon" size={20} />
                <input
                  type="text"
                  name="username"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email</label>
              <div className="input-with-icon">
                <Mail className="icon" size={20} />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {role !== 'principal' && (
              <div className="form-group">
                <label>Department</label>
                <div className="input-with-icon">
                  <Building className="icon" size={20} />
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="department-select"
                    required
                  >
                    <option value="" disabled>Select Department</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {formData.department === 'cse' && role === 'student' && (
              <div className="form-group">
                <label>CS Section</label>
                <div className="input-with-icon">
                  <Building className="icon" size={20} />
                  <select
                    name="csSection"
                    value={formData.csSection}
                    onChange={handleChange}
                    className="department-select"
                    required
                  >
                    <option value="" disabled>Select Section</option>
                    {csSections.map(section => (
                      <option key={section} value={section}>{section}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock className="icon" size={20} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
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
              <p className="password-hint">At least 6 characters with letters and numbers</p>
            </div>

            <div className="form-group">
              <label>Repeat Password</label>
              <div className="input-with-icon">
                <Lock className="icon" size={20} />
                <input
                  type={showRepeatPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Repeat your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowRepeatPassword(!showRepeatPassword)}
                >
                  {showRepeatPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button type="submit" className="signup-btn" disabled={loading}>
              {loading ? 'Signing Up...' : 'Sign Up'}
            </button>

            <div className="divider">
              <span>Or</span>
            </div>

            <button type="button" className="google-btn" onClick={() => googleLogin()}>
              <img height={30} src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" />
              Sign Up with Google
            </button>

            <p className="login-link">
              Already have an account? <Link className='a' to="/login">Sign In</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignupForm;

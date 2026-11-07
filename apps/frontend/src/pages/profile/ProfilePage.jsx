import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { User, Phone, Mail, ChevronDown, School, CreditCard } from 'lucide-react';
import axios from '@/utils/axios';
import './FacultyProfile.scss';

const ProfilePage = ({ userRole }) => {
  const [dateTime, setDateTime] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    gender: '',
    institution: '',
    collegeId: '',
    profileImage: ''
  });

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    
    const fetchProfile = async () => {
      try {
        const endpoint = userRole === 'Student' ? '/student/profile' : `/${userRole.toLowerCase()}/profile`;
        const res = await axios.get(endpoint);
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        setFormData({
          firstName: res.data.firstName || storedUser.username || '',
          lastName: res.data.lastName || '',
          phone: res.data.phone || '',
          email: res.data.email || storedUser.email || '',
          gender: res.data.gender || '',
          institution: res.data.institution || '',
          collegeId: res.data.collegeId || storedUser.collegeId || '',
          profileImage: res.data.profileImage || ''
        });
      } catch (error) {
        console.error('Error fetching profile:', error);
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        setFormData(prev => ({
          ...prev,
          firstName: prev.firstName || storedUser.username || '',
          email: prev.email || storedUser.email || '',
          collegeId: prev.collegeId || storedUser.collegeId || ''
        }));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
    return () => clearInterval(timer);
  }, [userRole]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const endpoint = userRole === 'Student' ? '/student/profile' : `/${userRole.toLowerCase()}/profile`;
      await axios.put(endpoint, formData);
      alert('Profile updated successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating profile');
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <DashboardLayout activePage="profile" userRole={userRole}>
      <div className="profile-container">
        <div className="profile-header">
          <h2 className="welcome-text">Welcome, {userRole}</h2>
          <div className="date-time-chips">
            <span className="chip">{formatDate(dateTime)}</span>
            <span className="chip">{formatTime(dateTime)}</span>
          </div>
        </div>

        <div className="profile-content">
          <div className="photo-section">
            <div className="photo-placeholder">
              {formData.profileImage ? (
                <img src={formData.profileImage.startsWith('http') ? formData.profileImage : `${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '')}/${formData.profileImage}`} alt="Profile" className="profile-img-preview" />
              ) : (
                <User size={64} color="#6B21A8" />
              )}
            </div>
            <button className="upload-btn">Upload profile</button>
          </div>

          <form className="profile-form" onSubmit={handleSave}>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name</label>
                <div className="input-row">
                  <input 
                    type="text" 
                    name="firstName"
                    placeholder="First Name" 
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                  <input 
                    type="text" 
                    name="lastName"
                    placeholder="Last Name" 
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Phone No</label>
                <div className="input-with-icon">
                  <Phone size={18} className="input-icon" />
                  <input 
                    type="tel" 
                    name="phone"
                    placeholder="Phone Number" 
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email Id</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input 
                    type="email" 
                    name="email"
                    placeholder="Email Address" 
                    value={formData.email}
                    disabled
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Gender</label>
                <div className="select-wrapper">
                  <select name="gender" value={formData.gender} onChange={handleChange}>
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  <ChevronDown size={18} className="select-arrow" />
                </div>
              </div>

              <div className="form-group">
                <label>Institution</label>
                <div className="input-with-icon">
                  <School size={18} className="input-icon" />
                  <input 
                    type="text" 
                    name="institution"
                    placeholder="Institution Name" 
                    value={formData.institution}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>College ID</label>
                <div className="input-with-icon">
                  <CreditCard size={18} className="input-icon" />
                  <input 
                    type="text" 
                    name="collegeId"
                    placeholder="ID Number" 
                    value={formData.collegeId}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="form-footer">
              <button type="submit" className="save-btn">Save</button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;

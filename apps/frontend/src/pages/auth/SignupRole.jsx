import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SignupRole.css';
import studentIcon from '@/assets/student.png'; // or Check exact filename in src/assets
import facultyIcon from '@/assets/faculty.png';
import hodIcon from '@/assets/hod.png';
import principalIcon from '@/assets/principal.png';

const roles = [
  { id: 'student', title: 'Student', icon: studentIcon },
  { id: 'faculty', title: 'Faculty', icon: facultyIcon },
  { id: 'hod', title: 'HOD', icon: hodIcon },
  { id: 'principal', title: 'Principal', icon: principalIcon },
];

const SignupRole = () => {
  const [selectedRole, setSelectedRole] = useState(null);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (selectedRole) {
      navigate(`/signup/${selectedRole}`);
    }
  };

  return (
    <div className="signup-role-container">
      <header className="navbar">
        <div className="logo">
          <span className="logo-dot"></span> Feedback
        </div>
        <nav>
          <a href="/">Home</a>
          <a href="/about">About Us</a>
          <a href="/help">How we can help</a>
        </nav>
      </header>

      <main className="role-selection-main">
        <h1>Signup as</h1>
        <div className="roles-grid">
          {roles.map((role) => (
            <div
              key={role.id}
              className={`role-card ${selectedRole === role.id ? 'selected' : ''}`}
              onClick={() => setSelectedRole(role.id)}
            >
              <div className="selection-dot"></div>
              <img src={role.icon} alt={role.title} />
              <h3>{role.title}</h3>
            </div>
          ))}
        </div>
        <button
          className="continue-btn"
          disabled={!selectedRole}
          onClick={handleContinue}
        >
          Continue &rarr;
        </button>
      </main>
    </div>
  );
};

export default SignupRole;

import React, { useContext, useEffect, useState } from 'react'
import { NavbarContext } from '@/context/NavbarContext'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import '../Signup.scss'
import gradient from '@/assets/images/noisy-gradients.png'
import google from '@/assets/images/Google.png'
import { useNavigate } from 'react-router-dom';
const Signup = () => {
    let Navigate=useNavigate();
  const { setNavElements } = useContext(NavbarContext)
  
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const passwordsMatch = formData.password === formData.confirmPassword;
  const showMatchError = formData.confirmPassword.length > 0 && !passwordsMatch;

  useEffect(() => {
    setNavElements([])
    return () => setNavElements([])
  }, [setNavElements])

  const handleSubmit = (e) => {
    e.preventDefault();
    if (passwordsMatch && formData.email) {
      console.log("Form Data Submitted:", formData);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="container">
        <img src={gradient} alt="" className="bg" />
        
        <div className="branding-section">
          <h1>Shape your Learning Experience</h1>
          <p>
            Join our community to provide and manage feedback effectively. 
            Enhance the learning journey for everyone.
          </p>
        </div>

        <div className="signup-box">
          <h2>Sign Up</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <div className="input-wrapper">
                <Mail className="icon-l" size={18} />
                <input 
                  type="email" 
                  name="email"
                  placeholder="Email" 
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-wrapper">
                <Lock className="icon-l" size={18} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  name="password"
                  placeholder="Password" 
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button 
                  type="button"
                  className="icon-r" 
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="hint-text">
                Use 8 or more characters with a mix of letters, numbers & symbols
              </p>
            </div>

            <div className="form-group">
              <label>Repeat Password</label>
              <div className="input-wrapper">
                <Lock className="icon-l" size={18} />
                <input 
                  type={showRepeatPassword ? "text" : "password"} 
                  name="confirmPassword"
                  placeholder="Repeat Password" 
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={showMatchError ? "error-border" : ""}
                  required
                />
                <button 
                  type="button"
                  className="icon-r" 
                  onClick={() => setShowRepeatPassword(!showRepeatPassword)}
                >
                  {showRepeatPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {showMatchError && <p className="error-msg">Passwords do not match</p>}
            </div>

            <div className="remember-me">
              <input type="checkbox" id="remember" />
              <label htmlFor="remember">Remember me</label>
            </div>

            <button 
              type="submit" 
              className="signup-btn"
              disabled={showMatchError}
            >
              Sign Up
            </button>

            <div className="divider">Or</div>

            <button type="button" className="google-btn">
              <img src={google} alt="G" width="18" />
              Sign Up with Google
            </button>
          </form>

          <p className="footer-text">
            Already have an account? <a onClick={()=>{
                Navigate('/signin')
            }}>Sign In</a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Signup;
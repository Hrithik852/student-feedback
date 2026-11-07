import React, { useContext, useEffect, useState } from 'react';
import { NavbarContext } from '@/context/NavbarContext';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import '../Signin.scss'; 
import gradient from '@/assets/images/noisy-gradients.png';
import google from '@/assets/images/Google.png';

const Signin = () => {
  const { setNavElements } = useContext(NavbarContext);
  
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  useEffect(() => {
    setNavElements([]);
    return () => setNavElements([]);
  }, [setNavElements]);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Login Data Submitted:", formData);
  };

  return (
    <div className="auth-wrapper">
      <div className="container">
        <img src={gradient} alt="" className="bg" />

        <div className="branding-section">

          <h1>Shape your Learning Experience</h1>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Elementum felis, 
            sed ullamcorper tempus faucibus in imperdiet. Semper justo mauris sed 
            fusce erat aenean tristique.
          </p>
        </div>

        <div className="signup-box">
          <h2>Sign In</h2>
          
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
              
              <div className="forgot-pass-wrapper" style={{ marginTop: '8px' }}>
                <Link to="/forgot-password" style={{ color: '#00AF8D', fontSize: '13px', fontWeight: '600', textDecoration: 'none' }}>
                  Forgot Password?
                </Link>
              </div>
            </div>

            <button type="submit" className="signup-btn">
              Sign In
            </button>

            <div className="remember-me" style={{ marginTop: '16px' }}>
              <input 
                type="checkbox" 
                name="rememberMe"
                id="remember"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <label htmlFor="remember">Remember me</label>
            </div>

            <div className="divider">Or</div>

            <button type="button" className="google-btn">
              <img src={google} height={30} alt="G"  />
              Sign In with Google
            </button>
          </form>

          <p className="footer-text">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signin;
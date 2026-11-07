import React, { useContext, useEffect } from 'react'
import { NavbarContext } from '@/context/NavbarContext'
import { Link } from 'react-router-dom'

const HowWeCanHelp = () => {
  const { setNavElements } = useContext(NavbarContext)

  useEffect(() => {
    setNavElements([
      <Link key="home" to="/" className="nav-link">
        Home
      </Link>,
      <Link key="aboutus" to="/about" className="nav-link">
        About Us
      </Link>,
      <Link key="help" to="/help" className="nav-link-active">
        How We Can Help
      </Link>,
      <Link key="getstarted" to="/login" className="btn-secondary">
        Get Started
      </Link>
    ])

    return () => setNavElements([])
  }, [setNavElements])

  const helpCategories = [
    {
      role: 'Students',
      icon: '🎓',
      color: 'blue',
      benefits: [
        'Share academic concerns and suggestions',
        'Report issues with faculty or curriculum',
        'Provide feedback on campus facilities',
        'Anonymous feedback option available'
      ]
    },
    {
      role: 'Faculty',
      icon: '👨‍🏫',
      color: 'green',
      benefits: [
        'Receive constructive student feedback',
        'Improve teaching methods and content',
        'Understand student learning outcomes',
        'Collaborate with administration'
      ]
    },
    {
      role: 'HOD (Department Head)',
      icon: '📋',
      color: 'purple',
      benefits: [
        'Manage department-level feedback',
        'Track faculty and student satisfaction',
        'Make data-driven departmental decisions',
        'Monitor curriculum effectiveness'
      ]
    },
    {
      role: 'Principal/Administration',
      icon: '👔',
      color: 'red',
      benefits: [
        'Get institutional-wide feedback insights',
        'Make strategic decisions',
        'Track improvements over time',
        'Ensure institutional quality and compliance'
      ]
    }
  ]

  return (
    <div className="how-we-can-help-page">
      <h2 className="page-title">How We Can Help</h2>
      
      <div className="info-box">
        <p className="info-box-text">
          Our feedback platform is tailored to meet the unique needs of every stakeholder in an educational institution. 
          Whether you're a student, faculty member, department head, or administrator, we have tools and features designed 
          specifically for your role.
        </p>
      </div>

      <div className="help-categories-grid">
        {helpCategories.map((category) => (
          <div 
            key={category.role}
            className={`category-card category-card--${category.color}`}
          >
            <div className="category-card__header">
              <span className="category-card__icon">{category.icon}</span>
              <h3 className={`category-card__title category-card__title--${category.color}`}>
                {category.role}
              </h3>
            </div>
            <ul className="category-card__benefits-list">
              {category.benefits.map((benefit, idx) => (
                <li key={idx} className="category-card__benefit-item">
                  <span className="category-card__benefit-arrow">→</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="key-features-section">
        <h3 className="key-features-title">Key Features</h3>
        <div className="key-features-grid">
          <div className="key-feature-item">
            <span className="key-feature-icon">🔒</span>
            <div className="key-feature-text-wrapper">
              <h4 className="key-feature-title">Secure & Private</h4>
              <p className="key-feature-description">Your feedback is protected with encryption</p>
            </div>
          </div>
          <div className="key-feature-item">
            <span className="key-feature-icon">📊</span>
            <div className="key-feature-text-wrapper">
              <h4 className="key-feature-title">Analytics & Reports</h4>
              <p className="key-feature-description">Get deep insights from feedback data</p>
            </div>
          </div>
          <div className="key-feature-item">
            <span className="key-feature-icon">⚡</span>
            <div className="key-feature-text-wrapper">
              <h4 className="key-feature-title">Real-time Updates</h4>
              <p className="key-feature-description">Instant notifications and responses</p>
            </div>
          </div>
          <div className="key-feature-item">
            <span className="key-feature-icon">👥</span>
            <div className="key-feature-text-wrapper">
              <h4 className="key-feature-title">Role-Based Access</h4>
              <p className="key-feature-description">Customized experience for each user</p>
            </div>
          </div>
        </div>
      </div>

      <div className="get-started-section">
        <Link 
          to="/login"
          className="btn-secondary get-started-link"
        >
          Get Started Now
        </Link>
      </div>
    </div>
  )
}

export default HowWeCanHelp

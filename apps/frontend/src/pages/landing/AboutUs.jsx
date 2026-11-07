import React, { useContext, useEffect } from 'react'
import { NavbarContext } from '@/context/NavbarContext'
import { Link } from 'react-router-dom'
import './AboutUs.scss'
const AboutUs = () => {
  const { setNavElements } = useContext(NavbarContext)

  useEffect(() => {
    setNavElements([
      <Link key="home" to="/" className="nav-link">
        Home
      </Link>,
      <Link key="aboutus" to="/about" className="nav-link-active">
        About Us
      </Link>,
      <Link key="help" to="/help" className="nav-link">
        How We Can Help
      </Link>,
      <Link key="getstarted" to="/login" className="btn-secondary">
        Get Started
      </Link>
    ])

    return () => setNavElements([])
  }, [setNavElements])

  return (
    <div className="about-us-page">
      <h2 className="page-title">About Us</h2>
      
      <div className="content-card content-card--blue">
        <h3 className="content-card__title">Our Mission</h3>
        <p className="content-card__text">
          To create a transparent and supportive feedback system that bridges the communication gap between students, faculty, administrators, and leadership in educational institutions.
        </p>
      </div>

      <div className="content-card content-card--green">
        <h3 className="content-card__title">Who We Are</h3>
        <p className="content-card__text content-card__text--mb-4">
          Feedback is a comprehensive feedback management platform designed for colleges and universities. We understand the unique challenges faced by educational institutions in gathering and acting upon feedback from all stakeholders.
        </p>
        <p className="content-card__text">
          Our platform empowers students, faculty, administrators (HOD), and principals to voice their opinions, concerns, and suggestions in a structured and constructive manner.
        </p>
      </div>

      <div className="content-card content-card--purple">
        <h3 className="content-card__title">Core Values</h3>
        <ul className="content-card__list">
          <li><strong>Transparency:</strong> Open and honest communication</li>
          <li><strong>Inclusivity:</strong> Voice for every stakeholder</li>
          <li><strong>Accountability:</strong> Acting on feedback received</li>
          <li><strong>Improvement:</strong> Continuous enhancement of institutional processes</li>
        </ul>
      </div>

      <div className="content-card content-card--indigo">
        <h3 className="content-card__title">Why Choose Us</h3>
        <ul className="content-card__list">
          <li>✓ Role-based feedback system for different perspectives</li>
          <li>✓ Secure and anonymous feedback options</li>
          <li>✓ Real-time analytics and insights</li>
          <li>✓ Easy-to-use interface for all users</li>
          <li>✓ Dedicated support for your institution</li>
        </ul>
      </div>
    </div>
  )
}

export default AboutUs

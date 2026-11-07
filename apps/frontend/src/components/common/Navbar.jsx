import React, { useContext } from 'react'
import { NavbarContext } from '@/context/NavbarContext'
import './Navbar.scss'
import { useNavigate } from 'react-router-dom'
const Navbar = () => {
    let Navigate=useNavigate()
  const { navElements } = useContext(NavbarContext)

  return (
    <nav className="navbar">
      <div className="navbar__logo-container">
        <h1 className="navbar__logo-text" onClick={()=>{
            Navigate('/')
        }}>Feedback</h1>
      </div>

      <div className="navbar__links-container">
        {navElements.map((element, index) => (
          <div key={index}>
            {element}
          </div>
        ))}
      </div>
    </nav>
  )
}

export default Navbar

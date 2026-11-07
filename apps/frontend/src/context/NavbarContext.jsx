import React, { createContext, useState } from 'react'

export const NavbarContext = createContext()

export const NavbarProvider = ({ children }) => {
  const [navElements, setNavElements] = useState([])

  return (
    <NavbarContext.Provider value={{ navElements, setNavElements }}>
      {children}
    </NavbarContext.Provider>
  )
}

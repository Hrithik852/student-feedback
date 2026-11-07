import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { NavbarProvider } from './context/NavbarContext'
import { GoogleOAuthProvider } from '@react-oauth/google'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || '1234567890-dummy.apps.googleusercontent.com'}>
      <BrowserRouter>
        <NavbarProvider>
          <App />
        </NavbarProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  </StrictMode>,
)

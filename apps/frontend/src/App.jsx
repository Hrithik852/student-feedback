import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';

// Landing
import Home from '@/pages/landing/Home';
import AboutUs from '@/pages/landing/AboutUs';
import HowWeCanHelp from '@/pages/landing/HowWeCanHelp';

// Auth
import SignupRole from '@/pages/auth/SignupRole';
import SignupForm from '@/pages/auth/SignupForm';
import Login from '@/pages/auth/Login';

// Dashboards
import HomeStudent from '@/pages/dashboard/HomeStudent';
import HomeHOD from '@/pages/dashboard/HomeHOD';
import HomePrincipal from '@/pages/dashboard/HomePrincipal';
import HomeFaculty from '@/pages/dashboard/HomeFaculty';

// Profiles
import StudentProfile from '@/pages/profile/StudentProfile';
import FacultyProfile from '@/pages/profile/FacultyProfile';
import HODProfile from '@/pages/profile/HODProfile';
import PrincipalProfile from '@/pages/profile/PrincipalProfile';

// Settings
import StudentSettings from '@/pages/settings/StudentSettings';
import FacultySettings from '@/pages/settings/FacultySettings';
import HODSettings from '@/pages/settings/HODSettings';
import PrincipalSettings from '@/pages/settings/PrincipalSettings';

// Features
import Tickets from '@/pages/tickets/Tickets';
import Feedback from '@/pages/feedback/Feedback';
import FeedbackManagement from '@/pages/feedback/FeedbackManagement';
import HODFeedbackMonitoring from '@/pages/feedback/HODFeedbackMonitoring';

// Lists
import { StudentList, FacultyList, HODList } from '@/pages/lists/ListPages';

// Layout
import Navbar from '@/components/common/Navbar';
import './App.css';

const Layout = ({ children }) => {
  const location = useLocation();
  const hideNavbarPaths = [
    '/login', '/signup', 'student-home', 'hod-home', 'principal-home', 'faculty-home',
    'profile', 'settings', 'tickets', 'feedback', 'list', 'records',
  ];
  const hideNavbar = hideNavbarPaths.some(path => location.pathname.toLowerCase().includes(path));
  return (
    <div className="app">
      {!hideNavbar && <Navbar />}
      {children}
    </div>
  );
};

function App() {
  return (
    <Layout>
      <Routes>
        {/* Landing */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/help" element={<HowWeCanHelp />} />

        {/* Auth */}
        <Route path="/signup" element={<SignupRole />} />
        <Route path="/signup/:role" element={<SignupForm />} />
        <Route path="/login" element={<Login />} />

        {/* Dashboards */}
        <Route path="/student-home" element={<HomeStudent />} />
        <Route path="/hod-home" element={<HomeHOD />} />
        <Route path="/principal-home" element={<HomePrincipal />} />
        <Route path="/faculty-home" element={<HomeFaculty />} />

        {/* Profiles */}
        <Route path="/student-profile" element={<StudentProfile />} />
        <Route path="/faculty-profile" element={<FacultyProfile />} />
        <Route path="/hod-profile" element={<HODProfile />} />
        <Route path="/principal-profile" element={<PrincipalProfile />} />

        {/* Settings */}
        <Route path="/student-settings" element={<StudentSettings />} />
        <Route path="/faculty-settings" element={<FacultySettings />} />
        <Route path="/hod-settings" element={<HODSettings />} />
        <Route path="/principal-settings" element={<PrincipalSettings />} />

        {/* Features */}
        <Route path="/tickets" element={<Tickets userRole="Student" />} />
        <Route path="/feedback" element={<Feedback userRole="Student" />} />
        <Route path="/faculty-feedback" element={<Feedback userRole="Faculty" />} />
        <Route path="/feedback-edit" element={<FeedbackManagement userRole="Faculty" mode="edit" />} />
        <Route path="/feedback-create" element={<FeedbackManagement userRole="Faculty" mode="edit" />} />
        <Route path="/feedback-fill" element={<FeedbackManagement userRole="Student" mode="fill" />} />

        {/* Lists / Records */}
        <Route path="/student-list" element={<StudentList userRole="Faculty" />} />
        <Route path="/hod-student-list" element={<StudentList userRole="HOD" />} />
        <Route path="/faculty-list" element={<FacultyList userRole="HOD" />} />
        <Route path="/principal-faculty-list" element={<FacultyList userRole="Principal" />} />
        <Route path="/hod-list" element={<HODList userRole="Principal" />} />
        <Route path="/grievance-records" element={<Tickets userRole="HOD" />} />
        <Route path="/hod-feedback-monitoring" element={<HODFeedbackMonitoring />} />
        <Route path="/institutional-records" element={<Tickets userRole="Principal" />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;

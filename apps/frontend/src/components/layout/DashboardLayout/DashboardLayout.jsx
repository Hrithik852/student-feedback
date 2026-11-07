import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import './DashboardLayout.scss';

const DashboardLayout = ({ children, activePage, userRole }) => {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);

  return (
    <div className={`dashboard-layout ${isSidebarExpanded ? 'sidebar-expanded' : ''}`}>
      <Sidebar 
        activePage={activePage} 
        userRole={userRole} 
        isExpanded={isSidebarExpanded} 
        onToggle={() => setIsSidebarExpanded(!isSidebarExpanded)} 
      />
      <div className="dashboard-main">
        <Header userRole={userRole} />
        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

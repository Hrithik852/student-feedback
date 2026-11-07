import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { Search, Filter, ArrowUpDown, MoreVertical, User } from 'lucide-react';
import axios from '@/utils/axios';
import './ListView.scss';

const ListView = ({ type = 'Student', userRole = 'Faculty' }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortType, setSortType] = useState('Default');

  const fetchData = async () => {
    try {
      setLoading(true);
      let endpoint = '';
      
      if (userRole === 'HOD') {
        if (type === 'Student') endpoint = '/hod/students';
        else if (type === 'Faculty') endpoint = '/hod/faculty';
      } else if (userRole === 'Faculty') {
        if (type === 'Student') endpoint = '/faculty/students';
      } else if (userRole === 'Principal') {
        if (type === 'HOD') endpoint = '/principal/hods';
        else if (type === 'Faculty') endpoint = '/principal/faculty';
        else if (type === 'Student') endpoint = '/hod/students';
      }

      if (endpoint) {
        const res = await axios.get(endpoint);
        setData(res.data.data || res.data || []);
      } else {
        setData([]);
      }
      setError(null);
    } catch (err) {
      console.error('Error fetching list data:', err);
      setError('Failed to fetch data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [type, userRole]);

  // Helper to process item data (names, IDs, batches)
  const processItem = (item) => {
    const fullName = (item.firstName || item.lastName) 
      ? `${item.firstName} ${item.lastName}`.trim() 
      : item.username || 'Unnamed';
    
    let displayId = item.collegeId || 'N/A';
    let displayBatch = item.batch || 'N/A';

    if (type === 'Student' && item.email) {
      const match = item.email.match(/^(adr\d{2}[a-z]{2}\d{2,3})@cea\.ac\.in$/i);
      if (match) {
        displayId = match[1].toLowerCase();
        if (displayBatch === 'N/A') {
          const yearMatch = item.email.match(/^adr(\d{2})/i);
          if (yearMatch) displayBatch = `20${yearMatch[1]}`;
        }
      } else {
        const simpleMatch = item.email.match(/^adr(\d{2})(cs|ec|ee|ds|me)(\d{2,3})@cea\.ac\.in$/i);
        if (simpleMatch) {
          displayId = `adr${simpleMatch[1]}${simpleMatch[2]}${simpleMatch[3]}`;
          if (displayBatch === 'N/A') displayBatch = `20${simpleMatch[1]}`;
        }
      }
    }
    return { ...item, fullName, displayId, displayBatch };
  };

  const getSortedData = () => {
    const processedData = data.map(processItem);
    
    return [...processedData].sort((a, b) => {
      if (sortType === 'Name') return a.fullName.localeCompare(b.fullName);
      if (sortType === 'ID') return a.displayId.localeCompare(b.displayId);
      if (sortType === 'Batch') return b.displayBatch.localeCompare(a.displayBatch);
      if (sortType === 'Department') return (a.department || '').localeCompare(b.department || '');
      return 0; // Default (Creation order)
    });
  };

  const handleRoleAction = async (userId, action) => {
    try {
      let endpoint = '';
      if (action === 'demote') endpoint = `/principal/manage-hod/${userId}/demote`;
      if (action === 'assign') endpoint = `/principal/assign-hod/${userId}`;
      
      const res = await axios.patch(endpoint);
      alert(res.data.message);
      fetchData(); // Refresh the list
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating role');
    }
  };

  const getColumns = () => {
    const cols = [];
    switch (type) {
      case 'Student':
        cols.push('Student Name', 'Department', 'Student ID', 'Email', 'Batch');
        break;
      case 'Faculty':
        cols.push('Faculty Name', 'Department', 'Faculty ID', 'Email', 'Joined date');
        if (userRole === 'Principal') cols.push('Action');
        break;
      case 'HOD':
        cols.push('HOD name', 'Department', 'Faculty ID', 'Email', 'Joined date');
        if (userRole === 'Principal') cols.push('Action');
        break;
      default:
        break;
    }
    return cols;
  };

  if (loading) return (
    <DashboardLayout activePage="list" userRole={userRole}>
      <div className="list-view-container">
        <p>Loading {type} List...</p>
      </div>
    </DashboardLayout>
  );

  const sortedData = getSortedData();

  return (
    <DashboardLayout activePage="list" userRole={userRole}>
      <div className="list-view-container">
        <div className="list-view-header">
          <h2 className="page-title">{type} List</h2>
          <div className="header-controls">
            <div className="filter-wrapper">
              <Filter size={18} className="filter-icon" />
              <select 
                className="filter-select" 
                value={sortType}
                onChange={(e) => setSortType(e.target.value)}
              >
                <option value="Default">Sort by Default</option>
                <option value="Name">Sort by Name</option>
                <option value="ID">Sort by ID</option>
                <option value="Department">Sort by Department</option>
                {type === 'Student' && <option value="Batch">Sort by Batch</option>}
              </select>
            </div>
          </div>
        </div>

        {error && <p className="error-msg">{error}</p>}

        <div className="list-card">
          <table className="data-table">
            <thead>
              <tr>
                {getColumns().map((col, i) => (
                  <th key={i}>
                    <div className="th-content">
                      {col} <ArrowUpDown size={14} className="sort-icon" />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedData.map((item, index) => (
                <tr key={item._id || index}>
                  <td className="name-cell">{item.fullName}</td>
                  <td><span className="badge dept">{(item.department || '').toUpperCase()}</span></td>
                  <td>{item.displayId}</td>
                  <td>{item.email}</td>
                  <td>
                    {type === 'Student' ? item.displayBatch : new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  {userRole === 'Principal' && (type === 'HOD' || type === 'Faculty') && (
                    <td>
                      {type === 'HOD' ? (
                        <button className="action-btn-sm demote" onClick={() => handleRoleAction(item._id, 'demote')}>Demote</button>
                      ) : (
                        <button className="action-btn-sm promote" onClick={() => handleRoleAction(item._id, 'assign')}>Make HOD</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {sortedData.length === 0 && !error && !loading && (
                <tr>
                  <td colSpan={getColumns().length} style={{textAlign: 'center', padding: '2rem'}}>
                    No {type.toLowerCase()}s found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ListView;

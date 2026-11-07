import React from 'react';
import ListView from './ListView';

export const StudentList = ({ userRole }) => <ListView type="Student" userRole={userRole} />;
export const FacultyList = ({ userRole }) => <ListView type="Faculty" userRole={userRole} />;
export const HODList = ({ userRole }) => <ListView type="HOD" userRole={userRole} />;

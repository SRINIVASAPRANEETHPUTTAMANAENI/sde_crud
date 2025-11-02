// /client/src/App.tsx

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import ModelManager from './pages/ModelManager';
import Sidebar from './components/layout/Sidebar';
import ModelDefinitionForm from './components/forms/ModelDefinitionForm'; 

// A component to wrap the protected Admin routes with the layout
const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem('jwt_token');

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 bg-gray-50">
        {children}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        {/* Protected Routes */}
        <Route 
          path="/admin" 
          element={
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          } 
        />
        <Route 
          path="/admin/define" 
          element={
            <AdminLayout>
              <ModelDefinitionForm />
            </AdminLayout>
          } 
        />
        <Route 
          path="/admin/data/:modelName" 
          element={
            <AdminLayout>
              <ModelManager />
            </AdminLayout>
          } 
        />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<h1>404 Not Found</h1>} />
      </Routes>
    </Router>
  );
};

export default App;

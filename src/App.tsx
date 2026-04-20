/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './features/auth/useAuth';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { Leads } from './pages/Leads';
import { Cohorts } from './pages/Cohorts';
import { Students } from './pages/Students';
import { Library } from './pages/Library';
import { Leaderboard } from './pages/Leaderboard';
import { Certificates } from './pages/Certificates';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { Onboarding } from './pages/Onboarding';
import { OrganizationDashboard } from './pages/OrganizationDashboard';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, userData, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  // They are authenticated in Firebase, but haven't chosen a role (no Firestore doc yet)
  if (!userData && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" />;
  }
  
  // They already have a role, they shouldn't see onboarding again
  if (userData && location.pathname === '/onboarding') {
    return <Navigate to="/" />;
  }
  
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
          <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="b2b" element={<OrganizationDashboard />} />
            <Route path="leads" element={<Leads />} />
            <Route path="cohorts" element={<Cohorts />} />
            <Route path="students" element={<Students />} />
            <Route path="library" element={<Library />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

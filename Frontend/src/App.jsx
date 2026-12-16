import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Login from './components/login';
import Signup from './components/signup';
import StudentDashboard from './components/studentdashboard';
import FacultyDashboard from './components/facultydashboard';
import Profile from './components/Profile';

export default function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('edusync_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [currentPage, setCurrentPage] = useState(() => {
    return localStorage.getItem('edusync_token') ? 'dashboard' : 'landing';
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('edusync_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('edusync_user');
    }
  }, [user]);

  const handleAuthSuccess = (authPayload) => {
    // Supports both { token, user } and direct user payloads
    const token = authPayload?.token;
    const authenticatedUser = authPayload?.user || authPayload;

    if (token) {
      localStorage.setItem('edusync_token', token);
    }
    setUser(authenticatedUser);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('edusync_token');
    localStorage.removeItem('edusync_user');
    setUser(null);
    setCurrentPage('landing');
  };

  const renderDashboardByRole = () => {
    const role = (user?.role || 'STUDENT').toUpperCase();

    if (role === 'ADMIN') {
      return <AdminDashboard user={user} onLogout={handleLogout} />;
    }

    if (role === 'FACULTY') {
      return (
        <FacultyDashboard
          user={user}
          onSaveProfile={(updatedUser) => setUser(updatedUser)}
          onLogout={handleLogout}
        />
      );
    }

    return (
      <StudentDashboard
        user={user}
        onSaveProfile={(updatedUser) => setUser(updatedUser)}
        onLogout={handleLogout}
      />
    );
  };

  return (
    <main className="w-full min-h-screen">
      {currentPage === 'landing' && (
        <LandingPage
          onGetStarted={() => setCurrentPage('signup')}
          onLogin={() => setCurrentPage('login')}
        />
      )}

      {currentPage === 'login' && (
        <Login
          onSwitchToSignup={() => setCurrentPage('signup')}
          onLoginSuccess={handleAuthSuccess}
        />
      )}

      {currentPage === 'signup' && (
        <Signup
          onSwitchToLogin={() => setCurrentPage('login')}
          onSignupSuccess={handleAuthSuccess}
        />
      )}

      {currentPage === 'dashboard' && renderDashboardByRole()}

      {currentPage === 'profile' && (
        <Profile
          user={user}
          onSaveProfile={(updatedUser) => setUser(updatedUser)}
          onLogout={handleLogout}
        />
      )}
    </main>
  );
}
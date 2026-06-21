// App.jsx
import React, { useState, useEffect } from 'react';
import { repository } from './data/repositories';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import DriverDashboard from './pages/DriverDashboard';
import RouteOptimization from './pages/RouteOptimization';
import GPSArrival from './pages/GPSArrival';
import DigitalPOD from './pages/DigitalPOD';
import DataVerification from './pages/DataVerification';
import SequenceMapping from './pages/SequenceMapping';
import ManagerOverview from './pages/ManagerOverview';
import FinalSummary from './pages/FinalSummary';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [screen, setScreen] = useState('login'); // 'login' | 'dashboard' | 'optimize' | 'gps' | 'pod' | 'summary' | 'manager' | 'data' | 'mapping'
  const [selectedShipmentId, setSelectedShipmentId] = useState('S-1003');

  useEffect(() => {
    // Initialize mock database state on mount
    repository.initialize();
    
    // Check if user session is already saved in localStorage
    const savedUser = repository.getCurrentUser();
    if (savedUser) {
      setCurrentUser(savedUser);
      // Route based on role
      if (savedUser.role === 'Driver') {
        setScreen('dashboard');
      } else {
        setScreen('manager');
      }
    } else {
      setScreen('login');
    }
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    if (user.role === 'Driver') {
      setScreen('dashboard');
    } else {
      setScreen('manager');
    }
  };

  const handleLogout = () => {
    if (currentUser) {
      repository.addEvidenceLog('User logout', `${currentUser.name} signed out.`);
    }
    repository.setCurrentUser(null);
    setCurrentUser(null);
    setScreen('login');
  };

  const renderActiveScreen = () => {
    switch (screen) {
      case 'dashboard':
        return (
          <DriverDashboard 
            setScreen={setScreen} 
            onSelectShipment={setSelectedShipmentId} 
          />
        );
      case 'optimize':
        return (
          <RouteOptimization 
            setScreen={setScreen} 
          />
        );
      case 'gps':
        return (
          <GPSArrival 
            shipmentId={selectedShipmentId} 
            setScreen={setScreen}
            onSelectShipment={setSelectedShipmentId}
          />
        );
      case 'pod':
        return (
          <DigitalPOD 
            shipmentId={selectedShipmentId} 
            setScreen={setScreen} 
          />
        );
      case 'summary':
        return (
          <FinalSummary 
            setScreen={setScreen} 
          />
        );
      case 'manager':
        return (
          <ManagerOverview 
            setScreen={setScreen} 
          />
        );
      case 'data':
        return (
          <DataVerification />
        );
      case 'mapping':
        return (
          <SequenceMapping />
        );
      default:
        return (
          <DriverDashboard 
            setScreen={setScreen} 
            onSelectShipment={setSelectedShipmentId} 
          />
        );
    }
  };

  // If not logged in, force render the login screen
  if (screen === 'login' || !currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <Header onLogout={handleLogout} />

      {/* Main Layout containing Sidebar + Page Content */}
      <div className="flex flex-1">
        <Sidebar currentScreen={screen} setScreen={setScreen} />
        <main className="flex-1 overflow-y-auto bg-slate-50">
          {renderActiveScreen()}
        </main>
      </div>
    </div>
  );
}

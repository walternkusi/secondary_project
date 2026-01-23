import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Services from './pages/Services';
import Login from './pages/Login';
import ShareLocation from './pages/ShareLocation';
import About from './pages/About';
import Dashboard from './pages/Dashboard';
import Drivers from './pages/Drivers';
import DriverPortal from './pages/DriverPortal';
import DriverCommunity from './pages/DriverCommunity';
import RateDriver from './pages/RateDriver';
import Notifications from './pages/Notifications';
import RegisteredUsers from './pages/RegisteredUsers';
import DriverActivation from './pages/DriverActivation';
import DatabaseManager from './pages/DatabaseManager';
import { DriverProvider } from './context/DriverContext';
import { RideProvider } from './context/RideContext';
import { ThemeProvider } from './context/ThemeContext';
import './App.css';

// Import SMS test utility for browser console access
import './utils/smsTestUtility';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <DriverProvider>
          <RideProvider>
            <div className="app">
              <Navbar />
              <main className="main-content">
                <Routes>
                  {/* Public Routes - Anyone can access */}
                  <Route path="/" element={<Home />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/driver-activation" element={<DriverActivation />} />
                  
                  {/* Customer Routes */}
                  <Route path="/share-location" element={
                    <ProtectedRoute allowedRoles="customer,admin">
                      <ShareLocation />
                    </ProtectedRoute>
                  } />
                  <Route path="/rate-driver" element={
                    <ProtectedRoute allowedRoles="customer,admin">
                      <RateDriver />
                    </ProtectedRoute>
                  } />
                  
                  {/* Admin Only Routes */}
                  <Route path="/dashboard" element={
                    <ProtectedRoute allowedRoles="admin">
                      <Dashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="/drivers" element={
                    <ProtectedRoute allowedRoles="admin">
                      <Drivers />
                    </ProtectedRoute>
                  } />
                  <Route path="/notifications" element={
                    <ProtectedRoute allowedRoles="admin">
                      <Notifications />
                    </ProtectedRoute>
                  } />
                  <Route path="/registered-users" element={
                    <ProtectedRoute allowedRoles="admin">
                      <RegisteredUsers />
                    </ProtectedRoute>
                  } />
                  <Route path="/database-manager" element={
                    <ProtectedRoute allowedRoles="admin">
                      <DatabaseManager />
                    </ProtectedRoute>
                  } />
                  
                  {/* Driver Only Routes */}
                  <Route path="/driver-portal" element={
                    <ProtectedRoute allowedRoles="driver">
                      <DriverPortal />
                    </ProtectedRoute>
                  } />
                  <Route path="/driver-community" element={
                    <ProtectedRoute allowedRoles="driver">
                      <DriverCommunity />
                    </ProtectedRoute>
                  } />
                </Routes>
              </main>
              <Footer />
            </div>
          </RideProvider>
        </DriverProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;

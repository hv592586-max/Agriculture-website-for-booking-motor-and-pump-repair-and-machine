import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/auth/Login";
import RegisterFarmer from "./pages/auth/RegisterFarmer";
import RegisterProvider from "./pages/auth/RegisterProvider";
import FarmerDashboard from "./pages/farmer/FarmerDashboard";
import FarmerBookings from "./pages/farmer/FarmerBookings";
import ProviderDashboard from "./pages/provider/ProviderDashboard";
import ProviderServices from "./pages/provider/ProviderServices";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ProfilePage from "./pages/profile/ProfilePage";

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/login" />;
  return children;
};

// Profile accessible by farmer or serviceprovider (not admin)
const ProfileRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === "admin") return <Navigate to="/admin" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register/farmer" element={<RegisterFarmer />} />
          <Route path="/register/provider" element={<RegisterProvider />} />
          <Route path="/farmer" element={<ProtectedRoute role="farmer"><FarmerDashboard /></ProtectedRoute>} />
          <Route path="/farmer/bookings" element={<ProtectedRoute role="farmer"><FarmerBookings /></ProtectedRoute>} />
          <Route path="/provider" element={<ProtectedRoute role="serviceprovider"><ProviderDashboard /></ProtectedRoute>} />
          <Route path="/provider/services" element={<ProtectedRoute role="serviceprovider"><ProviderServices /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProfileRoute><ProfilePage /></ProfileRoute>} />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

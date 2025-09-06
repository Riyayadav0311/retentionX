import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

// Public components
import { Background } from "./components/background/background";
import { Hero } from "./components/hero/hero";
import { Navbar as LandingNavbar } from "./components/navbar/navbar";

// Auth pages
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";


// Dashboard pages
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/customer";
import Prediction from "./pages/prediction";

// Auth wrapper
import PrivateRoute from "./PrivateRoute";

// ------------------- Public Landing Page -------------------
function LandingPage({ heroData, heroCount, setHeroCount, playStatus, setPlayStatus }) {
  return (
    <>
      <Background playStatus={playStatus} heroCount={heroCount} />
      <Hero
        setPlayStatus={setPlayStatus}
        heroData={heroData[heroCount]}
        heroCount={heroCount}
        setHeroCount={setHeroCount}
        playStatus={playStatus}
      />
    </>
  );
}

// ------------------- Dashboard Layout -------------------
function DashboardLayout() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Blue top navbar */}
      <nav className="bg-gradient-to-r from-slate-800 to-slate-900 text-white px-6 py-6 shadow-lg flex items-center justify-between">
        <div className="text-2xl font-bold text-white">📡 Telecom Portal</div>
        <div className="text-blue-200 text-sm font-medium">Monitor customer behavior and churn predictions in real-time</div>
        <div className="space-x-4">
  <Link to="/dashboard" className="text-blue-200 hover:text-white transition-colors duration-200 font-medium">Dashboard</Link>
  <Link to="/customers" className="text-blue-200 hover:text-white transition-colors duration-200 font-medium">Customer Management</Link>
  <Link to="/prediction" className="text-blue-200 hover:text-white transition-colors duration-200 font-medium">Prediction Model</Link>
</div>
      </nav>

      {/* Page Content */}
      <main className="w-full px-6 py-4">
        <div className="w-full bg-white p-6 rounded-xl shadow-md">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/prediction" element={<Prediction />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}


// ------------------- Main Content Switcher -------------------
function AppContent() {
  const location = useLocation();

  const heroData = [
    { text1: "Predict churn", text2: "before it happens" },
    { text1: "Smarter insights.", text2: "Stronger retention" },
    { text1: "Stay ahead", text2: "Of churn" },
  ];

  const [heroCount, setHeroCount] = useState(0);
  const [playStatus, setPlayStatus] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroCount((count) => (count === 2 ? 0 : count + 1));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const hideLandingNavbar = location.pathname === "/register" || location.pathname === "/login";

  return (
    <>
      {/* Show landing navbar only on "/" */}
   {!hideLandingNavbar && location.pathname === "/" && (
  <LandingNavbar playStatus={playStatus} />
)}

      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            <LandingPage
              heroData={heroData}
              heroCount={heroCount}
              setHeroCount={setHeroCount}
              playStatus={playStatus}
              setPlayStatus={setPlayStatus}
            />
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected dashboard routes */}
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        />

        {/* Redirect all other paths */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

// ------------------- Main App Wrapper -------------------
export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

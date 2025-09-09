import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { LampDesk } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Public components
import { Background } from "./components/background/background";
import { Hero } from "./components/hero/hero";
import { Navbar as LandingNavbar } from "./components/navbar/navbar";

// Auth pages
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";


// Dashboard pages
import Dashboard from "./pages/Dashboard";
import CustomerManagement from "./pages/CustomerManagement";
import Prediction from "./pages/prediction";

// Auth wrapper
import PrivateRoute from "./PrivateRoute";
import Sidebar from "./components/sidebar";
import Footer from "./components/Footer";
import Reports from "./pages/report";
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
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-800">
      {/* Top navbar */}
      <nav className="bg-blue-900 text-white px-6 py-4 shadow flex items-center justify-between">
        <div className="text-xl font-bold">📡 TelecomAnalytics</div>

        <div className="flex items-center space-x-12">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/customers">Customer Management</Link>
          <Link to="/prediction">Prediction Model</Link>
          <Link to="/report">Reports</Link>
          

          {/* 🌙 Dark Mode Toggle (only in dashboard) */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-3 bg-white dark:bg-gray-700 rounded-full shadow-md"
          >
            <LampDesk
              size={22}
              className={darkMode ? "text-yellow-400" : "text-gray-600"}
            />
          </button>
          <button onClick={() => navigate("/")}>
            <p className="bg-red-500 font-bold p-3 rounded-xl">Sign Out</p>
          </button>
        </div>
      </nav>

      {/* Page Content */}
      <main className="w-full px-6 py-4">
        <div className="w-full bg-white dark:bg-gray-900 text-black dark:text-white p-6 rounded-xl shadow-md">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/customers" element={<CustomerManagement />} />
            <Route path="/prediction" element={<Prediction />} />
           <Route path="/report" element={<Reports />} />
          </Routes>
        </div>
      </main>
      <Footer/>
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

import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Dashboard from "./pages/Dashboard";
import PrivateRoute from "./PrivateRoute";

function App() {
  return (
    <Router>
      <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 min-h-screen p-6">
        {/* Simple navigation bar */}
        <nav className="mb-6 flex gap-4">
          <Link to="/login" className="text-white underline">
            Login
          </Link>
          <Link to="/register" className="text-white underline">
            Register
          </Link>
          <Link to="/dashboard" className="text-white underline">
            Dashboard
          </Link>
        </nav>

        {/* Routes */}
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<PrivateRoute> <Dashboard /></PrivateRoute>} />
          {/* Redirect root path to login */}
          <Route path="/" element={<Login />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

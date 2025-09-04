import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, ActivitySquare, LampDesk } from "lucide-react";

export default function Sidebar() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const linkClass =
    "flex items-center gap-2 px-4 py-2 rounded hover:bg-blue-700 transition-colors";

  return (
    <div className="w-64 h-screen bg-blue-900 dark:bg-gray-900 text-white p-6 flex flex-col relative">
      {/* Lamp Toggle */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="absolute top-4 left-4 p-3 bg-white dark:bg-gray-800 rounded-full shadow-lg"
      >
        <LampDesk
          size={28}
          className={darkMode ? "text-yellow-400" : "text-gray-600"}
        />
      </button>

      <h2 className="text-2xl font-bold mb-10 mt-20 tracking-wide">
        📡 Telecom Portal
      </h2>

      <nav className="flex flex-col gap-4 text-sm">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-blue-700" : ""}`
          }
        >
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>
        <NavLink
          to="/customers"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-blue-700" : ""}`
          }
        >
          <Users size={18} /> Customer Management
        </NavLink>
        <NavLink
          to="/prediction"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-blue-700" : ""}`
          }
        >
          <ActivitySquare size={18} /> Prediction
        </NavLink>
      </nav>
    </div>
  );
}

import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, ActivitySquare } from "lucide-react";

export default function Sidebar() {
  const linkClass =
    "flex items-center gap-2 px-4 py-2 rounded hover:bg-blue-700 transition-colors";

  return (
    <div className="w-64 h-screen bg-blue-900 text-white p-6 flex flex-col">
      <h2 className="text-2xl font-bold mb-10 tracking-wide">📡 Telecom Portal</h2>
      <nav className="flex flex-col gap-4 text-sm">
        <NavLink to="/" className={({ isActive }) => `${linkClass} ${isActive ? "bg-blue-700" : ""}`}>
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>
        <NavLink to="/customers" className={({ isActive }) => `${linkClass} ${isActive ? "bg-blue-700" : ""}`}>
          <Users size={18} /> Customer Management
        </NavLink>
        <NavLink to="/prediction" className={({ isActive }) => `${linkClass} ${isActive ? "bg-blue-700" : ""}`}>
          <ActivitySquare size={18} />  Prediction
        </NavLink>
      </nav>
    </div>
  );
}

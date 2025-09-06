// src/components/navbar.jsx (or whatever you call your top navigation)
import React from "react";
import { NavLink } from "react-router-dom";
import { Activity, Users, Brain, BarChart3, User, Settings, LogOut } from "lucide-react";

export default function Navbar() {
  return (
    <div className="w-full bg-gradient-to-r from-blue-800 via-blue-900 to-indigo-900 backdrop-blur-sm border-b border-blue-700/50 text-white">
      <div className="flex items-center justify-between px-8 py-4">
        {/* Logo/Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide">Telecom Portal</h1>
            <p className="text-xs text-blue-200">Analytics & Predictions</p>
          </div>
        </div>
        
        {/* Main Navigation */}
        <nav className="flex items-center gap-2">
          <NavLink 
            to="/" 
            className={({ isActive }) => `flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              isActive 
                ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm border border-white/30' 
                : 'text-blue-100 hover:text-white hover:bg-white/10'
            }`}
          >
            <BarChart3 size={18} />
            Dashboard
          </NavLink>
          
          <NavLink 
            to="/customers" 
            className={({ isActive }) => `flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              isActive 
                ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm border border-white/30' 
                : 'text-blue-100 hover:text-white hover:bg-white/10'
            }`}
          >
            <Users size={18} />
            Customer Management
          </NavLink>
          
          <NavLink 
            to="/prediction" 
            className={({ isActive }) => `flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              isActive 
                ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm border border-white/30' 
                : 'text-blue-100 hover:text-white hover:bg-white/10'
            }`}
          >
            <Brain size={18} />
            Prediction Model
          </NavLink>
        </nav>
        
        {/* User Actions */}
        <div className="flex items-center gap-3">
          <button className="p-2 text-blue-100 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200">
            <Settings size={18} />
          </button>
          
          <div className="flex items-center gap-3 px-4 py-2 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="text-sm">
              <div className="font-medium text-white">Admin</div>
              <div className="text-xs text-blue-200">Portal Access</div>
            </div>
          </div>
          
          <button className="p-2 text-blue-100 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

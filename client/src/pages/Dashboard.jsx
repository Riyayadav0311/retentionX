import React from "react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
    const navigate=useNavigate();
    const handlelogout=()=>{
        localStorage.removeItem("token");
        navigate("/login");
    }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-cyan-500 to-blue-500">
      <h1 className="text-4xl font-bold mb-4">Welcome to your Dashboard</h1>
      <button
        onClick={handlelogout}
        className="px-6 py-2 text-white bg-red-500 rounded hover:bg-red-600"
      >
        Logout
      </button>
    </div>
  );
};

export default Dashboard;

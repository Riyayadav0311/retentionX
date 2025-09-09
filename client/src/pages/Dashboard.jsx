// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import Footer from "../components/Footer";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Users, AlertTriangle, Activity, 
  Target, Search, Brain, Shield
} from 'lucide-react';

// --- Mock chart data ---
const churnData = [
  { month: 'Jan', churn: 12, retained: 88 },
  { month: 'Feb', churn: 15, retained: 85 },
  { month: 'Mar', churn: 8, retained: 92 },
  { month: 'Apr', churn: 18, retained: 82 },
  { month: 'May', churn: 11, retained: 89 },
  { month: 'Jun', churn: 14, retained: 86 }
];

const riskDistribution = [
  { name: 'Low Risk', value: 65, color: '#10B981' },
  { name: 'Medium Risk', value: 25, color: '#F59E0B' },
  { name: 'High Risk', value: 10, color: '#EF4444' }
];

const customerTrends = [
  { month: 'Jan', total: 15420, new: 1250, churned: 180 },
  { month: 'Feb', total: 15580, new: 1340, churned: 230 },
  { month: 'Mar', total: 15890, new: 1420, churned: 125 },
  { month: 'Apr', total: 16120, new: 1180, churned: 290 },
  { month: 'May', total: 16340, new: 1390, churned: 170 },
  { month: 'Jun', total: 16680, new: 1520, churned: 220 }
];

// --- UI Components ---
const StatCard = ({ title, value, change, changeType, icon: Icon, gradient }) => (
  <div className={`relative overflow-hidden rounded-xl p-4 text-white ${gradient} shadow-md`}>
    <div className="absolute inset-0 bg-black/10"></div>
    <div className="relative z-10 flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <Icon className="w-6 h-6 opacity-80" />
        {change && (
          <div className={`flex items-center gap-1 text-xs ${changeType === 'positive' ? 'text-green-200' : 'text-red-200'}`}>
            {changeType === 'positive' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {change}
          </div>
        )}
      </div>
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs opacity-80">{title}</div>
    </div>
  </div>
);

const QuickActionCard = ({ title, description, icon: Icon, onClick, color }) => (
  <div 
    onClick={onClick}
    className="group cursor-pointer bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-lg p-4 hover:bg-gray-700/50 transition-all duration-300 hover:scale-105"
  >
    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>
    <p className="text-gray-400 text-xs">{description}</p>
  </div>
);

const PredictionCard = ({ prediction }) => {
  const getRiskColor = (risk) => {
    switch (risk) {
      case 'High': return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'Medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'Low': return 'bg-green-500/20 text-green-300 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-lg p-3 flex items-center justify-between hover:bg-gray-700/30 transition-colors">
      <div className="flex flex-col">
        <span className="font-medium text-white text-sm">{prediction.name}</span>
        <span className="text-xs text-gray-400">{prediction.customerId}</span>
      </div>
      <div className="flex flex-col items-end">
        <div className={`px-2 py-0.5 rounded-full border text-xs font-medium ${getRiskColor(prediction.risk)}`}>
          {prediction.risk} Risk
        </div>
        <span className="text-xs text-gray-500 mt-1">{new Date(prediction.date).toLocaleDateString()}</span>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [recentPredictions, setRecentPredictions] = useState([]);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5000/api/predictions/recent");
        const data = await res.json();
        if (res.ok) setRecentPredictions(data);
      } catch (err) {
        console.error("Error fetching predictions:", err);
      }
    };
    fetchPredictions();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="p-6 space-y-10">

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-7 h-7 text-blue-400" />
            <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
          </div>
          <p className="text-gray-400 text-sm">Monitor customer behavior and churn predictions in real-time</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="Total Customers" value="16,680" change="+2.3%" changeType="positive" icon={Users} gradient="bg-gradient-to-br from-blue-600 to-blue-800" />
          <StatCard title="Churn Rate" value="14%" change="-1.2%" changeType="positive" icon={TrendingDown} gradient="bg-gradient-to-br from-emerald-600 to-emerald-800" />
          <StatCard title="High Risk Customers" value="1,668" change="+5.7%" changeType="negative" icon={AlertTriangle} gradient="bg-gradient-to-br from-red-600 to-red-800" />
          <StatCard title="Retention Rate" value="86%" change="+1.2%" changeType="positive" icon={Target} gradient="bg-gradient-to-br from-purple-600 to-purple-800" />
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <QuickActionCard title="Run Prediction" description="Analyze churn risk" icon={Brain} color="from-cyan-500 to-blue-600" onClick={() => window.location.href = '/prediction'} />
            <QuickActionCard title="Customer Lookup" description="Search customer data" icon={Search} color="from-purple-500 to-pink-600" onClick={() => window.location.href = '/customers'} />
            <QuickActionCard title="Risk Assessment" description="Review high-risk segments" icon={Shield} color="from-orange-500 to-red-600" onClick={() => console.log('Navigate to risk assessment')} />
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Churn vs Retention</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={churnData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '6px', color: '#fff' }} />
                <Bar dataKey="churn" fill="#EF4444" name="Churned %" />
                <Bar dataKey="retained" fill="#10B981" name="Retained %" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Customer Risk Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={riskDistribution} cx="50%" cy="50%" outerRadius={60} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                  {riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '6px', color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Customer Growth & Churn</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={customerTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '6px', color: '#fff' }} />
                <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={2} name="Total" />
                <Line type="monotone" dataKey="new" stroke="#10B981" strokeWidth={1.5} name="New" />
                <Line type="monotone" dataKey="churned" stroke="#EF4444" strokeWidth={1.5} name="Churned" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Predictions */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white">Recent Churn Predictions</h3>
            <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs transition-colors">
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentPredictions.length > 0 ? (
              recentPredictions.map((prediction) => (
                <PredictionCard key={prediction.id} prediction={prediction} />
              ))
            ) : (
              <p className="text-gray-400 text-xs">No predictions available yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

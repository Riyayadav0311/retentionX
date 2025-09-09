// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import Footer from "../components/Footer";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Users, AlertTriangle, Activity, 
  Target, Search, Brain, Shield, LayoutDashboard 
} from 'lucide-react';

// --- Mock chart data (still static for now) ---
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
  <div className={`relative overflow-hidden rounded-2xl p-6 text-white ${gradient}`}>
    <div className="absolute inset-0 bg-black/10"></div>
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <Icon className="w-8 h-8 opacity-80" />
        {change && (
          <div className={`flex items-center gap-1 text-sm ${changeType === 'positive' ? 'text-green-200' : 'text-red-200'}`}>
            {changeType === 'positive' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {change}
          </div>
        )}
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-sm opacity-80">{title}</div>
    </div>
  </div>
);

const QuickActionCard = ({ title, description, icon: Icon, onClick, color }) => (
  <div 
    onClick={onClick}
    className="group cursor-pointer bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6 hover:bg-gray-700/50 transition-all duration-300 hover:scale-105"
  >
    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
    <p className="text-gray-400 text-sm">{description}</p>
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
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4 hover:bg-gray-700/30 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="font-semibold text-white">{prediction.name}</div>
          <div className="text-sm text-gray-400">{prediction.customerId}</div>
        </div>
        <div className={`px-3 py-1 rounded-full border text-xs font-medium ${getRiskColor(prediction.risk)}`}>
          {prediction.risk} Risk
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-400">Score: {prediction.score}</div>
        <div className="text-sm text-gray-500">{new Date(prediction.date).toLocaleDateString()}</div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [recentPredictions, setRecentPredictions] = useState([]);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5000/api/predictions/recent");
        const data = await res.json();
        if (res.ok) {
          setRecentPredictions(data);
        }
      } catch (err) {
        console.error("Error fetching predictions:", err);
      }
    };

    fetchPredictions();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-8 h-8 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">Analytics Dashboard</h1>
          </div>
          <p className="text-gray-400">Monitor customer behavior and churn predictions in real-time</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'analytics', label: 'Analytics', icon: Activity },
            { id: 'predictions', label: 'Recent Predictions', icon: Brain }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                activeTab === id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25' 
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Total Customers" value="16,680" change="+2.3%" changeType="positive" icon={Users} gradient="bg-gradient-to-br from-blue-600 to-blue-800" />
              <StatCard title="Churn Rate" value="14%" change="-1.2%" changeType="positive" icon={TrendingDown} gradient="bg-gradient-to-br from-emerald-600 to-emerald-800" />
              <StatCard title="High Risk Customers" value="1,668" change="+5.7%" changeType="negative" icon={AlertTriangle} gradient="bg-gradient-to-br from-red-600 to-red-800" />
              <StatCard title="Retention Rate" value="86%" change="+1.2%" changeType="positive" icon={Target} gradient="bg-gradient-to-br from-purple-600 to-purple-800" />
            </div>

            {/* Quick Actions */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <QuickActionCard title="Run Prediction" description="Analyze customer churn risk using AI" icon={Brain} color="from-cyan-500 to-blue-600" onClick={() => window.location.href = '/prediction'} />
                <QuickActionCard title="Customer Lookup" description="Search and view customer details" icon={Search} color="from-purple-500 to-pink-600" onClick={() => window.location.href = '/customers'} />
                <QuickActionCard title="Risk Assessment" description="Review high-risk customer segments" icon={Shield} color="from-orange-500 to-red-600" onClick={() => console.log('Navigate to risk assessment')} />
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Churn Trends */}
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
                <h3 className="text-xl font-semibold text-white mb-6">Churn vs Retention Trends</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={churnData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#fff' }} />
                    <Bar dataKey="churn" fill="#EF4444" name="Churned %" />
                    <Bar dataKey="retained" fill="#10B981" name="Retained %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Risk Distribution */}
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
                <h3 className="text-xl font-semibold text-white mb-6">Customer Risk Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={riskDistribution} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                      {riskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Customer Growth */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
              <h3 className="text-xl font-semibold text-white mb-6">Customer Growth & Churn Trends</h3>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={customerTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#fff' }} />
                  <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={3} name="Total Customers" />
                  <Line type="monotone" dataKey="new" stroke="#10B981" strokeWidth={2} name="New Customers" />
                  <Line type="monotone" dataKey="churned" stroke="#EF4444" strokeWidth={2} name="Churned" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Predictions Tab */}
        {activeTab === 'predictions' && (
          <div className="space-y-8">
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">Recent Churn Predictions</h3>
                <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                  View All
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentPredictions.length > 0 ? (
                  recentPredictions.map((prediction) => (
                    <PredictionCard key={prediction.id} prediction={prediction} />
                  ))
                ) : (
                  <p className="text-gray-400">No predictions available yet.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

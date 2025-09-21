// src/pages/Dashboard.jsx - Simplified Real Data Dashboard
import React, { useState, useEffect } from 'react';
import Footer from "../components/Footer";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Users, AlertTriangle, Activity, 
  Target, Search, Brain, Shield, Clock, DollarSign, Calendar
} from 'lucide-react';

// --- Simple UI Components ---
const StatCard = ({ title, value, icon: Icon, gradient, description }) => (
  <div className={`relative overflow-hidden rounded-2xl p-6 text-white ${gradient} hover:scale-105 transition-all duration-300`}>
    <div className="absolute inset-0 bg-black/10"></div>
    <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
      <Icon className="w-full h-full" />
    </div>
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <Icon className="w-8 h-8 opacity-80" />
      </div>
      <div className="text-3xl font-bold mb-2">{value}</div>
      <div className="text-sm opacity-80 mb-1">{title}</div>
      {description && <div className="text-xs opacity-60">{description}</div>}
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
    switch (risk?.toLowerCase()) {
      case 'high': return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'low': return 'bg-green-500/20 text-green-300 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4 hover:bg-gray-700/30 transition-all duration-300 hover:scale-105">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="font-semibold text-white">{prediction.customerName}</div>
          <div className="text-sm text-gray-400">{prediction.customerId}</div>
        </div>
        <div className={`px-3 py-1 rounded-full border text-xs font-medium ${getRiskColor(prediction.riskLevel)}`}>
          {prediction.riskLevel} Risk
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-400">
          Churn: {(prediction.churn * 100).toFixed(1)}%
        </div>
        <div className="text-sm text-gray-500">
          {new Date(prediction.created_at).toLocaleDateString()}
        </div>
      </div>
      <div className="mt-2">
        <div className="w-full bg-gray-600 rounded-full h-2">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${
              prediction.churn > 0.7 ? 'bg-red-500' : 
              prediction.churn > 0.4 ? 'bg-yellow-500' : 'bg-green-500'
            }`}
            style={{ width: `${prediction.churn * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  // State variables - only what we need
  const [customerStats, setCustomerStats] = useState(null);
  const [recentPredictions, setRecentPredictions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // ===== REAL DATA CALCULATIONS =====
  
  // 1. Calculate Average Churn Rate from Real Predictions
  const calculateAverageChurnRate = (predictions) => {
    if (!predictions || predictions.length === 0) return 0;
    const totalChurn = predictions.reduce((sum, p) => sum + p.churn, 0);
    return ((totalChurn / predictions.length) * 100).toFixed(1);
  };

  // 2. Calculate Retention Rate (opposite of churn)
  const calculateRetentionRate = (churnRate) => {
    return (100 - parseFloat(churnRate)).toFixed(1);
  };

  // 3. Count High Risk Customers (churn > 70%)
  const countHighRiskCustomers = (predictions) => {
    if (!predictions || predictions.length === 0) return 0;
    return predictions.filter(p => p.churn > 0.7).length;
  };

  // 4. Calculate Risk Distribution for Pie Chart
  const calculateRiskDistribution = (predictions) => {
    if (!predictions || predictions.length === 0) return [];
    
    const counts = { High: 0, Medium: 0, Low: 0 };
    predictions.forEach(p => {
      if (p.churn > 0.7) counts.High++;
      else if (p.churn >= 0.4) counts.Medium++;  
      else counts.Low++;
    });
    
    const total = predictions.length;
    return [
      { name: 'Low Risk (<40%)', value: Math.round((counts.Low / total) * 100), color: '#10B981' },
      { name: 'Medium Risk (40-70%)', value: Math.round((counts.Medium / total) * 100), color: '#F59E0B' },
      { name: 'High Risk (>70%)', value: Math.round((counts.High / total) * 100), color: '#EF4444' }
    ];
  };

  // 5. Generate Monthly Prediction Trends
  const generateMonthlyTrends = (predictions) => {
    if (!predictions || predictions.length === 0) return [];

    // Group predictions by month
    const monthly = {};
    predictions.forEach(p => {
      const month = new Date(p.created_at).toLocaleDateString('en-US', { month: 'short' });
      if (!monthly[month]) {
        monthly[month] = { count: 0, totalRisk: 0 };
      }
      monthly[month].count += 1;
      monthly[month].totalRisk += p.churn;
    });

    // Convert to chart format (last 6 months)
    return Object.entries(monthly)
      .sort(([a], [b]) => new Date(`${a} 1, 2024`) - new Date(`${b} 1, 2024`))
      .slice(-6)
      .map(([month, data]) => ({
        month,
        predictions: data.count,
        avgChurnRate: ((data.totalRisk / data.count) * 100).toFixed(1)
      }));
  };

  // ===== FETCH REAL DATA FROM DATABASE =====
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        
        // 1. Get Customer Statistics from Database
        try {
          const statsResponse = await fetch('http://127.0.0.1:5000/api/customers/stats');
          if (statsResponse.ok) {
            const statsData = await statsResponse.json();
            setCustomerStats(statsData);
          }
        } catch (err) {
          console.warn('Customer stats not available:', err);
        }

        // 2. Get Recent Predictions from Database
        try {
          const predictionsResponse = await fetch('http://127.0.0.1:5000/api/predictions/recent?limit=1000');
          if (predictionsResponse.ok) {
            const predictionsData = await predictionsResponse.json();
            setRecentPredictions(predictionsData);
          }
        } catch (err) {
          console.warn('Predictions not available:', err);
          setRecentPredictions([]);
        }

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Calculate all metrics from real data
  const avgChurnRate = calculateAverageChurnRate(recentPredictions);
  const retentionRate = calculateRetentionRate(avgChurnRate);
  const highRiskCount = countHighRiskCustomers(recentPredictions);
  const riskDistribution = calculateRiskDistribution(recentPredictions);
  const monthlyTrends = generateMonthlyTrends(recentPredictions);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="p-8 space-y-8">
        
        {/* ===== HEADER SECTION ===== */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Activity className="w-10 h-10 text-blue-400" />
            <h1 className="text-5xl font-bold text-white">Churn Analytics Dashboard</h1>
          </div>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Real-time customer churn prediction and analytics platform
          </p>
          <div className="flex items-center justify-center gap-6 mt-6">
            <div className="flex items-center gap-2 text-green-400">
              <Target className="w-5 h-5" />
              <span className="text-sm">100% Real Data</span>
            </div>
            <div className="flex items-center gap-2 text-blue-400">
              <Brain className="w-5 h-5" />
              <span className="text-sm">AI Predictions</span>
            </div>
            <div className="flex items-center gap-2 text-purple-400">
              <Shield className="w-5 h-5" />
              <span className="text-sm">Risk Assessment</span>
            </div>
          </div>
        </div>

        {/* ===== KEY METRICS (ALL REAL DATA) ===== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Total Customers - Direct from DB */}
          <StatCard 
            title="Total Customers" 
            value={customerStats?.total_customers || 0}
            icon={Users} 
            gradient="bg-gradient-to-br from-blue-600 to-blue-800" 
            description="COUNT(*) from customers table"
          />
          
          {/* Average Churn Rate - Calculated from Predictions */}
          <StatCard 
            title="Average Churn Rate" 
            value={`${avgChurnRate}%`}
            icon={TrendingDown} 
            gradient="bg-gradient-to-br from-emerald-600 to-emerald-800" 
            description="Average of all prediction scores"
          />
          
          {/* High Risk Customers - Churn > 70% */}
          <StatCard 
            title="High Risk Customers" 
            value={highRiskCount}
            icon={AlertTriangle} 
            gradient="bg-gradient-to-br from-red-600 to-red-800" 
            description="Predictions with churn > 70%"
          />
          
          {/* Retention Rate - Calculated */}
          <StatCard 
            title="Retention Rate" 
            value={`${retentionRate}%`}
            icon={Target} 
            gradient="bg-gradient-to-br from-purple-600 to-purple-800" 
            description="100% - Average Churn Rate"
          />
        </div>

        {/* ===== SECONDARY METRICS ===== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Average Revenue - From Customer Stats */}
          <StatCard 
            title="Avg Monthly Revenue" 
            value={customerStats ? `$${customerStats.avg_monthly_charges?.toFixed(0) || "0"}` : "$0"}
            icon={DollarSign} 
            gradient="bg-gradient-to-br from-green-600 to-green-800" 
            description="Average from customers table"
          />
          
          {/* Average Tenure - From Customer Stats */}
          <StatCard 
            title="Avg Customer Tenure" 
            value={customerStats ? `${customerStats.avg_tenure?.toFixed(0) || "0"} mo` : "0 mo"}
            icon={Calendar} 
            gradient="bg-gradient-to-br from-orange-600 to-orange-800" 
            description="Average tenure in months"
          />
          
          {/* Total Predictions Made */}
          <StatCard 
            title="Total Predictions" 
            value={recentPredictions.length}
            icon={Brain} 
            gradient="bg-gradient-to-br from-indigo-600 to-indigo-800" 
            description="ML predictions made"
          />
          
          {/* Customers Analyzed */}
          <StatCard 
            title="Customers Analyzed" 
            value={new Set(recentPredictions.map(p => p.customerId)).size}
            icon={Activity} 
            gradient="bg-gradient-to-br from-pink-600 to-pink-800" 
            description="Unique customers predicted"
          />
        </div>

        {/* ===== QUICK ACTIONS ===== */}
        <div className="bg-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Activity className="w-6 h-6 text-blue-400" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <QuickActionCard 
              title="New Prediction" 
              description="Analyze customer churn risk using AI" 
              icon={Brain} 
              color="from-cyan-500 to-blue-600" 
              onClick={() => window.location.href = '/prediction'}
            />
            <QuickActionCard 
              title="View Customers" 
              description="Browse customer database" 
              icon={Users} 
              color="from-purple-500 to-pink-600" 
              onClick={() => window.location.href = '/customers'}
            />
            <QuickActionCard 
              title="Risk Assessment" 
              description="Review high-risk customers" 
              icon={Shield} 
              color="from-orange-500 to-red-600" 
              onClick={() => console.log('Risk assessment')}
            />
          </div>
        </div>

        {/* ===== ANALYTICS CHARTS (REAL DATA) ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Risk Distribution Pie Chart */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-green-400" />
              Customer Risk Distribution
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Based on {recentPredictions.length} real predictions
            </p>
            
            {riskDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie 
                    data={riskDistribution} 
                    cx="50%" 
                    cy="50%" 
                    outerRadius={100} 
                    dataKey="value" 
                    label={({ name, value }) => `${value}%`}
                  >
                    {riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151', 
                      borderRadius: '8px', 
                      color: '#fff' 
                    }}
                    formatter={(value, name) => [`${value}%`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>No predictions yet</p>
                <p className="text-xs">Make predictions to see risk distribution</p>
              </div>
            )}
            
            {/* Risk Level Legend */}
            <div className="flex justify-center gap-4 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-xs text-gray-400">Low (&lt;40%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-xs text-gray-400">Medium (40-70%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-xs text-gray-400">High (&gt;70%)</span>
              </div>
            </div>
          </div>

          {/* Monthly Predictions Trend */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              Monthly Prediction Activity
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Predictions made over time
            </p>
            
            {monthlyTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151', 
                      borderRadius: '8px', 
                      color: '#fff' 
                    }}
                    formatter={(value, name) => {
                      if (name === 'predictions') return [value, 'Predictions Made'];
                      if (name === 'avgChurnRate') return [`${value}%`, 'Avg Churn Rate'];
                      return [value, name];
                    }}
                  />
                  <Bar dataKey="predictions" fill="#3B82F6" name="predictions" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <Clock className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>No prediction history</p>
                <p className="text-xs">Make predictions over time to see trends</p>
              </div>
            )}
          </div>
        </div>

        {/* ===== RECENT PREDICTIONS ===== */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              Recent Predictions ({recentPredictions.length})
            </h3>
            <button 
              onClick={() => window.location.href = '/prediction'} 
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              New Prediction
            </button>
          </div>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-gray-400">Loading predictions...</p>
            </div>
          ) : recentPredictions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentPredictions.slice(0, 6).map((prediction) => (
                <PredictionCard key={prediction.id} prediction={prediction} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Brain className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No predictions made yet</p>
              <p className="text-sm text-gray-500 mb-4">
                Start making predictions to see comprehensive analytics
              </p>
              <button 
                onClick={() => window.location.href = '/prediction'} 
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Make First Prediction
              </button>
            </div>
          )}
        </div>

          
          

        {/* ===== PLATFORM SUMMARY ===== */}
        <div className="bg-gradient-to-r from-gray-800/50 to-blue-800/30 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-8">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-white mb-2">Platform Status</h3>
            <p className="text-gray-400">Your churn prediction system overview</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-400">{customerStats?.total_customers || 0}</div>
              <div className="text-sm text-gray-400">Total Customers</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-400">{recentPredictions.length}</div>
              <div className="text-sm text-gray-400">Predictions Made</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-yellow-400">{avgChurnRate}%</div>
              <div className="text-sm text-gray-400">Avg Churn Rate</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-400">{highRiskCount}</div>
              <div className="text-sm text-gray-400">High Risk Customers</div>
            </div>
          </div>
        </div>

      </div>
      <Footer />
    </div>
  );
}
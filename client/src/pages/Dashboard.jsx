import React from "react";
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, Cell, LineChart, Line } from "recharts";
import { Home, Users, Settings, AlertTriangle, LogOut, Brain, Target, TrendingUp, DollarSign, Phone, Mail } from "lucide-react";

const Dashboard = () => {
  const [currentPage, setCurrentPage] = React.useState('dashboard');

  // Sample data - REPLACE WITH YOUR API CALLS
  const [customers, setCustomers] = React.useState([]);
  const [predictions, setPredictions] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(true);
  
  const [stats, setStats] = React.useState({
    totalCustomers: 0,
    atRisk: 0,
    churnRate: 0,
    modelAccuracy: 0,
    retentionSuccess: 0
  });
 
  // Database Integration Points
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // Mock data for demonstration
        const mockPredictions = [
          { id: 1, customerId: 'C001', name: 'John Doe', riskScore: 0.89, predictedChurnDate: '2024-09-15', confidence: 0.92, lastPrediction: '2 hours ago' },
          { id: 2, customerId: 'C002', name: 'Sarah Johnson', riskScore: 0.76, predictedChurnDate: '2024-09-22', confidence: 0.87, lastPrediction: '4 hours ago' },
          { id: 3, customerId: 'C003', name: 'Mike Chen', riskScore: 0.82, predictedChurnDate: '2024-09-18', confidence: 0.94, lastPrediction: '1 hour ago' },
          { id: 4, customerId: 'C004', name: 'Lisa Brown', riskScore: 0.55, predictedChurnDate: '2024-10-05', confidence: 0.78, lastPrediction: '3 hours ago' },
          { id: 5, customerId: 'C005', name: 'Alex Wong', riskScore: 0.34, predictedChurnDate: '2024-10-20', confidence: 0.71, lastPrediction: '5 hours ago' },
        ];

        setCustomers([
          { id: 1, name: 'John Doe', location: 'Urban', contract: 'Monthly', tenure: 3, risk: 89, phone: '+1-555-0101', email: 'john@email.com' },
          { id: 2, name: 'Sarah Johnson', location: 'Suburban', contract: 'Annual', tenure: 24, risk: 76, phone: '+1-555-0102', email: 'sarah@email.com' },
          { id: 3, name: 'Mike Chen', location: 'Rural', contract: 'Monthly', tenure: 6, risk: 82, phone: '+1-555-0103', email: 'mike@email.com' },
          { id: 4, name: 'Lisa Brown', location: 'Urban', contract: 'Monthly', tenure: 12, risk: 55, phone: '+1-555-0104', email: 'lisa@email.com' },
          { id: 5, name: 'Alex Wong', location: 'Suburban', contract: 'Annual', tenure: 18, risk: 34, phone: '+1-555-0105', email: 'alex@email.com' },
        ]);
        
        setPredictions(mockPredictions);
        
        setStats({
          totalCustomers: 1248,
          atRisk: 187,
          churnRate: 12.4,
          modelAccuracy: 0.874,
          retentionSuccess: 0.642
        });
        
        setIsLoading(false);
      } catch (error) {
        console.error("Database connection error:", error);
      }
    };

    fetchData();
  }, []);

  // Chart data
  const riskDistribution = [
    { name: 'High Risk (70-100%)', value: customers.filter(c => c.risk >= 70).length, color: '#ef4444' },
    { name: 'Medium Risk (40-69%)', value: customers.filter(c => c.risk >= 40 && c.risk < 70).length, color: '#f59e0b' },
    { name: 'Low Risk (0-39%)', value: customers.filter(c => c.risk < 40).length, color: '#10b981' },
  ];

  const modelQualityData = [
    { metric: 'Accuracy', value: 87.4 },
    { metric: 'Precision', value: 82.1 },
    { metric: 'Recall', value: 79.3 },
    { metric: 'F1-Score', value: 80.7 },
  ];

  const handleLogout = () => {
    // Handle logout logic here
    alert('Logout functionality would be implemented here');
  };

  const handleNavigation = (page) => {
    setCurrentPage(page);
  };

  const generateRetentionOffer = (customer) => {
    const offers = {
      high: [
        { type: 'Discount', offer: '30% off for 6 months', value: '$180' },
        { type: 'Upgrade', offer: 'Free premium features', value: '$240' },
        { type: 'Loyalty', offer: 'Exclusive loyalty rewards', value: '$120' }
      ],
      medium: [
        { type: 'Discount', offer: '20% off for 3 months', value: '$90' },
        { type: 'Feature', offer: 'Free additional services', value: '$150' },
        { type: 'Support', offer: 'Priority customer support', value: '$60' }
      ],
      low: [
        { type: 'Bonus', offer: 'Data bonus package', value: '$45' },
        { type: 'Referral', offer: 'Referral reward program', value: '$75' },
        { type: 'Renewal', offer: 'Early renewal discount', value: '$30' }
      ]
    };

    let category = 'low';
    if (customer.risk >= 70) category = 'high';
    else if (customer.risk >= 40) category = 'medium';

    return offers[category][Math.floor(Math.random() * offers[category].length)];
  };

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Horizontal Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h2 className="text-xl font-bold text-blue-600">Telecom Portal</h2>
              <div className="flex space-x-6">
                <button 
                  onClick={() => handleNavigation('dashboard')}
                  className={`flex items-center px-3 py-2 rounded-md ${currentPage === 'dashboard' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <Home className="mr-2" size={16} />
                  Dashboard
                </button>
                <button 
                  onClick={() => handleNavigation('customers')}
                  className={`flex items-center px-3 py-2 rounded-md ${currentPage === 'customers' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <Users className="mr-2" size={16} />
                  Customers
                </button>
                <button 
                  onClick={() => handleNavigation('predictions')}
                  className={`flex items-center px-3 py-2 rounded-md ${currentPage === 'predictions' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <Brain className="mr-2" size={16} />
                  Predictions
                </button>
                <button 
                  onClick={() => handleNavigation('alerts')}
                  className={`flex items-center px-3 py-2 rounded-md ${currentPage === 'alerts' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <AlertTriangle className="mr-2" size={16} />
                  Alerts
                </button>
                <button 
                  onClick={() => handleNavigation('settings')}
                  className={`flex items-center px-3 py-2 rounded-md ${currentPage === 'settings' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <Settings className="mr-2" size={16} />
                  Settings
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">Last updated: {new Date().toLocaleString()}</span>
              <button 
                onClick={handleLogout}
                className="flex items-center px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-md"
              >
                <LogOut className="mr-2" size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
         <MetricCard 
  title="Total Customers" 
  value={stats.totalCustomers} 
  trend="up" 
  change="4% from last month"
  icon={<Users />}  // Fixed: proper JSX element
/>
<MetricCard 
  title="At Risk" 
  value={stats.atRisk} 
  trend="down" 
  change="2% improvement" 
  danger
  icon={<AlertTriangle />}  // Fixed: proper JSX element
/>
          <MetricCard 
            title="Churn Rate" 
            value={`${stats.churnRate}%`} 
            trend="down" 
            change="1.2% reduction"
            icon={<TrendingUp />}
          />
          <MetricCard 
            title="Model Accuracy" 
            value={`${(stats.modelAccuracy * 100).toFixed(1)}%`} 
            trend="up" 
            change="2.1% improvement"
            icon={<Brain />}
          />
          <MetricCard 
            title="Retention Success" 
            value={`${(stats.retentionSuccess * 100).toFixed(1)}%`} 
            trend="up" 
            change="5.3% improvement"
            icon={<Target />}
          />
        </div>

        {/* Recent Predictions Section */}
        <div className="mb-8">
          <RecentPredictions predictions={predictions} />
        </div>

        {/* Charts and Model Quality */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <ChartCard title="Customer Risk Distribution">
            <PieChart width={350} height={250}>
              <Pie
                data={riskDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
              >
                {riskDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ChartCard>

          <ChartCard title="Model Quality Metrics">
            <BarChart width={350} height={250} data={modelQualityData}>
              <XAxis dataKey="metric" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value) => [`${value}%`, 'Score']} />
              <Bar dataKey="value" fill="#6366f1" />
            </BarChart>
          </ChartCard>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Model Performance</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Accuracy</span>
                <span className="font-semibold text-green-600">{(stats.modelAccuracy * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{width: `${stats.modelAccuracy * 100}%`}}></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Retention Success</span>
                <span className="font-semibold text-blue-600">{(stats.retentionSuccess * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{width: `${stats.retentionSuccess * 100}%`}}></div>
              </div>
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-800">Model is performing above industry average (78%)</p>
              </div>
            </div>
          </div>
        </div>

        {/* High Risk Customers with Retention Offers */}
        <CustomerRiskTable customers={customers} generateRetentionOffer={generateRetentionOffer} />
      </main>
    </div>
  );
};

// Enhanced Components
const MetricCard = ({ title, value, trend, change, danger = false, icon }) => (
  <div className={`bg-white p-6 rounded-xl shadow-sm border-l-4 ${danger ? 'border-red-500' : 'border-blue-500'}`}>
    <div className="flex items-center justify-between mb-3">
      <div className={`p-2 rounded-lg ${danger ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
        {icon}
      </div>
    </div>
    <h3 className="text-gray-500 font-medium text-sm">{title}</h3>
    <p className={`text-2xl font-bold ${danger ? 'text-red-600' : 'text-gray-800'}`}>{value}</p>
    <div className="flex items-center mt-2 text-sm">
      <span className={trend === 'up' ? 'text-green-500' : 'text-red-500'}>
        {trend === 'up' ? '↑' : '↓'} {change}
      </span>
    </div>
  </div>
);

const ChartCard = ({ title, children }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm">
    <h3 className="text-lg font-semibold mb-4">{title}</h3>
    <div className="flex justify-center">
      {children}
    </div>
  </div>
);

const RecentPredictions = ({ predictions }) => (
  <div className="bg-white rounded-xl shadow-sm overflow-hidden">
    <div className="p-6 border-b">
      <h3 className="text-lg font-semibold flex items-center">
        <Brain className="mr-2" />
        Recent Predictions
      </h3>
    </div>
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {predictions.slice(0, 6).map((prediction) => (
          <div key={prediction.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium">{prediction.name}</h4>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                prediction.riskScore >= 0.7 ? 'bg-red-100 text-red-800' :
                prediction.riskScore >= 0.4 ? 'bg-orange-100 text-orange-800' :
                'bg-green-100 text-green-800'
              }`}>
                {(prediction.riskScore * 100).toFixed(0)}% Risk
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2">ID: {prediction.customerId}</p>
            <p className="text-sm text-gray-600 mb-2">Predicted Churn: {new Date(prediction.predictedChurnDate).toLocaleDateString()}</p>
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>Confidence: {(prediction.confidence * 100).toFixed(0)}%</span>
              <span>{prediction.lastPrediction}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const CustomerRiskTable = ({ customers, generateRetentionOffer }) => {
  const getRiskClass = (risk) => {
    if (risk >= 70) return { bg: 'bg-red-100', text: 'text-red-800', label: 'High Risk' };
    if (risk >= 40) return { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Medium Risk' };
    return { bg: 'bg-green-100', text: 'text-green-800', label: 'Low Risk' };
  };

  const sortedCustomers = [...customers].sort((a, b) => b.risk - a.risk);

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-6 border-b">
        <h3 className="text-lg font-semibold">Customer Risk Analysis & Retention Offers</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk Level</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Retention Offer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedCustomers.map((customer) => {
              const riskClass = getRiskClass(customer.risk);
              const offer = generateRetentionOffer(customer);
              return (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                      <div className="text-sm text-gray-500">{customer.location} • {customer.contract}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${riskClass.bg} ${riskClass.text}`}>
                      {customer.risk}% - {riskClass.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center">
                        <Phone className="mr-1" size={12} />
                        {customer.phone}
                      </div>
                      <div className="flex items-center">
                        <Mail className="mr-1" size={12} />
                        {customer.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">{offer.offer}</div>
                      <div className="text-green-600 font-semibold">Value: {offer.value}</div>
                      <div className="text-xs text-gray-500 capitalize">{offer.type} Offer</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button className="text-blue-600 hover:text-blue-900">Contact</button>
                    <button className="text-green-600 hover:text-green-900">Send Offer</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
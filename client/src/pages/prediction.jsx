import React, { useState } from 'react';
import { Brain, User, AlertTriangle, TrendingUp, Target, Shield } from 'lucide-react';

export default function Prediction() {
  const [customerId, setCustomerId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [customerData, setCustomerData] = useState(null);
  const [error, setError] = useState('');

  // Mock customer data - replace with actual API call
  const mockCustomerData = {
    id: 'CUST001',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@email.com',
    phone: '+1-555-0123',
    plan: 'Premium',
    tenure: 24,
    monthlyCharges: 89.99,
    totalCharges: 2159.76,
    contractType: 'Month-to-month',
    paymentMethod: 'Credit Card',
    internetService: 'Fiber optic',
    streamingServices: 2,
    supportTickets: 3,
    lastPaymentDate: '2025-08-15'
  };

  // Mock prediction data - replace with actual ML model API call
  const mockPrediction = {
    churnProbability: 0.87,
    riskLevel: 'High',
    confidenceScore: 0.94,
    keyFactors: [
      { factor: 'High monthly charges', impact: 0.31 },
      { factor: 'Month-to-month contract', impact: 0.28 },
      { factor: 'Recent support tickets', impact: 0.18 },
      { factor: 'Short tenure', impact: 0.10 }
    ],
    recommendations: [
      'Offer loyalty discount or plan downgrade',
      'Reach out with personalized retention offer',
      'Schedule customer success call',
      'Consider contract upgrade incentives'
    ]
  };

  const handlePrediction = async () => {
    if (!customerId.trim()) {
      setError('Please enter a customer ID');
      return;
    }
    
    setError('');
    setIsLoading(true);
    
    try {
      // Step 1: Fetch customer data from your customer database
      const customerResponse = await fetch(`/api/customers/${customerId}`);
      
      // Check content type before parsing
      const contentType = customerResponse.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        // If not JSON, get the text to see what's actually returned
        const responseText = await customerResponse.text();
        console.error('Expected JSON but got:', responseText);
        throw new Error('Server returned invalid response format. Please check server logs.');
      }
      
      if (!customerResponse.ok) {
        if (customerResponse.status === 404) {
          throw new Error('Customer not found. Please check the ID and try again.');
        }
        const errorData = await customerResponse.json();
        throw new Error(errorData.message || 'Failed to fetch customer data');
      }
      
      const customerData = await customerResponse.json();
      setCustomerData(customerData);
      
      // Step 2: Send customer data to ML model for churn prediction
      const predictionResponse = await fetch('/api/predict/churn', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerId: customerData.id,
          customerData: {
            tenure: customerData.tenure,
            monthlyCharges: customerData.monthlyCharges,
            totalCharges: customerData.totalCharges,
            contractType: customerData.contractType,
            paymentMethod: customerData.paymentMethod,
            internetService: customerData.internetService,
            streamingServices: customerData.streamingServices || 0,
            supportTickets: customerData.supportTickets || 0,
          }
        })
      });
      
      // Check content type for prediction response too
      const predictionContentType = predictionResponse.headers.get('content-type');
      if (!predictionContentType || !predictionContentType.includes('application/json')) {
        const responseText = await predictionResponse.text();
        console.error('Expected JSON but got:', responseText);
        throw new Error('Prediction service returned invalid response format.');
      }
      
      if (!predictionResponse.ok) {
        const errorData = await predictionResponse.json();
        throw new Error(errorData.message || 'Failed to generate prediction');
      }
      
      const predictionData = await predictionResponse.json();
      
      // Step 3: Process and format the prediction results
      const formattedPrediction = {
        churnProbability: predictionData.churn_probability,
        riskLevel: getRiskLevel(predictionData.churn_probability),
        confidenceScore: predictionData.confidence_score,
        keyFactors: predictionData.feature_importance || [],
        recommendations: generateRecommendations(predictionData, customerData)
      };
      
      setPrediction(formattedPrediction);
      
    } catch (err) {
      console.error('Prediction Error:', err);
      setError(err.message || 'Failed to fetch prediction. Please try again.');
      setCustomerData(null);
      setPrediction(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to determine risk level based on probability
  const getRiskLevel = (probability) => {
    if (probability >= 0.7) return 'High';
    if (probability >= 0.4) return 'Medium';
    return 'Low';
  };

  // Generate personalized recommendations based on prediction and customer data
  const generateRecommendations = (predictionData, customerData) => {
    const recommendations = [];
    const probability = predictionData.churn_probability;
    
    // High-risk customers (>70% churn probability)
    if (probability >= 0.7) {
      recommendations.push('🎯 Immediate intervention required - schedule urgent retention call');
      
      if (customerData.contractType === 'Month-to-month') {
        recommendations.push('📋 Offer annual contract with significant discount');
      }
      
      if (customerData.monthlyCharges > 80) {
        recommendations.push('💰 Provide loyalty discount or plan downgrade options');
      }
      
      if (customerData.supportTickets > 2) {
        recommendations.push('🛠️ Prioritize technical issue resolution');
      }
      
      recommendations.push('🎁 Offer premium perks or exclusive benefits');
    }
    
    // Medium-risk customers (40-70% churn probability)
    else if (probability >= 0.4) {
      recommendations.push('📞 Proactive outreach with satisfaction survey');
      
      if (customerData.tenure < 12) {
        recommendations.push('🌟 Implement new customer onboarding program');
      }
      
      recommendations.push('💡 Present upgrade options with added value');
      recommendations.push('📈 Monitor usage patterns for early warning signs');
    }
    
    // Low-risk customers (<40% churn probability)
    else {
      recommendations.push('✅ Customer is stable - maintain current service level');
      recommendations.push('🚀 Explore upselling opportunities');
      recommendations.push('⭐ Consider for referral program');
    }
    
    return recommendations;
  };

  const resetPrediction = () => {
    setCustomerId('');
    setPrediction(null);
    setCustomerData(null);
    setError('');
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'High': return 'text-red-400';
      case 'Medium': return 'text-yellow-400';
      case 'Low': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const getRiskBadgeColor = (riskLevel) => {
    switch (riskLevel) {
      case 'High': return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'Medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'Low': return 'bg-green-500/20 text-green-300 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Brain className="w-8 h-8 text-cyan-400" />
            <h1 className="text-4xl font-bold text-white">Churn Prediction</h1>
          </div>
          <p className="text-gray-400">AI-powered customer churn risk assessment and retention strategies</p>
        </div>

        {/* Prediction Input */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-8 mb-8">
          <h2 className="text-2xl font-semibold text-white mb-6">Customer Risk Analysis</h2>
          
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Customer ID
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  placeholder="Enter customer ID (e.g., CUST001)"
                  className="w-full pl-12 pr-4 py-3 bg-gray-700/50 border border-gray-600/50 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && handlePrediction()}
                />
              </div>
              {error && (
                <p className="text-red-400 text-sm mt-2">{error}</p>
              )}
            </div>
            <button
              onClick={handlePrediction}
              disabled={!customerId.trim() || isLoading}
              className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5" />
                  Predict Churn
                </>
              )}
            </button>
            {prediction && (
              <button
                onClick={resetPrediction}
                className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-xl transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Prediction Results */}
        {prediction && customerData && (
          <div className="space-y-8 animate-fadeIn">
            {/* Customer Info & Risk Score */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Customer Details */}
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-400" />
                  Customer Profile
                </h3>
                <div className="space-y-3">
                  <div>
                    <div className="text-sm text-gray-400">Name</div>
                    <div className="text-white font-medium">{customerData.name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Email</div>
                    <div className="text-white font-medium">{customerData.email}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Plan</div>
                    <div className="text-white font-medium">{customerData.plan}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Tenure</div>
                    <div className="text-white font-medium">{customerData.tenure} months</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Monthly Charges</div>
                    <div className="text-white font-medium">${customerData.monthlyCharges}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Contract Type</div>
                    <div className="text-white font-medium">{customerData.contractType}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Payment Method</div>
                    <div className="text-white font-medium">{customerData.paymentMethod}</div>
                  </div>
                </div>
              </div>

              {/* Risk Score */}
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-400" />
                  Churn Risk Score
                </h3>
                <div className="text-center">
                  <div className={`text-6xl font-bold mb-4 ${getRiskColor(prediction.riskLevel)}`}>
                    {Math.round(prediction.churnProbability * 100)}%
                  </div>
                  <div className={`inline-block px-6 py-3 rounded-full text-lg font-medium border ${getRiskBadgeColor(prediction.riskLevel)}`}>
                    {prediction.riskLevel} Risk
                  </div>
                  <div className="text-gray-400 text-sm mt-4 flex items-center justify-center gap-2">
                    <Target className="w-4 h-4" />
                    Model Confidence: {Math.round(prediction.confidenceScore * 100)}%
                  </div>
                </div>
              </div>

              {/* Key Factors */}
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                  Risk Factors
                </h3>
                <div className="space-y-4">
                  {prediction.keyFactors.map((factor, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">{factor.factor}</span>
                        <span className="text-gray-400 font-medium">{Math.round(factor.impact * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-red-500 to-orange-500 h-2 rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${factor.impact * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-400" />
                AI-Generated Retention Strategies
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prediction.recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start gap-3 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl hover:bg-blue-500/15 transition-colors">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">
                      {index + 1}
                    </div>
                    <div className="text-gray-300">{rec}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center">
              <button className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl transition-all duration-200 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Apply Retention Strategy
              </button>
              <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl transition-all duration-200 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Flag for Review
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!prediction && !isLoading && (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-12 text-center">
            <Brain className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Ready for Analysis</h3>
            <p className="text-gray-400 mb-6">Enter a customer ID above to generate churn predictions and retention strategies</p>
            
            {/* Sample Customer IDs for testing */}
            <div className="max-w-md mx-auto">
              <p className="text-sm text-gray-500 mb-3">Sample Customer IDs for testing:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {['CUST001', 'CUST002', 'CUST003', 'CUST004'].map((id) => (
                  <button
                    key={id}
                    onClick={() => setCustomerId(id)}
                    className="px-3 py-1 bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 text-xs rounded-lg transition-colors"
                  >
                    {id}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-12 text-center">
            <div className="space-y-4">
              <div className="w-16 h-16 border-4 border-gray-600 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-white">Processing Customer Analysis</h3>
                <div className="max-w-md mx-auto space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Fetching customer data...</span>
                    <span className="text-green-400">✓</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Running ML prediction...</span>
                    <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Generating strategies...</span>
                    <span className="text-gray-500">⏳</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

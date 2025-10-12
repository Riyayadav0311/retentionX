// src/pages/Prediction.jsx
import React, { useState } from 'react';
import { Brain, User, AlertTriangle, TrendingUp, Target, Shield } from 'lucide-react';
import Footer from "../components/Footer";

export default function Prediction() {
  const [customerId, setCustomerId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [customerData, setCustomerData] = useState(null);
  const [error, setError] = useState('');

  const handlePrediction = async () => {
    if (!customerId.trim()) {
      setError('Please enter a customer ID');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      // Step 1: Fetch customer data from database
      const customerResponse = await fetch(`http://127.0.0.1:5000/api/customers/${customerId}`);
      
      if (!customerResponse.ok) {
        if (customerResponse.status === 404) {
          throw new Error('Customer not found. Please check the ID and try again.');
        }
        const errorData = await customerResponse.json();
        throw new Error(errorData.message || 'Failed to fetch customer data');
      }

      const fetchedCustomerData = await customerResponse.json();
      setCustomerData(fetchedCustomerData);

      // Step 2: Send customer ID to ML model for churn prediction (FIXED)
      const predictionResponse = await fetch("http://127.0.0.1:5000/api/predict/churn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId: customerId }) // FIXED: Send customerId instead of entire customer data
      });

      if (!predictionResponse.ok) {
        const errorData = await predictionResponse.json();
        throw new Error(errorData.error || 'Failed to generate prediction');
      }

      const predictionData = await predictionResponse.json();

      // Step 3: Format the prediction results (FIXED)
      const formattedPrediction = {
        churnProbability: predictionData.churn_probability, // FIXED: Match backend response
        riskLevel: predictionData.risk_level, // FIXED: Match backend response
        confidenceScore: predictionData.confidence_score, // FIXED: Match backend response
        keyFactors: predictionData.feature_importance || [], // FIXED: Match backend response
        recommendations: generateRecommendations(predictionData, fetchedCustomerData)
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

  // Generate personalized recommendations based on prediction and customer data
  const generateRecommendations = (predictionData, customerData) => {
    const recommendations = [];
    const probability = predictionData.churn_probability; // FIXED: Match backend response

    // High-risk customers (>70% churn probability)
    if (probability >= 0.7) {
      recommendations.push('🎯 Immediate intervention required - schedule urgent retention call');
      if (customerData.contract === 'Month-to-month') {
        recommendations.push('📋 Offer annual contract with significant discount');
      }
      if (customerData.monthlyCharges > 80) {
        recommendations.push('💰 Provide loyalty discount or plan downgrade options');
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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const formatTenure = (months) => {
    if (months >= 12) {
      const years = Math.floor(months / 12);
      const remainingMonths = months % 12;
      if (remainingMonths === 0) {
        return `${years} year${years > 1 ? 's' : ''}`;
      }
      return `${years}y ${remainingMonths}m`;
    }
    return `${months} month${months !== 1 ? 's' : ''}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Customer Risk Analysis</h1>
          <p className="text-gray-400">AI-powered customer churn risk assessment and retention strategies</p>
        </div>

        {/* Input Section */}
        <div className="mb-8">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Customer ID
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value.toUpperCase())}
                  placeholder="Enter customer ID (e.g., C005)"
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-600/50 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && handlePrediction()}
                />
              </div>
            </div>
            <button
              onClick={handlePrediction}
              disabled={isLoading || !customerId.trim()}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-xl font-medium transition-colors min-w-[140px] justify-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Brain className="w-5 h-5" />
                  Predict Churn
                </>
              )}
            </button>
            <button
              onClick={resetPrediction}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-colors"
            >
              Reset
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <span className="text-red-300">{error}</span>
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        {customerData && prediction && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Customer Profile */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <User className="w-6 h-6 text-blue-400" />
                <h2 className="text-xl font-semibold text-white">Customer Profile</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-400 mb-1">Name</div>
                  <div className="text-white font-medium">{customerData.customerName}</div>
                </div>
                
                <div>
                  <div className="text-sm text-gray-400 mb-1">Email</div>
                  <div className="text-white font-medium">{customerData.contact}</div>
                </div>
                
                <div>
                  <div className="text-sm text-gray-400 mb-1">Plan</div>
                  <div className="text-white font-medium">{customerData.internetService || 'Basic'}</div>
                </div>
                
                <div>
                  <div className="text-sm text-gray-400 mb-1">Tenure</div>
                  <div className="text-white font-medium">{formatTenure(customerData.tenure)}</div>
                </div>
                
                <div>
                  <div className="text-sm text-gray-400 mb-1">Monthly Charges</div>
                  <div className="text-white font-medium">{formatCurrency(customerData.monthlyCharges)}</div>
                </div>
                
                <div>
                  <div className="text-sm text-gray-400 mb-1">Contract Type</div>
                  <div className="text-white font-medium">{customerData.contract}</div>
                </div>
                
                <div>
                  <div className="text-sm text-gray-400 mb-1">Payment Method</div>
                  <div className="text-white font-medium">{customerData.paymentMethod}</div>
                </div>
              </div>
            </div>

            {/* Churn Risk Score */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <AlertTriangle className="w-6 h-6 text-orange-400" />
                <h2 className="text-xl font-semibold text-white">Churn Risk Score</h2>
              </div>
              
              <div className="text-center">
                <div className={`text-6xl font-bold mb-4 ${getRiskColor(prediction.riskLevel)}`}>
                  {Math.round(prediction.churnProbability * 100)}%
                </div>
                
                <div className={`inline-flex px-4 py-2 rounded-full border font-medium mb-6 ${getRiskBadgeColor(prediction.riskLevel)}`}>
                  {prediction.riskLevel} Risk
                </div>
                
                <div className="flex items-center justify-center gap-2 text-gray-400">
                  <Shield className="w-4 h-4" />
                  <span className="text-sm">Model Confidence: {Math.round(prediction.confidenceScore * 100)}%</span>
                </div>
              </div>
            </div>

            {/* Risk Factors */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <TrendingUp className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-semibold text-white">Risk Factors</h2>
              </div>
              
              <div className="space-y-4">
                {prediction.keyFactors && prediction.keyFactors.length > 0 ? (
                  prediction.keyFactors.map((factor, index) => (
                    <div key={index} className="bg-gray-700/30 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium text-sm">{factor.factor}</span>
                        <span className="text-gray-400 text-xs">{Math.round(factor.impact * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-600/50 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${factor.impact * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Target className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">
                      Risk factors will be displayed here after prediction
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Recommendations Section */}
        {prediction && prediction.recommendations && (
          <div className="mt-8">
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <Brain className="w-6 h-6 text-green-400" />
                <h2 className="text-xl font-semibold text-white">Retention Strategies</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prediction.recommendations.map((recommendation, index) => (
                  <div key={index} className="bg-gray-700/30 rounded-lg p-4">
                    <p className="text-gray-300 text-sm">{recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Sample Customer IDs for testing */}
        {!customerData && !isLoading && (
          <div className="mt-8 bg-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Sample Customer IDs for testing:</h3>
            <div className="flex flex-wrap gap-3">
              {['C005', 'C001', 'C003', 'C002'].map((id) => (
                <button
                  key={id}
                  onClick={() => setCustomerId(id)}
                  className="px-4 py-2 bg-gray-700/50 hover:bg-gray-600/50 text-blue-300 rounded-lg text-sm font-mono transition-colors"
                >
                  {id}
                </button>
              ))}
            </div>
            <p className="text-gray-400 text-sm mt-3">
              Click on any sample ID above to test the prediction system
            </p>
          </div>
        )}

        {/* Help Section */}
        {!customerData && !isLoading && !error && (
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 text-gray-400 text-sm">
              <Brain className="w-4 h-4" />
              <span>Enter a customer ID above to generate churn predictions and retention strategies</span>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

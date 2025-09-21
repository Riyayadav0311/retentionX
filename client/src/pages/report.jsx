
import React, { useState, useEffect } from 'react';
import { Download, FileText, Users, TrendingUp, AlertTriangle, Calendar, BarChart3 } from 'lucide-react';

export default function Reports() {
  const [isExporting, setIsExporting] = useState(false);
  const [exportStats, setExportStats] = useState(null);
  const [recentPredictions, setRecentPredictions] = useState([]);
  const [error, setError] = useState('');

  // Fetch export statistics and recent predictions on component mount
  useEffect(() => {
    fetchExportStats();
    fetchRecentPredictions();
  }, []);

  const fetchExportStats = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/predictions/export-stats');
      if (response.ok) {
        const data = await response.json();
        setExportStats(data);
      }
    } catch (error) {
      console.error('Error fetching export stats:', error);
    }
  };

  const fetchRecentPredictions = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/predictions/recent?limit=5');
      if (response.ok) {
        const data = await response.json();
        setRecentPredictions(data);
      }
    } catch (error) {
      console.error('Error fetching recent predictions:', error);
    }
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    setError('');

    try {
      const response = await fetch('http://127.0.0.1:5000/api/predictions/export-csv');
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to export data');
      }

      // Get the blob and create download link
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      // Extract filename from response headers or create default
      const contentDisposition = response.headers.get('content-disposition');
      let filename = 'churn_predictions_report.csv';
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename=(.+)/);
        if (filenameMatch) {
          filename = filenameMatch[1].replace(/"/g, '');
        }
      }

      // Create and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Export error:', error);
      setError(error.message || 'Failed to export data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'High': return 'text-red-400 bg-red-500/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'Low': return 'text-green-400 bg-green-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            📑 Retention Reports
          </h1>
          <p className="text-gray-400">
            Export and analyze customer churn prediction results
          </p>
        </div>

        {/* Export Statistics Cards */}
        {exportStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-6 h-6 text-blue-400" />
                <span className="text-gray-400 text-sm">Total Predictions</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {exportStats.total_predictions}
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <AlertTriangle className="w-6 h-6 text-red-400" />
                <span className="text-gray-400 text-sm">High Risk</span>
              </div>
              <div className="text-2xl font-bold text-red-400">
                {exportStats.high_risk_count}
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-6 h-6 text-green-400" />
                <span className="text-gray-400 text-sm">Avg Churn Rate</span>
              </div>
              <div className="text-2xl font-bold text-green-400">
                {(exportStats.avg_churn_probability * 100).toFixed(1)}%
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-6 h-6 text-purple-400" />
                <span className="text-gray-400 text-sm">Last Updated</span>
              </div>
              <div className="text-sm font-medium text-white">
                {exportStats.last_prediction ? formatDate(exportStats.last_prediction) : 'N/A'}
              </div>
            </div>
          </div>
        )}

        {/* Export Section */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">Export Data</h2>
          </div>
          
          <p className="text-gray-400 mb-6">
            Download all retention prediction results as a CSV file for further analysis. 
            The export includes customer details, churn probabilities, risk levels, and prediction timestamps.
          </p>

          {error && (
            <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <span className="text-red-300">{error}</span>
              </div>
            </div>
          )}

          <button
            onClick={handleExportCSV}
            disabled={isExporting || !exportStats?.total_predictions}
            className={`flex items-center gap-3 px-8 py-4 rounded-xl font-medium transition-all ${
              isExporting || !exportStats?.total_predictions
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg transform hover:scale-105'
            }`}
          >
            {isExporting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating Export...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Export CSV Report ({exportStats?.total_predictions || 0} records)
              </>
            )}
          </button>
        </div>

        {/* Recent Predictions Preview */}
        {recentPredictions.length > 0 && (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <FileText className="w-6 h-6 text-green-400" />
              <h2 className="text-xl font-semibold text-white">Recent Predictions Preview</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-400">Customer</th>
                    <th className="text-left py-3 px-4 text-gray-400">Churn Risk</th>
                    <th className="text-left py-3 px-4 text-gray-400">Risk Level</th>
                    <th className="text-left py-3 px-4 text-gray-400">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPredictions.map((prediction) => (
                    <tr key={prediction.id} className="border-b border-gray-700/50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="text-white font-medium">{prediction.customerName}</div>
                          <div className="text-gray-400 text-xs">{prediction.customerId}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-white font-mono">
                        {(prediction.churn * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(prediction.riskLevel)}`}>
                          {prediction.riskLevel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-400">
                        {formatDate(prediction.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


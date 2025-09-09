import React from "react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-8 mt-10">
      <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Company Info */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">Telecom Churn Portal</h2>
          <p className="text-sm">
            Empowering telecom companies with AI-driven insights to predict customer churn and improve retention strategies.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">Quick Links</h2>
          <ul className="space-y-2">
            <li><a href="/dashboard" className="hover:text-white transition">Dashboard</a></li>
            <li><a href="/report" className="hover:text-white transition">Reports</a></li>
            <li><a href="/customers" className="hover:text-white transition">Customer Data</a></li>
            <li><a href="/prediction" className="hover:text-white transition">Prediction</a></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">Contact Us</h2>
          <p className="text-sm">📞 +91 98765 43210</p>
          <p className="text-sm">✉️ support@TelecomAnalytics.com</p>
          <p className="text-sm">🏢 Mumbai, India</p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="mt-8 border-t border-gray-700 pt-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} TelecomAnalytics. All Rights Reserved.
      </div>
    </footer>
  );
}

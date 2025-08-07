import React, { useState, useEffect } from "react";
import Register from "./Register";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import bgImg from "../images/tech-2.jpg";
import AOS from "aos";
import "aos/dist/aos.css";
import { Route, Signal, Wifi, BarChart3, Shield, Users } from "lucide-react";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" or "error"
  const navigate = useNavigate();

  // ✅ useEffect is now correctly placed INSIDE the component
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
    });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://127.0.0.1:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Login successful!");
        setMessageType("success");
        localStorage.setItem("token", data.token);
        setTimeout(() => {
          navigate("/dashboard");
        }, 1000); // Optional 1s delay to show message
      } else {
        setMessage(data.message || "Login failed");
        setMessageType("error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 pointer-events-none">
        <Signal className="absolute top-20 left-20 text-blue-400/20 w-8 h-8 animate-bounce delay-1000" />
        <Wifi className="absolute top-40 right-32 text-indigo-400/20 w-6 h-6 animate-bounce delay-2000" />
        <BarChart3 className="absolute bottom-32 left-32 text-cyan-400/20 w-7 h-7 animate-bounce delay-3000" />
        <Users className="absolute bottom-20 right-20 text-blue-400/20 w-8 h-8 animate-bounce delay-500" />
      </div>

      <div className="relative z-10 min-h-screen flex">
        {/* Left Side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center items-start p-16" data-aos="fade-right">
          <div className="max-w-lg">
            {/* Company Logo Area */}
            <div className="flex items-center mb-8">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mr-4">
                <Signal className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">TelecomAnalytics</h1>
                <p className="text-blue-300 text-sm">Churn Prediction Portal</p>
              </div>
            </div>

            <h2 className="text-4xl font-bold text-white mb-6 leading-tight">
              Advanced Customer<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                Analytics Platform
              </span>
            </h2>
            
            <p className="text-blue-200 text-lg mb-8 leading-relaxed">
              Use machine learning to predict customer churn, 
              optimize retention strategies, and drive business growth.
            </p>

            {/* Feature Highlights */}
            <div className="space-y-4">
              <div className="flex items-center text-blue-200">
                <BarChart3 className="w-5 h-5 text-blue-400 mr-3" />
                <span>Real-time churn prediction</span>
              </div>
              <div className="flex items-center text-blue-200">
                <Shield className="w-5 h-5 text-blue-400 mr-3" />
                <span>Secure and private data handling</span>
              </div>
              <div className="flex items-center text-blue-200">
                <Users className="w-5 h-5 text-blue-400 mr-3" />
                <span>Easy-to-use customer insights dashboard</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="flex-1 lg:w-1/2 flex items-center justify-center p-8">
          <div 
            className="w-full max-w-md"
            data-aos="fade-left"
            data-aos-delay="200"
          >
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center justify-center mb-8">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mr-3">
                <Signal className="w-7 h-7 text-white" />
              </div>
              <div className="text-center">
                <h1 className="text-xl font-bold text-white">TelecomAnalytics</h1>
                <p className="text-blue-300 text-xs">Churn Prediction Portal</p>
              </div>
            </div>

            {/* Login Card */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 p-8 rounded-2xl shadow-2xl">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-semibold text-white mb-2">
                  Welcome Back
                </h3>
                <p className="text-blue-300 text-sm">
                  Sign in to access your analytics dashboard
                </p>
              </div>

              {message && (
                <div
                  className={`text-sm text-center py-3 px-4 mb-6 rounded-lg border ${
                    messageType === "success"
                      ? "bg-green-500/10 border-green-500/30 text-green-300"
                      : "bg-red-500/10 border-red-500/30 text-red-300"
                  }`}
                  data-aos="fade-in"
                >
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div data-aos="fade-up" data-aos-delay="400">
                  <label className="block text-sm font-medium text-blue-200 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your corporate email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 placeholder-blue-300/50 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                    required
                  />
                </div>

                <div data-aos="fade-up" data-aos-delay="500">
                  <label className="block text-sm font-medium text-blue-200 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/20 placeholder-blue-300/50 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
                  data-aos="fade-up"
                  data-aos-delay="600"
                >
                  Access Dashboard
                </button>

                <div className="text-center pt-4" data-aos="fade-up" data-aos-delay="700">
                  <Link 
                    to="/register" 
                    className="text-blue-300 hover:text-blue-200 text-sm transition-colors duration-200 hover:underline"
                  >
                    New to the platform? Request Access
                  </Link>
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="text-center mt-6 text-blue-400/60 text-xs">
              <p>© 2024 TelecomAnalytics. Enterprise Analytics Platform.</p>
              <p>Secure • Compliant • Scalable</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
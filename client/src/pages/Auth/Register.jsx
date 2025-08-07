import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import bgImg from "../images/tech-2.jpg";
import AOS from "aos";
import "aos/dist/aos.css";
import { Signal, Wifi, BarChart3, Shield, Users, UserPlus, Building, Mail, Lock } from "lucide-react";

const Register = () => {
  const [form, setForm] = useState({ 
    name: "", 
    email: "", 
    password: "", 
    confirmPassword: "" 
  });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" or "error"
  const navigate = useNavigate();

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
    
    // Password confirmation check
    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match");
      setMessageType("error");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Registration successful! Please login to continue.");
        setMessageType("success");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setMessage(data.message || "Registration failed");
        setMessageType("error");
      }
    } catch (err) {
      console.error(err);
      setMessage("An error occurred during registration");
      setMessageType("error");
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
        <UserPlus className="absolute top-1/3 right-16 text-cyan-400/20 w-6 h-6 animate-bounce delay-1500" />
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
              Join Our<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                Analytics Revolution
              </span>
            </h2>
            
            <p className="text-blue-200 text-lg mb-8 leading-relaxed">
              Get easy access to customer analytics and churn predictions 
              built for telecom services. Use simple tools to understand which customers may leave and how to retain them.
            </p>

            {/* Feature Highlights */}
            <div className="space-y-4">
              <div className="flex items-center text-blue-200">
                <BarChart3 className="w-5 h-5 text-blue-400 mr-3" />
                <span>See churn risk predictions instantly</span>
              </div>
              <div className="flex items-center text-blue-200">
                <Shield className="w-5 h-5 text-blue-400 mr-3" />
                <span>Secure login for admin and analysts</span>
              </div>
              <div className="flex items-center text-blue-200">
                <Users className="w-5 h-5 text-blue-400 mr-3" />
                <span>Track recent high-risk customers</span>
              </div>
              <div className="flex items-center text-blue-200">
                <Building className="w-5 h-5 text-blue-400 mr-3" />
                <span>Retention tips based on key customer data</span>
              </div>
            </div>

            <div className="mt-8 p-4 bg-blue-500/10 border border-blue-400/30 rounded-lg">
              <p className="text-blue-200 text-sm">
                <strong className="text-blue-300">Enterprise Trial:</strong> Get 30 days of full platform access with your registration.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Register Form */}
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

            {/* Register Card */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 p-8 rounded-2xl shadow-2xl">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserPlus className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-semibold text-white mb-2">
                  Request Platform Access
                </h3>
                <p className="text-blue-300 text-sm">
                  Join thousands of telecom professionals using our analytics platform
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

              <form onSubmit={handleSubmit} className="space-y-5">
                <div data-aos="fade-up" data-aos-delay="400">
                  <label className="block text-sm font-medium text-blue-200 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 w-5 h-5 text-blue-400" />
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/20 placeholder-blue-300/50 text-white px-4 py-3 pl-12 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>
                </div>

                <div data-aos="fade-up" data-aos-delay="500">
                  <label className="block text-sm font-medium text-blue-200 mb-2">
                    Corporate Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-blue-400" />
                    <input
                      type="email"
                      name="email"
                      placeholder="your.name@company.com"
                      value={form.email}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/20 placeholder-blue-300/50 text-white px-4 py-3 pl-12 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>
                </div>

                <div data-aos="fade-up" data-aos-delay="600">
                  <label className="block text-sm font-medium text-blue-200 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-blue-400" />
                    <input
                      type="password"
                      name="password"
                      placeholder="Create a secure password"
                      value={form.password}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/20 placeholder-blue-300/50 text-white px-4 py-3 pl-12 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                      required
                      minLength="6"
                    />
                  </div>
                </div>

                <div data-aos="fade-up" data-aos-delay="700">
                  <label className="block text-sm font-medium text-blue-200 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-blue-400" />
                    <input
                      type="password"
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/20 placeholder-blue-300/50 text-white px-4 py-3 pl-12 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
                  data-aos="fade-up"
                  data-aos-delay="800"
                >
                  Create Enterprise Account
                </button>

                <div className="text-center pt-4" data-aos="fade-up" data-aos-delay="900">
                  <p className="text-blue-300 text-xs mb-3">
                    By registering, you agree to our Terms of Service and Privacy Policy
                  </p>
                  <Link 
                    to="/login" 
                    className="text-blue-300 hover:text-blue-200 text-sm transition-colors duration-200 hover:underline"
                  >
                    Already have an account? Sign In
                  </Link>
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="text-center mt-6 text-blue-400/60 text-xs">
              <p>© 2024 TelecomAnalytics. Enterprise Analytics Platform.</p>
             
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
import React, { useState } from "react";

const Login = () => {
    const[email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const [message,setMessage]=useState("");
    const hdemail="admin@gmail.com";
    const hdpassword="12345";
    const handleLogin=()=>{
        if(email===hdemail && password===hdpassword){
            setMessage("Login successful!");
        }else{
            setMessage("Invalid email or password.");
        }
    }
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-cyan-500 to-blue-500">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-2xl">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">Log In</h1>
        <div className="mb-6">
          <label className="block mb-2 text-gray-700 font-medium">Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={email}
            onChange={(e)=> setEmail(e.target.value)}
          />
        </div>
        <div className="mb-6">
          <label className="block mb-2 text-gray-700 font-medium">Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button onClick={handleLogin} className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold transition duration-300">
          Log In
        </button>
        {message &&(
            <div className={`mt-4 text-center font-medium ${
                message.includes("successful")?"text-green-600":"text-red-600"
            }`}
            >{message}
            </div>
        )}
      </div>
    </div>
  );
};

export default Login;

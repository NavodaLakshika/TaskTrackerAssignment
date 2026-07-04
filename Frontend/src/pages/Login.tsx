import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import GeometricBackground from '../components/GeometricBackground';
import AlertModal from '../components/AlertModal';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post('/auth/login', { username, password });
      login(response.data.token, { id: response.data.userId, username: response.data.username, role: response.data.role });
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <motion.div 
      initial={{ rotateY: -90, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      exit={{ rotateY: 90, opacity: 0 }}
      transition={{ duration: 0.6, type: "spring", bounce: 0 }}
      style={{ transformOrigin: "center", perspective: "1500px" }}
      className="absolute inset-0 w-full flex min-h-screen"
    >
      {/* Left Panel - Purple Background with Pattern */}
      <div className="hidden md:flex md:w-1/2 relative bg-[#6a35c9]">
        <GeometricBackground />
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full md:w-1/2 bg-[#f4f4f4] flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-light text-[#8b65ba] mb-12">Login</h2>
          
          <AlertModal 
            isOpen={!!error}
            type="error"
            title="Error"
            message={error}
            onClose={() => setError('')}
            theme="light"
            accentColor="#6a35c9"
          />
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="relative group">
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Username</label>
              <input
                type="text"
                className="w-full bg-transparent border-b-2 border-gray-300 focus:border-[#6a35c9] outline-none py-1 text-gray-800 transition-colors"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            
            <div className="relative group">
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full bg-transparent border-b-2 border-gray-300 focus:border-[#6a35c9] outline-none py-1 pr-8 text-gray-800 transition-colors"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-0 bottom-1.5 text-gray-400 hover:text-[#6a35c9] transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            
            <div className="flex items-center gap-6 pt-6">
              <button 
                type="submit" 
                className="px-8 py-2 bg-[#6a35c9] text-white font-bold text-sm tracking-wide rounded-sm shadow-md hover:bg-[#5a2ca8] transition-colors"
              >
                LOG IN
              </button>
              <Link 
                to="/register" 
                className="text-sm font-bold text-[#6a35c9] tracking-wide hover:text-[#5a2ca8] transition-colors"
              >
                SIGN UP
              </Link>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
};

export default Login;

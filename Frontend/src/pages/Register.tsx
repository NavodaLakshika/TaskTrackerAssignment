import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import GeometricBackground from '../components/GeometricBackground';
import AlertModal from '../components/AlertModal';

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('User');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', { username, password, role });
      setSuccess('Registration successful. You can now login.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleCloseModal = () => {
    if (success) {
      setSuccess('');
      navigate('/login');
    } else {
      setError('');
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
      {/* Left Panel - Sign Up Form */}
      <div className="w-full md:w-1/2 bg-[#333333] flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-light text-[#00bfff] mb-12">Sign Up</h2>
          
          <AlertModal 
            isOpen={!!error || !!success}
            type={error ? "error" : "success"}
            title={error ? "Error" : "Success"}
            message={error || success}
            onClose={handleCloseModal}
            theme="dark"
            accentColor="#00bfff"
          />
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="relative group">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Username</label>
              <input
                type="text"
                className="w-full bg-transparent border-b border-gray-600 focus:border-[#00bfff] outline-none py-1 text-white transition-colors"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            
            <div className="relative group">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full bg-transparent border-b border-gray-600 focus:border-[#00bfff] outline-none py-1 pr-8 text-white transition-colors"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-0 bottom-1.5 text-gray-500 hover:text-[#00bfff] transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            
            <div className="relative group">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Role</label>
              <select
                className="w-full bg-transparent border-b border-gray-600 focus:border-[#00bfff] outline-none py-1 text-white transition-colors [&>option]:bg-[#333333]"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="User">User</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2 pt-2">
              <input type="checkbox" id="terms" required className="w-4 h-4 rounded border-gray-600 text-[#00bfff] focus:ring-[#00bfff] bg-transparent" />
              <label htmlFor="terms" className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">
                I agree to the <span className="text-[#00bfff]">Terms of Service</span> and <span className="text-[#00bfff]">Privacy Policy</span>
              </label>
            </div>
            
            <div className="flex items-center gap-6 pt-4">
              <button 
                type="submit" 
                className="px-8 py-2 bg-[#00bfff] text-white font-bold text-sm tracking-wide rounded-sm shadow-md hover:bg-[#0099cc] transition-colors"
              >
                SIGN UP
              </button>
              <Link 
                to="/login" 
                className="text-sm font-bold text-[#00bfff] tracking-wide hover:text-[#0099cc] transition-colors"
              >
                LOG IN
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Right Panel - Blue Background with Pattern */}
      <div className="hidden md:flex md:w-1/2 relative bg-[#00bfff]">
        <GeometricBackground />
      </div>
    </motion.div>
  );
};

export default Register;

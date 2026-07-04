import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Printer } from 'lucide-react';
import { motion } from 'framer-motion';

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  dueDate: string;
  ownerUsername: string;
}

const Report = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role !== 'Admin') {
      setError('You are not authorized to view this page.');
      setLoading(false);
      return;
    }

    const fetchTasks = async () => {
      try {
        const response = await api.get('/task?page=1&pageSize=1000');
        setTasks(response.data.items || []);
        setLoading(false);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load report data.');
        setLoading(false);
      }
    };
    fetchTasks();
  }, [user]);

  const handlePrint = () => {
    window.print();
  };

  if (error) {
    return <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8 text-center text-red-500 font-bold tracking-widest uppercase">{error}</div>;
  }

  if (loading) {
    return <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8 text-center text-[#00bfff] font-bold tracking-widest uppercase">Loading document...</div>;
  }

  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen bg-[#e5e7eb] flex flex-col items-center py-10 px-4 print:bg-white print:p-0">
      
      {/* Controls (Hidden on Print) */}
      <div className="w-full max-w-[850px] flex justify-between items-center mb-6 print:hidden">
        <Link to="/" className="text-sm font-bold uppercase tracking-widest text-gray-500 hover:text-[#00bfff] transition-colors flex items-center gap-2">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <button 
          onClick={handlePrint}
          className="flex items-center gap-2 bg-[#00bfff] text-white px-4 py-2 rounded shadow-md font-bold text-xs uppercase tracking-widest hover:bg-[#0099cc] transition-colors"
        >
          <Printer size={16} /> Print Report
        </button>
      </div>

      {/* The Document */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-[850px] min-h-[1100px] bg-white shadow-2xl border-l-[24px] border-[#3b82f6] relative p-12 md:p-20 print:shadow-none print:border-l-[16px]"
      >
        
        {/* Document Header */}
        <div className="flex justify-between items-start mb-24">
          <h2 className="text-xl font-black tracking-tighter text-gray-800">NAVODA PRODUCTIVITY</h2>
          <p className="text-sm text-gray-500 font-medium text-right max-w-[200px]">
            Official Task Management System Generated Document
          </p>
        </div>

        {/* Document Title */}
        <div className="mb-24">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 uppercase tracking-tight">System Performance Report</h1>
          <div className="w-16 h-1.5 bg-[#3b82f6] mb-6"></div>
          
          <div className="text-sm text-gray-600 font-medium space-y-2">
            <p className="flex w-64 justify-between"><span>Prepared by:</span> <span className="font-bold text-gray-900">System Administrator</span></p>
            <p className="flex w-64 justify-between"><span>Date Generated:</span> <span className="font-bold text-gray-900">{currentDate}</span></p>
          </div>
        </div>

        {/* Document Body */}
        <div className="mb-12">
          <p className="text-gray-600 leading-relaxed mb-6">
            This document contains a comprehensive list of all active and completed tasks within the system as of the generation date.
          </p>
          
          <table className="w-full text-left border-collapse border border-gray-200">
            <thead>
              <tr className="bg-gray-100 text-[10px] uppercase tracking-widest font-bold text-gray-600">
                <th className="p-3 border-b border-r border-gray-200">Task Title</th>
                <th className="p-3 border-b border-r border-gray-200">Description</th>
                <th className="p-3 border-b border-r border-gray-200">Assigned To</th>
                <th className="p-3 border-b border-r border-gray-200">Due Date</th>
                <th className="p-3 border-b border-gray-200">Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task, idx) => (
                <tr key={task.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="p-3 border-b border-r border-gray-200 text-sm font-medium text-gray-900">{task.title}</td>
                  <td className="p-3 border-b border-r border-gray-200 text-xs text-gray-600 max-w-[200px] truncate">{task.description}</td>
                  <td className="p-3 border-b border-r border-gray-200 text-sm text-gray-700">{task.ownerUsername}</td>
                  <td className="p-3 border-b border-r border-gray-200 text-sm text-gray-700 whitespace-nowrap">{new Date(task.dueDate).toLocaleDateString()}</td>
                  <td className="p-3 border-b border-gray-200 text-xs font-bold uppercase tracking-widest text-[#3b82f6]">{task.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {tasks.length === 0 && (
            <div className="p-8 text-center text-sm font-bold text-gray-400 uppercase border border-t-0 border-gray-200">
              No tasks available.
            </div>
          )}
        </div>

        {/* Document Footer */}
        <div className="absolute bottom-12 left-12 md:left-20 right-12 md:right-20 flex justify-between text-xs font-medium text-gray-400 border-t border-gray-200 pt-4">
          <p>CONFIDENTIAL & PROPRIETARY</p>
          <p>Page 1 of 1</p>
        </div>

      </motion.div>
    </div>
  );
};

export default Report;

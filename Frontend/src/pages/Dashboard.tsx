import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import * as signalR from '@microsoft/signalr';
import { LogOut, Plus, Edit, Trash2, Clock, CheckCircle, Circle, ArrowRight, Calendar, Printer, ArrowLeft, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GeometricBackground from '../components/GeometricBackground';
import AlertModal from '../components/AlertModal';
import CustomCalendar from '../components/CustomCalendar';
import { LayoutList } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string;
  status: 'Pending' | 'InProgress' | 'Completed';
  dueDate: string;
  ownerId: number;
  ownerUsername: string;
}

interface TaskReportResponse {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
}

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({ title: '', description: '', status: 'Pending', dueDate: '' });
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [adminReport, setAdminReport] = useState<TaskReportResponse | null>(null);
  const [showReportView, setShowReportView] = useState(false);
  const [reportTasks, setReportTasks] = useState<Task[]>([]);
  const [isReportLoading, setIsReportLoading] = useState(false);
  
  // Alert Modal State
  const [alert, setAlert] = useState<{isOpen: boolean, type: 'success'|'error', title: string, message: string}>({
    isOpen: false,
    type: 'success',
    title: '',
    message: ''
  });

  const showAlert = (type: 'success'|'error', title: string, message: string) => {
    setAlert({ isOpen: true, type, title, message });
  };

  useEffect(() => {
    fetchTasks();
  }, [page, statusFilter]);

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5223/taskHub')
      .withAutomaticReconnect()
      .build();

    connection.start()
      .catch(e => console.error('SignalR Connection Error: ', e));

    connection.on('TaskCreated', (task: Task) => {
      if (user?.role === 'Admin' || task.ownerId === user?.id) {
        setTasks(prev => [task, ...prev].slice(0, 10));
      }
    });

    connection.on('TaskUpdated', (updatedTask: Task) => {
      setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
    });

    connection.on('TaskDeleted', (taskId: number) => {
      setTasks(prev => prev.filter(t => t.id !== taskId));
    });

    return () => {
      connection.stop();
    };
  }, [user]);

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/task?page=${page}&pageSize=10${statusFilter ? `&status=${statusFilter}` : ''}`);
      setTasks(res.data.items);
      setTotalPages(res.data.totalPages);

      if (user?.role === 'Admin') {
        const reportRes = await api.get('/task/report');
        setAdminReport(reportRes.data);
      }
    } catch (err) {
      console.error(err);
      showAlert('error', 'Error', 'Failed to fetch tasks.');
    }
  };

  const handleViewReport = async () => {
    setShowReportView(true);
    setIsReportLoading(true);
    try {
      // Fetch a large page size to get all tasks for the report
      const res = await api.get('/task?page=1&pageSize=1000');
      setReportTasks(res.data.items || []);
    } catch (err) {
      console.error(err);
      showAlert('error', 'Error', 'Failed to load report data.');
    } finally {
      setIsReportLoading(false);
    }
  };

  const downloadPDF = async () => {
    const element = document.getElementById('report-document');
    if (!element) return;
    
    // @ts-ignore
    const html2pdf = (await import('html2pdf.js')).default;
    
    const opt = {
      margin:       [0, 0, 0, 0],
      filename:     'System_Tasks_Report.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, windowWidth: 1000 },
      jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(element).save();
  };

  const handleDelete = (id: number) => {
    setTaskToDelete(id);
  };

  const confirmDelete = async () => {
    if (taskToDelete === null) return;
    try {
      await api.delete(`/task/${taskToDelete}`);
      setTaskToDelete(null);
      showAlert('success', 'Deleted', 'Task has been successfully deleted.');
      fetchTasks();
    } catch (err: any) {
      setTaskToDelete(null);
      showAlert('error', 'Error', err.response?.data?.message || 'Failed to delete task.');
    }
  };

  const openModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setFormData({
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: new Date(task.dueDate).toISOString().split('T')[0]
      });
    } else {
      setEditingTask(null);
      setFormData({ title: '', description: '', status: 'Pending', dueDate: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate Date
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(formData.dueDate);
    if (selectedDate < today) {
      showAlert('error', 'Invalid Date', 'The due date cannot be in the past.');
      return;
    }

    try {
      if (editingTask) {
        await api.put(`/task/${editingTask.id}`, formData);
        showAlert('success', 'Updated', 'Task has been successfully updated.');
      } else {
        await api.post('/task', formData);
        showAlert('success', 'Created', 'Task has been successfully created.');
      }
      setIsModalOpen(false);
      fetchTasks();
    } catch (err: any) {
      showAlert('error', 'Error', err.response?.data?.message || 'Failed to save task.');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#121212] flex flex-col"
    >
      {/* Hero Banner Header */}
      <header className="relative h-[250px] md:h-[300px] w-full bg-[#1a1a1a] border-b border-white/5 flex flex-col z-10 overflow-hidden shadow-2xl print:hidden">
        <GeometricBackground />
        
        <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-20">
          <div>
            <h2 className="text-xl md:text-2xl font-light text-[#00bfff]">Dashboard</h2>
            <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-bold">Welcome back, {user?.username} ({user?.role})</p>
          </div>
          
          <div className="flex items-center gap-3 md:gap-4 print:hidden">
            {user?.role === 'Admin' && !showReportView && (
              <button onClick={handleViewReport} className="px-4 py-2 border border-[#00bfff]/50 text-[#00bfff] text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-[#00bfff]/10 hover:border-[#00bfff] transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(0,191,255,0.1)]">
                View Report <ArrowRight size={14} />
              </button>
            )}
            {user?.role === 'Admin' && showReportView && (
              <>
                <button onClick={() => setShowReportView(false)} className="px-4 py-2 border border-gray-600/50 text-gray-400 text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-gray-600/10 hover:text-white transition-all flex items-center gap-2">
                  <ArrowLeft size={14} /> Back
                </button>
                <button onClick={() => window.print()} className="px-4 py-2 bg-[#222222] text-white border border-white/10 text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-white/10 transition-all flex items-center gap-2">
                  <Printer size={14} /> Print
                </button>
                <button onClick={downloadPDF} className="px-4 py-2 bg-[#00bfff] text-white text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-[#0099cc] transition-all flex items-center gap-2 shadow-lg">
                  <Download size={14} /> Download PDF
                </button>
              </>
            )}
            <button onClick={logout} className="px-4 py-2 border border-red-500/50 text-red-400 text-[10px] font-bold uppercase tracking-widest rounded-sm hover:bg-red-500/10 hover:border-red-500 hover:text-red-500 transition-all flex items-center gap-2">
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-6 md:p-8 -mt-16 z-20 print:p-0 print:-mt-0 print:m-0 print:max-w-none print:bg-white">
        
        {showReportView ? (
          <motion.div 
            id="report-document"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[900px] mx-auto min-h-[1100px] bg-white shadow-2xl border-l-[24px] border-[#3b82f6] relative p-12 md:p-20 print:shadow-none print:border-l-[24px] print:p-12 print:my-0 print:mx-auto"
          >
            {/* Minimal White Report Header */}
            <div className="flex justify-between items-start mb-24">
              <h2 className="text-xl font-black tracking-tighter text-gray-800">NAVODA PRODUCTIVITY</h2>
              <p className="text-sm text-gray-500 font-medium text-right max-w-[200px]">
                Official Task Management System Generated Document
              </p>
            </div>

            {/* Document Title */}
            <div className="mb-12">
              <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 uppercase tracking-tight">System Tasks Report</h1>
              <div className="w-16 h-1.5 bg-[#3b82f6] mb-6"></div>
              
              <div className="text-sm text-gray-600 font-medium space-y-2 mb-8">
                <p className="flex w-64 justify-between"><span>Prepared by:</span> <span className="font-bold text-gray-900">System Administrator</span></p>
                <p className="flex w-64 justify-between"><span>Date Generated:</span> <span className="font-bold text-gray-900">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span></p>
              </div>

              <p className="text-gray-600 leading-relaxed mb-6">
                This document contains a comprehensive list of all active and completed tasks within the system as of the generation date.
              </p>
            </div>

            {/* White Task List Table */}
            <div className="mb-16">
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
                  {isReportLoading ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-500 text-xs font-bold uppercase tracking-widest border border-t-0 border-gray-200">
                        Loading all tasks...
                      </td>
                    </tr>
                  ) : reportTasks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-500 text-xs font-bold uppercase tracking-widest border border-t-0 border-gray-200">
                        No tasks found.
                      </td>
                    </tr>
                  ) : (
                    reportTasks.map((task, idx) => (
                      <tr key={task.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="p-3 border-b border-r border-gray-200 text-sm font-medium text-gray-900">{task.title}</td>
                        <td className="p-3 border-b border-r border-gray-200 text-xs text-gray-600 max-w-[250px]">{task.description}</td>
                        <td className="p-3 border-b border-r border-gray-200 text-sm text-gray-700">{task.ownerUsername}</td>
                        <td className="p-3 border-b border-r border-gray-200 text-sm text-gray-700 whitespace-nowrap">{new Date(task.dueDate).toLocaleDateString()}</td>
                        <td className="p-3 border-b border-gray-200 text-xs font-bold uppercase tracking-widest text-[#3b82f6]">{task.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="absolute bottom-12 left-12 md:left-20 right-12 md:right-20 flex justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest border-t border-gray-200 pt-4">
              <p>CONFIDENTIAL & PROPRIETARY</p>
              <p>Page 1 of 1</p>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Admin Summary Cards */}
            {user?.role === 'Admin' && adminReport && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
            <motion.div 
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
              className="bg-[#222222] p-5 rounded-xl shadow-lg border border-white/5 relative overflow-hidden group hover:border-[#00bfff]/30 transition-colors"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 group-hover:bg-[#00bfff]/50 transition-colors" />
              <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mb-2 flex items-center gap-1.5"><LayoutList size={14}/> Total Tasks</p>
              <p className="text-3xl font-light text-white">{adminReport.totalTasks}</p>
            </motion.div>
            
            <motion.div 
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}
              className="bg-[#222222] p-5 rounded-xl shadow-lg border border-white/5 relative overflow-hidden group hover:border-green-500/30 transition-colors"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-green-500/50" />
              <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mb-2 flex items-center gap-1.5"><CheckCircle size={14} className="text-green-500"/> Completed</p>
              <p className="text-3xl font-light text-green-400">{adminReport.completedTasks}</p>
            </motion.div>
            
            <motion.div 
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
              className="bg-[#222222] p-5 rounded-xl shadow-lg border border-white/5 relative overflow-hidden group hover:border-[#00bfff]/30 transition-colors"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#00bfff]/50" />
              <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mb-2 flex items-center gap-1.5"><Circle size={14} className="text-[#00bfff]"/> In Progress</p>
              <p className="text-3xl font-light text-[#00bfff]">{adminReport.inProgressTasks}</p>
            </motion.div>
            
            <motion.div 
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}
              className="bg-[#222222] p-5 rounded-xl shadow-lg border border-white/5 relative overflow-hidden group hover:border-yellow-500/30 transition-colors"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-yellow-500/50" />
              <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mb-2 flex items-center gap-1.5"><Clock size={14} className="text-yellow-500"/> Pending</p>
              <p className="text-3xl font-light text-yellow-400">{adminReport.pendingTasks}</p>
            </motion.div>
          </div>
        )}

        {/* Task List Header */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8 bg-[#222222] p-5 rounded-xl border border-white/10 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">Filter By:</label>
            <select 
              value={statusFilter} 
              onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              className="bg-transparent border-b border-gray-600 focus:border-[#00bfff] outline-none py-1 text-white transition-colors text-sm w-full md:w-48 [&>option]:bg-[#222222]"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="InProgress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <button 
            onClick={() => openModal()} 
            className="w-full md:w-auto flex justify-center items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium text-sm rounded-md shadow-sm hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} /> New Task
          </button>
        </div>

        {/* Tasks Display */}
        {user?.role === 'Admin' ? (
          <div className="mb-12 bg-[#222222] rounded-xl shadow-lg border border-white/5 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-black/20 text-[10px] uppercase tracking-widest font-bold text-gray-400 border-b border-white/5">
                  <th className="p-4">Title</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Owner</th>
                  <th className="p-4">Due Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {tasks.map(task => (
                  <tr key={task.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4 text-sm font-medium text-white truncate max-w-[200px]" title={task.title}>{task.title}</td>
                    <td className="p-4 text-xs text-gray-400 truncate max-w-[250px]" title={task.description}>{task.description}</td>
                    <td className="p-4 text-sm font-medium text-[#00bfff]">{task.ownerUsername}</td>
                    <td className="p-4 text-sm text-gray-300 whitespace-nowrap">{new Date(task.dueDate).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className={`text-[9px] uppercase font-bold tracking-widest px-2 py-1 rounded-full inline-flex items-center gap-1 ${
                        task.status === 'Completed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                        task.status === 'InProgress' ? 'bg-blue-500/10 text-[#00bfff] border border-[#00bfff]/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                      }`}>
                        {task.status === 'InProgress' ? 'In Progress' : task.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openModal(task)} className="p-1.5 text-gray-400 hover:text-[#00bfff] transition-colors rounded hover:bg-white/10"><Edit size={14} /></button>
                        <button onClick={() => handleDelete(task.id)} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded hover:bg-white/10"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {tasks.length === 0 && (
              <div className="py-12 text-center text-gray-500 text-sm font-bold tracking-widest uppercase bg-[#222222]/50">
                No tasks found. Create one to get started!
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {tasks.map(task => (
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                key={task.id} 
                className="bg-[#222222] p-6 rounded-xl shadow-lg border border-white/5 flex flex-col group hover:border-[#00bfff]/30 transition-colors relative overflow-hidden"
              >
                {/* Subtle accent line on top of card based on status */}
                <div className={`absolute top-0 left-0 right-0 h-1 ${
                    task.status === 'Completed' ? 'bg-green-500/50' :
                    task.status === 'InProgress' ? 'bg-[#00bfff]/50' : 'bg-yellow-500/50'
                }`} />

                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-semibold text-lg text-white truncate max-w-[65%]" title={task.title}>{task.title}</h3>
                  <span className={`text-[9px] uppercase font-bold tracking-widest px-3 py-1 rounded-full flex items-center gap-1.5 ${
                    task.status === 'Completed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                    task.status === 'InProgress' ? 'bg-blue-500/10 text-[#00bfff] border border-[#00bfff]/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                  }`}>
                    {task.status === 'Completed' && <CheckCircle size={10} />}
                    {task.status === 'InProgress' && <Circle size={10} />}
                    {task.status === 'Pending' && <Clock size={10} />}
                    {task.status === 'InProgress' ? 'In Progress' : task.status}
                  </span>
                </div>
                
                <p className="text-sm text-gray-400 mb-6 flex-grow line-clamp-3 leading-relaxed">{task.description}</p>
                
                <div className="flex justify-between items-end pt-4 border-t border-white/10">
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold flex flex-col gap-1.5">
                    <span>DUE: <span className="text-gray-300">{new Date(task.dueDate).toLocaleDateString()}</span></span>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal(task)} className="p-2 text-gray-400 hover:text-[#00bfff] transition-colors rounded hover:bg-white/5"><Edit size={16} /></button>
                    <button onClick={() => handleDelete(task.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded hover:bg-white/5"><Trash2 size={16} /></button>
                  </div>
                </div>
              </motion.div>
            ))}
            {tasks.length === 0 && (
              <div className="col-span-full py-12 text-center text-gray-500 text-sm font-bold tracking-widest uppercase bg-[#222222]/50 rounded-xl border border-white/5 border-dashed">
                No tasks found. Create one to get started!
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-6">
            <button 
              disabled={page === 1} 
              onClick={() => setPage(p => p - 1)}
              className="text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-[#00bfff] disabled:opacity-30 transition-colors"
            >
              Previous
            </button>
            <span className="py-1.5 px-4 rounded-sm bg-[#222222] border border-white/10 text-xs text-white font-bold tracking-widest">
              {page} / {totalPages}
            </span>
            <button 
              disabled={page === totalPages} 
              onClick={() => setPage(p => p + 1)}
              className="text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-[#00bfff] disabled:opacity-30 transition-colors"
            >
              Next
            </button>
          </div>
        )}
        </>
        )}
      </main>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none p-4">
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="bg-[#333333] border border-gray-600 shadow-2xl w-full max-w-xl pointer-events-auto overflow-hidden rounded-sm"
              >
                <div className="p-8">
                  <h2 className="text-2xl font-light text-[#00bfff] mb-8">{editingTask ? 'Edit Task' : 'New Task'}</h2>
                  
                  <form onSubmit={handleSave} className="space-y-8">
                    <div className="relative group">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Title</label>
                      <input
                        required maxLength={100}
                        className="w-full bg-transparent border-b border-gray-600 focus:border-[#00bfff] outline-none py-1 text-white transition-colors"
                        value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                      />
                    </div>
                    
                    <div className="relative group">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Description</label>
                      <textarea
                        required rows={3}
                        className="w-full bg-transparent border-b border-gray-600 focus:border-[#00bfff] outline-none py-1 text-white transition-colors resize-none"
                        value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                      />
                    </div>
                    
                    <div className="relative group">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Due Date</label>
                      <div className="relative">
                        <input
                          type="text" required
                          placeholder="YYYY-MM-DD"
                          className="w-full bg-transparent border-b border-gray-600 group-hover:border-gray-400 focus:border-[#00bfff] outline-none py-1 text-white transition-colors pr-8"
                          value={formData.dueDate} onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                        />
                        <button 
                          type="button"
                          onClick={() => setIsCalendarOpen(true)}
                          className="absolute right-0 bottom-1.5 p-1 text-gray-400 hover:text-white transition-colors"
                        >
                          <Calendar size={16} />
                        </button>
                      </div>
                    </div>
                    
                    {editingTask && (
                      <div className="relative group">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</label>
                        <select
                          className="w-full bg-transparent border-b border-gray-600 focus:border-[#00bfff] outline-none py-1 text-white transition-colors [&>option]:bg-[#333333]"
                          value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}
                        >
                          <option value="Pending">Pending</option>
                          <option value="InProgress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-3 pt-4">
                      <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-transparent text-gray-300 border border-gray-600 font-medium text-sm rounded-md hover:bg-white/5 transition-colors">
                        Cancel
                      </button>
                      <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium text-sm rounded-md shadow-sm hover:bg-blue-700 transition-colors">
                        Save Task
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Custom Calendar Modal */}
      <CustomCalendar 
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        currentDate={formData.dueDate}
        onSelect={(dateStr) => {
          setFormData({...formData, dueDate: dateStr});
          setIsCalendarOpen(false);
        }}
      />

      {/* Global Alert Modal */}
      <AlertModal 
        isOpen={alert.isOpen}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert(prev => ({ ...prev, isOpen: false }))}
        theme="dark"
        accentColor="#00bfff"
      />

      {/* Confirm Delete Modal */}
      <AlertModal 
        isOpen={taskToDelete !== null}
        type="confirm"
        title="Confirm Deletion"
        message="Are you sure you want to delete this task?"
        onClose={() => setTaskToDelete(null)}
        onConfirm={confirmDelete}
        theme="dark"
        accentColor="#ef4444"
      />
    </motion.div>
  );
};

export default Dashboard;

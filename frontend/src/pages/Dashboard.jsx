import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { 
  Plus, 
  Search, 
  Filter, 
  LogOut, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Loader2,
  MoreVertical,
  Trash2,
  Edit2
} from 'lucide-react';
import TaskModal from '../components/TaskModal';
import { format } from 'date-fns';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 6;
  
  // Custom Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/tasks');
      console.log('Fetched tasks:', res.data.tasks);
      setTasks(res.data.tasks || []);
    } catch (err) {
      toast.error('Failed to fetch tasks');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const openDeleteModal = (id) => {
    setTaskToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setTaskToDelete(null);
    setIsDeleteModalOpen(false);
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await api.delete(`/tasks/${taskToDelete}`);
      setTasks(tasks.filter(t => t._id !== taskToDelete));
      toast.success('Task deleted successfully');
      closeDeleteModal();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'In Progress': return 'text-amber-600 bg-amber-50 border-amber-100';
      default: return 'text-slate-500 bg-slate-50 border-slate-100';
    }
  };

  // Stats calculation
  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'Pending').length,
    inProgress: tasks.filter(t => t.status === 'In Progress').length,
    completed: tasks.filter(t => t.status === 'Completed').length,
  };

  return (
    <div className="h-screen w-screen bg-[#f8fafc] text-slate-900 flex flex-col overflow-hidden">
      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <CheckCircle2 className="text-white" size={20} />
            </div>
            <h1 className="text-lg font-bold text-slate-900 hidden sm:block tracking-tight">TaskManager</h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-slate-500 hidden sm:block text-sm font-medium">Welcome, <span className="text-indigo-600">{user.name || user.email}</span></span>
            <button 
              onClick={logout}
              className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all border border-slate-100"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex flex-col min-h-0">
        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'indigo', icon: Clock },
            { label: 'Pending', value: stats.pending, color: 'slate', icon: Clock },
            { label: 'In Progress', value: stats.inProgress, color: 'amber', icon: Loader2 },
            { label: 'Completed', value: stats.completed, color: 'emerald', icon: CheckCircle2 },
          ].map((stat, i) => (
            <div key={i} className="bg-white border border-slate-100 p-3 rounded-xl premium-shadow flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg bg-${stat.color}-50 text-${stat.color}-600 flex items-center justify-center shrink-0`}>
                <stat.icon size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">{stat.label}</p>
                <p className="text-lg font-bold text-slate-900 leading-tight">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col md:flex-row gap-3 mb-6 shrink-0">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search tasks..."
              className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-11 pr-4 text-slate-900 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all text-sm font-medium"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="flex gap-3">
            <div className="relative group">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
              <select 
                className="bg-white border border-slate-200 rounded-xl py-2.5 pl-11 pr-10 text-slate-900 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all appearance-none cursor-pointer text-sm font-semibold"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <button 
              onClick={handleCreateTask}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-5 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20 whitespace-nowrap active:scale-[0.98] text-sm"
            >
              <Plus size={16} />
              Add Task
            </button>
          </div>
        </div>

        {/* Task Grid Area with Internal Scroll */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar -mr-2">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white border border-slate-100 rounded-xl p-4 animate-pulse">
                  <div className="h-4 bg-slate-100 rounded-md w-3/4 mb-4"></div>
                  <div className="h-3 bg-slate-100 rounded-md w-full mb-2"></div>
                  <div className="h-3 bg-slate-100 rounded-md w-2/3 mb-6"></div>
                  <div className="flex justify-between items-center">
                    <div className="h-6 bg-slate-100 rounded-full w-16"></div>
                    <div className="h-6 bg-slate-100 rounded-full w-20"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredTasks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
              {[...filteredTasks]
                .sort((a, b) => {
                  const statusPriority = { 'In Progress': 0, 'Pending': 1, 'Completed': 2 };
                  if (statusPriority[a.status] !== statusPriority[b.status]) {
                    return statusPriority[a.status] - statusPriority[b.status];
                  }
                  return new Date(a.dueDate) - new Date(b.dueDate);
                })
                .slice((currentPage - 1) * tasksPerPage, currentPage * tasksPerPage)
                .map(task => (
                <div key={task._id} className="bg-white border border-slate-100 rounded-xl p-5 group hover:border-indigo-100 transition-all duration-300 premium-shadow relative overflow-hidden">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-[15px] font-bold text-slate-900 truncate flex-1 pr-2 tracking-tight group-hover:text-indigo-600 transition-colors uppercase">{task.title}</h3>
                    <div className="flex gap-0.5">
                      <button 
                        onClick={() => handleEditTask(task)}
                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => openDeleteModal(task._id)}
                        className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed mb-4 line-clamp-2 min-h-[32px] font-medium">
                    {task.description || "No description provided"}
                  </p>
                  <div className="flex justify-between items-center mt-auto pt-3 border-t border-slate-50">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border shadow-sm uppercase tracking-wider ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                    <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-semibold uppercase tracking-widest">
                      <Calendar size={12} />
                      <span>{format(new Date(task.dueDate), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white border border-slate-100 rounded-2xl premium-shadow">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-50 text-slate-200 mb-4">
                <Clock size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">No tasks found</h3>
              <p className="text-slate-400 max-w-xs mx-auto text-xs font-medium">
                Add a task to start tracking your progress.
              </p>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {filteredTasks.length > tasksPerPage && (
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100 shrink-0">
            <p className="text-xs font-semibold text-slate-400 tracking-wider">
              PAGE {currentPage} OF {Math.ceil(filteredTasks.length / tasksPerPage)}
            </p>
            <div className="flex gap-2">
              <button 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
                className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-all active:scale-[0.98]"
              >
                PREVIOUS
              </button>
              <button 
                disabled={currentPage === Math.ceil(filteredTasks.length / tasksPerPage)}
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 disabled:opacity-40 transition-all shadow-md shadow-indigo-600/10 active:scale-[0.98]"
              >
                NEXT
              </button>
            </div>
          </div>
        )}
      </main>

      <TaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        task={editingTask}
        onRefresh={fetchTasks}
      />

      {/* Custom Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={closeDeleteModal}></div>
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full z-10 premium-shadow border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-6 mx-auto">
              <Trash2 size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 text-center mb-2">Delete Task?</h3>
            <p className="text-slate-500 text-center mb-8 font-medium">
              Are you sure you want to remove this task? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={closeDeleteModal}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all active:scale-[0.98]"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteTask}
                className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-600/20 active:scale-[0.98]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

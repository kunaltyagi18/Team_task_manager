import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle, Clock, FolderKanban, LayoutDashboard, ListTodo } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import TaskCard from '../components/TaskCard';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, todo: 0, inProgress: 0, completed: 0, overdue: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/tasks/dashboard/stats');
      setStats(data.stats);
      setRecentTasks(data.recentTasks);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleStatusChange = async (taskId, status) => {
    await api.put(`/tasks/${taskId}`, { status });
    fetchDashboard();
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    fetchDashboard();
  };

  if (loading) return <div className="py-16 text-center">Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-slate-500">Track tasks, progress and overdue work.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/projects" className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50">
            <FolderKanban className="h-4 w-4" /> Projects
          </Link>
          <Link to="/tasks" className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">
            <ListTodo className="h-4 w-4" /> Tasks
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total" value={stats.total} icon={LayoutDashboard} colorClass="bg-indigo-100 text-indigo-600" />
        <StatCard title="To Do" value={stats.todo} icon={ListTodo} colorClass="bg-slate-100 text-slate-600" />
        <StatCard title="In Progress" value={stats.inProgress} icon={Clock} colorClass="bg-blue-100 text-blue-600" />
        <StatCard title="Completed" value={stats.completed} icon={CheckCircle} colorClass="bg-emerald-100 text-emerald-600" />
        <StatCard title="Overdue" value={stats.overdue} icon={AlertTriangle} colorClass="bg-red-100 text-red-600" />
      </div>

      <section>
        <h2 className="mb-4 text-xl font-bold text-slate-900">Recent Tasks</h2>
        {recentTasks.length === 0 ? (
          <div className="rounded-xl border border-slate-100 bg-white p-10 text-center text-slate-500">No tasks found.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentTasks.map((task) => (
              <TaskCard key={task._id} task={task} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} currentUserRole={user.role} currentUserId={user._id} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;

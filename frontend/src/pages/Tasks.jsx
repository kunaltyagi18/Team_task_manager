import { useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';
import Modal from '../components/Modal';
import TaskCard from '../components/TaskCard';

const emptyTask = {
  title: '',
  description: '',
  project: '',
  assignedUser: '',
  priority: 'medium',
  dueDate: ''
};

const Tasks = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [taskForm, setTaskForm] = useState(emptyTask);

  const fetchData = async () => {
    try {
      const [tasksRes, projectsRes, usersRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/projects'),
        api.get('/auth/users')
      ]);

      setTasks(tasksRes.data);
      setProjects(projectsRes.data);
      setUsers(usersRes.data.filter((item) => item._id !== user._id));
    } catch (error) {
      showToast('Failed to fetch tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectedProject = projects.find((project) => project._id === taskForm.project);
  const availableUsers = selectedProject?.members || [];

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      return matchSearch && matchStatus && matchPriority;
    });
  }, [tasks, searchTerm, statusFilter, priorityFilter]);

  const resetForm = () => {
    setTaskForm(emptyTask);
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();

    if (!taskForm.title.trim() || !taskForm.project || !taskForm.assignedUser || !taskForm.dueDate) {
      showToast('Title, project, assigned user and due date are required', 'error');
      return;
    }

    try {
      setFormLoading(true);
      const { data } = await api.post('/tasks', taskForm);
      setTasks([data, ...tasks]);
      resetForm();
      setShowModal(false);
      showToast('Task created successfully');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to create task', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const { data } = await api.put(`/tasks/${taskId}`, { status });
      setTasks(tasks.map((task) => (task._id === taskId ? data : task)));
      showToast('Task updated successfully');
    } catch (error) {
      showToast('Failed to update task', 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;

    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter((task) => task._id !== taskId));
      showToast('Task deleted successfully');
    } catch (error) {
      showToast('Failed to delete task', 'error');
    }
  };

  if (loading) return <div className="py-16 text-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tasks</h1>
          <p className="mt-1 text-slate-500">Search, filter and update task progress.</p>
        </div>
        {user.role === 'admin' && (
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">
            <Plus className="h-5 w-5" /> New Task
          </button>
        )}
      </div>

      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-4 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Search tasks..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <select className="rounded-lg border border-slate-300 px-3 py-2" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select className="rounded-lg border border-slate-300 px-3 py-2" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
            <option value="all">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-slate-100 bg-white p-12 text-center text-slate-500">No tasks found.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task) => (
            <TaskCard key={task._id} task={task} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} currentUserRole={user.role} currentUserId={user._id} />
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); resetForm(); }} title="Create Task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Title *</label>
            <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" value={taskForm.title} onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Description</label>
            <textarea rows="3" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" value={taskForm.description} onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Project *</label>
            <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" value={taskForm.project} onChange={(event) => setTaskForm({ ...taskForm, project: event.target.value, assignedUser: '' })}>
              <option value="">Select project</option>
              {projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Assign To *</label>
            <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" value={taskForm.assignedUser} onChange={(event) => setTaskForm({ ...taskForm, assignedUser: event.target.value })}>
              <option value="">Select member</option>
              {availableUsers.map((member) => <option key={member._id} value={member._id}>{member.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Priority</label>
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={taskForm.priority} onChange={(event) => setTaskForm({ ...taskForm, priority: event.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Due Date *</label>
              <input type="date" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={taskForm.dueDate} onChange={(event) => setTaskForm({ ...taskForm, dueDate: event.target.value })} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button disabled={formLoading} className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-70">
              {formLoading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Tasks;

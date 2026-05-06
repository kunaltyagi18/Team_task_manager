import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';
import Modal from '../components/Modal';
import TaskCard from '../components/TaskCard';

const emptyTask = {
  title: '',
  description: '',
  assignedUser: '',
  priority: 'medium',
  dueDate: ''
};

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [projectForm, setProjectForm] = useState({ name: '', description: '', members: [] });

  const fetchData = async () => {
    try {
      const [projectRes, tasksRes, usersRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get('/tasks'),
        api.get('/auth/users')
      ]);

      setProject(projectRes.data);
      setProjectForm({
        name: projectRes.data.name,
        description: projectRes.data.description || '',
        members: projectRes.data.members.map((member) => member._id)
      });
      setTasks(tasksRes.data.filter((task) => task.project?._id === id));
      setUsers(usersRes.data.filter((item) => item._id !== user._id));
    } catch (error) {
      showToast('Failed to fetch project details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      return matchStatus && matchPriority;
    });
  }, [tasks, statusFilter, priorityFilter]);

  const resetTaskForm = () => {
    setTaskForm(emptyTask);
  };

  const handleMemberToggle = (userId) => {
    setProjectForm((prev) => ({
      ...prev,
      members: prev.members.includes(userId)
        ? prev.members.filter((id) => id !== userId)
        : [...prev.members, userId]
    }));
  };

  const handleEditProject = async (event) => {
    event.preventDefault();

    if (!projectForm.name.trim()) {
      showToast('Project name is required', 'error');
      return;
    }

    try {
      setFormLoading(true);
      const { data } = await api.put(`/projects/${id}`, projectForm);
      setProject(data);
      setShowEditModal(false);
      showToast('Project updated successfully');
    } catch (error) {
      showToast('Failed to update project', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();

    if (!taskForm.title.trim() || !taskForm.assignedUser || !taskForm.dueDate) {
      showToast('Title, assigned user and due date are required', 'error');
      return;
    }

    try {
      setFormLoading(true);
      const { data } = await api.post('/tasks', { ...taskForm, project: id });
      setTasks([data, ...tasks]);
      resetTaskForm();
      setShowTaskModal(false);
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

  if (!project) {
    return (
      <div className="py-16 text-center">
        <p className="text-slate-500">Project not found.</p>
        <Link to="/projects" className="mt-3 inline-block text-indigo-600">Back to Projects</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/projects')} className="flex items-center gap-2 font-medium text-indigo-600 hover:text-indigo-700">
        <ArrowLeft className="h-4 w-4" /> Back to Projects
      </button>

      <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
            <p className="mt-2 text-slate-600">{project.description || 'No description added'}</p>

            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-slate-700">Members</p>
              <div className="flex flex-wrap gap-2">
                {project.members.length === 0 ? (
                  <span className="text-sm text-slate-500">No members added</span>
                ) : project.members.map((member) => (
                  <span key={member._id} className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">{member.name}</span>
                ))}
              </div>
            </div>
          </div>

          {user.role === 'admin' && (
            <button onClick={() => setShowEditModal(true)} className="rounded-lg bg-slate-100 px-4 py-2 font-medium text-slate-700 hover:bg-slate-200">
              Edit Project
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="text-2xl font-bold text-slate-900">Tasks</h2>
        {user.role === 'admin' && (
          <button onClick={() => setShowTaskModal(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">
            <Plus className="h-5 w-5" /> Add Task
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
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

      {filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-slate-100 bg-white p-12 text-center text-slate-500">No tasks found.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task) => (
            <TaskCard key={task._id} task={task} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} currentUserRole={user.role} currentUserId={user._id} />
          ))}
        </div>
      )}

      <Modal isOpen={showTaskModal} onClose={() => { setShowTaskModal(false); resetTaskForm(); }} title="Create Task">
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
            <label className="text-sm font-medium text-slate-700">Assign To *</label>
            <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={taskForm.assignedUser} onChange={(event) => setTaskForm({ ...taskForm, assignedUser: event.target.value })}>
              <option value="">Select member</option>
              {project.members.map((member) => <option key={member._id} value={member._id}>{member.name}</option>)}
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
            <button type="button" onClick={() => { setShowTaskModal(false); resetTaskForm(); }} className="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button disabled={formLoading} className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-70">
              {formLoading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Project">
        <form onSubmit={handleEditProject} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Project Name *</label>
            <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" value={projectForm.name} onChange={(event) => setProjectForm({ ...projectForm, name: event.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Description</label>
            <textarea rows="3" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" value={projectForm.description} onChange={(event) => setProjectForm({ ...projectForm, description: event.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Members</label>
            <div className="mt-2 max-h-48 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-2">
              {users.map((item) => (
                <label key={item._id} className="flex cursor-pointer items-center gap-2 rounded-lg p-2 hover:bg-slate-50">
                  <input type="checkbox" checked={projectForm.members.includes(item._id)} onChange={() => handleMemberToggle(item._id)} />
                  <span className="text-sm text-slate-700">{item.name} ({item.email})</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowEditModal(false)} className="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button disabled={formLoading} className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-70">
              {formLoading ? 'Updating...' : 'Update Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectDetail;

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import ProjectCard from '../components/ProjectCard';

const Projects = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', members: [] });

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (error) {
      showToast('Failed to fetch projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    const { data } = await api.get('/auth/users');
    setUsers(data.filter((item) => item._id !== user._id));
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreateModal = async () => {
    await fetchUsers();
    setShowModal(true);
  };

  const handleMemberToggle = (userId) => {
    setFormData((prev) => ({
      ...prev,
      members: prev.members.includes(userId)
        ? prev.members.filter((id) => id !== userId)
        : [...prev.members, userId]
    }));
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', members: [] });
  };

  const handleCreateProject = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      showToast('Project name is required', 'error');
      return;
    }

    try {
      setFormLoading(true);
      const { data } = await api.post('/projects', formData);
      setProjects([data, ...projects]);
      resetForm();
      setShowModal(false);
      showToast('Project created successfully');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to create project', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteClick = (projectId) => {
    setSelectedProjectId(projectId);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await api.delete(`/projects/${selectedProjectId}`);
      setProjects(projects.filter((project) => project._id !== selectedProjectId));
      showToast('Project deleted successfully');
    } catch (error) {
      showToast('Failed to delete project', 'error');
    } finally {
      setSelectedProjectId(null);
    }
  };

  if (loading) return <div className="py-16 text-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
          <p className="mt-1 text-slate-500">Create projects and add team members.</p>
        </div>
        {user.role === 'admin' && (
          <button onClick={openCreateModal} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">
            <Plus className="h-5 w-5" /> New Project
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-slate-100 bg-white p-12 text-center text-slate-500">
          {user.role === 'admin' ? 'No projects yet. Create your first project.' : 'No projects assigned to you.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} onDelete={handleDeleteClick} isAdmin={user.role === 'admin'} />
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); resetForm(); }} title="Create Project">
        <form onSubmit={handleCreateProject} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Project Name *</label>
            <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Description</label>
            <textarea rows="3" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.description} onChange={(event) => setFormData({ ...formData, description: event.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Members</label>
            <div className="mt-2 max-h-48 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-2">
              {users.length === 0 ? <p className="p-2 text-sm text-slate-500">No members found</p> : users.map((item) => (
                <label key={item._id} className="flex cursor-pointer items-center gap-2 rounded-lg p-2 hover:bg-slate-50">
                  <input type="checkbox" checked={formData.members.includes(item._id)} onChange={() => handleMemberToggle(item._id)} />
                  <span className="text-sm text-slate-700">{item.name} ({item.email})</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button disabled={formLoading} className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-70">
              {formLoading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} onConfirm={handleConfirmDelete} title="Delete Project" message="This will delete the project and all related tasks. Are you sure?" />
    </div>
  );
};

export default Projects;

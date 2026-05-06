import { Link } from 'react-router-dom';
import { Trash2, Users } from 'lucide-react';

const ProjectCard = ({ project, onDelete, isAdmin }) => {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <h3 className="text-lg font-bold text-slate-900">{project.name}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600">
        {project.description || 'No description added'}
      </p>

      <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4" />
          <span>{project.members?.length || 0} members</span>
        </div>
        <span>{new Date(project.createdAt).toLocaleDateString()}</span>
      </div>

      <div className="mt-5 flex gap-2">
        <Link to={`/projects/${project._id}`} className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-indigo-700">
          View Project
        </Link>
        {isAdmin && (
          <button onClick={() => onDelete(project._id)} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;

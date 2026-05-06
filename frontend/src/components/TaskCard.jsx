import { Calendar, Trash2 } from 'lucide-react';

const priorityColors = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-red-100 text-red-700'
};

const statusColors = {
  todo: 'bg-slate-100 text-slate-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700'
};

const TaskCard = ({ task, onStatusChange, onDelete, currentUserRole, currentUserId }) => {
  const assignedId = task.assignedUser?._id || task.assignedUser;
  const canUpdateStatus = currentUserRole === 'admin' || assignedId === currentUserId;
  const canDelete = currentUserRole === 'admin';

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed';

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-lg font-semibold text-slate-900">{task.title}</h4>
          <p className="mt-1 text-sm text-slate-500">Project: {task.project?.name || 'Unknown'}</p>
        </div>
        {canDelete && (
          <button onClick={() => onDelete(task._id)} className="text-slate-400 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-600">
        {task.description || 'No description'}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${priorityColors[task.priority]}`}>
          {task.priority} priority
        </span>
        <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${isOverdue ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
          <Calendar className="h-3 w-3" />
          {new Date(task.dueDate).toLocaleDateString()}
        </span>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="mb-3 text-sm text-slate-600">
          Assigned to: <span className="font-medium text-slate-800">{task.assignedUser?.name || 'Unknown'}</span>
        </p>

        {canUpdateStatus ? (
          <select
            value={task.status}
            onChange={(event) => onStatusChange(task._id, event.target.value)}
            className={`w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium ${statusColors[task.status]}`}
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        ) : (
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[task.status]}`}>
            {task.status}
          </span>
        )}
      </div>
    </div>
  );
};

export default TaskCard;

import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CheckSquare, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    isActive
      ? 'text-indigo-600 font-semibold'
      : 'text-slate-600 hover:text-indigo-600';

  return (
    <nav className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <CheckSquare className="h-8 w-8 text-indigo-600" />
          <span className="text-xl font-bold text-slate-900">Team Task Manager</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-5">
            <div className="hidden items-center gap-4 sm:flex">
              <NavLink to="/" className={linkClass}>Dashboard</NavLink>
              <NavLink to="/projects" className={linkClass}>Projects</NavLink>
              <NavLink to="/tasks" className={linkClass}>Tasks</NavLink>
            </div>
            <span className="hidden text-sm text-slate-500 md:block">
              {user.name} ({user.role})
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Login
            </Link>
            <Link to="/signup" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

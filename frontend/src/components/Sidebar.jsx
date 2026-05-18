import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Users, 
  Tags, 
  Settings, 
  HelpCircle,
  PlusCircle,
  LogOut,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  const isAdmin = user?.roles?.includes('ADMIN');

  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/dashboard' },
    { icon: <ClipboardList size={20} />, label: 'Complaints', path: '/complaints' },
  ];

  if (isAdmin) {
    menuItems.push(
      { icon: <Users size={20} />, label: 'Users', path: '/users' },
      { icon: <Tags size={20} />, label: 'Categories', path: '/categories' }
    );
  }

  const secondaryItems = [
    { icon: <Settings size={20} />, label: 'Settings', path: '/settings' },
    { icon: <HelpCircle size={20} />, label: 'Help Center', path: '/help' },
  ];

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  return (
    <aside className={`fixed left-0 top-0 h-screen w-72 bg-white/90 backdrop-blur-xl border-r border-slate-200/60 z-40 flex flex-col shadow-sm transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="p-8 h-full flex flex-col">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 ring-4 ring-indigo-50">
              <PlusCircle size={24} />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Smart<span className="text-indigo-600">Solve</span>
            </span>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="space-y-1.5 flex-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 ml-2">Main Navigation</p>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-300 group ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 font-semibold'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
                }`
              }
            >
              <span className="transition-transform duration-300 group-hover:scale-110">
                {item.icon}
              </span>
              <span className="text-sm">{item.label}</span>
            </NavLink>
          ))}

          <div className="mt-10 pt-10 border-t border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 ml-2">System</p>
            {secondaryItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
                  }`
                }
              >
                {item.icon}
                <span className="text-sm">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3.5 px-4 py-3 w-full rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all duration-300 font-medium"
          >
            <LogOut size={20} />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

import React, { useState, useEffect } from 'react';
import { userService } from '../services/api';
import { 
  User as UserIcon, 
  ShieldCheck, 
  CheckCircle2, 
  XCircle,
  Mail,
  Phone,
  Briefcase,
  Loader2,
  ShieldAlert
} from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await userService.getAll();
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await userService.toggleStatus(id);
      fetchUsers();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleVerify = async (id) => {
    try {
      await userService.verify(id);
      fetchUsers();
    } catch (err) {
      alert('Failed to verify technician');
    }
  };

  const filteredUsers = filter === 'ALL' ? users : users.filter(u => u.role === filter);

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Loader2 className="w-10 h-10 text-indigo-600 animate-spin" /></div>;

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Accounts</h1>
          <p className="text-slate-500 mt-1 font-medium">Verify staff, manage residents, and control system access.</p>
        </div>
        <div className="flex gap-1.5 p-1.5 bg-slate-100 rounded-[1.5rem] w-fit">
          {['ALL', 'USER', 'TECHNICIAN', 'ADMIN'].map(role => (
            <button
              key={role}
              onClick={() => setFilter(role)}
              className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                filter === role ? 'bg-white text-indigo-600 shadow-xl' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredUsers.length > 0 ? filteredUsers.map((user) => (
          <div key={user.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 group hover:shadow-2xl hover:border-indigo-100 transition-all duration-500 relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${
              user.role === 'ADMIN' ? 'from-indigo-500 to-violet-500' : 
              user.role === 'TECHNICIAN' ? 'from-emerald-500 to-teal-500' : 'from-slate-400 to-slate-500'
            } opacity-[0.03] rounded-bl-full`}></div>

            <div className="flex items-center justify-between mb-8">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg transition-transform group-hover:scale-110 duration-500 ${
                user.role === 'ADMIN' ? 'bg-indigo-600 text-white shadow-indigo-100' : 
                user.role === 'TECHNICIAN' ? 'bg-emerald-500 text-white shadow-emerald-100' : 'bg-slate-100 text-slate-400'
              }`}>
                {user.name.charAt(0)}
              </div>
              <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest ${
                user.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}>
                {user.isActive ? 'Active Status' : 'Blocked Access'}
              </span>
            </div>

            <h3 className="text-2xl font-black text-slate-900 mb-1 tracking-tight">{user.name}</h3>
            <div className="flex items-center gap-2 mb-8">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-tighter">{user.role}</span>
              {user.isVerified && <ShieldCheck size={14} className="text-indigo-600" />}
            </div>

            <div className="space-y-4 mb-10">
              <div className="flex items-center gap-4 text-slate-500 font-medium bg-slate-50 p-3 rounded-2xl">
                <Mail size={16} className="text-slate-400" />
                <span className="text-sm truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-4 text-slate-500 font-medium bg-slate-50 p-3 rounded-2xl">
                <Phone size={16} className="text-slate-400" />
                <span className="text-sm">{user.contact || 'Contact not provided'}</span>
              </div>
              {user.role === 'TECHNICIAN' && (
                <div className="flex items-center gap-4 text-slate-500 font-medium bg-slate-50 p-3 rounded-2xl">
                  <Briefcase size={16} className="text-slate-400" />
                  <span className="text-sm">{user.specialization || 'General Services'}</span>
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => handleToggleStatus(user.id)}
                className={`flex-1 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  user.isActive ? 'bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white'
                }`}
              >
                {user.isActive ? <ShieldAlert size={16} /> : <CheckCircle2 size={16} />}
                {user.isActive ? 'Block' : 'Activate'}
              </button>
              
              {user.role === 'TECHNICIAN' && !user.isVerified && (
                <button 
                  onClick={() => handleVerify(user.id)}
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 shadow-xl shadow-indigo-100 flex items-center justify-center gap-2"
                >
                  <ShieldCheck size={16} /> Verify
                </button>
              )}

              {user.isVerified && user.role === 'TECHNICIAN' && (
                <div className="flex-1 flex items-center justify-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-widest border border-indigo-100 rounded-2xl">
                  <ShieldCheck size={16} /> Verified Staff
                </div>
              )}
            </div>
          </div>
        )) : (
          <div className="col-span-full text-center py-20 font-bold text-slate-300 italic">
            No system accounts found for this category.
          </div>
        )}
      </div>
    </div>
  );
};

export default Users;

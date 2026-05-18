import React, { useState, useEffect } from 'react';
import { userService } from '../services/api';
import { 
  User as UserIcon, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle,
  Mail,
  Phone,
  Briefcase
} from 'lucide-react';

const UserManagement = () => {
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
      alert('Failed to verify user');
    }
  };

  const filteredUsers = filter === 'ALL' ? users : users.filter(u => u.role === filter);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">User Management</h1>
        <p className="text-slate-500 font-medium">Manage accounts, verify technicians, and control access.</p>
      </div>

      <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
        {['ALL', 'USER', 'TECHNICIAN', 'ADMIN'].map(role => (
          <button
            key={role}
            onClick={() => setFilter(role)}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              filter === role ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {role}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((user) => (
          <div key={user.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 group hover:shadow-xl hover:border-indigo-100 transition-all duration-500">
            <div className="flex items-center justify-between mb-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl ${
                user.role === 'ADMIN' ? 'bg-indigo-600 text-white' : 
                user.role === 'TECHNICIAN' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'
              }`}>
                {user.name.charAt(0)}
              </div>
              <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                user.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}>
                {user.isActive ? 'Active' : 'Blocked'}
              </span>
            </div>

            <h3 className="text-xl font-bold text-slate-900 mb-1">{user.name}</h3>
            <p className="text-xs font-black text-slate-300 uppercase tracking-widest mb-6">{user.role}</p>

            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-3 text-slate-500">
                <Mail size={16} />
                <span className="text-sm font-medium">{user.email}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500">
                <Phone size={16} />
                <span className="text-sm font-medium">{user.contact || 'No contact'}</span>
              </div>
              {user.role === 'TECHNICIAN' && (
                <div className="flex items-center gap-3 text-slate-500">
                  <Briefcase size={16} />
                  <span className="text-sm font-medium">{user.specialization || 'General'}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => handleToggleStatus(user.id)}
                className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 ${
                  user.isActive ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                }`}
              >
                {user.isActive ? <XCircle size={16} className="inline mr-2" /> : <CheckCircle2 size={16} className="inline mr-2" />}
                {user.isActive ? 'Block' : 'Unblock'}
              </button>
              
              {user.role === 'TECHNICIAN' && !user.isVerified && (
                <button 
                  onClick={() => handleVerify(user.id)}
                  className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100"
                >
                  Verify
                </button>
              )}

              {user.isVerified && (
                <div className="flex-1 flex items-center justify-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-widest">
                  <ShieldCheck size={16} /> Verified
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserManagement;

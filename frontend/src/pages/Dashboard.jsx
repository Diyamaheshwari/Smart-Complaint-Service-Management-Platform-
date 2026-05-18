import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  Zap,
  Activity,
  Users as UsersIcon,
  Loader2
} from 'lucide-react';
import { dashboardService } from '../services/api';
import { Link } from 'react-router-dom';
import { 
  PieChart, Pie, Cell, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend
} from 'recharts';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardService.getStats();
      setData(response.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

  const user = JSON.parse(localStorage.getItem('user'));
  const isAdmin = user?.roles?.includes('ADMIN');
  const isTechnician = user?.roles?.includes('TECHNICIAN');

  const stats = [
    { 
      label: isAdmin ? 'Total Complaints' : (isTechnician ? 'Assigned to Me' : 'My Complaints'), 
      value: data?.stats?.totalComplaints || 0, 
      change: data?.stats?.totalComplaints > 0 ? '+100%' : '0%', 
      icon: <TrendingUp size={24} />, 
      color: 'from-indigo-600 to-violet-600',
      shadow: 'shadow-indigo-100'
    },
    { 
      label: 'Pending', 
      value: data?.stats?.pendingComplaints || 0, 
      change: data?.stats?.totalComplaints > 0 
        ? `${Math.round((data.stats.pendingComplaints / data.stats.totalComplaints) * 100)}%`
        : '0%', 
      icon: <Clock size={24} />, 
      color: 'from-amber-500 to-orange-500',
      shadow: 'shadow-amber-100'
    },
    { 
      label: 'In Progress', 
      value: data?.stats?.inProgressComplaints || 0, 
      change: data?.stats?.totalComplaints > 0 
        ? `${Math.round((data.stats.inProgressComplaints / data.stats.totalComplaints) * 100)}%`
        : '0%', 
      icon: <Zap size={24} />, 
      color: 'from-blue-500 to-cyan-500',
      shadow: 'shadow-blue-100'
    },
    { 
      label: 'Resolved', 
      value: data?.stats?.resolvedComplaints || 0, 
      change: `${data?.stats?.resolutionRate || 0}%`, 
      icon: <CheckCircle2 size={24} />, 
      color: 'from-emerald-500 to-teal-500',
      shadow: 'shadow-emerald-100'
    },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Overview</h1>
          <p className="text-slate-500 mt-1 font-medium">Real-time performance analytics and recent activities.</p>
        </div>
        <Link to="/complaints/new" className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all duration-300 shadow-xl shadow-indigo-200 group active:scale-95 w-fit">
          <Zap size={18} fill="currentColor" />
          Create New Complaint
          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div 
            key={idx} 
            className={`relative overflow-hidden bg-white rounded-[2rem] p-8 border border-slate-100 hover:border-indigo-100 transition-all duration-500 group cursor-default shadow-sm hover:shadow-2xl ${stat.shadow}`}
          >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-[0.03] rounded-bl-full group-hover:opacity-[0.08] transition-opacity`}></div>
            
            <div className="flex items-center justify-between mb-6">
              <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg shadow-current/20 group-hover:scale-110 transition-transform duration-500`}>
                {stat.icon}
              </div>
              <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                stat.label === 'Resolved' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'
              }`}>
                {stat.change}
              </span>
            </div>
            
            <h3 className="text-4xl font-black text-slate-900 mb-1 tracking-tight">{stat.value}</h3>
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">{stat.label}</p>
          </div>
        ))}
      </div>

      {data?.categoryStats && Object.keys(data.categoryStats).length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-4 duration-1000">
          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-8 tracking-tight">
              {isAdmin ? 'System Categories' : 'Category Distribution'}
            </h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={Object.entries(data.categoryStats).map(([name, value]) => ({ name, value }))}
                    innerRadius={80}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {Object.entries(data.categoryStats).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={[
                        '#4f46e5', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b'
                      ][index % 5]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-8 tracking-tight">Resolution Overview</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: 'Pending', count: data.stats.pendingComplaints },
                  { name: 'In Progress', count: data.stats.inProgressComplaints },
                  { name: 'Resolved', count: data.stats.resolvedComplaints }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={40}>
                    {
                      [
                        { fill: '#f59e0b' },
                        { fill: '#3b82f6' },
                        { fill: '#10b981' }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))
                    }
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`bg-white rounded-[2.5rem] p-6 md:p-10 border border-slate-100 shadow-sm relative overflow-hidden group ${isAdmin ? 'lg:col-span-2' : 'col-span-full'}`}>
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Recent Complaints</h2>
              <p className="text-slate-400 text-sm font-medium mt-1">The last 5 issues reported in the system.</p>
            </div>
            <Link to="/complaints" className="text-indigo-600 text-sm font-bold hover:underline">View All</Link>
          </div>

          <div className="space-y-4">
            {data?.recent?.length > 0 ? (
              data.recent.map((complaint) => (
                <div key={complaint.id} className="flex items-center gap-4 md:gap-6 p-4 rounded-3xl hover:bg-slate-50 transition-colors duration-300 group/item">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-current/10 transition-all ${
                    complaint.priority === 'CRITICAL' ? 'bg-rose-500' : 'bg-indigo-400'
                  }`}>
                    {complaint.category?.name?.charAt(0) || 'C'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-bold text-slate-900 truncate">{complaint.title}</h4>
                    <p className="text-sm text-slate-400 font-medium mt-0.5 truncate">
                      {complaint.category?.name} • {new Date(complaint.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Link 
                    to={`/complaints/${complaint.id}`}
                    className="px-4 py-1.5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-xl opacity-0 group-hover/item:opacity-100 transition-opacity whitespace-nowrap"
                  >
                    View Details
                  </Link>
                </div>
              ))
            ) : (
              <div className="text-center py-20">
                <Activity size={48} className="mx-auto text-slate-200 mb-4" />
                <p className="text-slate-400 font-bold">No recent activity found</p>
              </div>
            )}
          </div>
        </div>

        {isAdmin && (
          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group h-fit">
            <div className="absolute -bottom-10 -right-10 opacity-10 group-hover:scale-110 transition-transform duration-1000">
              <UsersIcon size={240} />
            </div>
            
            <h2 className="text-2xl font-bold mb-2 tracking-tight">Staff Management</h2>
            <p className="text-indigo-100 text-sm font-medium mb-10 leading-relaxed">
              Monitor technician performance and system workload.
            </p>

            <div className="space-y-4">
              <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10">
                <p className="text-xs font-black text-indigo-200 uppercase tracking-widest mb-1">Avg Resolution Time</p>
                <p className="text-3xl font-black text-white">{data?.stats?.avgResponseTime || 45}<span className="text-sm ml-1 font-bold">mins</span></p>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10">
                <p className="text-xs font-black text-indigo-200 uppercase tracking-widest mb-1">Active Technicians</p>
                <p className="text-3xl font-black text-white">{data?.stats?.activeTechnicians || 0}<span className="text-sm ml-1 font-bold">online</span></p>
              </div>
            </div>

            <Link to="/users" className="mt-10 w-full py-4 bg-white text-indigo-600 rounded-2xl flex items-center justify-center font-extrabold text-sm hover:bg-indigo-50 transition-colors shadow-lg active:scale-95">
              Manage Technicians
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

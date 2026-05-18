import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { complaintService } from '../services/api';
import { createStompClient } from '../services/websocket';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  PlayCircle,
  Plus,
  ArrowRight,
  Inbox,
  FilterX
} from 'lucide-react';

const StatusBadge = ({ status }) => {
  const styles = {
    PENDING: 'bg-amber-50 text-amber-600 border-amber-100',
    IN_PROGRESS: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    RESOLVED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    REJECTED: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  const icons = {
    PENDING: <Clock size={14} />,
    IN_PROGRESS: <PlayCircle size={14} />,
    RESOLVED: <CheckCircle2 size={14} />,
    REJECTED: <AlertCircle size={14} />,
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 w-fit ${styles[status]}`}>
      {icons[status]}
      {status}
    </span>
  );
};

const PriorityBadge = ({ priority }) => {
  const styles = {
    LOW: 'text-slate-400',
    MEDIUM: 'text-indigo-500',
    HIGH: 'text-orange-500',
    CRITICAL: 'text-rose-600 font-black animate-pulse',
  };

  return (
    <span className={`text-xs font-bold uppercase tracking-widest flex items-center gap-1 ${styles[priority]}`}>
      <span className={`w-1.5 h-1.5 rounded-full bg-current`}></span>
      {priority}
    </span>
  );
};

const Complaints = () => {
  const [searchParams] = useSearchParams();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    if (searchParams.get('search')) {
      setSearch(searchParams.get('search'));
    }
  }, [searchParams]);

  useEffect(() => {
    fetchComplaints();

    const client = createStompClient((updatedComplaint) => {
      setComplaints(prev => {
        const index = prev.findIndex(c => c.id === updatedComplaint.id);
        if (index !== -1) {
          const newComplaints = [...prev];
          newComplaints[index] = updatedComplaint;
          return newComplaints;
        }
        return [updatedComplaint, ...prev];
      });
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await complaintService.getAll();
      setComplaints(response.data);
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
      // Fallback mock
      setComplaints([
        { id: 1, title: 'Water leakage in Room 204', category: { name: 'Plumbing' }, status: 'PENDING', priority: 'CRITICAL', createdAt: '2026-05-13' },
        { id: 2, title: 'WiFi disconnected on 3rd Floor', category: { name: 'Internet' }, status: 'IN_PROGRESS', priority: 'HIGH', createdAt: '2026-05-12' },
        { id: 3, title: 'Elevator not working', category: { name: 'Maintenance' }, status: 'RESOLVED', priority: 'MEDIUM', createdAt: '2026-05-10' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const filteredComplaints = complaints.filter(c => {
    const query = search.toLowerCase();
    const matchesSearch = 
      c.title.toLowerCase().includes(query) || 
      c.id.toString().includes(query) ||
      c.category.name.toLowerCase().includes(query) ||
      c.priority.toLowerCase().includes(query);
      
    const matchesStatus = filter === 'ALL' || c.status === filter;
    const matchesPriority = priorityFilter === 'ALL' || c.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Manage Complaints</h1>
          <p className="text-slate-500 mt-1 font-medium text-sm">Track and resolve issues across all service categories.</p>
        </div>
        <Link 
          to="/complaints/new"
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3.5 rounded-2xl font-bold hover:bg-indigo-700 transition-all duration-300 shadow-xl shadow-indigo-100 group active:scale-95 w-fit"
        >
          <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
          Register New Issue
        </Link>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by title..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-100 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2 whitespace-nowrap">Status:</span>
              {['ALL', 'PENDING', 'IN_PROGRESS', 'RESOLVED'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-300 ${
                    filter === f 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                      : 'bg-white text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {f.replace('_', ' ')}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2 whitespace-nowrap">Priority:</span>
              {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-300 ${
                    priorityFilter === p 
                      ? 'bg-rose-500 text-white shadow-lg shadow-rose-100' 
                      : 'bg-white text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Issue Details</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Priority</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                      <p className="text-sm font-bold text-slate-400">Loading complaints...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredComplaints.length > 0 ? (
                filteredComplaints.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <Link to={`/complaints/${complaint.id}`} className="font-bold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1 text-base">
                        {complaint.title}
                      </Link>
                      <div className="text-xs font-semibold text-slate-400 mt-1 flex items-center gap-2">
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded">#{complaint.id}</span>
                        <span>•</span>
                        <span>{new Date(complaint.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
                        {complaint.category.name}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <StatusBadge status={complaint.status} />
                    </td>
                    <td className="px-8 py-6">
                      <PriorityBadge priority={complaint.priority} />
                    </td>
                    <td className="px-8 py-6 text-right">
                      <Link 
                        to={`/complaints/${complaint.id}`}
                        className="inline-flex items-center gap-2 text-xs font-black text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 px-5 py-2.5 rounded-xl transition-all duration-300 group/btn"
                      >
                        VIEW
                        <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-8 py-24 text-center">
                    <div className="flex flex-col items-center gap-4 max-w-xs mx-auto">
                      <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-300">
                        {search ? <FilterX size={40} /> : <Inbox size={40} />}
                      </div>
                        <p className="text-lg font-bold text-slate-900">No matching issues</p>
                        <p className="text-sm font-medium text-slate-400 mt-1">
                          We couldn't find any issues matching your specific combination of filters.
                        </p>
                        <button 
                          onClick={() => {
                            setSearch('');
                            setFilter('ALL');
                            setPriorityFilter('ALL');
                          }}
                          className="mt-4 px-6 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-xs hover:bg-indigo-600 hover:text-white transition-all"
                        >
                          Clear All Filters
                        </button>
                      </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {filteredComplaints.length > 0 && (
          <div className="p-6 bg-slate-50/30 border-t border-slate-50 text-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Showing {filteredComplaints.length} of {complaints.length} total issues
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Complaints;

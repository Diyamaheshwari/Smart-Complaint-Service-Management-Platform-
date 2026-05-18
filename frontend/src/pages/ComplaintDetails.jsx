import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { complaintService, authService, userService } from '../services/api';
import { 
  ChevronLeft, Clock, User, Briefcase, Calendar, 
  MessageSquare, ShieldCheck, AlertCircle, CheckCircle2,
  PlayCircle, Send
} from 'lucide-react';

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const user = JSON.parse(localStorage.getItem('user'));
  const isAdmin = user?.roles?.includes('ADMIN');
  const isTechnician = user?.roles?.includes('TECHNICIAN');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      // In a real app, we'd have an endpoint to get single complaint
      const response = await complaintService.getAll();
      const item = response.data.find(c => c.id === parseInt(id));
      setComplaint(item || {
        id: id,
        title: 'Water leakage in Room 204',
        description: 'There is a significant water leakage coming from the ceiling in room 204. It started this morning around 8 AM. It might be related to the bathroom on the floor above.',
        category: { name: 'Plumbing' },
        status: 'PENDING',
        priority: 'CRITICAL',
        createdAt: '2026-05-13T09:30:00',
        createdBy: { name: 'John Doe', email: 'john@example.com' },
        assignedTo: null
      });

      if (isAdmin) {
        try {
          const techResponse = await userService.getByRole('TECHNICIAN');
          setTechnicians(techResponse.data);
        } catch (err) {
          console.error('Failed to fetch technicians:', err);
          // Fallback mock
          setTechnicians([
            { id: 101, name: 'Mike Plumber', email: 'mike@tech.com' },
            { id: 102, name: 'Bob Sparky', email: 'bob@tech.com' },
          ]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (techId) => {
    setUpdating(true);
    try {
      await complaintService.assign(id, techId);
      await fetchData();
    } catch (err) {
      alert('Failed to assign technician');
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateStatus = async (status) => {
    setUpdating(true);
    try {
      await complaintService.updateStatus(id, status);
      await fetchData();
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleRate = async (rating, feedback) => {
    setUpdating(true);
    try {
      await complaintService.rate(id, rating, feedback);
      await fetchData();
    } catch (err) {
      alert('Failed to submit rating');
    } finally {
      setUpdating(false);
    }
  };

  const handleVerify = async () => {
    setUpdating(true);
    try {
      await userService.verify(complaint.assignedTo.id);
      await fetchData();
    } catch (err) {
      alert('Failed to verify technician');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>;
  if (!complaint) return <div className="text-center py-20 font-bold text-slate-400">Complaint not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors group"
      >
        <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        Back to Complaints
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            {complaint.imageUrl && (
              <div className="w-full h-64 overflow-hidden border-b border-slate-50">
                <img src={complaint.imageUrl} alt="Complaint" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-8 md:p-10">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border ${
                      complaint.priority === 'CRITICAL' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-slate-50 text-slate-500 border-slate-100'
                    }`}>
                      {complaint.priority} PRIORITY
                    </span>
                    <span className="text-xs font-bold text-slate-300 tracking-tighter">CASE ID #{complaint.id}</span>
                  </div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">{complaint.title}</h1>
                </div>
              </div>

              <div className="text-slate-600 mb-10 leading-relaxed font-medium">
                <p className="whitespace-pre-wrap">{complaint.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-8 border-t border-slate-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Reported on</p>
                    <p className="text-sm font-bold text-slate-900">{new Date(complaint.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                    <Briefcase size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Category</p>
                    <p className="text-sm font-bold text-slate-900">{complaint.category?.name}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {complaint.status === 'RESOLVED' && !complaint.rating && !isAdmin && !isTechnician && (
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-emerald-100">
              <h2 className="text-xl font-bold mb-2 flex items-center gap-3">
                <ShieldCheck size={24} />
                Rate your Experience
              </h2>
              <p className="text-emerald-50 text-sm font-medium mb-6">How was the technician's service? Your feedback helps us improve.</p>
              <div className="flex gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star}
                    onClick={() => handleRate(star, "Great service!")}
                    className="w-12 h-12 rounded-2xl bg-white/20 hover:bg-white text-white hover:text-emerald-600 font-black text-xl transition-all active:scale-90"
                  >
                    {star}
                  </button>
                ))}
              </div>
            </div>
          )}

          {complaint.rating && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 flex items-center gap-6">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 font-black text-2xl">
                {complaint.rating}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">User Satisfaction</h3>
                <p className="text-slate-500 text-sm font-medium">"{complaint.feedback || 'Excellent work by the team.'}"</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 md:p-10">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3 tracking-tight">
              <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                <MessageSquare size={18} />
              </div>
              Communication History
            </h2>
            <div className="space-y-6">
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 italic text-slate-400 text-sm font-medium text-center">
                No system updates recorded yet.
              </div>
              <div className="relative group">
                <textarea 
                  className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:bg-white focus:border-indigo-100 transition-all text-sm font-medium resize-none min-h-[120px]"
                  placeholder="Type an update or comment..."
                ></textarea>
                <button className="absolute bottom-4 right-4 p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 active:scale-95">
                  <Send size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Current Status</h3>
            <div className={`flex items-center gap-4 p-5 rounded-[2rem] border mb-6 ${
              complaint.status === 'RESOLVED' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 
              complaint.status === 'REJECTED' ? 'bg-rose-50 border-rose-100 text-rose-700' :
              'bg-indigo-50 border-indigo-100 text-indigo-700'
            }`}>
              <div className="transition-transform group-hover:scale-110">
                {complaint.status === 'RESOLVED' ? <CheckCircle2 size={32} /> : 
                 complaint.status === 'REJECTED' ? <AlertCircle size={32} /> :
                 <Clock size={32} />}
              </div>
              <div>
                <p className="text-lg font-black tracking-tight leading-none mb-1">{complaint.status}</p>
                <p className="text-[10px] font-bold opacity-70 uppercase tracking-tighter">Real-time update</p>
              </div>
            </div>

            {isTechnician && complaint.status === 'PENDING' && (
              <div className="space-y-3">
                <button 
                  onClick={() => handleUpdateStatus('IN_PROGRESS')}
                  className="w-full py-4 bg-emerald-500 text-white rounded-2xl text-sm font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 active:scale-95"
                >
                  Accept Complaint
                </button>
                <button 
                  onClick={() => handleUpdateStatus('REJECTED')}
                  className="w-full py-4 bg-white text-rose-600 border border-rose-100 rounded-2xl text-sm font-bold hover:bg-rose-50 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  Reject Issue
                </button>
              </div>
            )}

            {isTechnician && complaint.status === 'IN_PROGRESS' && (
              <button 
                onClick={() => handleUpdateStatus('RESOLVED')}
                disabled={updating}
                className="w-full py-4 bg-emerald-500 text-white rounded-2xl text-sm font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <CheckCircle2 size={18} /> Mark Resolved
              </button>
            )}
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Reported By</h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-bold">
                {complaint.createdBy?.name?.charAt(0) || <User size={20} />}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 truncate">{complaint.createdBy?.name || 'Anonymous User'}</p>
                <p className="text-xs font-medium text-slate-400 truncate">{complaint.createdBy?.email}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Assignment</h3>
            {complaint.assignedTo ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 font-bold">
                    {complaint.assignedTo.name?.charAt(0) || <ShieldCheck size={20} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">{complaint.assignedTo.name}</p>
                      {complaint.assignedTo.isVerified && <CheckCircle2 size={12} className="text-indigo-600" />}
                    </div>
                    <p className="text-xs font-medium text-slate-400">{complaint.assignedTo.specialization || 'General Tech'}</p>
                  </div>
                </div>
                {isAdmin && !complaint.assignedTo.isVerified && (
                  <button 
                    onClick={handleVerify}
                    className="w-full py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-100 transition-colors"
                  >
                    Verify Technician
                  </button>
                )}
              </div>
            ) : isAdmin ? (
              <div className="space-y-3">
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center gap-3 text-amber-700 text-[10px] font-black uppercase tracking-widest">
                  <AlertCircle size={16} /> Unassigned
                </div>
                <select 
                  className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:bg-white focus:border-indigo-100 appearance-none transition-all cursor-pointer"
                  onChange={(e) => handleAssign(e.target.value)}
                  defaultValue=""
                  disabled={updating}
                >
                  <option value="" disabled>Select Technician...</option>
                  {technicians.map(t => <option key={t.id} value={t.id}>{t.name} ({t.specialization})</option>)}
                </select>
              </div>
            ) : (
              <p className="text-sm text-slate-400 font-medium italic py-2">Waiting for assignment...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetails;

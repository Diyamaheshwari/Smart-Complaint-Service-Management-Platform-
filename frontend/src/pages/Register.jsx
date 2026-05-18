import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  ShieldCheck, 
  ArrowRight,
  AlertCircle,
  Loader2,
  ChevronLeft,
  Briefcase,
  PlusCircle
} from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contact: '',
    password: '',
    role: 'USER'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.register(formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden font-['Plus_Jakarta_Sans']">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-100/40 rounded-full blur-3xl -mr-64 -mt-64"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-100/40 rounded-full blur-3xl -ml-64 -mb-64"></div>

      <div className="w-full max-w-[1100px] bg-white rounded-[3rem] shadow-2xl shadow-indigo-100 overflow-hidden flex relative z-10 border border-slate-100 flex-row-reverse">
        {/* Left Side - Hero (Reversed) */}
        <div className="hidden lg:flex flex-1 bg-gradient-to-br from-indigo-700 to-indigo-900 p-16 flex-col justify-between relative overflow-hidden text-white">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-20 -mt-20 blur-2xl"></div>
          
          <div className="flex items-center gap-3">
            <PlusCircle size={32} />
            <span className="text-2xl font-black tracking-tight">SmartSolve</span>
          </div>

          <div className="space-y-8">
            <div className="space-y-2">
              <p className="text-indigo-300 font-bold tracking-widest uppercase text-xs">Join our community</p>
              <h1 className="text-5xl font-black leading-tight tracking-tight">
                Start Resolving <br />Issues Faster.
              </h1>
            </div>
            <div className="space-y-6">
              {[
                { title: 'Smart Assignment', desc: 'AI-powered technician matching.' },
                { title: 'Real-time Tracking', desc: 'Live status updates on your dashboard.' },
                { title: 'Instant Support', desc: 'Communication history at your fingertips.' }
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="w-6 h-6 bg-emerald-400 rounded-full flex items-center justify-center text-indigo-900">
                    <ShieldCheck size={14} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{item.title}</h4>
                    <p className="text-indigo-200 text-xs mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-indigo-300 text-xs font-semibold">© 2026 SmartSolve Management System</p>
        </div>

        {/* Right Side - Form */}
        <div className="flex-1 p-10 md:p-16 flex flex-col justify-center overflow-y-auto max-h-[90vh]">
          <div className="max-w-md mx-auto w-full">
            <Link to="/login" className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors mb-8 font-bold text-sm group">
              <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              Back to Sign In
            </Link>

            <div className="mb-8 text-center lg:text-left">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Create Account</h2>
              <p className="text-slate-400 font-semibold">Join thousands of users today.</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-sm font-bold animate-in zoom-in-95 duration-300">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={16} />
                    <input 
                      type="text" 
                      required
                      className="w-full bg-slate-50 border-2 border-transparent rounded-xl py-3 pl-11 pr-4 text-sm font-semibold focus:ring-4 focus:ring-indigo-50 focus:bg-white focus:border-indigo-100 outline-none transition-all duration-300"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Role</label>
                  <select 
                    className="w-full bg-slate-50 border-2 border-transparent rounded-xl py-3 px-4 text-sm font-semibold focus:ring-4 focus:ring-indigo-50 focus:bg-white focus:border-indigo-100 outline-none transition-all duration-300 appearance-none"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="USER">Resident / User</option>
                    <option value="TECHNICIAN">Technician</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                </div>
              </div>

              {formData.role === 'TECHNICIAN' && (
                <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-300">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Specialization</label>
                  <div className="relative group">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={16} />
                    <input 
                      type="text" 
                      required
                      className="w-full bg-slate-50 border-2 border-transparent rounded-xl py-3 pl-11 pr-4 text-sm font-semibold focus:ring-4 focus:ring-indigo-50 focus:bg-white focus:border-indigo-100 outline-none transition-all duration-300"
                      placeholder="e.g. Plumbing, Electrical, HVAC"
                      value={formData.specialization || ''}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={16} />
                  <input 
                    type="email" 
                    required
                    className="w-full bg-slate-50 border-2 border-transparent rounded-xl py-3 pl-11 pr-4 text-sm font-semibold focus:ring-4 focus:ring-indigo-50 focus:bg-white focus:border-indigo-100 outline-none transition-all duration-300"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Number</label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={16} />
                  <input 
                    type="tel" 
                    required
                    className="w-full bg-slate-50 border-2 border-transparent rounded-xl py-3 pl-11 pr-4 text-sm font-semibold focus:ring-4 focus:ring-indigo-50 focus:bg-white focus:border-indigo-100 outline-none transition-all duration-300"
                    placeholder="+1 (555) 000-0000"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={16} />
                  <input 
                    type="password" 
                    required
                    className="w-full bg-slate-50 border-2 border-transparent rounded-xl py-3 pl-11 pr-4 text-sm font-semibold focus:ring-4 focus:ring-indigo-50 focus:bg-white focus:border-indigo-100 outline-none transition-all duration-300"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-indigo-600 text-white font-black py-4 rounded-xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3 mt-6 group"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : (
                  <>
                    Create Account
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

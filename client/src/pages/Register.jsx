import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { User, Mail, Lock, ArrowRight, Shield, UserCheck } from 'lucide-react';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import Logo from '../components/Logo';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });
  const navigate = useNavigate();
  const setAuth = useAuthStore(s => s.setAuth);

  const mutation = useMutation({
    mutationFn: (data) => api.post('/auth/register', data).then(r => r.data),
    onSuccess: ({ user, token }) => {
      setAuth(user, token);
      toast.success('Account created — welcome to TaskFlow');
      navigate('/dashboard');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Registration failed'),
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-mesh bg-surface-50 dark:bg-surface-950">
      <div className="w-full max-w-md animate-rise">
        <div className="flex justify-center mb-6">
          <Logo size={44} showWordmark wordmarkClassName="text-surface-900 dark:text-white text-2xl" />
        </div>

        <div className="card p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Get started</h1>
            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1.5">Build your workspace in under a minute.</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
            <div>
              <label className="label">Full name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input required value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="input pl-10" placeholder="Your name" />
              </div>
            </div>
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input type="email" required value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  className="input pl-10" placeholder="you@company.com" />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input type="password" required minLength={6} value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  className="input pl-10" placeholder="At least 6 characters" />
              </div>
            </div>

            <div>
              <label className="label">Choose role</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'member', label: 'Member', desc: 'View & update tasks', icon: UserCheck },
                  { value: 'admin',  label: 'Admin',  desc: 'Full access',         icon: Shield },
                ].map(opt => {
                  const Icon = opt.icon;
                  const active = form.role === opt.value;
                  return (
                    <button key={opt.value} type="button"
                      onClick={() => setForm(p => ({ ...p, role: opt.value }))}
                      className={`p-3 rounded-xl border-2 text-left transition-all
                        ${active
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                          : 'border-surface-200 dark:border-surface-700 hover:border-surface-300 dark:hover:border-surface-600'}`}>
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${active ? 'text-primary-600' : 'text-surface-500'}`} />
                        <span className={`text-sm font-semibold ${active ? 'text-primary-700 dark:text-primary-300' : 'text-surface-700 dark:text-surface-200'}`}>
                          {opt.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-surface-500 mt-1">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="submit" disabled={mutation.isPending} className="btn-primary w-full py-3 mt-2">
              {mutation.isPending ? 'Creating account…' : <>Create account <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-surface-500 dark:text-surface-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

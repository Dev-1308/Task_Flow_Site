import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Boxes, Users, CheckCircle, X, ArrowUpRight, Search } from 'lucide-react';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import EmptyState from '../components/EmptyState';

export default function Projects() {
  const user = useAuthStore(s => s.user);
  const qc = useQueryClient();
  const [show, setShow] = useState(false);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ name: '', description: '' });

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.get('/projects').then(r => r.data),
  });

  const create = useMutation({
    mutationFn: (data) => api.post('/projects', data).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project created');
      setShow(false);
      setForm({ name: '', description: '' });
    },
    onError: () => toast.error('Failed to create project'),
  });

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    (p.description || '').toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-surface-900 dark:text-white">Projects</h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
            {projects.length} project{projects.length === 1 ? '' : 's'} in your workspace
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search…" className="input pl-10 w-56" />
          </div>
          {user?.role === 'admin' && (
            <button onClick={() => setShow(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> New project
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-40 bg-surface-100 dark:bg-surface-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="card">
          <EmptyState icon={Boxes} title="No projects yet"
            description={user?.role === 'admin' ? "Create your first project to start." : "Ask an admin to add you to a project."}
            action={user?.role === 'admin' && (
              <button onClick={() => setShow(true)} className="btn-primary">
                <Plus className="w-4 h-4" /> Create your first project
              </button>
            )} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(p => {
            const progress = p.task_count > 0 ? Math.round((p.done_count / p.task_count) * 100) : 0;
            return (
              <Link key={p.id} to={`/projects/${p.id}`}
                className="card p-5 hover:shadow-pop hover:border-primary-200 dark:hover:border-primary-700 transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white">
                    <Boxes className="w-5 h-5" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-surface-300 dark:text-surface-600 group-hover:text-primary-500 transition-colors" />
                </div>
                <h3 className="font-semibold text-surface-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2">
                  {p.name}
                </h3>
                {p.description && <p className="text-sm text-surface-500 dark:text-surface-400 mt-1 line-clamp-2">{p.description}</p>}

                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-xs text-surface-600 dark:text-surface-400">
                    <span className="font-medium">Progress</span>
                    <span className="tabular-nums">{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all"
                         style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800 text-xs">
                  <div className="flex items-center gap-1.5 text-surface-500 dark:text-surface-400">
                    <Users className="w-3.5 h-3.5" />
                    <span>{p.member_count} member{p.member_count == 1 ? '' : 's'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-surface-500 dark:text-surface-400">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span className="tabular-nums">{p.done_count}/{p.task_count}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {show && (
        <div className="fixed inset-0 bg-surface-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade">
          <div className="card p-6 w-full max-w-md shadow-pop animate-rise">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-surface-900 dark:text-white">New project</h2>
              <button onClick={() => setShow(false)} className="text-surface-400 hover:text-surface-900 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); create.mutate(form); }} className="space-y-4">
              <div>
                <label className="label">Name</label>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="input" placeholder="e.g. Q1 Marketing Launch" autoFocus />
              </div>
              <div>
                <label className="label">Description (optional)</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={3} className="input resize-none" placeholder="What's this project about?" />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setShow(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={create.isPending} className="btn-primary">
                  {create.isPending ? 'Creating…' : 'Create project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

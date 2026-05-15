import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ListTodo, Loader2, CheckCircle, AlertCircle, Inbox, Calendar,
  TrendingUp, Activity, Boxes, ArrowUpRight
} from 'lucide-react';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import EmptyState from '../components/EmptyState';

const STATUS_META = {
  todo:        { label: 'To Do',       color: 'bg-surface-400' },
  in_progress: { label: 'In Progress', color: 'bg-primary-500' },
  review:      { label: 'Review',      color: 'bg-amber-500' },
  done:        { label: 'Done',        color: 'bg-accent-500' },
};

function StatCard({ label, value, icon: Icon, accent, sub }) {
  const accents = {
    primary: 'bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300',
    amber:   'bg-amber-50   text-amber-600   dark:bg-amber-500/15   dark:text-amber-300',
    accent:  'bg-accent-50  text-accent-600  dark:bg-accent-500/15  dark:text-accent-300',
    rose:    'bg-rose-50    text-rose-600    dark:bg-rose-500/15    dark:text-rose-300',
  };
  return (
    <div className="card p-5 hover:shadow-card transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-semibold text-surface-500 dark:text-surface-400">{label}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accents[accent]}`}>
          <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
        </div>
      </div>
      <p className="text-3xl font-bold text-surface-900 dark:text-white tabular-nums">{value ?? 0}</p>
      {sub && <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">{sub}</p>}
    </div>
  );
}

function StatusBar({ byStatus = {}, total = 0 }) {
  if (total === 0) {
    return (
      <div>
        <div className="h-3 rounded-full bg-surface-100 dark:bg-surface-800" />
        <p className="text-xs text-surface-500 dark:text-surface-400 text-center pt-3">No tasks yet — create one to see the breakdown.</p>
      </div>
    );
  }
  const order = ['todo', 'in_progress', 'review', 'done'];
  return (
    <div className="space-y-4">
      <div className="flex h-3 rounded-full overflow-hidden bg-surface-100 dark:bg-surface-800">
        {order.map(s => {
          const v = byStatus[s] || 0;
          const pct = (v / total) * 100;
          return pct > 0 ? <div key={s} className={STATUS_META[s].color} style={{ width: `${pct}%` }} title={`${STATUS_META[s].label}: ${v}`} /> : null;
        })}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {order.map(s => {
          const v = byStatus[s] || 0;
          const pct = total > 0 ? Math.round((v / total) * 100) : 0;
          return (
            <div key={s} className="flex items-center gap-2.5">
              <div className={`w-2.5 h-2.5 rounded-full ${STATUS_META[s].color}`} />
              <div>
                <p className="text-xs text-surface-500 dark:text-surface-400">{STATUS_META[s].label}</p>
                <p className="text-sm font-semibold text-surface-900 dark:text-white tabular-nums">
                  {v} <span className="text-surface-400 font-normal text-xs">· {pct}%</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProjectRow({ p }) {
  const total = parseInt(p.total_tasks) || 0;
  const done  = parseInt(p.done_tasks)  || 0;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <Link to={`/projects/${p.id}`}
      className="flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors group">
      <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center shrink-0">
        <Boxes className="w-4 h-4 text-primary-600 dark:text-primary-300" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-3 mb-1.5">
          <p className="text-sm font-semibold text-surface-900 dark:text-white truncate">{p.name}</p>
          <span className="text-xs tabular-nums text-surface-500 dark:text-surface-400 shrink-0">{done}/{total}</span>
        </div>
        <div className="h-1.5 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all"
               style={{ width: `${pct}%` }} />
        </div>
      </div>
      <ArrowUpRight className="w-4 h-4 text-surface-300 dark:text-surface-600 group-hover:text-primary-500 transition-colors" />
    </Link>
  );
}

export default function Dashboard() {
  const user = useAuthStore(s => s.user);
  const isAdmin = user?.role === 'admin';
  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get('/dashboard/stats').then(r => r.data),
    enabled: isAdmin,
  });
  const { data: myTasks } = useQuery({
    queryKey: ['my-tasks'],
    queryFn: () => api.get('/dashboard/my-tasks').then(r => r.data),
  });

  return (
    <div className="space-y-7 animate-fade">
      <div>
        <p className="text-sm text-surface-500 dark:text-surface-400">
          {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="text-3xl font-bold text-surface-900 dark:text-white mt-1">
          {greeting}, {user?.name?.split(' ')[0] || 'there'}.
        </h1>
        <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
          {isAdmin ? "Here's your team at a glance." : "Here's what's on your plate."}
        </p>
      </div>

      {isAdmin && stats && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total tasks" value={stats.totalTasks} icon={ListTodo} accent="primary"
              sub={`${stats.projectStats?.length || 0} project${stats.projectStats?.length === 1 ? '' : 's'}`} />
            <StatCard label="In progress" value={stats.byStatus?.in_progress || 0} icon={Loader2} accent="amber"
              sub="Currently active" />
            <StatCard label="Completed" value={stats.byStatus?.done || 0} icon={CheckCircle} accent="accent"
              sub={stats.totalTasks ? `${Math.round(((stats.byStatus?.done || 0) / stats.totalTasks) * 100)}% complete` : 'No tasks yet'} />
            <StatCard label="Overdue" value={stats.overdue?.length || 0} icon={AlertCircle} accent="rose"
              sub={stats.overdue?.length ? 'Needs attention' : 'All on track'} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="card p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary-500" />
                    Task distribution
                  </h3>
                  <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5">Status breakdown across all projects</p>
                </div>
              </div>
              <StatusBar byStatus={stats.byStatus} total={stats.totalTasks} />
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500" />
                  Overdue
                </h3>
                {stats.overdue?.length > 0 && (
                  <span className="chip bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300">
                    {stats.overdue.length}
                  </span>
                )}
              </div>
              {stats.overdue?.length > 0 ? (
                <div className="space-y-2.5">
                  {stats.overdue.slice(0, 4).map(t => (
                    <div key={t.id} className="flex items-start justify-between gap-3 pb-2.5 border-b border-surface-100 dark:border-surface-800 last:border-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{t.title}</p>
                        <p className="text-xs text-surface-500 mt-0.5">{t.project_name}</p>
                      </div>
                      <span className="text-[11px] font-medium text-rose-600 shrink-0 mt-0.5">
                        {new Date(t.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center py-6 text-center">
                  <CheckCircle className="w-8 h-8 text-accent-500 mb-2" />
                  <p className="text-sm font-medium text-surface-900 dark:text-white">All caught up</p>
                  <p className="text-xs text-surface-500 mt-0.5">Nothing overdue.</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="card p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                    <Boxes className="w-4 h-4 text-primary-500" />
                    Project progress
                  </h3>
                  <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5">Completion status across projects</p>
                </div>
                <Link to="/projects" className="text-xs font-semibold text-primary-600 hover:underline">View all →</Link>
              </div>
              {stats.projectStats?.length > 0 ? (
                <div className="space-y-1">
                  {stats.projectStats.slice(0, 6).map(p => <ProjectRow key={p.id} p={p} />)}
                </div>
              ) : (
                <EmptyState icon={Boxes} title="No projects yet"
                  description="Create your first project to start tracking work." />
              )}
            </div>

            <div className="card p-6">
              <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-primary-500" />
                Recent activity
              </h3>
              {stats.recentActivity?.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentActivity.slice(0, 6).map((a, i) => (
                    <div key={i} className="flex gap-3 text-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-surface-700 dark:text-surface-200">
                          <span className="font-semibold text-surface-900 dark:text-white">{a.user_name || 'Someone'}</span>{' '}
                          <span className="text-surface-500">{a.details || a.action}</span>
                        </p>
                        <p className="text-surface-400 mt-0.5">
                          {new Date(a.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-surface-500 text-center py-4">No activity yet.</p>
              )}
            </div>
          </div>
        </>
      )}

      {/* My tasks (everyone) */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
              <Inbox className="w-4 h-4 text-primary-500" />
              My tasks
            </h3>
            <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5">
              {myTasks?.length || 0} task{myTasks?.length === 1 ? '' : 's'} assigned to you
            </p>
          </div>
        </div>
        {!myTasks?.length ? (
          <EmptyState icon={CheckCircle} title="You're all clear"
            description="No tasks assigned to you right now." />
        ) : (
          <div className="space-y-1.5">
            {myTasks.map(t => (
              <div key={t.id}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-colors
                  ${t.is_overdue
                    ? 'border-rose-200 bg-rose-50/40 dark:border-rose-900/40 dark:bg-rose-950/10'
                    : 'border-surface-200/70 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800/40'}`}>
                <div className={`w-2 h-2 rounded-full shrink-0 ${STATUS_META[t.status]?.color || 'bg-surface-300'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{t.title}</p>
                  <p className="text-xs text-surface-500 mt-0.5">{t.project_name}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {t.due_date && (
                    <span className={`chip ${t.is_overdue ? 'bg-rose-100 text-rose-700' : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300'}`}>
                      <Calendar className="w-3 h-3" />
                      {new Date(t.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                  <span className={`chip capitalize ${
                    t.status === 'done'        ? 'bg-accent-100 text-accent-700' :
                    t.status === 'in_progress' ? 'bg-primary-100 text-primary-700' :
                    t.status === 'review'      ? 'bg-amber-100 text-amber-700' :
                                                  'bg-surface-100 text-surface-700'
                  }`}>
                    {t.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

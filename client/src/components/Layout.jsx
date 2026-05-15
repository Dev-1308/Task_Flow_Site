import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LayoutGrid, Boxes, User, Sun, Moon, LogOut } from 'lucide-react';
import useAuthStore from '../store/authStore';
import api from '../api/axios';
import Logo from './Logo';

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/projects',  label: 'Projects', icon: Boxes },
  { to: '/profile',   label: 'Profile',  icon: User },
];

export default function Layout() {
  const { user, setUser, logout } = useAuthStore();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => api.get('/auth/me').then(r => r.data),
    enabled: !user,
  });
  useEffect(() => { if (me && !user) setUser(me); }, [me, user, setUser]);

  useEffect(() => {
    if (dark) { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); }
    else      { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light'); }
  }, [dark]);

  return (
    <div className="flex h-screen overflow-hidden bg-surface-50 dark:bg-surface-950">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-white dark:bg-surface-900 border-r border-surface-200/70 dark:border-surface-800 flex flex-col">
        <div className="px-5 py-5">
          <Logo size={32} showWordmark />
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {NAV.map(n => {
            const Icon = n.icon;
            return (
              <NavLink key={n.to} to={n.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                   ${isActive
                     ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300'
                     : 'text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800'}`
                }>
                <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
                <span>{n.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-surface-200/70 dark:border-surface-800 space-y-1">
          <div className="flex items-center gap-2.5 px-2 py-2 mb-1">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold"
              style={{ backgroundColor: user?.avatar_color || '#6366f1' }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-surface-900 dark:text-white">{user?.name}</p>
              <p className="text-[11px] text-surface-500 capitalize">{user?.role}</p>
            </div>
          </div>
          <button onClick={() => setDark(d => !d)}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-xl">
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {dark ? 'Light' : 'Dark'} theme
          </button>
          <button onClick={() => { logout(); navigate('/login'); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl">
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto bg-mesh">
        <div className="max-w-7xl mx-auto p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

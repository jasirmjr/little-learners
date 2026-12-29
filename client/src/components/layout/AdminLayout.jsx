import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Logo from '../common/Logo';
import Icon from '../common/Icon';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/admin', label: 'Overview', icon: 'grid', end: true },
  { to: '/admin/categories', label: 'Categories', icon: 'folder' },
  { to: '/admin/videos', label: 'Stories', icon: 'video' },
  { to: '/admin/institutes', label: 'Institutes', icon: 'building' },
  { to: '/admin/users', label: 'Members', icon: 'users' },
  { to: '/admin/orders', label: 'Payments', icon: 'receipt' },
  { to: '/admin/comments', label: 'Comments', icon: 'chat' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <aside className="pattern-fun flex h-full w-64 max-w-[82vw] flex-col bg-primary-950 px-4 py-5 text-white">
      <div className="flex items-center justify-between px-2">
        <Logo to="/admin" light />
        <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden" aria-label="Close menu">
          <Icon name="close" />
        </button>
      </div>
      <nav className="mt-8 min-h-0 flex-1 space-y-1 overflow-y-auto">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive ? 'bg-gold-400 text-primary-950' : 'text-white/70 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon name={item.icon} className="h-[18px] w-[18px]" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 pt-4">
        <p className="truncate px-2 text-xs text-white/50">{user?.email}</p>
        <div className="mt-2 flex gap-1">
          <NavLink to="/dashboard" className="flex-1 rounded-lg px-2 py-2 text-xs text-white/70 hover:bg-white/5">
            View as member
          </NavLink>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="rounded-lg px-2 py-2 text-xs text-white/70 hover:bg-white/5"
          >
            Log out
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-sand/40">
      <div className="sticky top-0 hidden h-screen lg:block">{sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-50 flex h-[100dvh] lg:hidden">
          {sidebar}
          <div className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-14 items-center border-b border-primary-900/5 bg-white px-4 lg:hidden">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2" aria-label="Menu">
            <Icon name="menu" />
          </button>
          <span className="ml-2 font-heading font-bold text-primary-900">Admin</span>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 2xl:max-w-7xl">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

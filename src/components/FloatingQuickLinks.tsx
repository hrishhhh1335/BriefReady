import { NavLink } from 'react-router-dom';
import {
  Compass,
  Info,
  Layers,
  LayoutDashboard,
  Sparkles,
  Wrench,
} from 'lucide-react';

const QUICK_LINKS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Product', to: '/product', icon: Compass },
  { label: 'How it works', to: '/how-it-works', icon: Layers },
  { label: 'Features', to: '/features', icon: Sparkles },
  { label: 'About', to: '/about', icon: Info },
  { label: 'Workspace', to: '/workspace', icon: Wrench },
];

export function FloatingQuickLinks() {
  return (
    <nav
      aria-label="Floating quick links"
      className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 max-w-[calc(100vw-1.5rem)] no-print"
    >
      <div className="flex items-center gap-0.5 overflow-x-auto rounded-full border border-slate-200/90 bg-white/92 px-1.5 py-1.5 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.18)] backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/90">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-navy-900 text-white dark:bg-brand-600'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span className="hidden sm:inline">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

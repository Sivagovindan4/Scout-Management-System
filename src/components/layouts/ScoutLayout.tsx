import { ReactNode, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';
import {
  LayoutDashboard, UserPlus, Star, FileCheck, LogOut, Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const navItems = [
  { title: 'Dashboard', path: '/scout/dashboard', icon: LayoutDashboard },
  { title: 'Add Player', path: '/scout/add-player', icon: UserPlus },
  { title: 'Rate Players', path: '/scout/rate-players', icon: Star },
  { title: 'My Submissions', path: '/scout/submissions', icon: FileCheck },
];

export function ScoutLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { username, logout, isAuthenticated, role } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || role !== 'scout') navigate('/scout/login');
  }, [isAuthenticated, role, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/scout/login');
  };

  return (
    <div className="flex min-h-screen">
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-sidebar">
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          <Zap className="h-6 w-6 text-accent" />
          <span className="text-lg font-bold text-accent">CricketElite</span>
        </div>
        <div className="px-4 py-3">
          <div className="rounded-lg bg-sidebar-accent px-3 py-2">
            <p className="text-xs text-muted-foreground">Logged in as Scout</p>
            <p className="text-sm font-medium text-sidebar-foreground">{username || 'Scout'}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-accent/10 text-accent'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.title}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-3">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>
      <main className="ml-64 flex-1 p-6">
        {children}
      </main>
    </div>
  );
}

import { ReactNode, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';
import {
  LayoutDashboard, Users, BarChart3, Activity, GitCompare,
  Puzzle, UserCog, LogOut, Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const navItems = [
  { title: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { title: 'Players', path: '/admin/players', icon: Users },
  { title: 'Analysis Hub', path: '/admin/analysis', icon: BarChart3 },
  { title: 'Scout Activity', path: '/admin/scout-activity', icon: Activity },
  { title: 'Comparison', path: '/admin/comparison', icon: GitCompare },
  { title: 'Team Builder', path: '/admin/team-builder', icon: Puzzle },
  { title: 'Scouts', path: '/admin/scouts', icon: UserCog },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { username, logout, isAuthenticated, role } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || role !== 'admin') navigate('/admin/login');
  }, [isAuthenticated, role, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-sidebar">
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          <Zap className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold gradient-text">CricketElite</span>
        </div>
        <div className="px-4 py-3">
          <div className="rounded-lg bg-sidebar-accent px-3 py-2">
            <p className="text-xs text-muted-foreground">Logged in as Admin</p>
            <p className="text-sm font-medium text-sidebar-foreground">{username || 'Admin'}</p>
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
                    ? 'bg-primary/10 text-primary'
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

      {/* Main content */}
      <main className="ml-64 flex-1 p-6">
        {children}
      </main>
    </div>
  );
}

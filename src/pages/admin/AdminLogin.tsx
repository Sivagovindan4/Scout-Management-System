import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Zap, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useLoginMutation } from '@/lib/api-queries';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const loginMutation = useLoginMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const username = email.trim() || 'admin';
      const result = await loginMutation.mutateAsync({ username, password });
      login(result.role, result.username, result.token, result.scoutId || '');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">
            <span className="gradient-text">CricketElite</span>
          </h1>
          <p className="mt-2 text-muted-foreground">Admin Control Panel</p>
        </div>

        <form onSubmit={handleSubmit} className="stat-card space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Username</Label>
            <Input
              id="email"
              placeholder="admin"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-muted border-border"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-muted border-border"
            />
          </div>
          <Button type="submit" className="w-full">
            <Zap className="mr-2 h-4 w-4" />
            {loginMutation.isPending ? 'Signing in…' : 'Sign In as Admin'}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Use the admin password configured for this deployment.
          </p>
        </form>
      </div>
    </div>
  );
}

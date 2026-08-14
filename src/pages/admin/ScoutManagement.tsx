import { AdminLayout } from '@/components/layouts/AdminLayout';
import { useAddScoutMutation, useDeleteScoutMutation, useScouts } from '@/lib/api-queries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function ScoutManagement() {
  const { data: scouts = [], isLoading } = useScouts();
  const addMutation = useAddScoutMutation();
  const deleteMutation = useDeleteScoutMutation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <AdminLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">Scout Management</h1>
          <p className="text-muted-foreground">Manage scout accounts and permissions</p>
        </div>

        <div className="analysis-module">
          <h3 className="mb-4 font-semibold">Add Scout</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="bg-muted border-border" />
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (login username)" className="bg-muted border-border" />
            <Button
              className="bg-primary text-primary-foreground"
              disabled={addMutation.isPending || !name.trim() || !email.trim()}
              onClick={async () => {
                try {
                  await addMutation.mutateAsync({ name: name.trim(), email: email.trim() });
                  toast.success('Scout added (default password: scout123)');
                  setName('');
                  setEmail('');
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : 'Failed to add scout');
                }
              }}
            >
              <UserPlus className="mr-2 h-4 w-4" />
              {addMutation.isPending ? 'Adding…' : 'Add'}
            </Button>
          </div>
        </div>

        <div className="analysis-module overflow-x-auto">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading scouts…</p>
          ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-3 font-medium">Scout ID</th>
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Email</th>
                <th className="pb-3 font-medium">Players</th>
                <th className="pb-3 font-medium">Ratings</th>
                <th className="pb-3 font-medium">Accuracy</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {scouts.map((s) => (
                <tr key={s.id} className="border-b border-border/50">
                  <td className="py-3 font-mono text-xs text-muted-foreground">{s.scoutId}</td>
                  <td className="py-3 font-medium">{s.name}</td>
                  <td className="py-3 text-muted-foreground">{s.email}</td>
                  <td className="py-3 font-mono">{s.totalPlayersAdded}</td>
                  <td className="py-3 font-mono">{s.totalRatingsSubmitted}</td>
                  <td className="py-3"><span className={s.accuracyScore >= 85 ? 'score-high' : s.accuracyScore >= 75 ? 'score-medium' : 'score-low'}>{s.accuracyScore}%</span></td>
                  <td className="py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${s.isActive ? 'bg-accent/15 text-accent' : 'bg-destructive/15 text-destructive'}`}>{s.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td className="py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-destructive"
                      disabled={deleteMutation.isPending}
                      onClick={async () => {
                        const ok = window.confirm(`Remove scout ${s.name}? This also removes their login and ratings.`);
                        if (!ok) return;
                        try {
                          await deleteMutation.mutateAsync(s.id);
                          toast.success('Scout removed');
                        } catch (err) {
                          toast.error(err instanceof Error ? err.message : 'Failed to remove scout');
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

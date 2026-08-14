import { ScoutLayout } from '@/components/layouts/ScoutLayout';
import { useDeleteSubmissionMutation, useRatings } from '@/lib/api-queries';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

export default function MySubmissions() {
  const scoutId = useAuthStore((s) => s.scoutId);
  const { data: myRatings = [], isLoading } = useRatings(scoutId || undefined);
  const deleteMutation = useDeleteSubmissionMutation();

  return (
    <ScoutLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">My Submissions</h1>
          <p className="text-muted-foreground">{isLoading ? 'Loading…' : `${myRatings.length} ratings submitted`}</p>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <p className="text-muted-foreground">Loading submissions…</p>
          ) : (
            myRatings.map((r) => (
              <div key={r.id} className="analysis-module">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{r.playerName}</h3>
                    <p className="text-xs text-muted-foreground">{r.recommendedRole} • {r.recommendedFormat} • {r.submittedAt}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${r.overallRecommendation === 'Highly Recommend' ? 'bg-accent/15 text-accent' : r.overallRecommendation === 'Recommend' ? 'bg-primary/15 text-primary' : 'bg-warning/15 text-warning'}`}>
                      {r.overallRecommendation}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-destructive"
                      disabled={deleteMutation.isPending}
                      onClick={async () => {
                        const ok = window.confirm('Delete this submission? This cannot be undone.');
                        if (!ok) return;
                        await deleteMutation.mutateAsync(r.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-2 text-center">
                  {[
                    { label: 'Bat', val: r.battingRating },
                    { label: 'Bowl', val: r.bowlingRating },
                    { label: 'Field', val: r.fieldingRating },
                    { label: 'Mental', val: r.mentalToughness },
                    { label: 'Fit', val: r.roleFitRating },
                  ].map((m) => (
                    <div key={m.label} className="rounded-lg bg-muted/50 p-2">
                      <p className="font-mono text-lg font-bold text-primary">{m.val}</p>
                      <p className="text-xs text-muted-foreground">{m.label}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{r.technicalComments}</p>
              </div>
            ))
          )}
          {myRatings.length === 0 && <p className="text-muted-foreground">No submissions yet.</p>}
        </div>
      </div>
    </ScoutLayout>
  );
}

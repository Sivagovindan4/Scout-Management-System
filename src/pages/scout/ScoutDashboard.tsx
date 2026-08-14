import { ScoutLayout } from '@/components/layouts/ScoutLayout';
import { Users, Star, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { usePlayers, useRatings, useScouts } from '@/lib/api-queries';
import { useAuthStore } from '@/stores/auth-store';

const tooltipStyle = {
  background: 'hsl(220, 22%, 10%)', border: '1px solid hsl(220, 18%, 18%)',
  borderRadius: '8px', color: 'hsl(210, 40%, 96%)',
};

export default function ScoutDashboard() {
  const scoutId = useAuthStore((s) => s.scoutId);
  const { data: players = [], isLoading: playersLoading } = usePlayers();
  const { data: myRatings = [], isLoading: ratingsLoading } = useRatings(scoutId || undefined);
  const { data: scouts = [], isLoading: scoutsLoading } = useScouts();

  const isLoading = playersLoading || ratingsLoading || scoutsLoading;
  const myPlayers = players.filter((p) => p.addedByScout === scoutId);
  const meScout = scouts.find((s) => s.id === scoutId);

  const ratingDist = Array.from({ length: 10 }, (_, i) => ({
    rating: i + 1,
    count: myRatings.filter((r) => Math.round((r.battingRating + r.bowlingRating + r.fieldingRating) / 3) === i + 1).length,
  }));

  return (
    <ScoutLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">Scout Dashboard</h1>
          <p className="text-muted-foreground">Your scouting performance overview</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="stat-card">
            <Users className="h-5 w-5 text-primary" />
            <p className="stat-value">{isLoading ? '…' : myPlayers.length}</p>
            <p className="text-sm text-muted-foreground">Players Added</p>
          </div>
          <div className="stat-card">
            <Star className="h-5 w-5 text-accent" />
            <p className="stat-value-accent">{isLoading ? '…' : myRatings.length}</p>
            <p className="text-sm text-muted-foreground">Ratings Submitted</p>
          </div>
          <div className="stat-card">
            <TrendingUp className="h-5 w-5 text-warning" />
            <p className="stat-value-warning">{isLoading ? '…' : `${meScout?.accuracyScore ?? 0}%`}</p>
            <p className="text-sm text-muted-foreground">Accuracy Score</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="analysis-module">
            <h3 className="mb-4 font-semibold">My Rating Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={ratingDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 18%)" />
                <XAxis dataKey="rating" tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="hsl(160, 84%, 39%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="analysis-module">
            <h3 className="mb-4 font-semibold">Recently Added Players</h3>
            <div className="space-y-2">
              {myPlayers.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-2.5">
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.roleAnalysis.bestFitRole}</p>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{p.createdAt}</span>
                </div>
              ))}
              {myPlayers.length === 0 && <p className="text-sm text-muted-foreground">No players added yet</p>}
            </div>
          </div>
        </div>
      </div>
    </ScoutLayout>
  );
}

import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Users, Eye, Star, TrendingUp, Activity } from 'lucide-react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts';
import { formatDistanceToNow } from 'date-fns';
import { useActivityLogs, usePlayers, useRatings, useScouts } from '@/lib/api-queries';

const COLORS = [
  'hsl(210, 100%, 56%)', 'hsl(160, 84%, 39%)', 'hsl(38, 92%, 50%)',
  'hsl(280, 67%, 60%)', 'hsl(0, 72%, 51%)', 'hsl(190, 80%, 50%)', 'hsl(320, 70%, 55%)',
];

export default function AdminDashboard() {
  const { data: players = [], isLoading: playersLoading } = usePlayers();
  const { data: scouts = [], isLoading: scoutsLoading } = useScouts();
  const { data: ratings = [], isLoading: ratingsLoading } = useRatings();
  const { data: activityLogs = [], isLoading: logsLoading } = useActivityLogs();

  const isLoading = playersLoading || scoutsLoading || ratingsLoading || logsLoading;

  const roleDistribution = (() => {
    const counts: Record<string, number> = {};
    players.forEach((p) => {
      const role = p.roleAnalysis.bestFitRole;
      counts[role] = (counts[role] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  })();

  const scoutActivity = scouts.slice(0, 5).map((s) => ({
    name: s.name.split(' ')[0] || s.name,
    players: s.totalPlayersAdded,
    ratings: s.totalRatingsSubmitted,
  }));

  const topPlayers = [...players]
    .sort((a, b) => b.roleAnalysis.roleFitConfidence - a.roleAnalysis.roleFitConfidence)
    .slice(0, 5);

  const avgConfidence = players.length
    ? Math.round(players.reduce((a, p) => a + p.roleAnalysis.roleFitConfidence, 0) / players.length)
    : 0;

  return (
    <AdminLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">Command Center</h1>
          <p className="text-muted-foreground">Elite Cricket Scouting Overview</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Users} label="Total Players" value={isLoading ? '…' : players.length} variant="primary" />
          <StatCard icon={Eye} label="Active Scouts" value={isLoading ? '…' : scouts.filter((s) => s.isActive).length} variant="accent" />
          <StatCard icon={Star} label="Ratings" value={isLoading ? '…' : ratings.length} variant="warning" />
          <StatCard icon={TrendingUp} label="Avg Confidence" value={isLoading ? '…' : `${avgConfidence}%`} variant="primary" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Role Distribution */}
          <div className="analysis-module">
            <h3 className="mb-4 text-lg font-semibold">Role Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={roleDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={3}>
                  {roleDistribution.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(220, 22%, 10%)', border: '1px solid hsl(220, 18%, 18%)', borderRadius: '8px', color: 'hsl(210, 40%, 96%)' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 flex flex-wrap gap-3">
              {roleDistribution.map((r, i) => (
                <div key={r.name} className="flex items-center gap-1.5 text-xs">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-muted-foreground">{r.name} ({r.value})</span>
                </div>
              ))}
            </div>
          </div>

          {/* Scout Activity */}
          <div className="analysis-module">
            <h3 className="mb-4 text-lg font-semibold">Scout Activity</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={scoutActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 18%)" />
                <XAxis dataKey="name" tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: 'hsl(220, 22%, 10%)', border: '1px solid hsl(220, 18%, 18%)', borderRadius: '8px', color: 'hsl(210, 40%, 96%)' }} />
                <Bar dataKey="players" fill="hsl(210, 100%, 56%)" radius={[4, 4, 0, 0]} name="Players Added" />
                <Bar dataKey="ratings" fill="hsl(160, 84%, 39%)" radius={[4, 4, 0, 0]} name="Ratings" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Top Players */}
          <div className="analysis-module">
            <h3 className="mb-4 text-lg font-semibold">Top Rated Players</h3>
            <div className="space-y-3">
              {topPlayers.map((p, i) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-muted-foreground">#{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.roleAnalysis.bestFitRole}</p>
                    </div>
                  </div>
                  <span className={p.roleAnalysis.roleFitConfidence >= 80 ? 'score-high' : p.roleAnalysis.roleFitConfidence >= 60 ? 'score-medium' : 'score-low'}>
                    {p.roleAnalysis.roleFitConfidence}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="analysis-module">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <Activity className="h-4 w-4 text-primary" />
              Recent Activity
            </h3>
            <div className="space-y-3">
              {activityLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="flex items-start gap-3 border-b border-border/50 pb-3 last:border-0">
                  <div className={`mt-0.5 h-2 w-2 rounded-full ${log.actionType === 'PLAYER_ADDED' ? 'bg-primary' : log.actionType === 'RATING_SUBMITTED' ? 'bg-accent' : 'bg-warning'}`} />
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{log.scoutName}</span>{' '}
                      <span className="text-muted-foreground">
                        {log.actionType === 'PLAYER_ADDED' ? 'added' : log.actionType === 'RATING_SUBMITTED' ? 'rated' : 'updated'}{' '}
                      </span>
                      <span className="font-medium">{log.playerName}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function StatCard({ icon: Icon, label, value, variant }: {
  icon: React.ElementType; label: string; value: string | number;
  variant: 'primary' | 'accent' | 'warning';
}) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <Icon className={`h-5 w-5 ${variant === 'primary' ? 'text-primary' : variant === 'accent' ? 'text-accent' : 'text-warning'}`} />
      </div>
      <p className={variant === 'primary' ? 'stat-value' : variant === 'accent' ? 'stat-value-accent' : 'stat-value-warning'}>
        {value}
      </p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

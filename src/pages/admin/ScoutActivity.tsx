import { AdminLayout } from '@/components/layouts/AdminLayout';
import { formatDistanceToNow } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { useActivityLogs, useScouts } from '@/lib/api-queries';

const tooltipStyle = {
  background: 'hsl(220, 22%, 10%)', border: '1px solid hsl(220, 18%, 18%)',
  borderRadius: '8px', color: 'hsl(210, 40%, 96%)',
};

export default function ScoutActivity() {
  const { data: scouts = [], isLoading: scoutsLoading } = useScouts();
  const { data: activityLogs = [], isLoading: logsLoading } = useActivityLogs();
  const isLoading = scoutsLoading || logsLoading;

  const getActivityDotClass = (actionType: string) => {
    switch (actionType) {
      case 'PLAYER_ADDED':
        return 'bg-primary';
      case 'RATING_SUBMITTED':
        return 'bg-accent';
      case 'SCOUT_ADDED':
        return 'bg-accent';
      case 'SCOUT_REMOVED':
        return 'bg-destructive';
      default:
        return 'bg-warning';
    }
  };

  const getActivityLabel = (actionType: string) => {
    switch (actionType) {
      case 'PLAYER_ADDED':
        return 'added player';
      case 'RATING_SUBMITTED':
        return 'submitted rating for';
      case 'SCOUT_ADDED':
        return 'added scout';
      case 'SCOUT_REMOVED':
        return 'removed scout';
      case 'PLAYER_UPDATED':
        return 'updated';
      default:
        return 'updated';
    }
  };

  const scoutData = scouts.map((s) => ({
    name: s.name.split(' ')[0] || s.name,
    players: s.totalPlayersAdded,
    ratings: s.totalRatingsSubmitted,
    accuracy: s.accuracyScore,
  }));

  return (
    <AdminLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">Scout Activity Monitor</h1>
          <p className="text-muted-foreground">Real-time scouting operations feed</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="analysis-module">
            <h3 className="mb-4 font-semibold">Scout Contributions</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={scoutData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 18%)" />
                <XAxis dataKey="name" tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="players" fill="hsl(210, 100%, 56%)" radius={[4, 4, 0, 0]} name="Players" />
                <Bar dataKey="ratings" fill="hsl(160, 84%, 39%)" radius={[4, 4, 0, 0]} name="Ratings" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="analysis-module">
            <h3 className="mb-4 font-semibold">Live Activity Feed</h3>
            <div className="space-y-3 max-h-[340px] overflow-y-auto">
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Loading activity…</p>
              ) : activityLogs.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activity yet.</p>
              ) : (
                activityLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 border-b border-border/50 pb-3 last:border-0">
                    <div className={`mt-1 h-2.5 w-2.5 rounded-full flex-shrink-0 ${getActivityDotClass(log.actionType)}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium">{log.scoutName}</span>{' '}
                        <span className="text-muted-foreground">
                          {getActivityLabel(log.actionType)}{' '}
                        </span>
                        {log.playerName ? <span className="font-medium text-primary">{log.playerName}</span> : null}
                      </p>
                      {log.details ? <p className="text-xs text-muted-foreground mt-0.5">{log.details}</p> : null}
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Scout Table */}
        <div className="analysis-module overflow-x-auto">
          <h3 className="mb-4 font-semibold">Scout Overview</h3>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading scouts…</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 font-medium">Scout</th>
                  <th className="pb-3 font-medium">Players</th>
                  <th className="pb-3 font-medium">Ratings</th>
                  <th className="pb-3 font-medium">Accuracy</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {scouts.map((s) => (
                  <tr key={s.id} className="border-b border-border/50">
                    <td className="py-3 font-medium">{s.name}</td>
                    <td className="py-3 font-mono">{s.totalPlayersAdded}</td>
                    <td className="py-3 font-mono">{s.totalRatingsSubmitted}</td>
                    <td className="py-3"><span className={s.accuracyScore >= 85 ? 'score-high' : s.accuracyScore >= 75 ? 'score-medium' : 'score-low'}>{s.accuracyScore}%</span></td>
                    <td className="py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${s.isActive ? 'bg-accent/15 text-accent' : 'bg-destructive/15 text-destructive'}`}>{s.isActive ? 'Active' : 'Inactive'}</span></td>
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

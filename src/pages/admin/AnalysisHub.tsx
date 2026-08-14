import { AdminLayout } from '@/components/layouts/AdminLayout';
import { usePlayers, useRatings, useScouts } from '@/lib/api-queries';
import { useEffect, useMemo, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';

const COLORS = [
  'hsl(210, 100%, 56%)', 'hsl(160, 84%, 39%)', 'hsl(38, 92%, 50%)',
  'hsl(280, 67%, 60%)', 'hsl(0, 72%, 51%)', 'hsl(190, 80%, 50%)', 'hsl(320, 70%, 55%)',
];

const tooltipStyle = {
  background: 'hsl(220, 22%, 10%)', border: '1px solid hsl(220, 18%, 18%)',
  borderRadius: '8px', color: 'hsl(210, 40%, 96%)',
};

const LEGEND_DOT_CLASSES = [
  'bg-primary',
  'bg-accent',
  'bg-warning',
  'bg-secondary',
  'bg-destructive',
  'bg-primary',
  'bg-accent',
];

export default function AnalysisHub() {
  const [activeTab, setActiveTab] = useState('roles');
  const [strengthPicks, setStrengthPicks] = useState<string[]>(['', '', '', '']);
  const [xiPicks, setXiPicks] = useState<string[]>(Array.from({ length: 11 }, () => ''));

  const { data: players = [], isLoading: isPlayersLoading } = usePlayers();
  const { data: scouts = [], isLoading: isScoutsLoading } = useScouts();
  const { data: ratings = [], isLoading: isRatingsLoading } = useRatings();
  const isLoading = isPlayersLoading || isScoutsLoading || isRatingsLoading;

  useEffect(() => {
    if (players.length === 0) return;
    if (strengthPicks.some((p) => p)) return;
    setStrengthPicks(players.slice(0, 4).map((p) => p.name));
  }, [players, strengthPicks]);

  useEffect(() => {
    if (players.length === 0) return;
    if (xiPicks.some((p) => p)) return;
    setXiPicks((prev) => prev.map((_, idx) => players[idx]?.name ?? ''));
  }, [players, xiPicks]);

  const roleGroupFor = (label: string) => {
    const v = label.toLowerCase();
    if (v.includes('all') || v.includes('all-round') || v.includes('ar')) return 'All-Rounder';
    if (v.includes('bowler')) return 'Bowler';
    return 'Batsman';
  };

  const strengthPlayers = useMemo(() => {
    const selected = strengthPicks
      .map((pick) => pick.trim())
      .filter(Boolean)
      .map((pick) => players.find((p) => p.name.toLowerCase() === pick.toLowerCase()))
      .filter((p): p is (typeof players)[number] => Boolean(p));
    const uniqueById = new Map(selected.map((p) => [p.id, p] as const));
    return Array.from(uniqueById.values()).slice(0, 4);
  }, [players, strengthPicks]);

  const xiPlayers = useMemo(() => {
    const selected = xiPicks
      .map((pick) => pick.trim())
      .filter(Boolean)
      .map((pick) => players.find((p) => p.name.toLowerCase() === pick.toLowerCase()))
      .filter((p): p is (typeof players)[number] => Boolean(p));
    const uniqueById = new Map(selected.map((p) => [p.id, p] as const));
    return Array.from(uniqueById.values()).slice(0, 11);
  }, [players, xiPicks]);

  const roleDistribution = (() => {
    const counts: Record<string, number> = {};
    players.forEach((p) => {
      const label = p.manualRole || p.primaryRole || p.roleAnalysis.bestFitRole;
      const group = roleGroupFor(label);
      counts[group] = (counts[group] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  })();

  const roleScoreAvg = (() => {
    const sums: Record<string, { total: number; count: number }> = {};
    players.forEach((p) => {
      const label = p.manualRole || p.primaryRole || p.roleAnalysis.bestFitRole;
      const role = roleGroupFor(label);
      if (!sums[role]) sums[role] = { total: 0, count: 0 };
      sums[role].total += p.roleAnalysis.roleFitConfidence;
      sums[role].count += 1;
    });
    return Object.entries(sums).map(([name, { total, count }]) => ({
      name, avgScore: Math.round(total / count), count,
    }));
  })();

  const teamBalance = useMemo(() => {
    let batters = 0;
    let bowlers = 0;
    let allRounders = 0;
    let left = 0;
    let right = 0;

    xiPlayers.forEach((p) => {
      const label = p.manualRole || p.primaryRole || p.roleAnalysis.bestFitRole;
      const group = roleGroupFor(label);
      if (group === 'Bowler') bowlers++;
      else if (group === 'All-Rounder') allRounders++;
      else batters++;

      if (p.battingHand === 'Left') left++;
      else right++;
    });

    return {
      composition: [
        { name: 'Batters', value: batters },
        { name: 'Bowlers', value: bowlers },
        { name: 'All-Rounders', value: allRounders },
      ],
      handedness: [
        { name: 'Right', value: right },
        { name: 'Left', value: left },
      ]
    };
  }, [xiPlayers, roleGroupFor]);

  const scoutReliability = scouts.map((s) => ({
    name: s.name.split(' ')[0],
    accuracy: s.accuracyScore,
    players: s.totalPlayersAdded,
    ratings: s.totalRatingsSubmitted,
  })).sort((a, b) => b.accuracy - a.accuracy);

  return (
    <AdminLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">Analysis Hub</h1>
          <p className="text-muted-foreground">Advanced cricket analytics and insights</p>
        </div>

        {isLoading ? (
          <div className="analysis-module">Loading analytics…</div>
        ) : null}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex flex-wrap gap-1 bg-muted/50 p-1">
            {[
              { value: 'roles', label: 'Role Distribution' },
              { value: 'strengths', label: 'Strengths/Weaknesses' },
              { value: 'balance', label: 'Team Balance' },
              { value: 'scouts', label: 'Scout Reliability' },
              { value: 'blindspots', label: 'Blind Spots' },
            ].map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="roles" className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="analysis-module">
                <h3 className="mb-4 font-semibold">Role Distribution</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={roleDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={3}>
                      {roleDistribution.map((_, i) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 flex flex-wrap gap-3">
                  {roleDistribution.map((r, i) => (
                    <div key={r.name} className="flex items-center gap-1.5 text-xs">
                      <div className={`h-2.5 w-2.5 rounded-full ${LEGEND_DOT_CLASSES[i % LEGEND_DOT_CLASSES.length]}`} />
                      <span className="text-muted-foreground">{r.name} ({r.value})</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="analysis-module">
                <h3 className="mb-4 font-semibold">Avg Fit Score by Role</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={roleScoreAvg} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 18%)" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                    <YAxis dataKey="name" type="category" width={120} tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 11 }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="avgScore" fill="hsl(210, 100%, 56%)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="strengths">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="analysis-module lg:col-span-2">
                <h3 className="mb-3 font-semibold">Select Players</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {strengthPicks.map((pick, idx) => (
                    <div key={idx} className="space-y-1">
                      <Input
                        value={pick}
                        onChange={(e) => {
                          const v = e.target.value;
                          setStrengthPicks((prev) => prev.map((p, i) => (i === idx ? v : p)));
                        }}
                        placeholder="Type player name"
                        list={`strength-player-names-${idx}`}
                        className="bg-muted border-border"
                      />
                      <datalist id={`strength-player-names-${idx}`}>
                        {players.map((p) => (
                          <option key={p.id} value={p.name} />
                        ))}
                      </datalist>
                    </div>
                  ))}
                </div>
              </div>

              {strengthPlayers.length === 0 ? (
                <div className="analysis-module lg:col-span-2">
                  <p className="text-sm text-muted-foreground">Type player names above to view strengths and weaknesses.</p>
                </div>
              ) : strengthPlayers.map((p) => {
                const radar = [
                  { metric: 'Powerplay', value: Math.min(100, (p.t20Batting.powerplaySR / 160) * 100) },
                  { metric: 'Middle Overs', value: Math.min(100, (p.t20Batting.middleOversSR / 150) * 100) },
                  { metric: 'Death Overs', value: Math.min(100, (p.t20Batting.deathOversSR / 180) * 100) },
                  { metric: 'Spin', value: Math.min(100, (p.t20Batting.spinSR / 180) * 100) },
                  { metric: 'Pace', value: Math.min(100, (p.t20Batting.paceSR / 170) * 100) },
                  { metric: 'Consistency', value: Math.min(100, (p.t20Batting.average / 40) * 100) },
                  { metric: 'Boundary%', value: Math.min(100, (p.t20Batting.boundaryPercentage / 25) * 100) },
                  { metric: 'Rotation', value: Math.min(100, (100 - p.t20Batting.dotBallPercentage) / 75 * 100) },
                ];
                return (
                  <div key={p.id} className="analysis-module">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="font-semibold">{p.name}</h3>
                      <span className="text-xs text-muted-foreground">{p.manualRole || p.primaryRole || p.roleAnalysis.bestFitRole}</span>
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                      <RadarChart data={radar}>
                        <PolarGrid stroke="hsl(220, 18%, 18%)" />
                        <PolarAngleAxis dataKey="metric" tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 10 }} />
                        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar dataKey="value" stroke="hsl(210, 100%, 56%)" fill="hsl(210, 100%, 56%)" fillOpacity={0.2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="balance">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="analysis-module lg:col-span-2">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-semibold">Select Playing XI</h3>
                  <p className="text-xs text-muted-foreground">{xiPlayers.length}/11 selected</p>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {xiPicks.map((pick, idx) => (
                    <div key={idx} className="space-y-1">
                      <Input
                        value={pick}
                        onChange={(e) => {
                          const v = e.target.value;
                          setXiPicks((prev) => prev.map((p, i) => (i === idx ? v : p)));
                        }}
                        placeholder={`Player ${idx + 1}`}
                        list={`xi-player-names-${idx}`}
                        className="bg-muted border-border"
                      />
                      <datalist id={`xi-player-names-${idx}`}>
                        {players.map((p) => (
                          <option key={p.id} value={p.name} />
                        ))}
                      </datalist>
                    </div>
                  ))}
                </div>
                {xiPlayers.length !== 11 ? (
                  <p className="mt-3 text-sm text-muted-foreground">Select exactly 11 unique players to see a complete team balance.</p>
                ) : null}
              </div>

              <div className="analysis-module">
                <h3 className="mb-4 font-semibold">Squad Composition</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={teamBalance.composition} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" paddingAngle={3}>
                      {teamBalance.composition.map((_, i) => (<Cell key={i} fill={COLORS[i]} />))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 flex justify-center gap-4">
                  {teamBalance.composition.map((c, i) => (
                    <div key={c.name} className="flex items-center gap-1.5 text-xs">
                      <div className={`h-2.5 w-2.5 rounded-full ${LEGEND_DOT_CLASSES[i % LEGEND_DOT_CLASSES.length]}`} />
                      <span className="text-muted-foreground">{c.name}: {c.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="analysis-module">
                <h3 className="mb-4 font-semibold">Batting Hand Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={teamBalance.handedness} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" paddingAngle={3}>
                      <Cell fill="hsl(210, 100%, 56%)" />
                      <Cell fill="hsl(160, 84%, 39%)" />
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 flex justify-center gap-4">
                  {teamBalance.handedness.map((h, i) => (
                    <div key={h.name} className="flex items-center gap-1.5 text-xs">
                      <div className={`h-2.5 w-2.5 rounded-full ${i === 0 ? 'bg-primary' : 'bg-accent'}`} />
                      <span className="text-muted-foreground">{h.name}-hand: {h.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="scouts">
            <div className="analysis-module">
              <h3 className="mb-4 font-semibold">Scout Reliability Index</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={scoutReliability}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 18%)" />
                  <XAxis dataKey="name" tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar dataKey="accuracy" fill="hsl(160, 84%, 39%)" radius={[4, 4, 0, 0]} name="Accuracy %" />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {scoutReliability.map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-2.5 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-muted-foreground">#{i + 1}</span>
                      <span className="font-medium">{s.name}</span>
                    </div>
                    <div className="flex gap-4 text-xs text-muted-foreground">
                      <span>{s.players} players</span>
                      <span>{s.ratings} ratings</span>
                      <span className={s.accuracy >= 85 ? 'score-high' : s.accuracy >= 75 ? 'score-medium' : 'score-low'}>
                        {s.accuracy}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="blindspots">
            <div className="analysis-module">
              <h3 className="mb-4 font-semibold">Blind Spot Identifier</h3>
              <div className="space-y-4">
                {(() => {
                  const ratedPlayers = players.filter((p) => ratings.some((r) => r.playerId === p.id));
                  if (ratedPlayers.length === 0) {
                    return (
                      <p className="text-sm text-muted-foreground">No ratings yet — blind spots will appear once scouts submit ratings.</p>
                    );
                  }

                  return ratedPlayers.slice(0, 5).map((p) => {
                  const ratingsForPlayer = ratings.filter((r) => r.playerId === p.id);
                  const avgRating = ratingsForPlayer.reduce((s, r) => s + (r.battingRating + r.roleFitRating) / 2, 0) / ratingsForPlayer.length;
                  const statScore = p.roleAnalysis.roleFitConfidence;
                  const gap = Math.abs(statScore - avgRating * 10);
                  let alert = '';
                  if (statScore > avgRating * 10 + 15) alert = 'High stats but low scout ratings — investigate potential red flags';
                  else if (avgRating * 10 > statScore + 15) alert = 'Low stats but high scout ratings — hidden qualities detected';
                  else if (gap < 10) alert = 'Stats and scout consensus aligned — safe pick';
                  else alert = 'Moderate variance between stats and scouting — review recommended';

                  return (
                    <div key={p.id} className="rounded-lg border border-border bg-muted/30 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.roleAnalysis.bestFitRole} • Stat Score: {statScore} • Scout Avg: {(avgRating).toFixed(1)}/10</p>
                        </div>
                        <span className={gap > 15 ? 'score-low' : gap > 8 ? 'score-medium' : 'score-high'}>
                          {gap > 15 ? '⚠️ Alert' : gap > 8 ? '🔍 Review' : '✅ Aligned'}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">{alert}</p>
                    </div>
                  );
                  });
                })()}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { AdminLayout } from '@/components/layouts/AdminLayout';
import { PlayerCombobox } from '@/components/players/PlayerCombobox';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePlayers } from '@/lib/api-queries';
import type { Player } from '@/lib/types';
import {
  filterUniquePlayers,
  formatMetricValue,
  getComparisonGroups,
  getPlayerCategory,
  getPlayerRoleLabel,
} from '@/lib/player-utils';

const tooltipStyle = {
  background: 'hsl(220, 22%, 10%)',
  border: '1px solid hsl(220, 18%, 18%)',
  borderRadius: '8px',
  color: 'hsl(210, 40%, 96%)',
};

function downloadJson(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function buildInsights(playerA: Player, playerB: Player) {
  const insights: string[] = [];
  const categoryA = getPlayerCategory(playerA);
  const categoryB = getPlayerCategory(playerB);

  if (categoryA !== categoryB) {
    insights.push(`${playerA.name} and ${playerB.name} sit in different role buckets, so the page now compares the relevant batting and bowling lenses separately.`);
  }

  if (playerA.t20Batting.strikeRate > playerB.t20Batting.strikeRate + 12) {
    insights.push(`${playerA.name} brings faster batting tempo, which helps if the XI needs more intent from the top or middle order.`);
  } else if (playerB.t20Batting.strikeRate > playerA.t20Batting.strikeRate + 12) {
    insights.push(`${playerB.name} brings faster batting tempo, which helps if the XI needs more intent from the top or middle order.`);
  }

  if (playerA.t20Bowling && playerB.t20Bowling) {
    if (playerA.t20Bowling.economy + 0.7 < playerB.t20Bowling.economy) {
      insights.push(`${playerA.name} offers tighter bowling control, especially if economy management is the selection priority.`);
    } else if (playerB.t20Bowling.economy + 0.7 < playerA.t20Bowling.economy) {
      insights.push(`${playerB.name} offers tighter bowling control, especially if economy management is the selection priority.`);
    }
  }

  const versatilityA = categoryA === 'allrounder' ? 80 : categoryA === 'bowler' ? 58 : 52;
  const versatilityB = categoryB === 'allrounder' ? 80 : categoryB === 'bowler' ? 58 : 52;
  if (versatilityA > versatilityB) {
    insights.push(`${playerA.name} projects as the more flexible roster piece because the all-round or phase coverage is stronger.`);
  } else if (versatilityB > versatilityA) {
    insights.push(`${playerB.name} projects as the more flexible roster piece because the all-round or phase coverage is stronger.`);
  }

  if (!insights.length) {
    insights.push('Both players are close on the key scouting markers, so the final decision should come from squad fit and match conditions.');
  }

  return insights;
}

export default function PlayerComparison() {
  const { data: players = [], isLoading } = usePlayers();
  const uniquePlayers = useMemo(() => filterUniquePlayers(players), [players]);
  const [playerAId, setPlayerAId] = useState('');
  const [playerBId, setPlayerBId] = useState('');

  useEffect(() => {
    if (!uniquePlayers.length) return;
    setPlayerAId((current) => current || uniquePlayers[0]?.id || '');
    setPlayerBId((current) => current || uniquePlayers[1]?.id || uniquePlayers[0]?.id || '');
  }, [uniquePlayers]);

  const playerA = uniquePlayers.find((player) => player.id === playerAId);
  const playerB = uniquePlayers.find((player) => player.id === playerBId);

  const comparisonGroups = useMemo(() => {
    if (!playerA || !playerB) return [];
    return getComparisonGroups(playerA, playerB);
  }, [playerA, playerB]);

  const defaultTab = comparisonGroups[0]?.key || 'batting';
  const insights = useMemo(() => {
    if (!playerA || !playerB) return [];
    return buildInsights(playerA, playerB);
  }, [playerA, playerB]);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="analysis-module">
          <p className="text-sm text-muted-foreground">Loading players...</p>
        </div>
      </AdminLayout>
    );
  }

  if (!playerA || !playerB) {
    return (
      <AdminLayout>
        <div className="analysis-module">
          <p className="text-sm text-muted-foreground">At least two players are needed for comparison.</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Player Comparison</h1>
          <p className="text-muted-foreground">The comparison lens now switches between batting and bowling based on each player&apos;s role.</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div className="analysis-module space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Player A</p>
            <PlayerCombobox
              players={uniquePlayers.filter((player) => player.id !== playerBId)}
              value={playerAId}
              onValueChange={setPlayerAId}
              placeholder="Choose player A"
              searchPlaceholder="Search player A"
            />
            <div className="rounded-lg bg-muted/30 p-4">
              <p className="font-semibold">{playerA.name}</p>
              <p className="text-sm text-muted-foreground">{getPlayerRoleLabel(playerA)}</p>
            </div>
          </div>

          <div className="flex items-center justify-center text-xl font-bold text-muted-foreground">VS</div>

          <div className="analysis-module space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Player B</p>
            <PlayerCombobox
              players={uniquePlayers.filter((player) => player.id !== playerAId)}
              value={playerBId}
              onValueChange={setPlayerBId}
              placeholder="Choose player B"
              searchPlaceholder="Search player B"
            />
            <div className="rounded-lg bg-muted/30 p-4">
              <p className="font-semibold">{playerB.name}</p>
              <p className="text-sm text-muted-foreground">{getPlayerRoleLabel(playerB)}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <div className="analysis-module">
            <p className="text-sm text-muted-foreground">Player A Role</p>
            <p className="mt-2 text-lg font-semibold">{getPlayerRoleLabel(playerA)}</p>
          </div>
          <div className="analysis-module">
            <p className="text-sm text-muted-foreground">Player B Role</p>
            <p className="mt-2 text-lg font-semibold">{getPlayerRoleLabel(playerB)}</p>
          </div>
          <div className="analysis-module">
            <p className="text-sm text-muted-foreground">Player A Fit</p>
            <p className="mt-2 text-lg font-semibold">{playerA.roleAnalysis.roleFitConfidence}%</p>
          </div>
          <div className="analysis-module">
            <p className="text-sm text-muted-foreground">Player B Fit</p>
            <p className="mt-2 text-lg font-semibold">{playerB.roleAnalysis.roleFitConfidence}%</p>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            variant="outline"
            onClick={() => {
              const safeA = playerA.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase();
              const safeB = playerB.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase();
              downloadJson(`comparison-report-${safeA || 'player-a'}-vs-${safeB || 'player-b'}.json`, {
                generatedAt: new Date().toISOString(),
                playerA,
                playerB,
                groups: comparisonGroups.map((group) => ({
                  label: group.label,
                  metrics: group.metrics.map((metric) => ({
                    metric: metric.label,
                    playerA: metric.getValue(playerA),
                    playerB: metric.getValue(playerB),
                  })),
                })),
                insights,
              });
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Download Comparison
          </Button>
        </div>

        <Tabs defaultValue={defaultTab}>
          <TabsList className="bg-muted/50">
            {comparisonGroups.map((group) => (
              <TabsTrigger key={group.key} value={group.key} className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                {group.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {comparisonGroups.map((group) => {
            const chartData = group.metrics.map((metric) => ({
              metric: metric.label,
              A: Number(formatMetricValue(metric.getValue(playerA), metric.digits ?? 0)),
              B: Number(formatMetricValue(metric.getValue(playerB), metric.digits ?? 0)),
            }));

            return (
              <TabsContent key={group.key} value={group.key} className="space-y-4">
                <div className="analysis-module overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-center">
                        <th className="pb-3 text-left font-medium text-primary">{playerA.name}</th>
                        <th className="pb-3 font-medium text-muted-foreground">Metric</th>
                        <th className="pb-3 text-right font-medium text-accent">{playerB.name}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.metrics.map((metric) => {
                        const valueA = metric.getValue(playerA);
                        const valueB = metric.getValue(playerB);
                        const aWins = metric.higherBetter ? valueA > valueB : valueA < valueB;
                        const bWins = metric.higherBetter ? valueB > valueA : valueB < valueA;

                        return (
                          <tr key={metric.key} className="border-b border-border/30">
                            <td className={`py-2.5 font-mono ${aWins ? 'font-semibold text-accent' : 'text-muted-foreground'}`}>
                              {formatMetricValue(valueA, metric.digits ?? 0)}
                            </td>
                            <td className="py-2.5 text-center text-muted-foreground">{metric.label}</td>
                            <td className={`py-2.5 text-right font-mono ${bWins ? 'font-semibold text-accent' : 'text-muted-foreground'}`}>
                              {formatMetricValue(valueB, metric.digits ?? 0)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="analysis-module">
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 18%)" />
                      <XAxis dataKey="metric" tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 11 }} />
                      <YAxis tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend />
                      <Bar dataKey="A" name={playerA.name} fill="hsl(210, 100%, 56%)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="B" name={playerB.name} fill="hsl(160, 84%, 39%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>
            );
          })}
        </Tabs>

        <div className="analysis-module">
          <h2 className="mb-4 text-lg font-semibold">Selection Insights</h2>
          <div className="space-y-3">
            {insights.map((insight) => (
              <div key={insight} className="rounded-lg border border-warning/20 bg-warning/5 p-4 text-sm">
                {insight}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

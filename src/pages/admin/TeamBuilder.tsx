import { useMemo, useState } from 'react';
import { Plus, Swords, X } from 'lucide-react';

import { AdminLayout } from '@/components/layouts/AdminLayout';
import { PlayerCombobox } from '@/components/players/PlayerCombobox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePlayers } from '@/lib/api-queries';
import type { Player } from '@/lib/types';
import { buildTeamSnapshot, filterUniquePlayers, formatMetricValue, getPlayerRoleLabel } from '@/lib/player-utils';

function TeamColumn({
  title,
  team,
  removePlayer,
}: {
  title: string;
  team: Player[];
  removePlayer: (playerId: string) => void;
}) {
  return (
    <div className="analysis-module space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{team.length}/11 selected</p>
        </div>
      </div>

      {team.length === 0 ? (
        <p className="text-sm text-muted-foreground">Add players from the shared pool to start building this XI.</p>
      ) : (
        <div className="space-y-2">
          {team.map((player, index) => (
            <div key={player.id} className="flex items-center justify-between rounded-lg bg-muted/40 px-4 py-3">
              <div>
                <p className="text-sm font-medium">#{index + 1} {player.name}</p>
                <p className="text-xs text-muted-foreground">{getPlayerRoleLabel(player)}</p>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => removePlayer(player.id)}>
                <X className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TeamBuilder() {
  const { data: players = [], isLoading } = usePlayers();
  const uniquePlayers = useMemo(() => filterUniquePlayers(players), [players]);
  const [teamAIds, setTeamAIds] = useState<string[]>([]);
  const [teamBIds, setTeamBIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [pickerId, setPickerId] = useState('');
  const [targetTeam, setTargetTeam] = useState<'A' | 'B'>('A');

  const selectedIds = new Set([...teamAIds, ...teamBIds]);
  const teamA = teamAIds.map((id) => uniquePlayers.find((player) => player.id === id)).filter(Boolean) as Player[];
  const teamB = teamBIds.map((id) => uniquePlayers.find((player) => player.id === id)).filter(Boolean) as Player[];

  const availablePlayers = uniquePlayers.filter((player) => {
    if (selectedIds.has(player.id)) return false;
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return player.name.toLowerCase().includes(query) || getPlayerRoleLabel(player).toLowerCase().includes(query);
  });

  const snapshotA = buildTeamSnapshot(teamA);
  const snapshotB = buildTeamSnapshot(teamB);

  const addPlayer = () => {
    if (!pickerId) return;
    if (targetTeam === 'A') {
      if (teamAIds.length >= 11 || teamAIds.includes(pickerId)) return;
      setTeamAIds((current) => [...current, pickerId]);
    } else {
      if (teamBIds.length >= 11 || teamBIds.includes(pickerId)) return;
      setTeamBIds((current) => [...current, pickerId]);
    }
    setPickerId('');
  };

  const scoreRows = [
    { label: 'Batting Power', a: snapshotA.battingPower, b: snapshotB.battingPower },
    { label: 'Bowling Control', a: snapshotA.bowlingControl, b: snapshotB.bowlingControl },
    { label: 'Finishing', a: snapshotA.finishing, b: snapshotB.finishing },
    { label: 'Balance', a: snapshotA.balance, b: snapshotB.balance },
    { label: 'Fielding', a: snapshotA.fielding, b: snapshotB.fielding },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Team Builder</h1>
          <p className="text-muted-foreground">Build two XIs from the same player pool and compare their strengths and weaknesses side by side.</p>
        </div>

        <div className="analysis-module space-y-4">
          <div className="flex flex-col gap-3 xl:flex-row">
            <div className="flex-1">
              <PlayerCombobox
                players={availablePlayers}
                value={pickerId}
                onValueChange={setPickerId}
                placeholder={isLoading ? 'Loading players...' : 'Pick player from the pool'}
                searchPlaceholder="Search player or role"
                emptyMessage="No available player matches this search."
              />
            </div>
            <div className="w-full xl:w-52">
              <Select value={targetTeam} onValueChange={(value) => setTargetTeam(value as 'A' | 'B')}>
                <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Add to Team A</SelectItem>
                  <SelectItem value="B">Add to Team B</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="button" onClick={addPlayer} disabled={!pickerId} className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Plus className="mr-2 h-4 w-4" />
              Add Player
            </Button>
          </div>

          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter available player pool"
            className="bg-muted border-border"
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <TeamColumn title="Team A" team={teamA} removePlayer={(playerId) => setTeamAIds((current) => current.filter((id) => id !== playerId))} />
          <TeamColumn title="Team B" team={teamB} removePlayer={(playerId) => setTeamBIds((current) => current.filter((id) => id !== playerId))} />
        </div>

        <div className="analysis-module space-y-5">
          <div className="flex items-center gap-3">
            <Swords className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-semibold">Team Comparison</h2>
              <p className="text-sm text-muted-foreground">The scorecards update from the actual role mix and phase strengths of each XI.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-center">
                  <th className="pb-3 text-left font-medium text-primary">Team A</th>
                  <th className="pb-3 font-medium text-muted-foreground">Metric</th>
                  <th className="pb-3 text-right font-medium text-accent">Team B</th>
                </tr>
              </thead>
              <tbody>
                {scoreRows.map((row) => {
                  const aWins = row.a > row.b;
                  const bWins = row.b > row.a;
                  return (
                    <tr key={row.label} className="border-b border-border/30">
                      <td className={`py-2.5 font-mono ${aWins ? 'font-semibold text-accent' : 'text-muted-foreground'}`}>
                        {formatMetricValue(row.a)}
                      </td>
                      <td className="py-2.5 text-center text-muted-foreground">{row.label}</td>
                      <td className={`py-2.5 text-right font-mono ${bWins ? 'font-semibold text-accent' : 'text-muted-foreground'}`}>
                        {formatMetricValue(row.b)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <div className="rounded-xl border border-border bg-muted/20 p-5">
              <h3 className="font-semibold text-primary">Team A strengths</h3>
              <div className="mt-3 space-y-2 text-sm">
                {snapshotA.strengthBullets.map((item) => (
                  <p key={item}>• {item}</p>
                ))}
              </div>
              <h4 className="mt-5 font-semibold text-warning">Team A weaknesses</h4>
              <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                {snapshotA.weaknessBullets.map((item) => (
                  <p key={item}>• {item}</p>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/20 p-5">
              <h3 className="font-semibold text-accent">Team B strengths</h3>
              <div className="mt-3 space-y-2 text-sm">
                {snapshotB.strengthBullets.map((item) => (
                  <p key={item}>• {item}</p>
                ))}
              </div>
              <h4 className="mt-5 font-semibold text-warning">Team B weaknesses</h4>
              <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                {snapshotB.weaknessBullets.map((item) => (
                  <p key={item}>• {item}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

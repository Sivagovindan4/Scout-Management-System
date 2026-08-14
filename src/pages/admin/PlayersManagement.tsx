import { useMemo, useState } from 'react';
import { Search, ShieldCheck, Target, Trash2, UserRoundPen } from 'lucide-react';
import { toast } from 'sonner';

import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAddPlayerMutation, useAdminDeletePlayerMutation, useAdminUpdatePlayerMutation, usePlayers } from '@/lib/api-queries';
import { PLAYER_ROLE_OPTIONS, filterUniquePlayers, getPlayerCategory, getPlayerRoleLabel, getRoleCategoryFromLabel, hasBowlingData } from '@/lib/player-utils';

const AUTO_ROLE_VALUE = '__auto__';

function toOptionalNumber(value: string) {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function PlayersManagement() {
  const { data: players = [], isLoading } = usePlayers();
  const addPlayerMutation = useAddPlayerMutation();
  const updatePlayerMutation = useAdminUpdatePlayerMutation();
  const deletePlayerMutation = useAdminDeletePlayerMutation();

  const [search, setSearch] = useState('');

  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newNationality, setNewNationality] = useState('India');
  const [newHand, setNewHand] = useState<'Right' | 'Left'>('Right');
  const [newPrimaryRole, setNewPrimaryRole] = useState('');
  const [newBowlingType, setNewBowlingType] = useState('None');
  const [newBatMatches, setNewBatMatches] = useState('');
  const [newBatRuns, setNewBatRuns] = useState('');
  const [newBatAverage, setNewBatAverage] = useState('');
  const [newBatStrikeRate, setNewBatStrikeRate] = useState('');
  const [newBatHighest, setNewBatHighest] = useState('');
  const [newBatFifties, setNewBatFifties] = useState('');
  const [newBatHundreds, setNewBatHundreds] = useState('');
  const [newBowlMatches, setNewBowlMatches] = useState('');
  const [newBowlOvers, setNewBowlOvers] = useState('');
  const [newBowlWickets, setNewBowlWickets] = useState('');
  const [newBowlEconomy, setNewBowlEconomy] = useState('');
  const [newBowlAverage, setNewBowlAverage] = useState('');
  const [newBowlStrikeRate, setNewBowlStrikeRate] = useState('');
  const [newBowlDotBallPct, setNewBowlDotBallPct] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editManualRole, setEditManualRole] = useState(AUTO_ROLE_VALUE);
  const [editBatMatches, setEditBatMatches] = useState('');
  const [editBatRuns, setEditBatRuns] = useState('');
  const [editBatAverage, setEditBatAverage] = useState('');
  const [editBatStrikeRate, setEditBatStrikeRate] = useState('');
  const [editBowlWickets, setEditBowlWickets] = useState('');
  const [editBowlEconomy, setEditBowlEconomy] = useState('');
  const [editBowlStrikeRate, setEditBowlStrikeRate] = useState('');
  const [editCustomFields, setEditCustomFields] = useState('{}');

  const uniquePlayers = useMemo(() => filterUniquePlayers(players), [players]);
  const filteredPlayers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return uniquePlayers;
    return uniquePlayers.filter((player) =>
      player.name.toLowerCase().includes(query) ||
      getPlayerRoleLabel(player).toLowerCase().includes(query) ||
      player.nationality.toLowerCase().includes(query)
    );
  }, [search, uniquePlayers]);

  const newRoleCategory = getRoleCategoryFromLabel(newPrimaryRole || 'Batter');
  const newNeedsBatting = newRoleCategory !== 'bowler';
  const newNeedsBowling = newRoleCategory !== 'batter';

  const resetNewPlayerForm = () => {
    setNewName('');
    setNewAge('');
    setNewNationality('India');
    setNewHand('Right');
    setNewPrimaryRole('');
    setNewBowlingType('None');
    setNewBatMatches('');
    setNewBatRuns('');
    setNewBatAverage('');
    setNewBatStrikeRate('');
    setNewBatHighest('');
    setNewBatFifties('');
    setNewBatHundreds('');
    setNewBowlMatches('');
    setNewBowlOvers('');
    setNewBowlWickets('');
    setNewBowlEconomy('');
    setNewBowlAverage('');
    setNewBowlStrikeRate('');
    setNewBowlDotBallPct('');
  };

  const startEdit = (playerId: string) => {
    const player = uniquePlayers.find((item) => item.id === playerId);
    if (!player) return;

    setEditingId(playerId);
    setEditManualRole(player.manualRole || AUTO_ROLE_VALUE);
    setEditBatMatches(String(player.t20Batting.matches ?? ''));
    setEditBatRuns(String(player.t20Batting.runs ?? ''));
    setEditBatAverage(String(player.t20Batting.average ?? ''));
    setEditBatStrikeRate(String(player.t20Batting.strikeRate ?? ''));
    setEditBowlWickets(String(player.t20Bowling?.wickets ?? ''));
    setEditBowlEconomy(String(player.t20Bowling?.economy ?? ''));
    setEditBowlStrikeRate(String(player.t20Bowling?.strikeRate ?? ''));
    setEditCustomFields(JSON.stringify(player.customFields ?? {}, null, 2));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditManualRole(AUTO_ROLE_VALUE);
    setEditBatMatches('');
    setEditBatRuns('');
    setEditBatAverage('');
    setEditBatStrikeRate('');
    setEditBowlWickets('');
    setEditBowlEconomy('');
    setEditBowlStrikeRate('');
    setEditCustomFields('{}');
  };

  const submitNewPlayer = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!newName.trim() || !newAge.trim() || !newPrimaryRole) {
      toast.error('Please complete the required player profile fields.');
      return;
    }

    const parsedAge = Number(newAge);
    if (!Number.isInteger(parsedAge) || parsedAge < 14 || parsedAge > 55) {
      toast.error('Enter a valid age between 14 and 55.');
      return;
    }

    if (newNeedsBowling && newBowlingType === 'None') {
      toast.error('Select a bowling type for bowlers and all-rounders.');
      return;
    }

    const battingPayload = {
      matches: toOptionalNumber(newBatMatches),
      runs: toOptionalNumber(newBatRuns),
      average: toOptionalNumber(newBatAverage),
      strikeRate: toOptionalNumber(newBatStrikeRate),
      highestScore: toOptionalNumber(newBatHighest),
      fifties: toOptionalNumber(newBatFifties),
      hundreds: toOptionalNumber(newBatHundreds),
    };
    const bowlingPayload = {
      matches: toOptionalNumber(newBowlMatches),
      overs: toOptionalNumber(newBowlOvers),
      wickets: toOptionalNumber(newBowlWickets),
      economy: toOptionalNumber(newBowlEconomy),
      bowlingAverage: toOptionalNumber(newBowlAverage),
      strikeRate: toOptionalNumber(newBowlStrikeRate),
      dotBallPercentage: toOptionalNumber(newBowlDotBallPct),
    };

    if ([...Object.values(battingPayload), ...Object.values(bowlingPayload)].some((value) => Number.isNaN(value))) {
      toast.error('Use valid numeric values in the stats fields.');
      return;
    }

    try {
      await addPlayerMutation.mutateAsync({
        name: newName.trim(),
        age: parsedAge,
        nationality: newNationality.trim() || 'India',
        battingHand: newHand,
        primaryRole: newPrimaryRole,
        bowlingType: newNeedsBowling ? newBowlingType : 'None',
        t20Batting: newNeedsBatting ? battingPayload : undefined,
        t20Bowling: newNeedsBowling ? bowlingPayload : undefined,
      });
      toast.success('Player added.');
      resetNewPlayerForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add player');
    }
  };

  const saveEdit = async (playerId: string) => {
    const player = uniquePlayers.find((item) => item.id === playerId);
    if (!player) return;

    const battingPayload = {
      matches: toOptionalNumber(editBatMatches),
      runs: toOptionalNumber(editBatRuns),
      average: toOptionalNumber(editBatAverage),
      strikeRate: toOptionalNumber(editBatStrikeRate),
    };
    const bowlingPayload = {
      wickets: toOptionalNumber(editBowlWickets),
      economy: toOptionalNumber(editBowlEconomy),
      strikeRate: toOptionalNumber(editBowlStrikeRate),
    };

    if ([...Object.values(battingPayload), ...Object.values(bowlingPayload)].some((value) => Number.isNaN(value))) {
      toast.error('Use valid numeric values in the edit fields.');
      return;
    }

    let customFields: Record<string, unknown> = {};
    if (editCustomFields.trim()) {
      try {
        const parsed = JSON.parse(editCustomFields);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          toast.error('Custom fields must be a JSON object.');
          return;
        }
        customFields = parsed as Record<string, unknown>;
      } catch {
        toast.error('Custom fields JSON is invalid.');
        return;
      }
    }

    try {
      await updatePlayerMutation.mutateAsync({
        id: playerId,
        patch: {
          manualRole: editManualRole === AUTO_ROLE_VALUE ? null : editManualRole,
          t20Batting: battingPayload,
          t20Bowling: hasBowlingData(player) ? bowlingPayload : undefined,
          customFields,
        },
      });
      toast.success('Player updated.');
      cancelEdit();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update player');
    }
  };

  const deletePlayer = async (playerId: string, playerName: string) => {
    if (!window.confirm(`Delete ${playerName}? This also removes linked ratings and activity.`)) return;
    try {
      await deletePlayerMutation.mutateAsync(playerId);
      toast.success('Player deleted.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete player');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">Players Management</h1>
            <p className="text-muted-foreground">
              {isLoading ? 'Loading players...' : `${uniquePlayers.length} unique player profiles available for scouting.`}
            </p>
          </div>
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by player, role, or country"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="bg-muted border-border pl-9"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="analysis-module space-y-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <p className="font-semibold">Role-aware intake</p>
            <p className="text-sm text-muted-foreground">Admin intake now collects the right batting or bowling profile based on role.</p>
          </div>
          <div className="analysis-module space-y-2">
            <Target className="h-5 w-5 text-accent" />
            <p className="font-semibold">Cleaner player data</p>
            <p className="text-sm text-muted-foreground">Duplicate player names are filtered out in the management view.</p>
          </div>
          <div className="analysis-module space-y-2">
            <UserRoundPen className="h-5 w-5 text-warning" />
            <p className="font-semibold">Working edits</p>
            <p className="text-sm text-muted-foreground">Manual role and stat updates now save without the broken auto-role flow.</p>
          </div>
        </div>

        <form onSubmit={submitNewPlayer} className="analysis-module space-y-5">
          <div>
            <h2 className="text-lg font-semibold">Add Player</h2>
            <p className="text-sm text-muted-foreground">Use the same professional role-based intake flow available to scouts.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-2 xl:col-span-2">
              <Label>Player Name *</Label>
              <Input value={newName} onChange={(event) => setNewName(event.target.value)} className="bg-muted border-border" placeholder="Full name" />
            </div>
            <div className="space-y-2">
              <Label>Age *</Label>
              <Input value={newAge} onChange={(event) => setNewAge(event.target.value)} className="bg-muted border-border" type="number" placeholder="24" />
            </div>
            <div className="space-y-2">
              <Label>Nationality</Label>
              <Input value={newNationality} onChange={(event) => setNewNationality(event.target.value)} className="bg-muted border-border" placeholder="India" />
            </div>
            <div className="space-y-2">
              <Label>Batting Hand</Label>
              <Select value={newHand} onValueChange={(value) => setNewHand(value as 'Right' | 'Left')}>
                <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Right">Right-hand</SelectItem>
                  <SelectItem value="Left">Left-hand</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Primary Role *</Label>
              <Select value={newPrimaryRole} onValueChange={setNewPrimaryRole}>
                <SelectTrigger className="bg-muted border-border"><SelectValue placeholder="Select role" /></SelectTrigger>
                <SelectContent>
                  {PLAYER_ROLE_OPTIONS.map((role) => (
                    <SelectItem key={role} value={role}>{role}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Bowling Type</Label>
              <Select value={newBowlingType} onValueChange={setNewBowlingType} disabled={!newNeedsBowling}>
                <SelectTrigger className="bg-muted border-border"><SelectValue placeholder="Select bowling type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="None">None</SelectItem>
                  <SelectItem value="Fast">Fast</SelectItem>
                  <SelectItem value="Fast-Medium">Fast-Medium</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Spin-Off">Off Spin</SelectItem>
                  <SelectItem value="Spin-Leg">Leg Spin</SelectItem>
                  <SelectItem value="Left-arm-orthodox">Left-arm Orthodox</SelectItem>
                  <SelectItem value="Spin">Other Spin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {newNeedsBatting ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-2">
                <Label>Bat Matches</Label>
                <Input value={newBatMatches} onChange={(event) => setNewBatMatches(event.target.value)} className="bg-muted border-border" type="number" placeholder="42" />
              </div>
              <div className="space-y-2">
                <Label>Runs</Label>
                <Input value={newBatRuns} onChange={(event) => setNewBatRuns(event.target.value)} className="bg-muted border-border" type="number" placeholder="1280" />
              </div>
              <div className="space-y-2">
                <Label>Average</Label>
                <Input value={newBatAverage} onChange={(event) => setNewBatAverage(event.target.value)} className="bg-muted border-border" type="number" placeholder="34.5" />
              </div>
              <div className="space-y-2">
                <Label>Strike Rate</Label>
                <Input value={newBatStrikeRate} onChange={(event) => setNewBatStrikeRate(event.target.value)} className="bg-muted border-border" type="number" placeholder="142.8" />
              </div>
              <div className="space-y-2">
                <Label>Highest Score</Label>
                <Input value={newBatHighest} onChange={(event) => setNewBatHighest(event.target.value)} className="bg-muted border-border" type="number" placeholder="88" />
              </div>
              <div className="space-y-2">
                <Label>Fifties</Label>
                <Input value={newBatFifties} onChange={(event) => setNewBatFifties(event.target.value)} className="bg-muted border-border" type="number" placeholder="9" />
              </div>
              <div className="space-y-2">
                <Label>Hundreds</Label>
                <Input value={newBatHundreds} onChange={(event) => setNewBatHundreds(event.target.value)} className="bg-muted border-border" type="number" placeholder="1" />
              </div>
            </div>
          ) : null}

          {newNeedsBowling ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-2">
                <Label>Bowl Matches</Label>
                <Input value={newBowlMatches} onChange={(event) => setNewBowlMatches(event.target.value)} className="bg-muted border-border" type="number" placeholder="42" />
              </div>
              <div className="space-y-2">
                <Label>Overs</Label>
                <Input value={newBowlOvers} onChange={(event) => setNewBowlOvers(event.target.value)} className="bg-muted border-border" type="number" placeholder="152.4" />
              </div>
              <div className="space-y-2">
                <Label>Wickets</Label>
                <Input value={newBowlWickets} onChange={(event) => setNewBowlWickets(event.target.value)} className="bg-muted border-border" type="number" placeholder="54" />
              </div>
              <div className="space-y-2">
                <Label>Economy</Label>
                <Input value={newBowlEconomy} onChange={(event) => setNewBowlEconomy(event.target.value)} className="bg-muted border-border" type="number" placeholder="7.2" />
              </div>
              <div className="space-y-2">
                <Label>Bowling Average</Label>
                <Input value={newBowlAverage} onChange={(event) => setNewBowlAverage(event.target.value)} className="bg-muted border-border" type="number" placeholder="22.8" />
              </div>
              <div className="space-y-2">
                <Label>Bowling Strike Rate</Label>
                <Input value={newBowlStrikeRate} onChange={(event) => setNewBowlStrikeRate(event.target.value)} className="bg-muted border-border" type="number" placeholder="18.6" />
              </div>
              <div className="space-y-2">
                <Label>Dot Ball %</Label>
                <Input value={newBowlDotBallPct} onChange={(event) => setNewBowlDotBallPct(event.target.value)} className="bg-muted border-border" type="number" placeholder="42" />
              </div>
            </div>
          ) : null}

          <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90" disabled={addPlayerMutation.isPending}>
            {addPlayerMutation.isPending ? 'Adding player...' : 'Add Player'}
          </Button>
        </form>

        <div className="grid gap-4">
          {isLoading ? (
            <div className="analysis-module">
              <p className="text-sm text-muted-foreground">Loading players...</p>
            </div>
          ) : filteredPlayers.map((player) => {
            const category = getPlayerCategory(player);
            const editing = editingId === player.id;

            return (
              <div key={player.id} className="analysis-module space-y-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold">{player.name}</h3>
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                        {getPlayerRoleLabel(player)}
                      </span>
                      <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                        {category === 'allrounder' ? 'All-Round profile' : category === 'bowler' ? 'Bowling profile' : 'Batting profile'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {player.playerId} • {player.age} years • {player.nationality} • {player.battingHand}-hand
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className={player.roleAnalysis.roleFitConfidence >= 80 ? 'score-high' : player.roleAnalysis.roleFitConfidence >= 60 ? 'score-medium' : 'score-low'}>
                      {player.roleAnalysis.roleFitConfidence}% fit
                    </span>
                    <Button type="button" variant="secondary" onClick={() => startEdit(player.id)}>
                      <UserRoundPen className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button type="button" variant="destructive" onClick={() => void deletePlayer(player.id, player.name)} disabled={deletePlayerMutation.isPending}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-lg border border-border/60 bg-muted/30 p-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Batting</p>
                    <div className="mt-2 space-y-1 text-sm">
                      <p>Runs: <span className="font-mono">{player.t20Batting.runs}</span></p>
                      <p>Average: <span className="font-mono">{player.t20Batting.average}</span></p>
                      <p>Strike Rate: <span className="font-mono">{player.t20Batting.strikeRate}</span></p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-border/60 bg-muted/30 p-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Bowling</p>
                    <div className="mt-2 space-y-1 text-sm">
                      <p>Wickets: <span className="font-mono">{player.t20Bowling?.wickets ?? '—'}</span></p>
                      <p>Economy: <span className="font-mono">{player.t20Bowling?.economy ?? '—'}</span></p>
                      <p>Bowling SR: <span className="font-mono">{player.t20Bowling?.strikeRate ?? '—'}</span></p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-border/60 bg-muted/30 p-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Fielding</p>
                    <div className="mt-2 space-y-1 text-sm">
                      <p>Catches: <span className="font-mono">{player.fielding.catches}</span></p>
                      <p>Run Outs: <span className="font-mono">{player.fielding.runOuts}</span></p>
                      <p>Dropped: <span className="font-mono">{player.fielding.droppedCatches}</span></p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-border/60 bg-muted/30 p-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Scouting Lens</p>
                    <div className="mt-2 space-y-1 text-sm">
                      <p>Best Fit: <span className="font-medium">{player.roleAnalysis.bestFitRole}</span></p>
                      <p>Bowling Type: <span className="font-medium">{player.bowlingType}</span></p>
                      <p>Manual Role: <span className="font-medium">{player.manualRole || 'System recommendation'}</span></p>
                    </div>
                  </div>
                </div>

                {editing ? (
                  <div className="grid gap-4 rounded-xl border border-border bg-muted/20 p-4 lg:grid-cols-2">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Manual Role</Label>
                        <Select value={editManualRole} onValueChange={setEditManualRole}>
                          <SelectTrigger className="bg-muted border-border"><SelectValue placeholder="Choose role" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value={AUTO_ROLE_VALUE}>System Recommendation</SelectItem>
                            {PLAYER_ROLE_OPTIONS.map((role) => (
                              <SelectItem key={role} value={role}>{role}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Matches</Label>
                          <Input value={editBatMatches} onChange={(event) => setEditBatMatches(event.target.value)} className="bg-muted border-border" type="number" />
                        </div>
                        <div className="space-y-2">
                          <Label>Runs</Label>
                          <Input value={editBatRuns} onChange={(event) => setEditBatRuns(event.target.value)} className="bg-muted border-border" type="number" />
                        </div>
                        <div className="space-y-2">
                          <Label>Average</Label>
                          <Input value={editBatAverage} onChange={(event) => setEditBatAverage(event.target.value)} className="bg-muted border-border" type="number" />
                        </div>
                        <div className="space-y-2">
                          <Label>Strike Rate</Label>
                          <Input value={editBatStrikeRate} onChange={(event) => setEditBatStrikeRate(event.target.value)} className="bg-muted border-border" type="number" />
                        </div>
                        {hasBowlingData(player) ? (
                          <>
                            <div className="space-y-2">
                              <Label>Wickets</Label>
                              <Input value={editBowlWickets} onChange={(event) => setEditBowlWickets(event.target.value)} className="bg-muted border-border" type="number" />
                            </div>
                            <div className="space-y-2">
                              <Label>Economy</Label>
                              <Input value={editBowlEconomy} onChange={(event) => setEditBowlEconomy(event.target.value)} className="bg-muted border-border" type="number" />
                            </div>
                            <div className="space-y-2">
                              <Label>Bowling Strike Rate</Label>
                              <Input value={editBowlStrikeRate} onChange={(event) => setEditBowlStrikeRate(event.target.value)} className="bg-muted border-border" type="number" />
                            </div>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Custom Fields JSON</Label>
                        <Textarea
                          value={editCustomFields}
                          onChange={(event) => setEditCustomFields(event.target.value)}
                          className="min-h-[180px] bg-muted border-border font-mono text-xs"
                          placeholder="{}"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => void saveEdit(player.id)} disabled={updatePlayerMutation.isPending}>
                          {updatePlayerMutation.isPending ? 'Saving...' : 'Save Changes'}
                        </Button>
                        <Button type="button" variant="secondary" onClick={cancelEdit}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}

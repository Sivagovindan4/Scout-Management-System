import { useMemo, useState } from 'react';
import { ShieldCheck, Target, Waves } from 'lucide-react';
import { toast } from 'sonner';

import { ScoutLayout } from '@/components/layouts/ScoutLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAddPlayerMutation } from '@/lib/api-queries';
import { PLAYER_ROLE_OPTIONS, getRoleCategoryFromLabel } from '@/lib/player-utils';

function toOptionalNumber(value: string) {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function AddPlayer() {
  const addPlayerMutation = useAddPlayerMutation();

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [nationality, setNationality] = useState('India');
  const [battingHand, setBattingHand] = useState<'Right' | 'Left'>('Right');
  const [primaryRole, setPrimaryRole] = useState('');
  const [bowlingType, setBowlingType] = useState('None');

  const [batMatches, setBatMatches] = useState('');
  const [batRuns, setBatRuns] = useState('');
  const [batAverage, setBatAverage] = useState('');
  const [batStrikeRate, setBatStrikeRate] = useState('');
  const [batHighest, setBatHighest] = useState('');
  const [batFifties, setBatFifties] = useState('');
  const [batHundreds, setBatHundreds] = useState('');

  const [bowlMatches, setBowlMatches] = useState('');
  const [bowlOvers, setBowlOvers] = useState('');
  const [bowlWickets, setBowlWickets] = useState('');
  const [bowlEconomy, setBowlEconomy] = useState('');
  const [bowlAverage, setBowlAverage] = useState('');
  const [bowlStrikeRate, setBowlStrikeRate] = useState('');
  const [bowlDotBallPct, setBowlDotBallPct] = useState('');

  const roleCategory = useMemo(() => getRoleCategoryFromLabel(primaryRole || 'Batter'), [primaryRole]);
  const needsBatting = roleCategory !== 'bowler';
  const needsBowling = roleCategory !== 'batter';

  const resetForm = () => {
    setName('');
    setAge('');
    setNationality('India');
    setBattingHand('Right');
    setPrimaryRole('');
    setBowlingType('None');
    setBatMatches('');
    setBatRuns('');
    setBatAverage('');
    setBatStrikeRate('');
    setBatHighest('');
    setBatFifties('');
    setBatHundreds('');
    setBowlMatches('');
    setBowlOvers('');
    setBowlWickets('');
    setBowlEconomy('');
    setBowlAverage('');
    setBowlStrikeRate('');
    setBowlDotBallPct('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!name.trim() || !age.trim() || !primaryRole) {
      toast.error('Please complete the player profile first.');
      return;
    }

    const parsedAge = Number(age);
    if (!Number.isInteger(parsedAge) || parsedAge < 14 || parsedAge > 55) {
      toast.error('Enter a valid age between 14 and 55.');
      return;
    }

    if (needsBowling && bowlingType === 'None') {
      toast.error('Select a bowling type for bowlers and all-rounders.');
      return;
    }

    const battingPayload = {
      matches: toOptionalNumber(batMatches),
      runs: toOptionalNumber(batRuns),
      average: toOptionalNumber(batAverage),
      strikeRate: toOptionalNumber(batStrikeRate),
      highestScore: toOptionalNumber(batHighest),
      fifties: toOptionalNumber(batFifties),
      hundreds: toOptionalNumber(batHundreds),
    };

    const bowlingPayload = {
      matches: toOptionalNumber(bowlMatches),
      overs: toOptionalNumber(bowlOvers),
      wickets: toOptionalNumber(bowlWickets),
      economy: toOptionalNumber(bowlEconomy),
      bowlingAverage: toOptionalNumber(bowlAverage),
      strikeRate: toOptionalNumber(bowlStrikeRate),
      dotBallPercentage: toOptionalNumber(bowlDotBallPct),
    };

    if ([...Object.values(battingPayload), ...Object.values(bowlingPayload)].some((value) => Number.isNaN(value))) {
      toast.error('Use valid numbers in the stats sections.');
      return;
    }

    try {
      await addPlayerMutation.mutateAsync({
        name: name.trim(),
        age: parsedAge,
        nationality: nationality.trim() || 'India',
        battingHand,
        primaryRole,
        bowlingType: needsBowling ? bowlingType : 'None',
        t20Batting: needsBatting ? battingPayload : undefined,
        t20Bowling: needsBowling ? bowlingPayload : undefined,
      });

      toast.success('Player profile added successfully.');
      resetForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add player');
    }
  };

  return (
    <ScoutLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Add New Player</h1>
          <p className="text-muted-foreground">
            Capture role-aware player details so the platform compares batters, bowlers, and all-rounders correctly.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="analysis-module space-y-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <p className="font-semibold">Professional intake</p>
            <p className="text-sm text-muted-foreground">Only the relevant batting or bowling fields open for the chosen player role.</p>
          </div>
          <div className="analysis-module space-y-2">
            <Target className="h-5 w-5 text-accent" />
            <p className="font-semibold">Role-first profiling</p>
            <p className="text-sm text-muted-foreground">Bowlers capture bowling type and bowling metrics, while batters stay batting focused.</p>
          </div>
          <div className="analysis-module space-y-2">
            <Waves className="h-5 w-5 text-warning" />
            <p className="font-semibold">Balanced all-round view</p>
            <p className="text-sm text-muted-foreground">All-rounders carry both batting and bowling snapshots for stronger comparisons later.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="analysis-module space-y-5">
            <div>
              <h2 className="text-lg font-semibold">Player Profile</h2>
              <p className="text-sm text-muted-foreground">Start with the identity and role that should drive scouting analysis.</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div className="space-y-2 xl:col-span-2">
                <Label>Player Name *</Label>
                <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" className="bg-muted border-border" />
              </div>

              <div className="space-y-2">
                <Label>Age *</Label>
                <Input value={age} onChange={(event) => setAge(event.target.value)} type="number" placeholder="24" className="bg-muted border-border" />
              </div>

              <div className="space-y-2">
                <Label>Nationality</Label>
                <Input value={nationality} onChange={(event) => setNationality(event.target.value)} placeholder="India" className="bg-muted border-border" />
              </div>

              <div className="space-y-2">
                <Label>Batting Hand</Label>
                <Select value={battingHand} onValueChange={(value) => setBattingHand(value as 'Right' | 'Left')}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Right">Right-hand</SelectItem>
                    <SelectItem value="Left">Left-hand</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Primary Role *</Label>
                <Select value={primaryRole} onValueChange={setPrimaryRole}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {PLAYER_ROLE_OPTIONS.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Bowling Type</Label>
                <Select value={bowlingType} onValueChange={setBowlingType} disabled={!needsBowling}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue placeholder={needsBowling ? 'Select bowling type' : 'Not required for this role'} />
                  </SelectTrigger>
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
          </div>

          {needsBatting ? (
            <div className="analysis-module space-y-5">
              <div>
                <h2 className="text-lg font-semibold">Batting Snapshot</h2>
                <p className="text-sm text-muted-foreground">Used for batter and all-rounder comparison flows.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="space-y-2">
                  <Label>Matches</Label>
                  <Input value={batMatches} onChange={(event) => setBatMatches(event.target.value)} type="number" placeholder="42" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Runs</Label>
                  <Input value={batRuns} onChange={(event) => setBatRuns(event.target.value)} type="number" placeholder="1280" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Average</Label>
                  <Input value={batAverage} onChange={(event) => setBatAverage(event.target.value)} type="number" placeholder="34.5" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Strike Rate</Label>
                  <Input value={batStrikeRate} onChange={(event) => setBatStrikeRate(event.target.value)} type="number" placeholder="142.8" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Highest Score</Label>
                  <Input value={batHighest} onChange={(event) => setBatHighest(event.target.value)} type="number" placeholder="88" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Fifties</Label>
                  <Input value={batFifties} onChange={(event) => setBatFifties(event.target.value)} type="number" placeholder="9" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Hundreds</Label>
                  <Input value={batHundreds} onChange={(event) => setBatHundreds(event.target.value)} type="number" placeholder="1" className="bg-muted border-border" />
                </div>
              </div>
            </div>
          ) : null}

          {needsBowling ? (
            <div className="analysis-module space-y-5">
              <div>
                <h2 className="text-lg font-semibold">Bowling Snapshot</h2>
                <p className="text-sm text-muted-foreground">Used for bowler and all-rounder comparison flows.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="space-y-2">
                  <Label>Matches</Label>
                  <Input value={bowlMatches} onChange={(event) => setBowlMatches(event.target.value)} type="number" placeholder="42" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Overs</Label>
                  <Input value={bowlOvers} onChange={(event) => setBowlOvers(event.target.value)} type="number" placeholder="152.4" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Wickets</Label>
                  <Input value={bowlWickets} onChange={(event) => setBowlWickets(event.target.value)} type="number" placeholder="54" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Economy</Label>
                  <Input value={bowlEconomy} onChange={(event) => setBowlEconomy(event.target.value)} type="number" placeholder="7.2" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Bowling Average</Label>
                  <Input value={bowlAverage} onChange={(event) => setBowlAverage(event.target.value)} type="number" placeholder="22.8" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Bowling Strike Rate</Label>
                  <Input value={bowlStrikeRate} onChange={(event) => setBowlStrikeRate(event.target.value)} type="number" placeholder="18.6" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Dot Ball %</Label>
                  <Input value={bowlDotBallPct} onChange={(event) => setBowlDotBallPct(event.target.value)} type="number" placeholder="42" className="bg-muted border-border" />
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between rounded-xl border border-border bg-card px-6 py-4">
            <p className="text-sm text-muted-foreground">
              {needsBowling && needsBatting
                ? 'This player will be stored as an all-round profile with both batting and bowling analysis.'
                : needsBowling
                  ? 'This player will be stored with bowling-first analysis.'
                  : 'This player will be stored with batting-first analysis.'}
            </p>
            <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90" disabled={addPlayerMutation.isPending}>
              {addPlayerMutation.isPending ? 'Adding player...' : 'Add Player'}
            </Button>
          </div>
        </form>
      </div>
    </ScoutLayout>
  );
}

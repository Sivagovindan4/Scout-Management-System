import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { ScoutLayout } from '@/components/layouts/ScoutLayout';
import { PlayerCombobox } from '@/components/players/PlayerCombobox';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { usePlayers, useSubmitRatingMutation } from '@/lib/api-queries';
import { filterUniquePlayers, getPlayerCategory, getPlayerRoleLabel } from '@/lib/player-utils';

export default function RatePlayers() {
  const { data: players = [], isLoading } = usePlayers();
  const submitMutation = useSubmitRatingMutation();

  const [playerId, setPlayerId] = useState('');
  const [batting, setBatting] = useState([5]);
  const [bowling, setBowling] = useState([5]);
  const [fielding, setFielding] = useState([5]);
  const [mental, setMental] = useState([5]);
  const [roleFit, setRoleFit] = useState([5]);
  const [scoutRole, setScoutRole] = useState('');
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState('');

  const uniquePlayers = useMemo(() => filterUniquePlayers(players), [players]);
  const selectedPlayer = uniquePlayers.find((player) => player.id === playerId);
  const isPureBatter = selectedPlayer ? !(selectedPlayer.t20Bowling && selectedPlayer.t20Bowling.overs > 0) : false;
  const selectedCategory = selectedPlayer ? getPlayerCategory(selectedPlayer) : 'batter';
  const roleOptions =
    selectedCategory === 'bowler'
      ? ['Bowler', 'All-Rounder']
      : selectedCategory === 'allrounder'
        ? ['All-Rounder', 'Bowler', 'Finisher', 'Middle Order Batter']
        : ['Batter', 'Top Order Batter', 'Middle Order Batter', 'Finisher', 'Wicket-Keeper'];

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!playerId || !recommendation || !scoutRole || comments.length < 50) {
      toast.error(comments.length < 50 ? 'Comments must be at least 50 characters.' : 'Please fill all required fields.');
      return;
    }

    try {
      await submitMutation.mutateAsync({
        playerId,
        battingRating: batting[0] ?? 5,
        bowlingRating: isPureBatter ? 1 : (bowling[0] ?? 5),
        fieldingRating: fielding[0] ?? 5,
        mentalToughness: mental[0] ?? 5,
        roleFitRating: roleFit[0] ?? 5,
        technicalComments: comments,
        overallRecommendation: recommendation,
        recommendedRole: scoutRole,
      });

      toast.success('Rating submitted successfully.');
      setPlayerId('');
      setComments('');
      setRecommendation('');
      setScoutRole('');
      setBatting([5]);
      setBowling([5]);
      setFielding([5]);
      setMental([5]);
      setRoleFit([5]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to submit rating');
    }
  };

  return (
    <ScoutLayout>
      <div className="max-w-2xl space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">Rate Players</h1>
          <p className="text-muted-foreground">Submit a role-aware scouting assessment with a proper player dropdown.</p>
        </div>

        <form onSubmit={handleSubmit} className="analysis-module space-y-6">
          <div className="space-y-2">
            <Label>Select Player *</Label>
            <PlayerCombobox
              players={uniquePlayers}
              value={playerId}
              onValueChange={(nextPlayerId) => {
                setPlayerId(nextPlayerId);
                const match = uniquePlayers.find((player) => player.id === nextPlayerId);
                if (!match) return;
                setScoutRole(getPlayerRoleLabel(match));
                if (!(match.t20Bowling && match.t20Bowling.overs > 0)) {
                  setBowling([1]);
                }
              }}
              placeholder={isLoading ? 'Loading players...' : 'Choose player'}
              searchPlaceholder="Search by player or role"
              emptyMessage="No player matches this search."
            />
            {selectedPlayer ? (
              <p className="text-xs text-muted-foreground">
                Current role: <span className="font-medium">{getPlayerRoleLabel(selectedPlayer)}</span>
              </p>
            ) : null}
          </div>

          <div className="space-y-4">
            {[
              { label: 'Batting', value: batting, set: setBatting },
              { label: 'Bowling', value: bowling, set: setBowling, disabled: isPureBatter },
              { label: 'Fielding', value: fielding, set: setFielding },
              { label: 'Mental Toughness', value: mental, set: setMental },
              { label: 'Role Fit', value: roleFit, set: setRoleFit },
            ].map((sliderConfig) => (
              <div key={sliderConfig.label} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>{sliderConfig.label}</Label>
                  <span className="font-mono text-sm text-primary">{sliderConfig.value[0]}/10</span>
                </div>
                <Slider
                  value={sliderConfig.value}
                  onValueChange={sliderConfig.set}
                  min={1}
                  max={10}
                  step={1}
                  disabled={Boolean((sliderConfig as { disabled?: boolean }).disabled)}
                  className="[&>span:first-child]:bg-muted [&>span:first-child>span]:bg-primary"
                />
              </div>
            ))}
            {isPureBatter ? (
              <p className="text-xs text-muted-foreground">Bowling rating is automatically softened for pure batting profiles.</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label>Role Fit (Scout-defined) *</Label>
            <Select value={scoutRole} onValueChange={setScoutRole}>
              <SelectTrigger className="bg-muted border-border"><SelectValue placeholder="Select role" /></SelectTrigger>
              <SelectContent>
                {roleOptions.map((role) => (
                  <SelectItem key={role} value={role}>{role}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Overall Recommendation *</Label>
            <Select value={recommendation} onValueChange={setRecommendation}>
              <SelectTrigger className="bg-muted border-border"><SelectValue placeholder="Select recommendation" /></SelectTrigger>
              <SelectContent>
                {['Highly Recommend', 'Recommend', 'Conditional', 'Not Recommended'].map((option) => (
                  <SelectItem key={option} value={option}>{option}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Technical Comments * (min 50 chars)</Label>
            <Textarea
              value={comments}
              onChange={(event) => setComments(event.target.value)}
              placeholder="Detailed assessment of the player's skillset, temperament, and projection..."
              className="min-h-[100px] bg-muted border-border"
            />
            <p className="text-xs text-muted-foreground">{comments.length}/50 minimum characters</p>
          </div>

          <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90" disabled={submitMutation.isPending}>
            {submitMutation.isPending ? 'Submitting...' : 'Submit Rating'}
          </Button>
        </form>
      </div>
    </ScoutLayout>
  );
}

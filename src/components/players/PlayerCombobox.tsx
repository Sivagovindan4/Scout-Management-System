import { useMemo, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { Player } from '@/lib/types';
import { getPlayerRoleLabel } from '@/lib/player-utils';

type PlayerComboboxProps = {
  players: Player[];
  value: string;
  onValueChange: (playerId: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  className?: string;
};

export function PlayerCombobox({
  players,
  value,
  onValueChange,
  placeholder,
  searchPlaceholder = 'Search player',
  emptyMessage = 'No player found.',
  disabled,
  className,
}: PlayerComboboxProps) {
  const [open, setOpen] = useState(false);
  const selectedPlayer = useMemo(() => players.find((player) => player.id === value), [players, value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn('w-full justify-between bg-muted border-border text-left', className)}
        >
          <span className="truncate text-left">
            {selectedPlayer ? selectedPlayer.name : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            <CommandGroup>
              {players.map((player) => (
                <CommandItem
                  key={player.id}
                  value={`${player.name} ${getPlayerRoleLabel(player)} ${player.playerId}`}
                  onSelect={() => {
                    onValueChange(player.id);
                    setOpen(false);
                  }}
                >
                  <Check className={cn('mr-2 h-4 w-4', value === player.id ? 'opacity-100' : 'opacity-0')} />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate">{player.name}</span>
                    <span className="text-xs text-muted-foreground">{getPlayerRoleLabel(player)}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

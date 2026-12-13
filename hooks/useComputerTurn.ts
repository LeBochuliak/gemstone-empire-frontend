
import { useMemo } from 'react';

import type { Game } from '@/types/game';
import type { Player } from '@/types/player';
import type { Action } from '@/types/action';

import { getComputerMove } from '@/utils/computer/computerActions';

type UseComputerTurnProps = {
  game: Game | null;
  isComputer: boolean;
  computerPlayerId: string | null;
};

export const useComputerTurn = ({
  game,
  isComputer,
  computerPlayerId,
}: UseComputerTurnProps): Action | null => {

  return useMemo(() => {
    if (!isComputer || !game) return null;

    const computer = game.players.find(
      (player) => player.id === computerPlayerId
    );

    if (
      !computer ||
      computer.id !== computerPlayerId ||
      game.currentPlayerId !== computer.id
    ) {
      return null;
    }

    const move = getComputerMove(game, computer);
    
    return move;

  }, [game, isComputer, computerPlayerId]);
};

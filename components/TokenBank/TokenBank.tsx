'use client'

import styles from './TokenBank.module.css';
import { useGamesStore } from '@/stores/gameStore'
import { useSelectedTokensStore } from '@/stores/selectedTokensStore'
import type { Token } from '@/types/tokens'
import { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios'
import type { Game } from '@/types/game';
import { useActionStore } from '@/stores/actionStore';
import { useCardStore } from '@/stores/cardStore';
import { useComputerStore } from '@/stores/computerStore';
import { useComputerTurn } from '@/hooks/useComputerTurn';
import { useModalStore } from '@/stores/modalStore';


const TokenBank = () => {
  const { game } = useGamesStore();
  const updateSelectedTokens = useSelectedTokensStore(state => state.updateSelectedTokens);
  const updateIsActive = useSelectedTokensStore(state => state.updateIsActive);
  const updateGame = useGamesStore((state) => state.updateGame);
  const updateNewUpdateGame = useSelectedTokensStore(
  (state) => state.updateNewUpdateGame
  );
  const { selectedTokens, isActive, newUpdateGame } = useSelectedTokensStore();
  const resetSelectedTokens = useSelectedTokensStore((state) => state.resetSelectedTokens);
  const setGame = useGamesStore((state) => state.setGame);
  const addAction = useActionStore(state => state.addAction);
  const resetCardSelected = useCardStore((state) => state.resetCardSelected);
  const isCardSelected = useCardStore((state) => state.isCardSelected);
  const isTierSelected = useCardStore((state) => state.isTierSelected);
  const computerPlayerId = useComputerStore((state) => state.computerPlayerId);
  const isComputer = useComputerStore((state) => state.isComputer);
  const { isModalOpened } = useModalStore();
  const  setIsModalOpened  = useModalStore((state) => state.setIsModalOpened);
 
  useEffect(() => {
    resetSelectedTokens();
  }, [resetSelectedTokens]);

  const computerAction = useComputerTurn({ game, isComputer, computerPlayerId});

  const player = game?.players.find((player) => player.id === game.currentPlayerId);

  const gameTokens = game?.tokens || {} as { Token: number }

  const totalAvailableGems = Object.entries(gameTokens)
  .filter(([color]) => color !== 'gold')
  .reduce(
    (acc, [color, value]) =>
      acc + value + newUpdateGame.tokens[color as Token],
    0
  );
  const totalAvailableColors = Object.entries(gameTokens)
    .filter(([color]) => color !== 'gold')
    .filter(([color, value]) => value > 0); 

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const color = e.currentTarget.dataset.color as Token;
    const hasTwoTokens = Object.values(newUpdateGame.tokens).some(value => value >= 2);
    const totalSelectedTokens = Object.values(newUpdateGame.tokens).reduce(
      (acc, value) => acc + value,
      0
    );

    resetCardSelected();
    
    if (!color || !game) return;

    if (!isActive[color] && color && game.tokens[color] >= 1 && !hasTwoTokens && totalSelectedTokens < 3) {
      updateSelectedTokens({ [color]: selectedTokens[color] + 1});
      updateIsActive({ [color]: true});
      if (totalAvailableGems > 1) {
        updateGame({
        tokens: {
          ...game.tokens,
          [color]: game.tokens[color] - 1
        }
        })
      } 
      
      updateNewUpdateGame({
        status: true,
        tokens: {
          [color]: 1
        },
      });
      return;
    }

    if (isActive[color] && color && (selectedTokens[color] === 1) && newUpdateGame.status && game && (game.tokens[color] >= 3) && !hasTwoTokens && totalSelectedTokens === 1) {
      updateSelectedTokens({ [color]: selectedTokens[color] + 1,})
      updateNewUpdateGame({
        status: false,
        tokens: {
          [color]: 2
        },
      });
      updateGame({
        tokens: {
          ...game.tokens,
          [color]: game.tokens[color] - 1
        }
      })
      return;
    } 

    if (isActive[color] && color && (selectedTokens[color] === 2)) {
      updateSelectedTokens({ [color]: selectedTokens[color] - 1,})
      updateNewUpdateGame({
        status: false,
        tokens: {
          [color]: 1
        },
      });
      updateGame({
        tokens: {
          ...game.tokens,
          [color]: game.tokens[color] + 1
        }
      })
      return;
    }

    updateNewUpdateGame({
        status: false,
        tokens: {
          [color]: 0
        },
      });
    updateGame({
        tokens: {
          ...game.tokens,
          [color]: game.tokens[color] + newUpdateGame.tokens[color]
        }
      })
    updateIsActive({ [color]: false});
    updateSelectedTokens({
      [color]: 0,
    });
  }
    
  const selectedColors = Object.entries(selectedTokens)
                                 .filter(([color, value]) => value > 0);
  const selectedColorsDoubled = selectedColors.filter((color) => color[1] > 1);
    
  const selectedColorsArray = selectedColors.flatMap(([color, value]) =>
        value > 1 ? [color, color] : [color]);

  const selectedColorPrev = (game?.currentPlayerId === computerPlayerId && computerAction?.tokens) ?
        computerAction?.tokens
        :
        selectedColorsArray
  
  const textDescription = selectedColorsDoubled[0]
        ? 'Confirm your selection'
        : selectedColors.length === 1
            ? 'Choose one or two more gems from the bank.'
            : selectedColors.length === 2
                ? 'Choose one more gem from the bank.'
                : selectedColors.length === 3 && 'Confirm your selection';

  const mutation = useMutation({
        mutationFn: async (selectedColorsArray: string[]) => {
            const GameRes = await axios.patch<Game>('https://gemstone-empire-backend.onrender.com/action/tokens/takeTokens', {'playerId': game?.currentPlayerId, 'tokens': selectedColorsArray});
            
            return {
            game: GameRes.data
            };
        },
        onMutate: async () => {
          if (!game) return;
            
          const previousGameTokens = {
                    white: game.tokens.white + newUpdateGame.tokens.white,
                    blue: game.tokens.blue + newUpdateGame.tokens.blue,
                    green: game.tokens.green + newUpdateGame.tokens.green,
                    red: game.tokens.red + newUpdateGame.tokens.red,
                    black: game.tokens.black + newUpdateGame.tokens.black,
                    gold: game.tokens.gold + newUpdateGame.tokens.gold,
          }
          
          return {previousGameTokens};
          
        },
        onSuccess: (data) => {
            addAction({
                id: crypto.randomUUID(),
                playerName: player?.name || 'Player',
                action: `took gems: ${selectedColorPrev.join(', ')}`,
                cardPoints: 0
            });
            setGame(data.game);
            resetSelectedTokens();
        },
        onError: (error, variables, context) => {
            if (axios.isAxiosError(error)) {
              const message = error.response?.data?.message;

              console.log(message);
            }
            if (context ) {
              updateGame({tokens: context.previousGameTokens})
            }
            resetSelectedTokens();
          }

    })



  useEffect(() => {
    if (
      game?.currentPlayerId !== computerPlayerId ||
      !player ||
      !computerAction ||
      computerAction.action !== 'Take tokens' ||
      !computerAction.tokens ||
      mutation.isPending
    ) {
      return;
    }

    if (!isModalOpened) {
      mutation.mutate(computerAction.tokens as Token[]);
      console.log('Mutation modal false');
      return;
    }

    const timeout = setTimeout(() => {
      mutation.mutate(computerAction.tokens as Token[]);
      console.log('Mutation modal timeout');
    }, 10000);

    
    

    return () => {console.log('Mutation timeout clear'); return clearTimeout(timeout)};

  }, [
    game?.currentPlayerId,
    computerPlayerId,
    player,
    computerAction,
    mutation.isPending,
    isModalOpened,
  ]);

    const handleConfirm = () => {
      const hasFewTokens = totalAvailableGems < 3;
      const hasFewColors = totalAvailableColors.length < 3;

      const hasValidSelection =
        (selectedColorsDoubled.length > 0 &&
          selectedColorsArray.length === 2) ||
          selectedColorsArray.length === 3;

      if (hasFewTokens || hasValidSelection || hasFewColors) {
        mutation.mutate(selectedColorsArray);
        
      }
    };
    
    const handleClear = () =>{
        if (game) {
            updateGame({
                tokens: {
                    white: game.tokens.white + newUpdateGame.tokens.white,
                    blue: game.tokens.blue + newUpdateGame.tokens.blue,
                    green: game.tokens.green + newUpdateGame.tokens.green,
                    red: game.tokens.red + newUpdateGame.tokens.red,
                    black: game.tokens.black + newUpdateGame.tokens.black,
                    gold: game.tokens.gold + newUpdateGame.tokens.gold,
            }
        })
        }
        resetSelectedTokens();
    }


  return (
    <div className={styles.tokenBankContainer}>
      <h2 className="sectionLabel">{`Gem's bank`}</h2>
      <ul>
        <li className={styles.gemsWrapper}>
          <button type='button' onClick={handleClick} data-color="white">
            <svg
            width="50"
            height="50"
            className={`gem gem--white ${styles.gem} ${
              isActive['white'] ? 'gemSelected' : ''
            }`}
          >
            <use href="sprite.svg#icon-Gem-token" />
          </svg>
          </button>
          <p className={`${isActive['white'] ? styles.selected : ''} ${styles.amount}`}>{game ? game.tokens.white : 0}{}</p>
          <svg width="19" height="19" className={`${isActive['white'] ? '' : 'visually-hidden'}`}>
            {selectedTokens['white'] === 1 && <use href="sprite.svg#icon-circle-check" />}
            {selectedTokens['white'] === 2 && <use href="sprite.svg#icon-circle-check-double" />}
          </svg>
          
          <p className={`${isActive['white'] ? styles.selected : ''} ${styles.gemsName}`}>Diamond</p>
        </li>

        <li className={styles.gemsWrapper}>
          <button type='button' onClick={handleClick} data-color="blue">
            <svg
            width="50"
            height="50"
            className={`gem gem--blue ${styles.gem} ${
              isActive['blue'] ? 'gemSelected' : ''
            }`}
          >
            <use href="sprite.svg#icon-Gem-token" />
          </svg>
          </button>
          <p className={`${isActive['blue'] ? styles.selected : ''} ${styles.amount}`}>{game ? game.tokens.blue : 0}{}</p>
          <svg width="19" height="19" className={`${isActive['blue'] ? '' : 'visually-hidden'}`}>
            {selectedTokens['blue'] === 1 && <use href="sprite.svg#icon-circle-check" />}
            {selectedTokens['blue'] === 2 && <use href="sprite.svg#icon-circle-check-double" />}
          </svg>
          
          <p className={`${isActive['blue'] ? styles.selected : ''} ${styles.gemsName}`}>Sapphire</p>
        </li>

        <li className={styles.gemsWrapper}>
          <button type='button' onClick={handleClick} data-color="green">
            <svg
            width="50"
            height="50"
            className={`gem gem--green ${styles.gem} ${
              isActive['green'] ? 'gemSelected' : ''
            }`}
          >
            <use href="sprite.svg#icon-Gem-token" />
          </svg>
          </button>
          <p className={`${isActive['green'] ? styles.selected : ''} ${styles.amount}`}>{game ? game.tokens.green : 0}{}</p>
          <svg width="19" height="19" className={`${isActive['green'] ? '' : 'visually-hidden'}`}>
            {selectedTokens['green'] === 1 && <use href="sprite.svg#icon-circle-check" />}
            {selectedTokens['green'] === 2 && <use href="sprite.svg#icon-circle-check-double" />}
          </svg>
          
          <p className={`${isActive['green'] ? styles.selected : ''} ${styles.gemsName}`}>Emerald</p>
        </li>

        <li className={styles.gemsWrapper}>
          <button type='button' onClick={handleClick} data-color="red">
            <svg
            width="50"
            height="50"
            className={`gem gem--red ${styles.gem} ${
              isActive['red'] ? 'gemSelected' : ''
            }`}
          >
            <use href="sprite.svg#icon-Gem-token" />
          </svg>
          </button>
          <p className={`${isActive['red'] ? styles.selected : ''} ${styles.amount}`}>{game ? game.tokens.red : 0}{}</p>
          <svg width="19" height="19" className={`${isActive['red'] ? '' : 'visually-hidden'}`}>
            {selectedTokens['red'] === 1 && <use href="sprite.svg#icon-circle-check" />}
            {selectedTokens['red'] === 2 && <use href="sprite.svg#icon-circle-check-double" />}
          </svg>
          
          <p className={`${isActive['red'] ? styles.selected : ''} ${styles.gemsName}`}>Ruby</p>
        </li>

        <li className={styles.gemsWrapper}>
          <button type='button' onClick={handleClick} data-color="black">
            <svg
            width="50"
            height="50"
            className={`gem gem--black ${styles.gem} ${
              isActive['black'] ? 'gemSelected' : ''
            }`}
          >
            <use href="sprite.svg#icon-Gem-token" />
          </svg>
          </button>
          <p className={`${isActive['black'] ? styles.selected : ''} ${styles.amount}`}>{game ? game.tokens.black : 0}{}</p>
          <svg width="19" height="19" className={`${isActive['black'] ? '' : 'visually-hidden'}`}>
            {selectedTokens['black'] === 1 && <use href="sprite.svg#icon-circle-check" />}
            {selectedTokens['black'] === 2 && <use href="sprite.svg#icon-circle-check-double" />}
          </svg>
          
          <p className={`${isActive['black'] ? styles.selected : ''} ${styles.gemsName}`}>Onyx</p>
        </li>

        <li className={styles.gemsWrapper}>
          <svg width="50" height="50" className={`gem gem--gold ${styles.gem} ${styles.gemGold}`}>
            <use href="sprite.svg#icon-Gem-token" />
          </svg>
          <p className={styles.amount}>{game ? game.tokens.gold : 0}</p>
          <svg width="15" height="15" className="visually-hidden">
            <use href="sprite.svg#icon-circle-check" />
          </svg>
          <p className={styles.gemsName}>Gold joker</p>

      <p className={styles.goldText}>Reserve a card to receive a gold joker.</p>
        </li>
      </ul>
      <div className={styles.BtnWrapper}>
            <p className={styles.textMove}>{textDescription ? textDescription : 'Choose two or three more gems from the bank.'}</p>
            <button type='button' className={styles.confirmBtn} onClick={handleConfirm} disabled={isTierSelected || isCardSelected}><svg width='13' height='13'><use href='sprite.svg#icon-check'/></svg>Confirm selection</button>
            <button type='button' className={styles.clearBtn} onClick={handleClear}>Clear selection</button>
      </div>
    </div>
  );
};

export default TokenBank;

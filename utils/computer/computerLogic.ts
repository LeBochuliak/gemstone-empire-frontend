
import type { Card } from '@/types/card';
import type { Player } from '@/types/player';
import type { Game } from '@/types/game';
import type { TokenColor } from '@/types/tokensColorForTake';

export type Level = 'level1' | 'level2' | 'level3';

export const colors: TokenColor[] = [
  'white',
  'blue',
  'green',
  'red',
  'black',
];

export type CardNeed = {
  white: number;
  blue: number;
  green: number;
  red: number;
  black: number;
  total: number;
};

export type ScoredCard = Card & {
  pointsForComputer: number;
  needForBuying: CardNeed;
};

export const getTotalResources = (computer: Player) => {
  return colors.reduce(
    (total, color) => total + computer.resources[color],
    0
  );
};

export const getCardNeed = (
  card: Card,
  computer: Player
): CardNeed => {
  const need: CardNeed = {
    white: 0,
    blue: 0,
    green: 0,
    red: 0,
    black: 0,
    total: 0,
  };

  for (const color of colors) {
    const required =
      card.price[color] -
      computer.resources[color] -
      computer.tokens[color];

    if (required > 0) {
      need[color] = required;
      need.total += required;
    }
  }

  return need;
};

export const canBuy = (
  card: Card,
  computer: Player
): boolean => {
  const need = getCardNeed(card, computer);

  return computer.tokens.gold >= need.total;
};

const getLevelBonus = (
  level: Level,
  totalResources: number
): number => {
  if (totalResources <= 2) {
    return { level1: 30, level2: 10, level3: -20 }[level];
  }

  if (totalResources <= 4) {
    return { level1: 20, level2: 10, level3: -20 }[level];
  }

  if (totalResources <= 6) {
    return { level1: 10, level2: 15, level3: 0 }[level];
  }

  if (totalResources <= 8) {
    return { level1: 0, level2: 20, level3: 0 }[level];
  }

  return 0;
};

const getBuyingScore = (totalNeeded: number): number => {
  const scores: Record<number, number> = {
    0: 70,
    1: 40,
    2: 30,
    3: 15,
    4: 10,
    5: 6,
    6: 3,
  };

  return scores[totalNeeded] ?? 0;
};

const getNobleBonus = (
  game: Game,
  card: Card
): number => {
  return game.nobles.reduce((bonus, noble) => {
    return noble.requirement[card.resource as TokenColor] > 0
      ? bonus + 5
      : bonus;
  }, 0);
};

const getNewResourceBonus = (
  card: Card,
  computer: Player
): number => {
  return computer.resources[card.resource as TokenColor] === 0
    ? 10
    : 0;
};

export const getCardScore = (
  game: Game,
  card: Card,
  computer: Player,
  level: Level
): number => {
  const need = getCardNeed(card, computer);
  const totalResources = getTotalResources(computer);

  return (
    card.points * 10 +
    getLevelBonus(level, totalResources) +
    getNobleBonus(game, card) +
    getNewResourceBonus(card, computer) +
    getBuyingScore(need.total)
  );
};

export const getScoredCards = (
  game: Game,
  computer: Player
): ScoredCard[] => {
  const cards: ScoredCard[] = [];

  const levels: Level[] = ['level1', 'level2', 'level3'];

  for (const level of levels) {
    const boardCards = game.cards[level].board;

    for (const card of boardCards) {
      cards.push({
        ...card,
        pointsForComputer: getCardScore(
          game,
          card,
          computer,
          level
        ),
        needForBuying: getCardNeed(card, computer),
      });
    }
  }

  return cards;
};

export const getBestCards = (
  cards: ScoredCard[]
): ScoredCard[] => {
  if (!cards.length) return [];

  const maxScore = Math.max(
    ...cards.map((card) => card.pointsForComputer)
  );

  return cards.filter(
    (card) => card.pointsForComputer === maxScore
  );
};

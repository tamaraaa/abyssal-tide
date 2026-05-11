export type MonsterRarity = 'COMMON' | 'RARE' | 'LEGENDARY';

export const getRandomRarity = (): MonsterRarity => {
  const roll = Math.random();

  if (roll > 0.92) return 'LEGENDARY';
  if (roll > 0.65) return 'RARE';

  return 'COMMON';
};

export const getPointsByRarity = (rarity: MonsterRarity) => {
  if (rarity === 'LEGENDARY') return 500;
  if (rarity === 'RARE') return 250;

  return 100;
};
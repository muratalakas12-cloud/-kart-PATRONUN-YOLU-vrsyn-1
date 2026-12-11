export interface LevelTierInfo {
  tierIndex: number;
  minLevel: number;
  maxLevel: number;
  rangeLabel: string;
  title: string;
  baseMultiplier: number;
}

export const LEVEL_TIERS: LevelTierInfo[] = [
  {
    tierIndex: 0,
    minLevel: 1,
    maxLevel: 10,
    rangeLabel: 'Sv. 1–10',
    title: 'Başlangıç',
    baseMultiplier: 1.0,
  },
  {
    tierIndex: 1,
    minLevel: 11,
    maxLevel: 20,
    rangeLabel: 'Sv. 11–20',
    title: 'Semt Esnafı',
    baseMultiplier: 1.55,
  },
  {
    tierIndex: 2,
    minLevel: 21,
    maxLevel: 30,
    rangeLabel: 'Sv. 21–30',
    title: 'Şehirli Girişimci',
    baseMultiplier: 2.3,
  },
  {
    tierIndex: 3,
    minLevel: 31,
    maxLevel: 40,
    rangeLabel: 'Sv. 31–40',
    title: 'Lüks Tüccar',
    baseMultiplier: 3.3,
  },
  {
    tierIndex: 4,
    minLevel: 41,
    maxLevel: 50,
    rangeLabel: 'Sv. 41–50',
    title: 'Yatırımcı Patron',
    baseMultiplier: 4.65,
  },
  {
    tierIndex: 5,
    minLevel: 51,
    maxLevel: 60,
    rangeLabel: 'Sv. 51–60',
    title: 'Şirket Sahibi',
    baseMultiplier: 6.4,
  },
  {
    tierIndex: 6,
    minLevel: 61,
    maxLevel: 70,
    rangeLabel: 'Sv. 61–70',
    title: 'Holding Yöneticisi',
    baseMultiplier: 8.6,
  },
  {
    tierIndex: 7,
    minLevel: 71,
    maxLevel: 80,
    rangeLabel: 'Sv. 71–80',
    title: 'Sosyete Milyoneri',
    baseMultiplier: 11.4,
  },
  {
    tierIndex: 8,
    minLevel: 81,
    maxLevel: 90,
    rangeLabel: 'Sv. 81–90',
    title: 'Küresel Patron',
    baseMultiplier: 15.0,
  },
  {
    tierIndex: 9,
    minLevel: 91,
    maxLevel: 100,
    rangeLabel: 'Sv. 91–100',
    title: 'Efsane Baron',
    baseMultiplier: 19.5,
  },
];

export function getLevelTierIndex(level: number): number {
  const safeLevel = Math.max(1, Math.trunc(level || 1));
  return Math.min(LEVEL_TIERS.length - 1, Math.floor((safeLevel - 1) / 10));
}

export function getLevelTierInfo(level: number): LevelTierInfo {
  return LEVEL_TIERS[getLevelTierIndex(level)];
}

export function getLevelEconomyMultiplier(level: number): number {
  const safeLevel = Math.max(1, Math.trunc(level || 1));
  const tier = getLevelTierInfo(safeLevel);
  const posInBand = Math.min(9, (safeLevel - 1) % 10);
  const extraAbove100 = safeLevel > 100 ? (safeLevel - 100) * 0.45 : 0;
  return Number((tier.baseMultiplier * (1 + posInBand * 0.032) + extraAbove100).toFixed(2));
}

export function getBankruptcyDebtLimit(level: number): number {
  const mult = getLevelEconomyMultiplier(level);
  const tierHarmony = 1 + getLevelTierIndex(level) * 0.04;
  return Math.round((45000 * mult * tierHarmony) / 1000) * 1000;
}

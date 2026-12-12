import {
  CITY_UNLOCK_DAY,
  CityDistrictId,
  CityDistrictProgress,
  CityDominationState,
  GameState,
  MarketCondition,
  TURKEY_UNLOCK_DAY,
} from '../types/game';
import { formatGold, roundCurrency } from '../utils/format';

export interface CityDistrictMeta {
  id: CityDistrictId;
  order: number;
  name: string;
  shortName: string;
  subtitle: string;
  rivalName: string;
  rivalTitle: string;
  rivalQuote: string;
  shareBaseCost: number; // per share (3 shares total)
  duelRetryCost: number;
  bossPower: number;
  dailyDividend: number;
  buffLabel: string;
  requirementLabel: string;
  prerequisiteLabel?: string;
  cashBonusPct?: number;
  crisisShieldBonusPct?: number;
  auctionLootBonusPct?: number;
  xpBonusPct?: number;
  bankInterestBonusPct?: number;
  crisisDamageReductionPct?: number;
  themeColor: 'amber' | 'orange' | 'sky' | 'violet' | 'emerald' | 'rose';
}

export const CITY_DISTRICT_IDS: CityDistrictId[] = [
  'carsi',
  'sanayi',
  'liman',
  'teknokent',
  'finans',
  'merkez_plaza',
];

export const CITY_DISTRICT_CATALOG: Record<CityDistrictId, CityDistrictMeta> = {
  carsi: {
    id: 'carsi',
    order: 1,
    name: 'Eski Çarşı & Esnaf Sokağı',
    shortName: 'Eski Çarşı',
    subtitle: 'Şehrin kalbi: nakit akışını ve esnaf ağını kur.',
    rivalName: 'Çarşı Ağası Mahmut',
    rivalTitle: 'Esnaf Loncası Lideri',
    rivalQuote: 'Bu sokağın kilidi bendedir; masada bileğin güçlü değilse hisse alamazsın!',
    shareBaseCost: 12000,
    duelRetryCost: 2500,
    bossPower: 54,
    dailyDividend: 3500,
    buffLabel: '+%6 Kart Nakit Bereketi',
    requirementLabel: '1+ Gayrimenkul veya 120.000 Gold Net Servet',
    cashBonusPct: 6,
    themeColor: 'amber',
  },
  sanayi: {
    id: 'sanayi',
    order: 2,
    name: 'Organize Sanayi Bölgesi',
    shortName: 'Sanayi Bölgesi',
    subtitle: 'Üretim tesisleriyle kriz günlerinde gelirini koru.',
    rivalName: 'Fabrikatör Demir Bey',
    rivalTitle: 'Sanayi Odası Başkanı',
    rivalQuote: 'Çarklarım durmaz; krizde bile benim makineler basar!',
    shareBaseCost: 22000,
    duelRetryCost: 4000,
    bossPower: 60,
    dailyDividend: 6000,
    buffLabel: 'Kriz / Durgunlukta +%25 Ek Üretim Geliri',
    requirementLabel: 'Toplam 150+ Kart Açmış Olmak',
    prerequisiteLabel: 'Eski Çarşı Fethi',
    crisisShieldBonusPct: 25,
    themeColor: 'orange',
  },
  liman: {
    id: 'liman',
    order: 3,
    name: 'Liman & Lojistik Üssü',
    shortName: 'Liman Üssü',
    subtitle: 'Konteyner ticareti ve gümrük avantajını ele geçir.',
    rivalName: 'Kaptan Kemal',
    rivalTitle: 'Liman İşletme Patronu',
    rivalQuote: 'Konteyner kapısından geçmek için ihalelerden anlaman gerekir!',
    shareBaseCost: 28000,
    duelRetryCost: 5000,
    bossPower: 65,
    dailyDividend: 7500,
    buffLabel: 'Depo Müzayedesi Satışlarında +%12 Prim',
    requirementLabel: '2+ Depo İhalesi Kazanmak veya 15.000 Gold İhale Kârı',
    prerequisiteLabel: 'Eski Çarşı Fethi',
    auctionLootBonusPct: 12,
    themeColor: 'sky',
  },
  teknokent: {
    id: 'teknokent',
    order: 4,
    name: 'Üniversite & Teknokent',
    shortName: 'Teknokent',
    subtitle: 'Temiz kredi siciliyle şehrin yenilik üssünü yönet.',
    rivalName: 'Girişimci Ece',
    rivalTitle: 'Teknokent Kurucusu',
    rivalQuote: 'Kredi disiplinin ve sıfır icra kaydın yoksa burada yatırım yapamazsın!',
    shareBaseCost: 36000,
    duelRetryCost: 6500,
    bossPower: 70,
    dailyDividend: 9500,
    buffLabel: 'Kartlardan +%15 Ek XP Kazancı',
    requirementLabel: 'Kredi Notu ≥ 72 ve 0 Aktif İcra',
    prerequisiteLabel: 'En Az 2 Bölge Fethi',
    xpBonusPct: 15,
    themeColor: 'violet',
  },
  finans: {
    id: 'finans',
    order: 5,
    name: 'Finans & Bankalar Caddesi',
    shortName: 'Finans Caddesi',
    subtitle: 'Likidite gücünü kanıtla, krizlere kalkan kur.',
    rivalName: 'Fırsatçı Selim',
    rivalTitle: 'Fon & Borsa Yöneticisi',
    rivalQuote: 'Piyasalar sallanırken kasa doluluğun konuşur; rezervin varsa masaya otur!',
    shareBaseCost: 48000,
    duelRetryCost: 8500,
    bossPower: 75,
    dailyDividend: 12500,
    buffLabel: '+%20 Banka Faizi & Kriz Cezalarında -%20 Koruma',
    requirementLabel: 'Banka ≥ 120.000 Gold ve Toplam Borç ≤ 15.000 Gold',
    prerequisiteLabel: 'En Az 3 Bölge Fethi',
    bankInterestBonusPct: 20,
    crisisDamageReductionPct: 20,
    themeColor: 'emerald',
  },
  merkez_plaza: {
    id: 'merkez_plaza',
    order: 6,
    name: 'Merkez Plaza (Patron Kalesi)',
    shortName: 'Merkez Plaza',
    subtitle: 'Şehrin zirvesi! Kazanan Ulusal Genişleme Lisansı alır.',
    rivalName: 'Eski Patron Kudret Bey',
    rivalTitle: 'Metropol Konsey Başkanı',
    rivalQuote: 'İlk 5 bölgeyi alman yetmez; şehrin anahtarı için son düelloda beni geçeceksin!',
    shareBaseCost: 65000,
    duelRetryCost: 12000,
    bossPower: 82,
    dailyDividend: 18000,
    buffLabel: 'Ulusal Genişleme Lisansı (55. Günde Türkiye Haritasını Açar)',
    requirementLabel: 'İlk 5 Bölgeyi Fethet + 350.000 Gold Net Servet',
    prerequisiteLabel: 'İlk 5 Bölge Tamamlanmalı',
    themeColor: 'rose',
  },
};

export function createInitialCityDistricts(): Record<CityDistrictId, CityDistrictProgress> {
  return {
    carsi: { id: 'carsi', sharesBought: 0, conquered: false, duelAttempts: 0 },
    sanayi: { id: 'sanayi', sharesBought: 0, conquered: false, duelAttempts: 0 },
    liman: { id: 'liman', sharesBought: 0, conquered: false, duelAttempts: 0 },
    teknokent: { id: 'teknokent', sharesBought: 0, conquered: false, duelAttempts: 0 },
    finans: { id: 'finans', sharesBought: 0, conquered: false, duelAttempts: 0 },
    merkez_plaza: { id: 'merkez_plaza', sharesBought: 0, conquered: false, duelAttempts: 0 },
  };
}

export function createInitialCityState(unlockedDay?: number): CityDominationState {
  const isUnlocked = typeof unlockedDay === 'number' && unlockedDay >= CITY_UNLOCK_DAY;
  return {
    unlocked: isUnlocked,
    unlockedDay: isUnlocked ? unlockedDay : undefined,
    unlockAckPending: isUnlocked,
    completed: false,
    licenseAckPending: false,
    totalIncomeCollected: 0,
    districts: createInitialCityDistricts(),
  };
}

export function hydrateCityDominationState(
  raw: Partial<CityDominationState> | null | undefined,
  day: number,
  turkeyAlreadyUnlocked: boolean
): CityDominationState | null {
  const shouldUnlock = day >= CITY_UNLOCK_DAY || turkeyAlreadyUnlocked;
  if (!raw && !shouldUnlock) return null;

  const baseDistricts = createInitialCityDistricts();
  const rawDistricts = raw?.districts as Partial<Record<CityDistrictId, Partial<CityDistrictProgress>>> | undefined;

  for (const id of CITY_DISTRICT_IDS) {
    const src = rawDistricts?.[id];
    if (src && typeof src === 'object') {
      baseDistricts[id] = {
        id,
        sharesBought: Math.max(0, Math.min(3, Math.trunc(Number(src.sharesBought) || 0))),
        conquered: Boolean(src.conquered),
        conqueredDay: typeof src.conqueredDay === 'number' ? src.conqueredDay : undefined,
        duelAttempts: Math.max(0, Math.trunc(Number(src.duelAttempts) || 0)),
        lastDuelOutcome:
          src.lastDuelOutcome === 'won' || src.lastDuelOutcome === 'lost'
            ? src.lastDuelOutcome
            : undefined,
      };
    }
  }

  const allConquered = CITY_DISTRICT_IDS.every((id) => baseDistricts[id].conquered);

  return {
    unlocked: Boolean(raw?.unlocked || shouldUnlock),
    unlockedDay:
      typeof raw?.unlockedDay === 'number'
        ? raw.unlockedDay
        : shouldUnlock
        ? Math.max(CITY_UNLOCK_DAY, day)
        : undefined,
    unlockAckPending: Boolean(raw?.unlockAckPending),
    completed: Boolean(raw?.completed || allConquered),
    completedDay: typeof raw?.completedDay === 'number' ? raw.completedDay : undefined,
    licenseAckPending: Boolean(raw?.licenseAckPending),
    totalIncomeCollected: Math.max(0, Number(raw?.totalIncomeCollected) || 0),
    districts: baseDistricts,
  };
}

export function getConqueredDistrictIds(city: CityDominationState | null | undefined): CityDistrictId[] {
  if (!city?.districts) return [];
  return CITY_DISTRICT_IDS.filter((id) => Boolean(city.districts[id]?.conquered));
}

export function isCityDominationCompleted(city: CityDominationState | null | undefined): boolean {
  if (!city) return false;
  if (city.completed) return true;
  return getConqueredDistrictIds(city).length >= CITY_DISTRICT_IDS.length;
}

export function getCityShareCost(
  districtId: CityDistrictId,
  marketCondition: MarketCondition = 'NORMAL'
): { cost: number; isCrisisDiscount: boolean } {
  const meta = CITY_DISTRICT_CATALOG[districtId];
  const isCrisisDiscount = marketCondition === 'CRISIS' || marketCondition === 'RECESSION';
  const cost = isCrisisDiscount
    ? Math.round((meta.shareBaseCost * 0.8) / 100) * 100
    : meta.shareBaseCost;
  return { cost, isCrisisDiscount };
}

export function checkDistrictPrerequisites(
  city: CityDominationState | null | undefined,
  districtId: CityDistrictId
): { unlocked: boolean; reason?: string } {
  if (!city?.unlocked) {
    return { unlocked: false, reason: `${CITY_UNLOCK_DAY}. Günde Açılır` };
  }
  const conquered = new Set(getConqueredDistrictIds(city));
  if (districtId === 'carsi') return { unlocked: true };
  if (districtId === 'sanayi' || districtId === 'liman') {
    return conquered.has('carsi')
      ? { unlocked: true }
      : { unlocked: false, reason: 'Önce Eski Çarşı fethedilmeli' };
  }
  if (districtId === 'teknokent') {
    return conquered.size >= 2
      ? { unlocked: true }
      : { unlocked: false, reason: `En az 2 bölge fethedilmeli (${conquered.size}/2)` };
  }
  if (districtId === 'finans') {
    return conquered.size >= 3
      ? { unlocked: true }
      : { unlocked: false, reason: `En az 3 bölge fethedilmeli (${conquered.size}/3)` };
  }
  const firstFive: CityDistrictId[] = ['carsi', 'sanayi', 'liman', 'teknokent', 'finans'];
  const countFirstFive = firstFive.filter((id) => conquered.has(id)).length;
  return countFirstFive >= 5
    ? { unlocked: true }
    : { unlocked: false, reason: `Önce ilk 5 bölge fethedilmeli (${countFirstFive}/5)` };
}

export function checkCityDistrictRequirement(
  state: GameState,
  districtId: CityDistrictId
): { met: boolean; currentLabel: string } {
  const netWorth = roundCurrency(
    state.cash +
      state.bankBalance -
      state.debts.reduce((sum, d) => sum + d.amount, 0)
  );
  const totalDebt = roundCurrency(state.debts.reduce((sum, d) => sum + d.amount, 0));
  const enforcementCount = state.debts.filter((d) => d.daysUnpaid >= 11).length;
  const propertyTier = state.propertyTier ?? (state.ownsApartment ? 1 : 0);

  switch (districtId) {
    case 'carsi': {
      const met = propertyTier >= 1 || netWorth >= 120000;
      return {
        met,
        currentLabel:
          propertyTier >= 1
            ? `Gayrimenkul Sv.${propertyTier} ✓`
            : `Net Servet: ${formatGold(netWorth)} / 120.000 Gold`,
      };
    }
    case 'sanayi': {
      const opened = state.stats?.totalEnvelopesOpened ?? 0;
      return {
        met: opened >= 150,
        currentLabel: `Açılan Kart: ${opened} / 150`,
      };
    }
    case 'liman': {
      const wins = state.stats?.auctionsWonTotal ?? 0;
      const profit = state.stats?.totalAuctionProfit ?? 0;
      return {
        met: wins >= 2 || profit >= 15000,
        currentLabel: `İhale: ${wins}/2 · Kâr: ${formatGold(profit)}`,
      };
    }
    case 'teknokent': {
      const credit = state.creditScore ?? 70;
      const met = credit >= 72 && enforcementCount === 0;
      return {
        met,
        currentLabel: `Kredi: ${credit}/72 · İcra: ${enforcementCount}`,
      };
    }
    case 'finans': {
      const met = state.bankBalance >= 120000 && totalDebt <= 15000;
      return {
        met,
        currentLabel: `Banka: ${formatGold(state.bankBalance)} · Borç: ${formatGold(totalDebt)}`,
      };
    }
    case 'merkez_plaza': {
      const firstFive: CityDistrictId[] = ['carsi', 'sanayi', 'liman', 'teknokent', 'finans'];
      const conquered = new Set(getConqueredDistrictIds(state.cityDomination));
      const fiveDone = firstFive.filter((id) => conquered.has(id)).length === 5;
      const met = fiveDone && netWorth >= 350000;
      return {
        met,
        currentLabel: `Bölgeler: ${firstFive.filter((id) => conquered.has(id)).length}/5 · Net: ${formatGold(netWorth)}`,
      };
    }
  }
}

export interface CityPortfolioSummary {
  conqueredCount: number;
  totalCount: number;
  completed: boolean;
  dailyDividendBase: number;
  effectiveDailyDividend: number;
  cashBonusPct: number;
  crisisShieldBonusPct: number;
  auctionLootBonusPct: number;
  xpBonusPct: number;
  bankInterestBonusPct: number;
  crisisDamageReductionPct: number;
}

export function getCityPortfolioSummary(
  city: CityDominationState | null | undefined,
  marketCondition: MarketCondition = 'NORMAL'
): CityPortfolioSummary {
  const conqueredIds = getConqueredDistrictIds(city);
  let dailyDividendBase = 0;
  let cashBonusPct = 0;
  let crisisShieldBonusPct = 0;
  let auctionLootBonusPct = 0;
  let xpBonusPct = 0;
  let bankInterestBonusPct = 0;
  let crisisDamageReductionPct = 0;

  for (const id of conqueredIds) {
    const meta = CITY_DISTRICT_CATALOG[id];
    dailyDividendBase += meta.dailyDividend;
    cashBonusPct += meta.cashBonusPct ?? 0;
    crisisShieldBonusPct += meta.crisisShieldBonusPct ?? 0;
    auctionLootBonusPct += meta.auctionLootBonusPct ?? 0;
    xpBonusPct += meta.xpBonusPct ?? 0;
    bankInterestBonusPct += meta.bankInterestBonusPct ?? 0;
    crisisDamageReductionPct += meta.crisisDamageReductionPct ?? 0;
  }

  const isDownturn = marketCondition === 'CRISIS' || marketCondition === 'RECESSION';
  const effectiveDailyDividend =
    isDownturn && crisisShieldBonusPct > 0
      ? roundCurrency(dailyDividendBase * (1 + crisisShieldBonusPct / 100))
      : dailyDividendBase;

  return {
    conqueredCount: conqueredIds.length,
    totalCount: CITY_DISTRICT_IDS.length,
    completed: conqueredIds.length >= CITY_DISTRICT_IDS.length,
    dailyDividendBase,
    effectiveDailyDividend,
    cashBonusPct,
    crisisShieldBonusPct,
    auctionLootBonusPct,
    xpBonusPct,
    bankInterestBonusPct,
    crisisDamageReductionPct,
  };
}

export interface CityDuelCardOption {
  id: string;
  label: string;
  suitSymbol: '♠' | '♦' | '♣';
  styleHint: string;
  basePower: number;
}

export interface CityDuelRoundSpec {
  roundNumber: 1 | 2 | 3;
  bossCardTitle: string;
  bossPower: number;
  playerOptions: CityDuelCardOption[];
}

export function getPlayerDuelTacticalBonus(state: GameState): number {
  const credit = state.creditScore ?? 70;
  const creditBonus = Math.max(0, Math.min(10, Math.round((credit - 60) * 0.25)));
  const districtBonus = Math.min(10, getConqueredDistrictIds(state.cityDomination).length * 2);
  const marketBonus = state.marketCondition === 'BOOM' ? 3 : 0;
  return creditBonus + districtBonus + marketBonus;
}

export function generateCityDuelRounds(districtId: CityDistrictId): CityDuelRoundSpec[] {
  const meta = CITY_DISTRICT_CATALOG[districtId];
  const bossTitles = [
    ['Toptancı Baskısı', 'Piyasa Blöfü', 'Son İhale Kozu'],
    ['Üretim Kotası', 'Maliyet Duvarı', 'Sendika Masası'],
    ['Gümrük Engeli', 'Navlun Artışı', 'Liman Ambargosu'],
    ['Algoritma Testi', 'Bilanço İncelemesi', 'Yatırım Jürisi'],
    ['Likidite Sınavı', 'Kriz Şoku', 'Büyük Kapanış'],
    ['Konsey Baskısı', 'Şehir İhalesi', 'Patron Masası Finali'],
  ][meta.order - 1];

  const cardNames: Array<{ label: string; suit: '♠' | '♦' | '♣'; hint: string }> = [
    { label: 'Güçlü Nakit Teklifi', suit: '♦', hint: 'Dengeli ve güvenli skor' },
    { label: 'Agresif Piyasa Hamlesi', suit: '♠', hint: 'Yüksek tavan veya sürpriz' },
    { label: 'Stratejik İttifak Kozu', suit: '♣', hint: 'İstikrarlı masa üstünlüğü' },
  ];

  const rounds: CityDuelRoundSpec[] = ([1, 2, 3] as const).map((roundNum, idx) => {
    const bossVariance = Math.floor(Math.random() * 11) - 4; // -4..+6
    const bossPower = Math.max(42, Math.min(94, meta.bossPower + idx * 2 + bossVariance));

    // Craft 3 card values where smart tactical bonus tips odds strongly in prepared player's favor,
    // while keeping genuine card choice tension (one high-variance, one steady, one mid).
    const powers = [
      Math.max(40, Math.min(92, meta.bossPower - 3 + Math.floor(Math.random() * 14))),
      Math.max(36, Math.min(96, meta.bossPower - 10 + Math.floor(Math.random() * 26))),
      Math.max(44, Math.min(90, meta.bossPower - 5 + Math.floor(Math.random() * 16))),
    ];
    // Shuffle assignment across options
    const shuffled = powers.sort(() => Math.random() - 0.5);

    return {
      roundNumber: roundNum,
      bossCardTitle: bossTitles[idx] ?? 'Patron Hamlesi',
      bossPower,
      playerOptions: cardNames.map((cn, optIdx) => ({
        id: `duel-r${roundNum}-o${optIdx}`,
        label: cn.label,
        suitSymbol: cn.suit,
        styleHint: cn.hint,
        basePower: shuffled[optIdx],
      })),
    };
  });

  return rounds;
}

export function deductCashOrBank(
  cash: number,
  bankBalance: number,
  amount: number
): { ok: boolean; nextCash: number; nextBank: number } {
  const total = roundCurrency(cash + bankBalance);
  if (total < amount) return { ok: false, nextCash: cash, nextBank: bankBalance };
  if (cash >= amount) {
    return {
      ok: true,
      nextCash: roundCurrency(cash - amount),
      nextBank: bankBalance,
    };
  }
  const fromBank = roundCurrency(amount - cash);
  return {
    ok: true,
    nextCash: 0,
    nextBank: roundCurrency(bankBalance - fromBank),
  };
}

export function acknowledgeCityUnlockAction(state: GameState): GameState {
  if (!state.cityDomination) return state;
  const nextCity: CityDominationState = {
    ...state.cityDomination,
    unlockAckPending: false,
  };
  return {
    ...state,
    cityDomination: nextCity,
    stats: { ...state.stats, cityDomination: nextCity },
  };
}

export function acknowledgeCityLicenseAction(state: GameState): GameState {
  if (!state.cityDomination) return state;
  const nextCity: CityDominationState = {
    ...state.cityDomination,
    licenseAckPending: false,
  };
  return {
    ...state,
    cityDomination: nextCity,
    stats: { ...state.stats, cityDomination: nextCity },
  };
}

export function buyCityShareAction(state: GameState, districtId: CityDistrictId): GameState {
  const city = state.cityDomination;
  if (!city?.unlocked) return state;
  const prog = city.districts[districtId];
  if (!prog || prog.conquered || prog.sharesBought >= 3) return state;

  const prereq = checkDistrictPrerequisites(city, districtId);
  if (!prereq.unlocked) return state;

  const req = checkCityDistrictRequirement(state, districtId);
  if (!req.met) return state;

  const { cost, isCrisisDiscount } = getCityShareCost(
    districtId,
    state.marketCondition ?? 'NORMAL'
  );
  const payment = deductCashOrBank(state.cash, state.bankBalance, cost);
  if (!payment.ok) return state;

  const meta = CITY_DISTRICT_CATALOG[districtId];
  const nextShares = prog.sharesBought + 1;
  const nextDistrict: CityDistrictProgress = {
    ...prog,
    sharesBought: nextShares,
  };
  const nextCity: CityDominationState = {
    ...city,
    districts: {
      ...city.districts,
      [districtId]: nextDistrict,
    },
  };

  const newLog = {
    id: `city-share-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title: `${meta.shortName} · Hisse ${nextShares}/3`,
    summary: isCrisisDiscount
      ? `Kriz fırsatıyla %20 indirimli bölge hissesi alındı.`
      : `${meta.name} bölgesinden %${Math.round((nextShares / 3) * 100)} hisse alındı.`,
    amountText: `-${formatGold(cost)}`,
    isPositive: true,
  };

  return {
    ...state,
    cash: payment.nextCash,
    bankBalance: payment.nextBank,
    xp: (state.xp ?? 0) + 25,
    cityDomination: nextCity,
    stats: {
      ...state.stats,
      cityDomination: nextCity,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

export function resolveCityDuelAction(
  state: GameState,
  districtId: CityDistrictId,
  won: boolean,
  onUnlockTurkey?: (day: number) => GameState['turkey']
): GameState {
  const city = state.cityDomination;
  if (!city?.unlocked) return state;
  const prog = city.districts[districtId];
  if (!prog || prog.conquered || prog.sharesBought < 3) return state;

  const meta = CITY_DISTRICT_CATALOG[districtId];
  const entryCost = prog.duelAttempts > 0 ? meta.duelRetryCost : 0;
  let nextCash = state.cash;
  let nextBank = state.bankBalance;

  if (entryCost > 0) {
    const payment = deductCashOrBank(nextCash, nextBank, entryCost);
    if (!payment.ok) return state;
    nextCash = payment.nextCash;
    nextBank = payment.nextBank;
  }

  const nextDistrict: CityDistrictProgress = {
    ...prog,
    duelAttempts: prog.duelAttempts + 1,
    conquered: won,
    conqueredDay: won ? state.day : prog.conqueredDay,
    lastDuelOutcome: won ? 'won' : 'lost',
  };

  const nextDistricts: Record<CityDistrictId, CityDistrictProgress> = {
    ...city.districts,
    [districtId]: nextDistrict,
  };

  const allConquered = CITY_DISTRICT_IDS.every((id) => nextDistricts[id].conquered);
  const conquestBonus = won ? Math.round((meta.dailyDividend * 1.5) / 100) * 100 : 0;
  if (won) {
    nextCash = roundCurrency(nextCash + conquestBonus);
  }

  const nextCity: CityDominationState = {
    ...city,
    districts: nextDistricts,
    completed: allConquered,
    completedDay: allConquered ? city.completedDay ?? state.day : city.completedDay,
    licenseAckPending:
      allConquered && !city.completed ? true : Boolean(city.licenseAckPending),
    totalIncomeCollected: roundCurrency(city.totalIncomeCollected + conquestBonus),
  };

  let nextTurkey = state.turkey ?? null;
  if (allConquered && state.day >= TURKEY_UNLOCK_DAY && !nextTurkey?.unlocked && onUnlockTurkey) {
    nextTurkey = onUnlockTurkey(state.day) ?? null;
  }

  const newLog = {
    id: `city-duel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title: won
      ? `${meta.shortName} Fethedildi!`
      : `${meta.shortName} Düellosu Kaybedildi`,
    summary: won
      ? allConquered
        ? `${meta.rivalName} devrildi! Şehrin Tamamı Fethedildi (6/6)!`
        : `${meta.rivalName} geçildi. Günlük +${formatGold(meta.dailyDividend)} şehir temettüsü aktif!`
      : `${meta.rivalName} masayı kazandı. Tekrar meydan okuyabilirsin.`,
    amountText: won
      ? `+${formatGold(conquestBonus)}`
      : entryCost > 0
      ? `-${formatGold(entryCost)}`
      : '0 Gold',
    isPositive: won,
  };

  return {
    ...state,
    cash: nextCash,
    bankBalance: nextBank,
    xp: (state.xp ?? 0) + (won ? 80 : 15),
    cityDomination: nextCity,
    turkey: nextTurkey,
    stats: {
      ...state.stats,
      cityDomination: nextCity,
      turkey: nextTurkey,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

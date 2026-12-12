export interface SimulatedRival {
  id: string;
  name: string;
  baseWealth: number;
  volatility: number;
  dayOffset: number;
  ownsApartment: boolean;
  isBot: true;
}

export const INITIAL_BOT_RIVALS: SimulatedRival[] = [
  { id: 'bot-kaan', name: 'Kaan Demir', baseWealth: 158000, volatility: 1.15, dayOffset: 12, ownsApartment: true, isBot: true },
  { id: 'bot-elif', name: 'Elif Kaya', baseWealth: 132000, volatility: 1.05, dayOffset: 10, ownsApartment: false, isBot: true },
  { id: 'bot-mert', name: 'Mert Yılmaz', baseWealth: 108000, volatility: 1.25, dayOffset: 9, ownsApartment: false, isBot: true },
  { id: 'bot-zeynep', name: 'Zeynep Arslan', baseWealth: 86000, volatility: 0.95, dayOffset: 7, ownsApartment: false, isBot: true },
  { id: 'bot-emre', name: 'Emre Çelik', baseWealth: 64000, volatility: 1.3, dayOffset: 6, ownsApartment: false, isBot: true },
  { id: 'bot-selin', name: 'Selin Aydın', baseWealth: 47000, volatility: 0.9, dayOffset: 5, ownsApartment: false, isBot: true },
  { id: 'bot-burak', name: 'Burak Koç', baseWealth: 33000, volatility: 1.2, dayOffset: 4, ownsApartment: false, isBot: true },
  { id: 'bot-defne', name: 'Defne Şahin', baseWealth: 21500, volatility: 1.0, dayOffset: 3, ownsApartment: false, isBot: true },
  { id: 'bot-caner', name: 'Caner Öztürk', baseWealth: 12500, volatility: 1.1, dayOffset: 2, ownsApartment: false, isBot: true },
  { id: 'bot-ece', name: 'Ece Yıldız', baseWealth: 4500, volatility: 0.85, dayOffset: 1, ownsApartment: false, isBot: true },
  { id: 'bot-arda', name: 'Arda Aksoy', baseWealth: -2500, volatility: 1.1, dayOffset: 1, ownsApartment: false, isBot: true },
];

export interface LiveRivalState {
  id: string;
  name: string;
  netWorth: number;
  day: number;
  ownsApartment: boolean;
  lastChange: number;
  lastEventLabel: string;
  isBot: true;
}

function hashSeed(str: string, day: number): number {
  let h = day * 2654435761;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function createDailyRivalSnapshot(playerDay: number): LiveRivalState[] {
  return INITIAL_BOT_RIVALS.map((bot) => {
    const seed = hashSeed(bot.id, playerDay);
    // Deterministic daily swing (-12% to +18%) so every day brings fresh rankings
    const swingRatio = ((seed % 31) - 12) / 100;
    const dayScale = 1 + Math.min(playerDay - 1, 20) * 0.035;
    const wealth = Math.round((bot.baseWealth * dayScale * (1 + swingRatio)) / 100) * 100;
    const botDay = Math.max(1, bot.dayOffset + Math.floor((playerDay - 1) * 0.7));
    return {
      id: bot.id,
      name: bot.name,
      netWorth: wealth,
      day: botDay,
      ownsApartment: wealth >= 150000 || bot.ownsApartment,
      lastChange: 0,
      lastEventLabel: '',
      isBot: true,
    };
  });
}

const POSITIVE_EVENTS = [
  'Büyük Nakit',
  'Altın Satışı',
  'Banka Faizi',
  'İkramiye',
  'Kira Geliri',
];

const NEGATIVE_EVENTS = [
  'Kira Gideri',
  'Trafik Cezası',
  'Kira Zammı',
  'Borç Faizi',
  'Fatura Borcu',
];

export function tickRivalBalances(rivals: LiveRivalState[]): LiveRivalState[] {
  // Pick 3-4 rivals each tick to simulate live rises & drops so ranks visibly swap
  const indices = rivals.map((_, idx) => idx);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const activeCount = 3 + Math.floor(Math.random() * 2);
  const chosen = new Set(indices.slice(0, activeCount));

  return rivals.map((rival, idx) => {
    if (!chosen.has(idx)) {
      return { ...rival, lastChange: 0, lastEventLabel: '' };
    }
    const isGain = Math.random() < 0.52;
    const magnitude = (12 + Math.floor(Math.random() * 68)) * 100; // 1.200 - 7.900 Gold
    const delta = isGain ? magnitude : -magnitude;
    const nextWealth = Math.max(-25000, Math.min(350000, rival.netWorth + delta));
    const eventPool = isGain ? POSITIVE_EVENTS : NEGATIVE_EVENTS;
    const eventLabel = eventPool[Math.floor(Math.random() * eventPool.length)];

    return {
      ...rival,
      netWorth: nextWealth,
      ownsApartment: rival.ownsApartment || nextWealth >= 150000,
      lastChange: nextWealth - rival.netWorth,
      lastEventLabel: eventLabel,
    };
  });
}

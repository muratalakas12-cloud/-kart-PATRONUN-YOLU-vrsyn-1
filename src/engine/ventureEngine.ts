import {
  GameState,
  MarketCondition,
  OwnedVenture,
  VENTURE_PRICE_BALANCE_RATIO,
  VentureDailyReport,
  VentureKind,
} from '../types/game';
import { formatGold, roundCurrency } from '../utils/format';

export const VENTURE_MAX_UPGRADE_LEVEL = 5;

export interface VentureCatalogMeta {
  kind: VentureKind;
  name: string;
  tagline: string;
  badge: string;
  debtDescription: string;
  upgradeTitle: string;
  upgradeSubtitle: string;
  winChanceLabel: string;
}

export const VENTURE_CATALOG: Record<VentureKind, VentureCatalogMeta> = {
  football: {
    kind: 'football',
    name: 'Anadolu Kartalları SK',
    tagline: 'Borç Batağındaki Süper Lig Kulübü',
    badge: 'Yüksek Kazanç · Yüksek Risk',
    debtDescription:
      'Eski yönetimden kalan vergi, futbolcu maaşı ve transfer taksiti borçları nedeniyle devir bekliyor. İyi yönetilirse yayın, gişe ve sponsor gelirleriyle büyük kâr yazar; kötü maç ve cezalarda zarar ettirebilir.',
    upgradeTitle: 'Stadyum & Altyapı Yatırımı',
    upgradeSubtitle: 'Maç günü geliri, sponsor değeri ve galibiyet olasılığını artırır.',
    winChanceLabel: 'Yüksek Volatilite · Güçlü Maç Primi',
  },
  holding: {
    kind: 'holding',
    name: 'Atlas Holding A.Ş.',
    tagline: 'Yeniden Yapılandırmadaki Sanayi & Finans Grubu',
    badge: 'Dengeli Kazanç · Kurumsal',
    debtDescription:
      'Kredi borçları ve yüksek finansman yükü nedeniyle nakit sıkışıklığı yaşıyor. Kamu ihaleleri, ihracat ve iştirak temettüleriyle istikrarlı gelir üretir; kur veya denetim günlerinde zarar yazabilir.',
    upgradeTitle: 'Ar-Ge & İhracat Ağı Yatırımı',
    upgradeSubtitle: 'İhale kâr marjını ve düzenli temettü kazanma ihtimalini yükseltir.',
    winChanceLabel: 'Dengeli Dalgalanma · İstikrarlı Nakit Akışı',
  },
};

function randomFloat(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function roundTo100(val: number): number {
  return Math.max(100, Math.round(val / 100) * 100);
}

export function getVentureOfferPrice(state: Pick<GameState, 'cash' | 'bankBalance'>): number {
  const totalBalance = Math.max(0, roundCurrency(state.cash + state.bankBalance));
  if (totalBalance < 1000) return 0;
  return Math.round((totalBalance * VENTURE_PRICE_BALANCE_RATIO) / 100) * 100;
}

export function getVentureUpgradeCost(venture: OwnedVenture): number {
  if (venture.upgradeLevel >= VENTURE_MAX_UPGRADE_LEVEL) return 0;
  const basePrice = Math.max(10000, venture.purchasePrice);
  const levelRatios = [0.22, 0.3, 0.4, 0.52];
  const ratio = levelRatios[Math.max(0, Math.min(3, venture.upgradeLevel - 1))] ?? 0.52;
  return Math.max(1000, Math.round((basePrice * ratio) / 100) * 100);
}

export function getVentureDailyRangePreview(
  offerPrice: number,
  kind: VentureKind
): {
  minProfit: number;
  maxProfit: number;
  minLoss: number;
  maxLoss: number;
} {
  const base = Math.max(1000, offerPrice);
  if (kind === 'football') {
    return {
      minProfit: roundTo100(base * 0.05),
      maxProfit: roundTo100(base * 0.155),
      minLoss: roundTo100(base * 0.03),
      maxLoss: roundTo100(base * 0.075),
    };
  }
  return {
    minProfit: roundTo100(base * 0.045),
    maxProfit: roundTo100(base * 0.115),
    minLoss: roundTo100(base * 0.025),
    maxLoss: roundTo100(base * 0.055),
  };
}

interface ScenarioTemplate {
  headline: string;
  summary: string;
  eventBadge: string;
  intensity: number;
}

const FOOTBALL_WIN_SCENARIOS: ScenarioTemplate[] = [
  {
    headline: 'Derbi Zaferi & Gişe Rekoru',
    summary: 'Kapalı gişe derbi galibiyeti, VIP loca satışları ve TFF yayın primi kasayı doldurdu.',
    eventBadge: '3 - 1 Galibiyet',
    intensity: 1.25,
  },
  {
    headline: 'Deplasmandan Kritik 3 Puan',
    summary: 'Takım deplasmanda net skorla kazandı; galibiyet primi ve forma satışları kâr yazdı.',
    eventBadge: '2 - 0 Galibiyet',
    intensity: 1.0,
  },
  {
    headline: 'Gollü Galibiyet & Taraftar Coşkusu',
    summary: 'Müthiş hücum performansı sonrası stat doldu, maç günü mağaza gelirleri sıçradı.',
    eventBadge: '4 - 2 Galibiyet',
    intensity: 1.15,
  },
  {
    headline: 'Yeni Göğüs Sponsoru & Genç Yıldız Satışı',
    summary: 'Sponsor taksiti ve altyapıdan yetişen oyuncunun sonraki satış payı kulübe nefes aldırdı.',
    eventBadge: 'Sponsor & Bonus',
    intensity: 1.32,
  },
  {
    headline: 'Kupa Turu & Naklen Yayın Primi',
    summary: 'Tek gollü galibiyet kulübü üst tura taşıdı; ekstra yayın havuzu geliri eklendi.',
    eventBadge: '1 - 0 Galibiyet',
    intensity: 0.88,
  },
];

const FOOTBALL_LOSS_SCENARIOS: ScenarioTemplate[] = [
  {
    headline: 'Beklenmedik Mağlubiyet & Prim Kesintisi',
    summary: 'Evdeki kayıp sonrası tribün geliri düştü; futbolcu maaşları ve teknik ekip gideri ağır bastı.',
    eventBadge: '0 - 2 Mağlubiyet',
    intensity: 1.0,
  },
  {
    headline: 'TFF Disiplin & Tribün Cezası',
    summary: 'Hakem tartışmaları sonrası gelen para cezası ve deplasman masrafları günü zararla kapattı.',
    eventBadge: '1 - 3 Mağlubiyet',
    intensity: 1.18,
  },
  {
    headline: 'Yıldız Oyuncu Sakatlığı & Tedavi Masrafı',
    summary: 'As oyuncunun sakatlanması sağlık harcamasını artırdı, beraberlik yayın primini sınırladı.',
    eventBadge: '1 - 1 Beraberlik',
    intensity: 0.85,
  },
  {
    headline: 'Eski Menajer Alacağı Davası',
    summary: 'Önceki dönemden kalan acil menajerlik ödemesi kulüp kasasından tahsil edildi.',
    eventBadge: 'Acil Ödeme',
    intensity: 1.1,
  },
];

const HOLDING_WIN_SCENARIOS: ScenarioTemplate[] = [
  {
    headline: 'Büyük Kamu & Altyapı İhalesi Kazanıldı',
    summary: 'İştiraklerden gelen hakediş ödemesi ve güçlü işletme marjı holdinge yüksek kâr sağladı.',
    eventBadge: 'İhale Kârı',
    intensity: 1.24,
  },
  {
    headline: 'İhracat Sevkiyatı & Döviz Fazlası',
    summary: 'Avrupa pazarına yapılan toplu teslimat yüksek tahsilat ve net nakit akışı getirdi.',
    eventBadge: 'İhracat Cirosu',
    intensity: 1.05,
  },
  {
    headline: 'Teknoloji İştiraki Temettü Dağıttı',
    summary: 'Grubun yazılım şirketi çeyreklik kâr rekoru kırdı ve ana holdinge temettü aktardı.',
    eventBadge: 'Temettü Geliri',
    intensity: 1.15,
  },
  {
    headline: 'Lojistik & Enerji Verimliliği Artışı',
    summary: 'Operasyon maliyetleri düşerken uzun vadeli kurumsal sözleşmeler kârı büyüttü.',
    eventBadge: 'Güçlü Bilanço',
    intensity: 0.92,
  },
];

const HOLDING_LOSS_SCENARIOS: ScenarioTemplate[] = [
  {
    headline: 'Tedarik Zinciri Gecikmesi & Tazminat',
    summary: 'Hammadde sevkiyatındaki aksama teslimat cezası ve ek lojistik gideri doğurdu.',
    eventBadge: 'Tedarik Krizi',
    intensity: 1.0,
  },
  {
    headline: 'Kur Dalgalanması & Finansman Gideri',
    summary: 'Döviz bazlı kısa vadeli kredi ödemesi operasyonel cironun üzerinde maliyet yarattı.',
    eventBadge: 'Kur Farkı Zararı',
    intensity: 1.15,
  },
  {
    headline: 'Fabrika Bakım Duruşu & Ek Vergi',
    summary: 'Planlanmayan üretim hattı bakımı ve denetim farkı günün bilançosunu eksiye çekti.',
    eventBadge: 'Bakım & Vergi',
    intensity: 0.9,
  },
];

function pickScenario(list: ScenarioTemplate[]): ScenarioTemplate {
  return list[Math.floor(Math.random() * list.length)];
}

export function simulateVentureDailyTurn(
  venture: OwnedVenture,
  completedDay: number,
  marketCondition: MarketCondition
): {
  nextVenture: OwnedVenture;
  report: VentureDailyReport;
} {
  const basePrice = Math.max(5000, venture.purchasePrice);
  const levelMult = 1 + (Math.max(1, venture.upgradeLevel) - 1) * 0.14;
  const repFactor = 0.88 + (Math.max(0, Math.min(100, venture.reputation)) / 100) * 0.24;

  const marketBonusChance =
    marketCondition === 'BOOM'
      ? 0.08
      : marketCondition === 'RECESSION'
      ? -0.09
      : marketCondition === 'TAX_AUDIT'
      ? -0.06
      : marketCondition === 'CRISIS'
      ? -0.14
      : 0;
  const marketProfitMult =
    marketCondition === 'BOOM'
      ? 1.14
      : marketCondition === 'RECESSION'
      ? 0.88
      : marketCondition === 'TAX_AUDIT'
      ? 0.92
      : marketCondition === 'CRISIS'
      ? 0.78
      : 1;

  const baseWinChance = venture.kind === 'football' ? 0.62 : 0.68;
  const winChance = Math.max(
    0.42,
    Math.min(
      0.86,
      baseWinChance +
        (venture.reputation - 50) * 0.002 +
        (venture.upgradeLevel - 1) * 0.032 +
        marketBonusChance
    )
  );

  const isProfitDay = Math.random() < winChance;
  const streakBonus =
    isProfitDay && venture.streak > 0 ? 1 + Math.min(venture.streak, 4) * 0.04 : 1;

  let grossRevenue: number;
  let operatingCost: number;
  let netDelta: number;
  let picked: ScenarioTemplate;

  if (isProfitDay) {
    picked = pickScenario(
      venture.kind === 'football' ? FOOTBALL_WIN_SCENARIOS : HOLDING_WIN_SCENARIOS
    );
    const grossRatio =
      venture.kind === 'football' ? randomFloat(0.11, 0.195) : randomFloat(0.09, 0.155);
    const costRatio =
      venture.kind === 'football' ? randomFloat(0.045, 0.075) : randomFloat(0.038, 0.06);

    grossRevenue = roundTo100(
      basePrice * grossRatio * picked.intensity * levelMult * repFactor * streakBonus * marketProfitMult
    );
    operatingCost = roundTo100(basePrice * costRatio * (1 + (venture.upgradeLevel - 1) * 0.04));
    const minNet = roundTo100(basePrice * (venture.kind === 'football' ? 0.04 : 0.035));
    netDelta = Math.max(minNet, Math.round((grossRevenue - operatingCost) / 100) * 100);
    grossRevenue = operatingCost + netDelta;
  } else {
    picked = pickScenario(
      venture.kind === 'football' ? FOOTBALL_LOSS_SCENARIOS : HOLDING_LOSS_SCENARIOS
    );
    const grossRatio =
      venture.kind === 'football' ? randomFloat(0.025, 0.05) : randomFloat(0.028, 0.052);
    const costRatio =
      venture.kind === 'football' ? randomFloat(0.075, 0.125) : randomFloat(0.065, 0.105);

    grossRevenue = roundTo100(basePrice * grossRatio * levelMult * marketProfitMult);
    operatingCost = roundTo100(basePrice * costRatio * picked.intensity);
    const minLoss = roundTo100(basePrice * (venture.kind === 'football' ? 0.028 : 0.022));
    const maxLoss = roundTo100(basePrice * (venture.kind === 'football' ? 0.085 : 0.065));
    const rawLoss = Math.max(minLoss, Math.min(maxLoss, operatingCost - grossRevenue));
    const roundedLoss = roundTo100(rawLoss);
    operatingCost = grossRevenue + roundedLoss;
    netDelta = -roundedLoss;
  }

  const nextReputation = Math.max(
    15,
    Math.min(100, venture.reputation + (isProfitDay ? 3 : -3))
  );
  const nextStreak = isProfitDay
    ? venture.streak >= 0
      ? venture.streak + 1
      : 1
    : venture.streak <= 0
    ? venture.streak - 1
    : -1;

  const report: VentureDailyReport = {
    day: completedDay,
    headline: picked.headline,
    summary: `${picked.summary} (Gelir ${formatGold(grossRevenue)}, Gider ${formatGold(operatingCost)})`,
    grossRevenue,
    operatingCost,
    netDelta,
    eventBadge: picked.eventBadge,
  };

  const nextVenture: OwnedVenture = {
    ...venture,
    reputation: nextReputation,
    streak: nextStreak,
    winsCount: venture.winsCount + (isProfitDay ? 1 : 0),
    lossesCount: venture.lossesCount + (isProfitDay ? 0 : 1),
    totalProfit: roundCurrency(venture.totalProfit + netDelta),
    lastReport: report,
    history: [report, ...(venture.history ?? [])].slice(0, 10),
  };

  return { nextVenture, report };
}

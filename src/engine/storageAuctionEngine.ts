import {
  AuctionLootItem,
  AuctionRivalProfile,
  MarketCondition,
  StorageAuctionRound,
  StorageUnitTier,
} from '../types/game';
import { formatGold, roundCurrency } from '../utils/format';
import { getLevelEconomyMultiplier } from './levelTiers';

export interface StorageTierPreset {
  tier: StorageUnitTier;
  title: string;
  riskLabel: string;
  subtitle: string;
  openingBid: number;
  bidStep: number;
  appraiserFee: number;
  estimatedMin: number;
  estimatedMax: number;
  energyChancePct: number;
}

function round50(val: number): number {
  return Math.max(50, Math.round(val / 50) * 50);
}

function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getAuctionCommissionRate(creditScore: number): number {
  if (creditScore >= 80) return 0.03;
  if (creditScore >= 60) return 0.06;
  return 0.1;
}

export function getAuctionMarketMultiplier(marketCondition: MarketCondition): number {
  switch (marketCondition) {
    case 'BOOM':
      return 1.15;
    case 'RECESSION':
      return 0.85;
    case 'TAX_AUDIT':
      return 0.92;
    case 'CRISIS':
      return 0.78;
    default:
      return 1.0;
  }
}

export function getStorageTierPresets(
  level = 1,
  marketCondition: MarketCondition = 'NORMAL'
): StorageTierPreset[] {
  const econ = getLevelEconomyMultiplier(level);
  const marketMult = getAuctionMarketMultiplier(marketCondition);

  return [
    {
      tier: 'small',
      title: 'Küçük Ardiye',
      riskLabel: 'Düşük Risk',
      subtitle: 'Hızlı giriş, kontrollü bütçe ve temel ev/elektronik kolileri.',
      openingBid: round50(800 * econ),
      bidStep: round50(150 * econ),
      appraiserFee: round50(120 * econ),
      estimatedMin: round50(500 * econ * marketMult),
      estimatedMax: round50(2500 * econ * marketMult),
      energyChancePct: 12,
    },
    {
      tier: 'medium',
      title: 'Ticari Depo',
      riskLabel: 'Dengeli',
      subtitle: 'Atölye ürünleri, koleksiyon parçaları ve daha yüksek kâr payı.',
      openingBid: round50(1900 * econ),
      bidStep: round50(300 * econ),
      appraiserFee: round50(260 * econ),
      estimatedMin: round50(1200 * econ * marketMult),
      estimatedMax: round50(5600 * econ * marketMult),
      energyChancePct: 20,
    },
    {
      tier: 'vip',
      title: 'VIP Kilitli Garaj',
      riskLabel: 'Yüksek Risk',
      subtitle: 'Lüks saatler, altın kasalar ve büyük vurgun — dikkatli pazarlık ister!',
      openingBid: round50(4200 * econ),
      bidStep: round50(600 * econ),
      appraiserFee: round50(550 * econ),
      estimatedMin: round50(2300 * econ * marketMult),
      estimatedMax: round50(12800 * econ * marketMult),
      energyChancePct: 28,
    },
  ];
}

const ARCHETYPE_CLUES = {
  junk_trap: {
    honest: [
      'Nem kokulu eski gazete ve karton yığınları',
      'Camı çatlak mikrodalga ve boş kablo makaraları',
      'Paslanmış bisiklet jantı ve kırık plastik kasalar',
      'İçi boş görünen yırtık beyaz eşya kutusu',
      'Küflenmiş arşiv dosyaları ve tek sandalye',
    ],
    decoy: [
      'Köşede üzeri brandalı büyükçe bir sandık',
      'Mühürlü ama hafif duran metal bir kutu',
      'Arka duvarda eski ahşap dolap gölgesi',
    ],
    appraiserHints: [
      'Eksper Notu: Kutuların çoğu hurda ve boş ambalaj görünüyor. Üste çıkmak zarar ettirebilir!',
      'Eksper Notu: Yüksek nem ve değersiz ev atığı yoğunlukta. Rakipler blöf yapıyor olabilir.',
    ],
  },
  solid_find: {
    honest: [
      'Orijinal ambalajlı küçük ev ve mutfak aletleri',
      'Köşede temiz duran katlanır scooter veya hırdavat çantası',
      'Bakır tepsi ve sağlam elektronik paketleri',
      'Etiketli tamir takımı ve dizüstü bilgisayar kutusu',
      'Koruyucu köpüklü kahve makinesi ve ekipmanlar',
    ],
    decoy: [
      'Üzeri tozlu birkaç kapalı karton koli',
      'Eski moda bir abajur ve halı rulosu',
      'Kilitli olmayan metal evrak dolabı',
    ],
    appraiserHints: [
      'Eksper Notu: Sağlam ikinci el elektronik, küçük araç veya atölye malzemesi var. Makul fiyattan alınırsa kârlı.',
      'Eksper Notu: Arada ucuz karton kutular olsa da değerli parçalar masrafı rahat çıkarır.',
    ],
  },
  hidden_gem: {
    honest: [
      'Brandanın altından seçilen klasik iki tekerlekli araç silüeti',
      'Kadife kaplı mücevher, saat kutuları ve pirinç gramofon',
      'Kilitli ağır çelik kasa ve antika porselen vazo',
      'Özenle sarılmış çerçeveli yağlı boya tablolar',
      'Kapalı kutuda yüksek seviye DSLR kamera lensleri',
    ],
    decoy: [
      'Ön tarafta sıradan birkaç boş karton',
      'Tozlu bir çalışma sandalyesi',
      'Eski kablo rulosu ve plastik kasa',
    ],
    appraiserHints: [
      'Eksper Notu: Arka tarafta gerçek koleksiyon antika veya klasik araç parçaları var! Rekabet kızışacak.',
      'Eksper Notu: Ağır kilitli kasa ve özel eşyalar yüksek piyasa değeri sinyali veriyor.',
    ],
  },
  jackpot_vault: {
    honest: [
      'Branda altında parlayan klasik spor araç veya koleksiyon motosiklet',
      'Kalın zırhlı dijital şifreli altın ve nakit kasası',
      'Mühürlü kuyumcu sandığı ve sertifikalı külçeler',
      'Nadir Osmanlı porseleni ve altın varak yağlı boya tablo',
    ],
    decoy: [
      'Girişte bilerek bırakılmış eski bir bavul',
      'Üzeri örtülü ağır ahşap masa',
    ],
    appraiserHints: [
      'Eksper Notu: Büyük vurgun fırsatı! Klasik araç veya zırhlı altın kasası çok yüksek değer taşıyor.',
      'Eksper Notu: Nadiren düşen birinci sınıf gizli depo! Bütçen elveriyorsa sonuna kadar zorla.',
    ],
  },
};

type LootTemplate = {
  name: string;
  category: AuctionLootItem['category'];
  isTrap?: boolean;
  weight: number;
};

const LOOT_POOLS: Record<StorageAuctionRound['archetype'], LootTemplate[]> = {
  junk_trap: [
    { name: 'Düğümlenmiş Eski Kablo Yığını', category: 'junk', isTrap: true, weight: 0.9 },
    { name: 'Camı Kırık Mikrodalga Fırın', category: 'junk', isTrap: true, weight: 1.0 },
    { name: 'Paslı Bisiklet Jantı & Eski Lastik', category: 'junk', isTrap: true, weight: 1.1 },
    { name: 'Küflü Karton & Kırık Sandalye', category: 'junk', isTrap: true, weight: 0.8 },
    { name: 'Arızalı Tost Makinesi & Evraklar', category: 'electronics', isTrap: true, weight: 1.0 },
  ],
  solid_find: [
    { name: '2. El Elektrikli Şehir Scooterı', category: 'vehicle', weight: 2.3 },
    { name: 'Bakır Kazan Espresso Makinesi', category: 'electronics', weight: 1.8 },
    { name: 'İkinci El Dizüstü Bilgisayar', category: 'electronics', weight: 2.0 },
    { name: 'Antika Bakır İşlemeli Tepsi', category: 'antique', weight: 1.7 },
    { name: 'Tamir Takım Çantası & Matkap', category: 'electronics', weight: 1.6 },
    { name: 'Kasa İçi Unutulmuş Nakit Zarflar', category: 'cash', weight: 1.9 },
    { name: 'Eski Karton & Plastik Atıklar', category: 'junk', isTrap: true, weight: 0.42 },
  ],
  hidden_gem: [
    { name: 'Restore Edilmiş Retro Vespa Scooter', category: 'vehicle', weight: 2.9 },
    { name: '1920s Pirinç Borulu Gramofon', category: 'antique', weight: 2.3 },
    { name: 'İsviçre Mekanik Kol Saati', category: 'gold', weight: 2.4 },
    { name: '22 Ayar Altın Bilezik Kutusu', category: 'gold', weight: 2.6 },
    { name: 'Profesyonel DSLR Lens Seti', category: 'electronics', weight: 2.0 },
    { name: 'İmzalı Yağlı Boya Tablo & Vazo', category: 'antique', weight: 2.2 },
    { name: 'Kapalı Kasa Nakit Destesi', category: 'cash', weight: 2.5 },
    { name: 'Giriş Önü Eski Kablo & Kartonlar', category: 'junk', isTrap: true, weight: 0.35 },
  ],
  jackpot_vault: [
    { name: 'Klasik Kırmızı Vintage Spor Otomobil', category: 'vehicle', weight: 3.4 },
    { name: 'Koleksiyon Cafe Racer Motosiklet', category: 'vehicle', weight: 3.0 },
    { name: 'Sertifikalı Altın Külçe Paketi', category: 'gold', weight: 3.1 },
    { name: 'Koleksiyon Lüks Kronograf Saat', category: 'gold', weight: 2.7 },
    { name: 'Zırhlı Kasa Nakit Rezervi', category: 'cash', weight: 2.9 },
    { name: 'Nadir Antika Porselen & Tablo Seti', category: 'antique', weight: 2.5 },
  ],
};

const UNIT_NAMES: Record<StorageUnitTier, string[]> = {
  small: ['Ardiye Birimi', 'Mini Kiler Deposu', 'Mahalle Ardiyesi'],
  medium: ['Ticari Eşya Deposu', 'Esnaf Stok Birimi', 'Orta Koridor Deposu'],
  vip: ['VIP Zırhlı Garaj', 'Özel Koleksiyon Kasası', 'Üst Kat Lüks Depo'],
};

export function generateStorageAuctionRound(
  tier: StorageUnitTier,
  level = 1,
  marketCondition: MarketCondition = 'NORMAL'
): StorageAuctionRound {
  const presets = getStorageTierPresets(level, marketCondition);
  const preset = presets.find((p) => p.tier === tier) ?? presets[0];
  const marketMult = getAuctionMarketMultiplier(marketCondition);

  const roll = Math.random();
  const archetype: StorageAuctionRound['archetype'] =
    roll < 0.22
      ? 'junk_trap'
      : roll < 0.68
      ? 'solid_find'
      : roll < 0.9
      ? 'hidden_gem'
      : 'jackpot_vault';

  const valueMultiplierRange: Record<StorageAuctionRound['archetype'], [number, number]> = {
    junk_trap: [0.48, 0.88],
    solid_find: [1.22, 1.78],
    hidden_gem: [1.88, 2.55],
    jackpot_vault: [2.65, 3.45],
  };

  const [minMult, maxMult] = valueMultiplierRange[archetype];
  const rawGross = preset.openingBid * randomRange(minMult, maxMult) * marketMult;
  const targetGross = round50(rawGross);

  const allPool = shuffle(LOOT_POOLS[archetype]);
  // Ensure at least 2 valuable items in non-trap units (avoid picking multiple junk traps in one good bay)
  const selectedTemplates: LootTemplate[] = [];
  let junkCount = 0;
  for (const candidate of allPool) {
    if (selectedTemplates.length >= 3) break;
    if (archetype !== 'junk_trap' && candidate.isTrap) {
      if (junkCount >= 1) continue;
      junkCount += 1;
    }
    selectedTemplates.push(candidate);
  }

  const totalWeight = selectedTemplates.reduce((sum, item) => sum + item.weight, 0) || 1;
  const lootItems: AuctionLootItem[] = selectedTemplates.map((entry, idx) => {
    const share = round50((targetGross * entry.weight) / totalWeight);
    return {
      id: `loot-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name: entry.name,
      category: entry.category,
      estimatedValue: Math.max(50, share),
      isTrap: entry.isTrap,
    };
  });

  // Adjust highest-weight item slightly so sum matches targetGross cleanly without distorting cheap traps
  const mainIndex = selectedTemplates.reduce(
    (bestIdx, item, idx, arr) => (item.weight > arr[bestIdx].weight ? idx : bestIdx),
    0
  );
  const otherSum = lootItems.reduce(
    (sum, item, idx) => (idx === mainIndex ? sum : sum + item.estimatedValue),
    0
  );
  lootItems[mainIndex].estimatedValue = Math.max(50, round50(targetGross - otherSum));

  const hasEnergyBonus = Math.random() * 100 < preset.energyChancePct;
  if (hasEnergyBonus) {
    lootItems.push({
      id: `loot-energy-${Date.now()}`,
      name: 'Soğuk Kahve & Enerji Kolisi (+1 ⚡)',
      category: 'energy',
      estimatedValue: round50(150 * getLevelEconomyMultiplier(level)),
    });
  }

  const grossLootValue = roundCurrency(
    lootItems.reduce((sum, item) => sum + item.estimatedValue, 0)
  );

  // Clues
  const clueSet = ARCHETYPE_CLUES[archetype];
  const honestClues = shuffle(clueSet.honest).slice(0, 2);
  const decoyClue = pickRandom(clueSet.decoy);
  const visibleClues = shuffle([...honestClues, decoyClue]);

  // Estimated valuation text for appraiser
  const estLow = round50(grossLootValue * 0.84);
  const estHigh = round50(grossLootValue * 1.18);
  const estimatedRangeText = `${formatGold(estLow)} – ${formatGold(estHigh)}`;
  const appraiserHint = pickRandom(clueSet.appraiserHints);

  // Rivals with distinct max budgets and bluff/aggressive traits so bots genuinely compete & win some rounds
  const berkBluffsJunk = archetype === 'junk_trap' && Math.random() < 0.48;
  const hotBotRoll = Math.random();
  const selinAggressive = archetype === 'hidden_gem' || hotBotRoll < 0.28;
  const kemalAggressive = archetype === 'jackpot_vault' || (hotBotRoll >= 0.28 && hotBotRoll < 0.56);

  const selinMax =
    archetype === 'junk_trap'
      ? round50(preset.openingBid * randomRange(0.9, 1.15))
      : round50(grossLootValue * randomRange(selinAggressive ? 0.92 : 0.78, selinAggressive ? 1.14 : 0.96));

  const berkMax = berkBluffsJunk
    ? round50(preset.openingBid * randomRange(1.2, 1.55))
    : archetype === 'junk_trap'
    ? round50(preset.openingBid * randomRange(0.95, 1.2))
    : round50(grossLootValue * randomRange(0.75, 1.08));

  const kemalMax =
    archetype === 'junk_trap'
      ? round50(preset.openingBid * randomRange(0.85, 1.05))
      : round50(grossLootValue * randomRange(kemalAggressive ? 0.94 : 0.76, kemalAggressive ? 1.16 : 0.98));

  const rivals: AuctionRivalProfile[] = [
    {
      id: 'selin',
      name: 'Antikacı Selin',
      title: 'Koleksiyoner',
      personality: 'Temkinli, değeri görünce yükselir',
      maxBid: selinMax,
      bluffRate: 0.12,
    },
    {
      id: 'berk',
      name: 'Fırsatçı Berk',
      title: 'Al-Satçı',
      personality: 'Agresif, sık sık blöf yapar',
      maxBid: berkMax,
      bluffRate: 0.4,
    },
    {
      id: 'kemal',
      name: 'Kuyumcu Kemal',
      title: 'Ağır Yatırımcı',
      personality: 'Sabırlı, büyük kasaları kovalar',
      maxBid: kemalMax,
      bluffRate: 0.18,
    },
  ];

  const bayNumber = Math.floor(10 + Math.random() * 88);
  const unitName = pickRandom(UNIT_NAMES[tier]);

  return {
    id: `auc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tier,
    bayNumber,
    title: `Depo #${bayNumber} · ${unitName}`,
    archetype,
    openingBid: preset.openingBid,
    bidStep: preset.bidStep,
    appraiserFee: preset.appraiserFee,
    visibleClues,
    appraiserHint,
    estimatedRangeText,
    rivals,
    lootItems,
    grossLootValue,
    hasEnergyBonus,
  };
}

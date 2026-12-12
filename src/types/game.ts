export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'DAY_SUMMARY' | 'VICTORY' | 'GAME_OVER';

export type ActiveTab = 'envelopes' | 'bank' | 'debts' | 'expenses' | 'enforcement' | 'stats';

export type EnvelopeOutcomeType = 'CASH' | 'ITEM' | 'DEBT' | 'SURPRISE';

export type DebtStage = 'NORMAL' | 'WARNING' | 'FINAL_NOTICE' | 'ENFORCEMENT';

export interface DebtItem {
  id: string;
  title: string;
  amount: number;
  initialAmount: number;
  dailyInterestRate: number;
  daysUnpaid: number;
  totalInterestAccrued: number;
  totalPaid: number;
  createdDay: number;
  source: string;
}

export interface ExpenseLine {
  id: string;
  label: string;
  amount: number;
  description: string;
}

export type PlayerGender = 'male' | 'female';

export type SpouseType = 'kokos' | 'kumarbaz';

export type SpouseItemKind =
  | 'pony'
  | 'bag'
  | 'jewelry'
  | 'spa'
  | 'dress'
  | 'gold_day'
  | 'gold_jewelry'
  | 'vacation'
  | 'spouse_watch'
  | 'spouse_car'
  | 'car_crash'
  | 'mafia_debt'
  | 'gamble_debt'
  | 'horse_bet'
  | 'crypto'
  | 'vip_table'
  | 'watch_impulse';

export interface ActiveSpouse {
  type: SpouseType;
  name: string;
  joinedDay: number;
  totalDrained: number;
  eventsCount: number;
  triggerSlotToday: number | null;
  lastEventDay: number;
  lastItemKind?: SpouseItemKind;
  lastItemTitle?: string;
}

export interface SpouseExpenseEvent {
  id: string;
  spouseType: SpouseType;
  spouseName: string;
  speech: string;
  itemTitle: string;
  itemKind: SpouseItemKind;
  amount: number;
  paidFromCash: number;
  paidFromBank: number;
  addedAsDebt: number;
  day: number;
  envelopeNumber: number;
}

export interface EnvelopeOutcome {
  type: EnvelopeOutcomeType;
  title: string;
  subtitle: string;
  amount: number;
  interestRate?: number;
  itemCategory?:
    | 'phone'
    | 'gold'
    | 'watch'
    | 'laptop'
    | 'jewelry'
    | 'antique'
    | 'car'
    | 'art'
    | 'yacht'
    | 'villa'
    | 'crypto_rig'
    | 'helicopter';
  surpriseKind?:
    | 'jackpot'
    | 'bank_bonus'
    | 'debt_relief'
    | 'tax_refund'
    | 'penalty'
    | 'traffic_fine'
    | 'rent_hike'
    | 'grace_period'
    | 'luxury_spouse'
    | 'gambler_spouse'
    | 'economic_crisis'
    | 'market_shift'
    | 'crisis_hedge'
    | 'credit_crunch'
    | 'liquidity_freeze';
  spouseType?: SpouseType;
  rentHikeRate?: number;
  seizedAmount?: number;
  netCashAdded?: number;
  marketShiftTo?: MarketCondition;
  strategicTag?: string;
  badgeText?: string;
  isPositiveOutcome?: boolean;
  crisisScenarioId?:
    | 'hedge_bank'
    | 'hedge_dip'
    | 'crunch_margin'
    | 'inflation_cash'
    | 'shift_boom'
    | 'shift_recession'
    | 'shift_crisis'
    | 'shift_tax';
}

export interface SealedEnvelope {
  id: string;
  slotIndex: number;
  sealColor: 'crimson' | 'gold' | 'emerald';
  label: string;
  outcome: EnvelopeOutcome;
}

export interface DayStartSnapshot {
  cash: number;
  bank: number;
  debt: number;
  netWorth: number;
}

export interface TodayEnvelopeCounts {
  cash: number;
  item: number;
  debt: number;
  surprise: number;
}

export interface DaySummaryReport {
  completedDay: number;
  nextDay: number;
  cashBefore: number;
  cashAfter: number;
  bankBefore: number;
  bankAfter: number;
  debtBefore: number;
  debtAfter: number;
  netWorthBefore: number;
  netWorthAfter: number;
  bankInterestEarned: number;
  debtInterestAdded: number;
  expensesPaidFromCash: number;
  expensesUnpaidDebtCreated: number;
  nextDayExpenseAmount?: number;
  apartmentRentEarned?: number;
  trafficFineTitle?: string;
  trafficFineAmount?: number;
  trafficFinePaidCash?: number;
  trafficFineAddedDebt?: number;
  enforcementSeizedCash: number;
  enforcementSeizedBank: number;
  newEnforcementDebtsCount: number;
  wealthTaxPaid?: number;
  creditScoreAfter?: number;
  creditDelta?: number;
  nextMarketCondition?: MarketCondition;
  ventureReport?: VentureDailyReport;
  mysteryFundProfit?: number;
  mysteryFundDayIndex?: number;
  mysteryFundCrashed?: boolean;
  mysteryFundLossAmount?: number;
  divorceTakenTotal?: number;
  ventureCollapsedToday?: boolean;
  turkeyUnlockedToday?: boolean;
  turkeyIncomeAccrued?: number;
  turkeyShockStarted?: TurkeyEconomicShock | null;
  turkeyShockExpiredTitle?: string;
  turkeyBotReport?: TurkeyBotDailyReport | null;
  cityIncomeEarned?: number;
  cityUnlockedToday?: boolean;
  cityBlockedTurkeyHint?: boolean;
  day100ReachedToday?: boolean;
  todayCounts: TodayEnvelopeCounts;
  dailyEvents: string[];
}

export interface DayHistoryPoint {
  day: number;
  cash: number;
  bank: number;
  debt: number;
  netWorth: number;
}

export type ApartmentMode = 'rent_out' | 'live_in';

export type MarketCondition = 'NORMAL' | 'BOOM' | 'RECESSION' | 'TAX_AUDIT' | 'CRISIS';

export interface PropertyMilestone {
  tier: number;
  title: string;
  targetNetWorth: number;
  minDay: number;
  minCredit: number;
  extraDailyRent: number;
}

export const MAX_ENERGY = 20;
export const ENERGY_REFILL_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes per +1 energy
export const REALTIME_BANK_INTEREST_PER_SEC = 0.000005; // 0.0005%/sec (~0.9% per 30 min)
export const MAX_REALTIME_BANK_ACCRUAL_SECONDS = 4 * 3600; // Max 4h per offline return
export const MAX_REALTIME_BANK_ACCRUAL_CAP = 15000; // Max 15,000 Gold per catch-up
export const MAX_AUCTIONS_PER_DAY = 8; // Max storage auctions per game day
export const AUCTION_ENERGY_DROP_COOLDOWN_MS = 10 * 60 * 1000; // 10 min cooldown per +1 auction energy drop
export const VENTURE_OFFER_UNLOCK_DAY = 40;
export const VENTURE_PRICE_BALANCE_RATIO = 0.9;
export const MYSTERY_FUND_UNLOCK_DAY = 46;
export const DIVORCE_SHOCK_DAY = 53;
export const VENTURE_COLLAPSE_DAY = 54;
export const CITY_UNLOCK_DAY = 25;
export const TURKEY_UNLOCK_DAY = 55;
export const MAX_GAME_DAY = 100;
export const FINAL_BANKRUPTCY_DAY = 55; // legacy constant kept only for safe hydration migration

export type CityDistrictId =
  | 'carsi'
  | 'sanayi'
  | 'liman'
  | 'teknokent'
  | 'finans'
  | 'merkez_plaza';

export interface CityDistrictProgress {
  id: CityDistrictId;
  sharesBought: number; // 0..3
  conquered: boolean;
  conqueredDay?: number;
  duelAttempts: number;
  lastDuelOutcome?: 'won' | 'lost';
}

export interface CityDominationState {
  unlocked: boolean;
  unlockedDay?: number;
  unlockAckPending?: boolean;
  completed: boolean;
  completedDay?: number;
  licenseAckPending?: boolean;
  totalIncomeCollected: number;
  districts: Record<CityDistrictId, CityDistrictProgress>;
}

export type TurkeyInvestmentType =
  | 'factory'
  | 'house'
  | 'school'
  | 'hospital'
  | 'road'
  | 'mall';

export type TurkeyCityInvestments = Record<TurkeyInvestmentType, number>;

export interface OwnedTurkeyCity {
  id: string;
  purchasedDay: number;
  level: number; // 1..5
  devPoints: number;
  investments: TurkeyCityInvestments;
  uncollectedIncome: number;
}

export type TurkeyTransportMode = 'highway' | 'air' | 'sea';

export interface TurkeyRoadConnection {
  id: string;
  fromCityId: string;
  toCityId: string;
  kind?: TurkeyTransportMode;
  builtDay: number;
  cost: number;
}

export type TurkeyShockKind =
  | 'coastal_tourism_boom'
  | 'anatolia_industrial_incentive'
  | 'metropol_tax_audit'
  | 'energy_logistics_crunch'
  | 'city_spotlight_boom'
  | 'regional_rebuilding_wave'
  | 'national_inflation_shock'
  | 'national_export_surge';

export type TurkeyShockTargetScope =
  | 'coastal'
  | 'inland'
  | 'metropol'
  | 'region'
  | 'cities'
  | 'nationwide';

export interface TurkeyEconomicShock {
  id: string;
  kind: TurkeyShockKind;
  title: string;
  headline: string;
  targetLabel: string;
  scope: TurkeyShockTargetScope;
  targetRegion?: string;
  targetCityIds?: string[];
  primaryIncomeDeltaPct: number;
  primaryCostDeltaPct: number;
  secondaryIncomeDeltaPct: number;
  secondaryCostDeltaPct: number;
  startDay: number;
  endDay: number;
  isPositive: boolean;
}

export const TURKEY_BOT_UNLOCK_CITY_COUNT = 1;
export const TURKEY_BOT_HIRE_COST = 150000;
export const TURKEY_BOT_DAILY_BASE_COST = 0;
export const TURKEY_BOT_DAILY_PER_CITY_COST = 0;
export const TURKEY_BOT_COMMISSION_RATE = 0;
export const TURKEY_BOT_MAX_UPGRADES_PER_DAY = 50;

export type TurkeyBotBudgetRatio = 0.15 | 0.25 | 0.4 | 0.5;
export type TurkeyBotStrategy = 'balanced' | 'income' | 'growth';

export interface TurkeyBotActionEntry {
  id: string;
  day: number;
  actionKind?: 'investment' | 'route';
  cityId: string;
  cityName: string;
  investmentType: TurkeyInvestmentType | TurkeyTransportMode;
  investmentName: string;
  buildCost: number;
  commissionCost: number;
  totalCost: number;
  leveledUpTo?: number;
}

export interface TurkeyBotDailyReport {
  botName: string;
  upgradesCount: number;
  investmentCost: number;
  commissionCost: number;
  dailySalaryPaid: number;
  summary: string;
}

export interface TurkeyAssistantBotState {
  unlocked: boolean;
  unlockAckPending?: boolean;
  hired: boolean;
  enabled: boolean;
  name: string;
  budgetRatio: TurkeyBotBudgetRatio;
  strategy: TurkeyBotStrategy;
  budgetReserve?: number;
  budgetReceivedToday?: number;
  lastRunDay?: number;
  upgradesUsedToday?: number;
  budgetSpentToday?: number;
  totalUpgradesBuilt: number;
  totalInvestmentSpent: number;
  totalFeesPaid: number;
  lastRunSummary?: string;
  recentActions: TurkeyBotActionEntry[];
}

export interface TurkeyState {
  unlocked: boolean;
  unlockedDay?: number;
  unlockAckPending?: boolean;
  day100Completed?: boolean;
  day100AckPending?: boolean;
  cities: Record<string, OwnedTurkeyCity>;
  roads: TurkeyRoadConnection[];
  activeShock?: TurkeyEconomicShock | null;
  lastShockDay?: number;
  lastIncomeTickAt: number;
  totalIncomeCollected: number;
  dailyEarnedDay?: number;
  dailyEarnedAmount?: number;
  assistantBot?: TurkeyAssistantBotState | null;
}

export interface DivorceEventState {
  triggeredDay: number;
  spouseName: string;
  takenCash: number;
  takenBank: number;
  totalTaken: number;
  remainingBalance: number;
  ackPending: boolean;
}

export interface CollapsedVentureSummary {
  name: string;
  kind: VentureKind;
  purchasePrice: number;
  salePrice: number;
  lossAmount: number;
  soldDay: number;
}

export interface FinalBankruptcyState {
  triggeredDay: number;
  seizedTotal: number;
  taxDebtTotal: number;
}

export type MysteryFundStatus = 'none' | 'active' | 'crashed' | 'declined';

export interface MysteryFundDailyEntry {
  day: number;
  dayIndex: number;
  profit: number;
  ratePct: number;
  balanceAfter: number;
  note: string;
}

export interface MysteryFundState {
  status: MysteryFundStatus;
  offeredDay: number;
  acceptedDay?: number;
  investedAmount: number;
  currentBalance: number;
  totalFakeProfit: number;
  daysElapsed: number;
  crashFeePaid?: number;
  crashTriggeredOnDay?: number;
  crashAckPending?: boolean;
  history: MysteryFundDailyEntry[];
}

export type VentureKind = 'football' | 'holding';

export type VentureOfferStatus = 'none' | 'deferred' | 'accepted' | 'declined';

export interface VentureDailyReport {
  day: number;
  headline: string;
  summary: string;
  grossRevenue: number;
  operatingCost: number;
  netDelta: number;
  eventBadge: string;
}

export interface OwnedVenture {
  kind: VentureKind;
  name: string;
  acquiredDay: number;
  purchasePrice: number;
  initialDebtCleared: number;
  reputation: number;
  upgradeLevel: number;
  streak: number;
  winsCount: number;
  lossesCount: number;
  totalProfit: number;
  collapsed?: boolean;
  collapsePendingSale?: boolean;
  salvagePrice?: number;
  lastReport: VentureDailyReport | null;
  history: VentureDailyReport[];
}

export type StorageUnitTier = 'small' | 'medium' | 'vip';

export type AuctionRivalId = 'selin' | 'berk' | 'kemal';

export interface AuctionRivalProfile {
  id: AuctionRivalId;
  name: string;
  title: string;
  personality: string;
  maxBid: number;
  bluffRate: number;
}

export interface AuctionLootItem {
  id: string;
  name: string;
  category: 'vehicle' | 'antique' | 'electronics' | 'gold' | 'cash' | 'junk' | 'energy';
  estimatedValue: number;
  isTrap?: boolean;
}

export interface StorageAuctionRound {
  id: string;
  tier: StorageUnitTier;
  bayNumber: number;
  title: string;
  archetype: 'junk_trap' | 'solid_find' | 'hidden_gem' | 'jackpot_vault';
  openingBid: number;
  bidStep: number;
  appraiserFee: number;
  visibleClues: string[];
  appraiserHint: string;
  estimatedRangeText: string;
  rivals: AuctionRivalProfile[];
  lootItems: AuctionLootItem[];
  grossLootValue: number;
  hasEnergyBonus: boolean;
}

export const RESIDENTIAL_PROPERTY_MAX_TIER = 3;

export const PROPERTY_MILESTONES: PropertyMilestone[] = [
  {
    tier: 1,
    title: '1+1 Daire',
    targetNetWorth: 150000,
    minDay: 10,
    minCredit: 60,
    extraDailyRent: 2400,
  },
  {
    tier: 2,
    title: '2+1 Lüks Daire',
    targetNetWorth: 500000,
    minDay: 20,
    minCredit: 65,
    extraDailyRent: 8000,
  },
  {
    tier: 3,
    title: 'Boğaz Manzaralı Villa',
    targetNetWorth: 1500000,
    minDay: 35,
    minCredit: 70,
    extraDailyRent: 24000,
  },
  {
    tier: 4,
    title: 'Holding İmparatorluğu',
    targetNetWorth: 5000000,
    minDay: 50,
    minCredit: 75,
    extraDailyRent: 80000,
  },
];

export interface GameStats {
  totalEnvelopesOpened: number;
  cashEnvelopesCount: number;
  itemEnvelopesCount: number;
  debtEnvelopesCount: number;
  surpriseEnvelopesCount: number;
  totalCashEarnedFromEnvelopes: number;
  totalItemSalesEarned: number;
  totalBankInterestEarned: number;
  totalDebtPaid: number;
  totalDebtIncurred: number;
  totalExpensesPaid: number;
  totalSeizedByEnforcement: number;
  totalTrafficFinesCount: number;
  totalTrafficFinesAmount: number;
  totalApartmentRentEarned: number;
  totalSpouseExpensesCount?: number;
  totalSpouseExpensesAmount?: number;
  biggestSingleReward: number;
  history: DayHistoryPoint[];
  apartmentMode?: ApartmentMode;
  lastRentHikeDay?: number;
  energy?: number;
  energyLastUpdatedAt?: number;
  bankInterestLastUpdatedAt?: number;
  creditScore?: number;
  marketCondition?: MarketCondition;
  propertyTier?: number;
  livingPropertyTier?: number;
  auctionsPlayedToday?: number;
  auctionsLastDay?: number;
  auctionsWonTotal?: number;
  totalAuctionProfit?: number;
  lastAuctionEnergyAt?: number;
  venture?: OwnedVenture | null;
  ventureOfferStatus?: VentureOfferStatus;
  mysteryFund?: MysteryFundState | null;
  divorceEvent?: DivorceEventState | null;
  collapsedVentureSummary?: CollapsedVentureSummary | null;
  finalBankruptcy?: FinalBankruptcyState | null;
  cityDomination?: CityDominationState | null;
  turkey?: TurkeyState | null;
  lastGiftClaimedLevel?: number;
  unclaimedQuestArchive?: DailyTask[];
}

export interface ExpenseHistoryEntry {
  day: number;
  totalAmount: number;
  paidCash: number;
  addedAsDebt: number;
}

export interface RecentLogEntry {
  id: string;
  day: number;
  envelopeNumber: number;
  type: EnvelopeOutcomeType;
  title: string;
  summary: string;
  amountText: string;
  isPositive: boolean;
}

export type DailyTaskKind =
  | 'OPEN_ENVELOPES'
  | 'BANK_DEPOSIT'
  | 'PAY_DEBT'
  | 'COLLECT_CASH'
  | 'VENTURE_WIN'
  | 'VENTURE_STREAK'
  | 'VENTURE_UPGRADE'
  | 'VENTURE_REPUTATION';

export interface DailyTask {
  id: string;
  kind: DailyTaskKind;
  title: string;
  target: number;
  progress: number;
  rewardCash: number;
  rewardXp: number;
  claimed: boolean;
  day?: number;
}

export interface GameState {
  phase: GamePhase;
  freePlayMode: boolean;
  playerName: string;
  playerGender: PlayerGender;
  day: number;
  envelopesOpenedToday: number;
  energy: number;
  energyLastUpdatedAt: number;
  creditScore: number;
  marketCondition: MarketCondition;
  propertyTier: number;
  cash: number;
  bankBalance: number;
  bankInterestRate: number;
  rentMultiplier: number;
  lastRentHikeDay?: number;
  ownsApartment: boolean;
  apartmentMode?: ApartmentMode;
  livingPropertyTier?: number;
  apartmentAwardedDay?: number;
  venture?: OwnedVenture | null;
  ventureOfferStatus?: VentureOfferStatus;
  mysteryFund?: MysteryFundState | null;
  divorceEvent?: DivorceEventState | null;
  collapsedVentureSummary?: CollapsedVentureSummary | null;
  finalBankruptcy?: FinalBankruptcyState | null;
  cityDomination?: CityDominationState | null;
  turkey?: TurkeyState | null;
  xp: number;
  level: number;
  dailyTasks: DailyTask[];
  lastGiftClaimedDay: number;
  spouses: ActiveSpouse[];
  pendingSpouseEvent: SpouseExpenseEvent | null;
  debts: DebtItem[];
  currentEnvelopes: SealedEnvelope[];
  lastOpenedEnvelope: SealedEnvelope | null;
  pendingDaySummary: DaySummaryReport | null;
  dayStartSnapshot: DayStartSnapshot;
  todayCounts: TodayEnvelopeCounts;
  stats: GameStats;
  expenseHistory: ExpenseHistoryEntry[];
  recentLogs: RecentLogEntry[];
  lastDailyBankInterest: number;
  bankInterestLastUpdatedAt?: number;
}

export const ENVELOPES_PER_DAY = 10;
export const WIN_NET_WORTH_TARGET = 150000;
export const BANKRUPTCY_DEBT_LIMIT = 75000;
export const ENFORCEMENT_SEIZURE_RATE = 0.4;
export const DAILY_EXPENSE_GROWTH_RATE = 0.02;
export const MAX_RENT_HIKE_RATE = 0.1;
export const RENT_HIKE_COOLDOWN_DAYS = 10;
export const APARTMENT_BASE_DAILY_RENT = 2400;

export const DAILY_EXPENSES: ExpenseLine[] = [
  {
    id: 'rent',
    label: 'Kira',
    amount: 3600,
    description: 'Günlük yüksek konut kirası (ana gider kalemi)',
  },
  { id: 'food', label: 'Yemek', amount: 600, description: 'Temel gıda ve günlük beslenme' },
  {
    id: 'utilities',
    label: 'Elektrik, Su ve İnternet',
    amount: 450,
    description: 'Temel abonelik ve fatura payı',
  },
  { id: 'transport', label: 'Ulaşım', amount: 350, description: 'Şehir içi ulaşım masrafları' },
];

export const TOTAL_DAILY_EXPENSE = DAILY_EXPENSES.reduce((sum, e) => sum + e.amount, 0);

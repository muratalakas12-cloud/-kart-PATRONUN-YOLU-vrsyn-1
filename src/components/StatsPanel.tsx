import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Crown,
  Flame,
  Home,
  Landmark,
  MailOpen,
  Medal,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getNetWorth } from '../engine/gameEngine';
import { fetchLeaderboard, type LeaderboardRow } from '../services/cloudGameService';
import { GameState } from '../types/game';
import { formatGold } from '../utils/format';
import {
  createDailyRivalSnapshot,
  tickRivalBalances,
  type LiveRivalState,
} from '../utils/rivals';
import { GoldCrownIcon, TrophyLaurelIcon } from './GameIcons';

interface StatsPanelProps {
  state: GameState;
}

interface RankedEntry {
  id: string;
  displayName: string;
  netWorth: number;
  day: number;
  ownsApartment: boolean;
  isMe: boolean;
  isBot: boolean;
  lastChange: number;
  lastEventLabel: string;
}

interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  Icon: typeof Award;
  accentClass: string;
}

export function StatsPanel({ state }: StatsPanelProps) {
  const { user, authReady } = useAuth();
  const [cloudRows, setCloudRows] = useState<LeaderboardRow[]>([]);
  const [loadingLb, setLoadingLb] = useState(false);
  const [mobileTab, setMobileTab] = useState<'leaderboard' | 'badges'>('leaderboard');

  // Daily-changing + live-fluctuating simulated rivals
  const [rivals, setRivals] = useState<LiveRivalState[]>(() =>
    createDailyRivalSnapshot(state.day)
  );

  // Reset daily rival baseline whenever player advances to a new day
  useEffect(() => {
    setRivals(createDailyRivalSnapshot(state.day));
  }, [state.day]);

  // Periodically update rival balances so rankings animate and swap live
  useEffect(() => {
    const interval = window.setInterval(() => {
      setRivals((prev) => tickRivalBalances(prev));
    }, 3400);
    return () => window.clearInterval(interval);
  }, []);

  const loadCloudLeaderboard = useCallback(async () => {
    if (!user) return;
    setLoadingLb(true);
    try {
      const rows = await fetchLeaderboard(15);
      setCloudRows(rows);
    } catch {
      // keep local/bot leaderboard responsive even if cloud fetch fails
    } finally {
      setLoadingLb(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadCloudLeaderboard();
    } else {
      setCloudRows([]);
    }
  }, [authReady, user, loadCloudLeaderboard]);

  const myNetWorth = getNetWorth(state);
  const myDisplayName = user?.displayName || user?.email?.split('@')[0] || 'Sen';

  const topTen = useMemo<RankedEntry[]>(() => {
    const mergedMap = new Map<string, RankedEntry>();

    // 1. Add simulated live rivals
    for (const bot of rivals) {
      mergedMap.set(bot.id, {
        id: bot.id,
        displayName: bot.name,
        netWorth: bot.netWorth,
        day: bot.day,
        ownsApartment: bot.ownsApartment,
        isMe: false,
        isBot: true,
        lastChange: bot.lastChange,
        lastEventLabel: bot.lastEventLabel,
      });
    }

    // 2. Merge real Firestore players (excluding current user, who uses live local state)
    for (const row of cloudRows) {
      if (user && row.uid === user.uid) continue;
      mergedMap.set(`cloud-${row.uid}`, {
        id: `cloud-${row.uid}`,
        displayName: row.displayName,
        netWorth: row.netWorth,
        day: row.day,
        ownsApartment: row.ownsApartment,
        isMe: false,
        isBot: false,
        lastChange: 0,
        lastEventLabel: 'Gerçek Oyuncu',
      });
    }

    // 3. Always include the current player with real-time net worth
    mergedMap.set('player-me', {
      id: 'player-me',
      displayName: myDisplayName,
      netWorth: myNetWorth,
      day: state.day,
      ownsApartment: state.ownsApartment,
      isMe: true,
      isBot: false,
      lastChange: 0,
      lastEventLabel: '',
    });

    return Array.from(mergedMap.values())
      .sort((a, b) => {
        if (b.netWorth !== a.netWorth) return b.netWorth - a.netWorth;
        if (a.isMe !== b.isMe) return a.isMe ? -1 : 1;
        return a.id.localeCompare(b.id);
      })
      .slice(0, 10);
  }, [rivals, cloudRows, user, myDisplayName, myNetWorth, state.day, state.ownsApartment]);

  // Track previous ranks for smooth rank-delta badges (▲ / ▼)
  const prevRanksRef = useRef<Map<string, number>>(new Map());
  const rankDeltas = new Map<string, number>();
  topTen.forEach((entry, idx) => {
    const prevIdx = prevRanksRef.current.get(entry.id);
    rankDeltas.set(entry.id, prevIdx !== undefined ? prevIdx - idx : 0);
  });

  useEffect(() => {
    const nextMap = new Map<string, number>();
    topTen.forEach((entry, idx) => {
      nextMap.set(entry.id, idx);
    });
    prevRanksRef.current = nextMap;
  }, [topTen]);

  const myRankIndex = topTen.findIndex((entry) => entry.isMe);
  const { stats } = state;

  const badges: BadgeDefinition[] = [
    {
      id: 'first-envelope',
      title: 'İlk Kart',
      description: 'İlk kartını açtın',
      unlocked: stats.totalEnvelopesOpened >= 1,
      Icon: MailOpen,
      accentClass: 'bg-orange-100 text-orange-700 border-orange-300',
    },
    {
      id: 'bank-saver',
      title: 'Tasarrufçu',
      description: 'Bankada 10.000+ Gold biriktir',
      unlocked: state.bankBalance >= 10000,
      Icon: Landmark,
      accentClass: 'bg-sky-100 text-sky-700 border-sky-300',
    },
    {
      id: 'debt-free',
      title: 'Borçsuz Hayat',
      description: 'Borç ödeyerek borcunu sıfırla',
      unlocked: state.debts.length === 0 && stats.totalDebtPaid > 0,
      Icon: ShieldCheck,
      accentClass: 'bg-emerald-100 text-emerald-700 border-emerald-300',
    },
    {
      id: 'lucky-strike',
      title: 'Şans Avcısı',
      description: 'Tek karttan 5.000+ Gold kazan',
      unlocked: stats.biggestSingleReward >= 5000,
      Icon: Sparkles,
      accentClass: 'bg-amber-100 text-amber-700 border-amber-300',
    },
    {
      id: 'top-3',
      title: 'Podyum Yıldızı',
      description: 'İlk 10 sıralamasında ilk 3’e gir',
      unlocked: myRankIndex >= 0 && myRankIndex < 3,
      Icon: Medal,
      accentClass: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    },
    {
      id: 'survivor',
      title: 'İstikrarlı',
      description: '10. güne kadar ayakta kal',
      unlocked: state.day >= 10,
      Icon: Flame,
      accentClass: 'bg-rose-100 text-rose-700 border-rose-300',
    },
    {
      id: 'club-100k',
      title: '100K Kulübü',
      description: '100.000 Gold net servete ulaş',
      unlocked: myNetWorth >= 100000,
      Icon: Crown,
      accentClass: 'bg-purple-100 text-purple-700 border-purple-300',
    },
    {
      id: 'apartment-owner',
      title: '1+1 Ev Sahibi',
      description: 'Borçsuz 150.000 Gold ile ev kazan',
      unlocked: state.ownsApartment,
      Icon: Home,
      accentClass: 'bg-emerald-200 text-emerald-900 border-emerald-400',
    },
  ];

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-2">
      {/* Portrait-only compact tab switcher (< 640px) */}
      <div className="grid grid-cols-2 gap-1.5 sm:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('leaderboard')}
          className={`h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            mobileTab === 'leaderboard'
              ? 'hud-gold-cta text-[#3B1E08]'
              : 'bg-white/80 border border-amber-300/60 text-[#5C513D]'
          }`}
        >
          İlk 10 Sıralama
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('badges')}
          className={`h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            mobileTab === 'badges'
              ? 'hud-gold-cta text-[#3B1E08]'
              : 'bg-white/80 border border-amber-300/60 text-[#5C513D]'
          }`}
        >
          Rozetler ({unlockedBadgesCount}/{badges.length})
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1.22fr_1fr] gap-2 items-start">
        {/* Left: Compact Top 10 Wealth Leaderboard */}
        <div
          className={`${
            mobileTab === 'leaderboard' ? 'block' : 'hidden sm:block'
          } bg-white/95 border-2 border-amber-300/75 rounded-xl p-2 space-y-1 shadow-xs`}
        >
          <div className="flex items-center justify-between gap-2 pb-1 border-b border-amber-200/80">
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="w-5 h-5 rounded-md bg-amber-50 border border-amber-300/80 flex items-center justify-center shrink-0">
                <TrophyLaurelIcon className="w-4 h-4" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold font-display text-[#1E1B18] leading-tight truncate">
                En Zengin İlk 10 ({state.day}. Gün)
              </h3>
            </div>

            {user && (
              <button
                type="button"
                disabled={loadingLb}
                onClick={() => void loadCloudLeaderboard()}
                className="h-5 inline-flex items-center gap-1 px-2 rounded-md bg-[#FAF4E4] border border-[#E5DAC1] hover:bg-[#F2E7CC] text-[#1E1B18] font-bold text-[10px] transition-colors cursor-pointer disabled:opacity-60 shrink-0"
              >
                <RefreshCw className={`w-2.5 h-2.5 ${loadingLb ? 'animate-spin' : ''}`} />
                <span>Yenile</span>
              </button>
            )}
          </div>

          <div className="space-y-[2px]">
            {topTen.map((entry, index) => {
              const rankDelta = rankDeltas.get(entry.id) ?? 0;
              const isGain = entry.lastChange > 0;
              const isDrop = entry.lastChange < 0;

              return (
                <div
                  key={entry.id}
                  className={`px-2 py-[1.5px] rounded-md border flex items-center justify-between gap-1.5 text-[11px] leading-tight transition-colors duration-300 ${
                    entry.isMe
                      ? 'bg-emerald-100/85 border-emerald-400 shadow-xs'
                      : isGain
                      ? 'bg-emerald-50/95 border-emerald-300'
                      : isDrop
                      ? 'bg-rose-50/95 border-rose-300'
                      : 'bg-[#FAF4E4]/70 border-[#E5DAC1]'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-1.5">
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center font-mono-num font-bold text-[10px] shrink-0 ${
                        index === 0
                          ? 'bg-amber-400 text-[#1E1B18]'
                          : index === 1
                          ? 'bg-slate-200 text-[#1E1B18]'
                          : index === 2
                          ? 'bg-orange-200 text-orange-950'
                          : 'bg-white/90 border border-[#E5DAC1] text-[#5C513D]'
                      }`}
                    >
                      {index + 1}
                    </span>

                    <span className="font-bold text-[#1E1B18] truncate">
                      {entry.displayName}
                    </span>
                    {entry.isMe && (
                      <span className="px-1 py-[1px] rounded bg-emerald-600 text-white text-[9px] font-bold leading-none shrink-0">
                        Sen
                      </span>
                    )}
                    {entry.ownsApartment && (
                      <span
                        title="1+1 Ev Sahibi"
                        className="inline-flex items-center gap-0.5 px-1 py-[1px] rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold leading-none shrink-0"
                      >
                        <Home className="w-2.5 h-2.5" />
                      </span>
                    )}
                    {rankDelta !== 0 && (
                      <span
                        className={`inline-flex items-center gap-0.5 text-[9px] font-bold shrink-0 ${
                          rankDelta > 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {rankDelta > 0 ? (
                          <TrendingUp className="w-2.5 h-2.5" />
                        ) : (
                          <TrendingDown className="w-2.5 h-2.5" />
                        )}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {entry.lastChange !== 0 && (
                      <span
                        className={`hidden md:inline font-mono-num text-[9px] font-bold whitespace-nowrap ${
                          isGain ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {isGain ? '+' : ''}
                        {formatGold(entry.lastChange)}
                      </span>
                    )}
                    <span
                      className={`font-mono-num font-bold text-[11px] whitespace-nowrap ${
                        entry.netWorth >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {formatGold(entry.netWorth)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {myRankIndex === -1 && (
            <div className="bg-[#FAF4E4] border border-[#E5DAC1] rounded-lg px-2 py-1 flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#5C513D] truncate">
                Senin Sıran (İlk 10 Dışı)
              </span>
              <span className="font-mono-num font-bold text-[#1E1B18] whitespace-nowrap">
                {formatGold(myNetWorth)}
              </span>
            </div>
          )}
        </div>

        {/* Right: Compact Achievement Badges Section */}
        <div
          className={`${
            mobileTab === 'badges' ? 'block' : 'hidden sm:block'
          } bg-white/95 border-2 border-amber-300/75 rounded-xl p-2.5 space-y-1.5 shadow-xs`}
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-amber-200/80">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-lg bg-amber-50 border border-amber-300/80 flex items-center justify-center shrink-0">
                <GoldCrownIcon className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold font-display text-[#1E1B18] leading-tight">
                Rozetler
              </h3>
            </div>
            <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#FFF6DF] border border-amber-300 text-[#3B1E08] whitespace-nowrap shrink-0">
              {unlockedBadgesCount}/{badges.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {badges.map((badge) => {
              const Icon = badge.Icon;
              return (
                <div
                  key={badge.id}
                  className={`rounded-lg border px-2 py-1.5 flex items-center gap-1.5 transition-opacity ${
                    badge.unlocked
                      ? 'bg-white border-[#DFD2B4] shadow-xs'
                      : 'bg-[#FAF4E4]/70 border-[#E5DAC1] opacity-60'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${
                      badge.unlocked
                        ? badge.accentClass
                        : 'bg-[#EFE6D2] text-[#8A7D65] border-[#DFD2B4]'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-[#1E1B18] leading-tight truncate">
                      {badge.title}
                    </div>
                    <div className="text-[9px] text-[#5C513D] leading-tight truncate">
                      {badge.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

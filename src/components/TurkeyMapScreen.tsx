import { memo, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bus,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Coins,
  Crown,
  Gavel,
  Hammer,
  HardHat,
  Info,
  MapPin,
  Music,
  Pause,
  Plane,
  Play,
  Plus,
  Route,
  Search,
  Settings,
  ShieldCheck,
  Ship,
  ShoppingCart,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ENVELOPES_PER_DAY,
  GameState,
  MAX_ENERGY,
  MAX_GAME_DAY,
  TURKEY_BOT_HIRE_COST,
  TURKEY_BOT_UNLOCK_CITY_COUNT,
  TurkeyBotBudgetRatio,
  TurkeyBotStrategy,
  TurkeyInvestmentType,
  TurkeyTransportMode,
} from '../types/game';
import {
  formatCountdownMs,
  getRealtimeBankInterestPerSecond,
  getTotalDebt,
  getXpNeededForNextLevel,
} from '../engine/gameEngine';
import { getLevelTierInfo } from '../engine/levelTiers';
import {
  AIR_ROUTE_BONUS_PCT,
  CITY_LEVEL_THRESHOLDS,
  createEmptyInvestments,
  getCityEfficiencyMultiplier,
  getCityHourlyIncome,
  getCityInvestmentCount,
  getCityShockModifiers,
  getInvestmentBuildCost,
  getTurkeyBatchRouteSummary,
  getTurkeyBotBudgetSnapshot,
  getTurkeyPortfolioStats,
  ROAD_NEIGHBOR_BONUS_PCT,
  SEA_ROUTE_BONUS_PCT,
  TURKEY_CITIES,
  TURKEY_CITY_BY_ID,
  TURKEY_INVESTMENT_CATALOG,
  TurkeyBannerKind,
  TurkeyCityMeta,
  TurkeyLandmarkKind,
  TurkeyRouteBatchScope,
} from '../engine/turkeyEngine';
import { formatGold, roundCurrency } from '../utils/format';
import { soundFX } from '../utils/sound';
import {
  BlueBankIcon,
  CalendarBadgeIcon,
  CashStackIcon,
  RedWalletIcon,
  RedWarningIcon,
  ScrollReceiptIcon,
} from './GameIcons';
import playerAvatarFallback from '../assets/images/player_avatar_1796889936416.jpg';
import kayaPortraitImg from '../assets/images/turkey_assistant_kaya_1797000269645.jpg';
import bannerAnkaraImg from '../assets/images/city_banner_ankara_1796976930198.jpg';
import bannerIstanbulImg from '../assets/images/city_banner_istanbul_1796976931550.jpg';
import bannerIzmirImg from '../assets/images/city_banner_izmir_1796976930921.jpg';
import bannerAnatoliaImg from '../assets/images/city_banner_anatolia_1796976931490.jpg';
import bannerCoastImg from '../assets/images/city_banner_coast_1796976932525.jpg';

const BANNER_IMAGE_BY_KIND: Record<TurkeyBannerKind, string> = {
  ankara: bannerAnkaraImg,
  istanbul: bannerIstanbulImg,
  izmir: bannerIzmirImg,
  anatolia: bannerAnatoliaImg,
  coast: bannerCoastImg,
};

function TurkeyHeaderActions({ onOpenSettings }: { onOpenSettings: () => void }) {
  const [musicActive, setMusicActive] = useState(
    () => soundFX.isMusicEnabled() && !soundFX.isMuted()
  );

  useEffect(() => {
    return soundFX.subscribe(() => {
      setMusicActive(soundFX.isMusicEnabled() && !soundFX.isMuted());
    });
  }, []);

  const handleToggleMusic = () => {
    const next = !soundFX.isMusicEnabled();
    if (soundFX.isMuted() && next) {
      soundFX.setMuted(false);
    }
    soundFX.setMusicEnabled(next);
    if (next) {
      soundFX.ensureMusicStarted();
      soundFX.playClick();
    }
  };

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={handleToggleMusic}
        aria-label={musicActive ? 'Arka Plan Müziğini Kapat' : 'Arka Plan Müziğini Aç'}
        title={musicActive ? 'Müzik Açık (Kapat)' : 'Müzik Kapalı (Aç)'}
        className={`relative hud-capsule w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
          musicActive ? 'text-amber-700' : 'text-slate-400'
        }`}
      >
        <Music className="w-4.5 h-4.5" strokeWidth={2.3} />
        {!musicActive && (
          <span className="pointer-events-none absolute w-5 h-0.5 bg-rose-500 rotate-45 rounded-full" />
        )}
      </button>

      <button
        type="button"
        onClick={() => {
          soundFX.playClick();
          onOpenSettings();
        }}
        aria-label="Oyun Ayarları"
        title="Ayarlar"
        className="hud-capsule w-10 h-10 rounded-full flex items-center justify-center text-[#334155] hover:rotate-45 transition-transform cursor-pointer shrink-0"
      >
        <Settings className="w-5 h-5" strokeWidth={2.2} />
      </button>
    </div>
  );
}

const REGION_NAMES: Record<string, string> = {
  marmara: 'Marmara',
  ege: 'Ege',
  akdeniz: 'Akdeniz',
  'ic-anadolu': 'İç Anadolu',
  karadeniz: 'Karadeniz',
  'dogu-anadolu': 'Doğu Anadolu',
  'guneydogu-anadolu': 'Güneydoğu Anadolu',
};

const TREE_PLACEMENTS: Array<{ cityId: string; dx: number; dy: number; scale: number }> = [
  { cityId: 'edirne', dx: -6, dy: 2, scale: 0.9 },
  { cityId: 'bursa', dx: 6, dy: 4, scale: 1.05 },
  { cityId: 'bolu', dx: 0, dy: -2, scale: 0.95 },
  { cityId: 'kastamonu', dx: -4, dy: -2, scale: 1.1 },
  { cityId: 'samsun', dx: 8, dy: 4, scale: 0.95 },
  { cityId: 'rize', dx: 4, dy: -2, scale: 1.05 },
  { cityId: 'artvin', dx: 2, dy: 4, scale: 0.85 },
  { cityId: 'erzurum', dx: -6, dy: 4, scale: 0.9 },
  { cityId: 'sivas', dx: 4, dy: -4, scale: 1.05 },
  { cityId: 'kayseri', dx: 2, dy: 4, scale: 0.9 },
  { cityId: 'konya', dx: -16, dy: 10, scale: 1.1 },
  { cityId: 'afyonkarahisar', dx: -4, dy: 2, scale: 0.95 },
  { cityId: 'antalya', dx: -14, dy: 8, scale: 1.0 },
  { cityId: 'malatya', dx: 4, dy: 2, scale: 0.85 },
  { cityId: 'kars', dx: 6, dy: 4, scale: 0.9 },
  { cityId: 'mus', dx: -4, dy: 4, scale: 0.85 },
];

const SEA_WAVE_RIPPLES: Array<{ x: number; y: number; w: number }> = [
  { x: 64, y: 205, w: 34 },
  { x: 35, y: 315, w: 28 },
  { x: 24, y: 452, w: 38 },
  { x: 255, y: 558, w: 42 },
  { x: 425, y: 548, w: 36 },
  { x: 620, y: 555, w: 38 },
  { x: 405, y: 152, w: 40 },
  { x: 565, y: 146, w: 32 },
  { x: 865, y: 154, w: 34 },
];

function TurkishFlagBadge({ className = 'w-11 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 40"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="trFlagRed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="58" height="38" rx="6" fill="url(#trFlagRed)" stroke="#FCA5A5" strokeWidth="1.5" />
      <circle cx="23" cy="20" r="8.5" fill="#FFFFFF" />
      <circle cx="25.2" cy="20" r="6.8" fill="url(#trFlagRed)" />
      <path
        d="M36.5 16 L37.7 19.2 L41 19.2 L38.3 21.1 L39.3 24.2 L36.5 22.3 L33.7 24.2 L34.7 21.1 L32 19.2 L35.3 19.2 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function MiniFoliageCluster({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <ellipse cx="0" cy="4" rx="7" ry="2.6" fill="#0F172A" opacity="0.24" />
      <rect x="-1.5" y="-1" width="3" height="5" rx="1" fill="#78350F" />
      <circle cx="-3.5" cy="-4.5" r="4.5" fill="#15803D" stroke="#0E4A25" strokeWidth="0.7" />
      <circle cx="3.5" cy="-4.5" r="4.5" fill="#16A34A" stroke="#0E4A25" strokeWidth="0.7" />
      <circle cx="0" cy="-7.5" r="5.5" fill="#22C55E" stroke="#14532D" strokeWidth="0.7" />
      <circle cx="-1.5" cy="-9" r="2.8" fill="#A3E635" opacity="0.85" />
    </g>
  );
}

function CityLandmarkIllustration({ kind }: { kind: TurkeyLandmarkKind }) {
  if (kind === 'anitkabir') {
    return (
      <g transform="translate(-30, -38)">
        {/* Ground shadow */}
        <ellipse cx="30" cy="34" rx="25" ry="5" fill="#78350F" opacity="0.28" />
        {/* Stepped stone plinth */}
        <rect x="6" y="29" width="48" height="4" rx="1" fill="#C79E59" stroke="#6B3F14" strokeWidth="1" />
        <rect x="9" y="25" width="42" height="4" rx="1" fill="#DFBE7E" stroke="#6B3F14" strokeWidth="1" />
        {/* Main sandstone hall */}
        <rect x="11" y="9" width="38" height="16" rx="1" fill="#F5D793" stroke="#6B3F14" strokeWidth="1.1" />
        {/* Inner shadow recesses between columns */}
        <rect x="13.5" y="10.5" width="33" height="14" fill="#925E24" opacity="0.55" />
        {/* 8 Classical Pillars */}
        {[14, 18.5, 23, 27.5, 32, 36.5, 41, 45.5].map((x) => (
          <rect
            key={x}
            x={x - 1.3}
            y="10"
            width="2.6"
            height="15"
            rx="0.4"
            fill="#FDE6A4"
            stroke="#78350F"
            strokeWidth="0.7"
          />
        ))}
        {/* Roof cornice */}
        <rect x="9" y="5.5" width="42" height="4.2" rx="1" fill="#E8B95B" stroke="#6B3F14" strokeWidth="1.1" />
        <line x1="11" y1="7" x2="49" y2="7" stroke="#FEF3C7" strokeWidth="1" opacity="0.8" />
      </g>
    );
  }
  if (kind === 'kiz_kulesi') {
    return (
      <g transform="translate(-28, -44)">
        {/* Turquoise sea island rim */}
        <ellipse cx="28" cy="37" rx="22" ry="6.5" fill="#22D3EE" stroke="#0284C7" strokeWidth="1" opacity="0.85" />
        <ellipse cx="28" cy="35" rx="17" ry="4.5" fill="#E6CFA8" stroke="#854D0E" strokeWidth="1" />
        {/* Side trees */}
        <MiniFoliageCluster x={11} y={31} s={0.78} />
        <MiniFoliageCluster x={45} y={31} s={0.78} />
        {/* Lower stone bastion */}
        <rect x="15" y="23" width="26" height="12" rx="1.5" fill="#F5E6C8" stroke="#6B3F14" strokeWidth="1.1" />
        <rect x="15" y="21" width="26" height="3" rx="0.8" fill="#D9B88C" stroke="#6B3F14" strokeWidth="0.9" />
        {/* Arched doorway & windows */}
        <path d="M25.5 35 V28.5 A2.5 2.5 0 0 1 30.5 28.5 V35 Z" fill="#6B3F14" />
        <rect x="18.5" y="26.5" width="3" height="4" rx="1" fill="#475569" />
        <rect x="34.5" y="26.5" width="3" height="4" rx="1" fill="#475569" />
        {/* Upper tower */}
        <rect x="21.5" y="10" width="13" height="12" fill="#FFFBEB" stroke="#6B3F14" strokeWidth="1.1" />
        <rect x="26.2" y="13" width="3.6" height="5" rx="1.5" fill="#334155" />
        {/* Conical red dome & spire */}
        <polygon points="19.5,10 28,2 36.5,10" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1" />
        <line x1="28" y1="2" x2="28" y2="-3.5" stroke="#78350F" strokeWidth="1.3" />
        <circle cx="28" cy="-3.5" r="1.3" fill="#FACC15" />
      </g>
    );
  }
  if (kind === 'saat_kulesi') {
    return (
      <g transform="translate(-26, -48)">
        <ellipse cx="26" cy="42" rx="19" ry="5" fill="#1E293B" opacity="0.22" />
        <MiniFoliageCluster x={10} y={37} s={0.85} />
        <MiniFoliageCluster x={42} y={37} s={0.85} />
        {/* Octagonal stepped stone base */}
        <rect x="16" y="34" width="20" height="7" rx="1.5" fill="#E7D3AE" stroke="#6B3F14" strokeWidth="1.1" />
        <rect x="18.5" y="28" width="15" height="6" rx="1" fill="#F5E5C4" stroke="#6B3F14" strokeWidth="1" />
        {/* Main ornate shaft */}
        <rect x="20.5" y="12" width="11" height="16" fill="#F9E3A6" stroke="#6B3F14" strokeWidth="1.1" />
        <rect x="19" y="10" width="14" height="3" rx="0.8" fill="#D9B26F" stroke="#6B3F14" strokeWidth="0.9" />
        {/* Clock face */}
        <circle cx="26" cy="17.5" r="3.6" fill="#FFFFFF" stroke="#6B3F14" strokeWidth="1" />
        <line x1="26" y1="17.5" x2="26" y2="15.3" stroke="#1E293B" strokeWidth="0.9" />
        <line x1="26" y1="17.5" x2="28" y2="17.5" stroke="#1E293B" strokeWidth="0.9" />
        {/* Upper belfry & teal-copper spire */}
        <rect x="22" y="5.5" width="8" height="5" fill="#FFFBEB" stroke="#6B3F14" strokeWidth="0.9" />
        <polygon points="20.5,5.5 26,-1.5 31.5,5.5" fill="#0F766E" stroke="#134E4A" strokeWidth="1" />
        <line x1="26" y1="-1.5" x2="26" y2="-5" stroke="#78350F" strokeWidth="1.1" />
      </g>
    );
  }
  if (kind === 'bodrum') {
    return (
      <g transform="translate(-30, -36)">
        {/* Aegean bay shimmer */}
        <ellipse cx="30" cy="30" rx="25" ry="6.5" fill="#38BDF8" stroke="#0284C7" strokeWidth="1" opacity="0.85" />
        <ellipse cx="30" cy="27" rx="22" ry="5" fill="#F3E5AB" opacity="0.9" />
        <MiniFoliageCluster x={10} y={24} s={0.8} />
        <MiniFoliageCluster x={50} y={24} s={0.8} />
        {/* Whitewashed Bodrum villas */}
        <rect x="12" y="14" width="15" height="13" rx="1.5" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1" />
        <rect x="27" y="10" width="18" height="17" rx="1.5" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="1" />
        {/* Terracotta & Aegean blue roofs */}
        <polygon points="10.5,14 19.5,8 28.5,14" fill="#EA580C" stroke="#7C2D12" strokeWidth="0.9" />
        <polygon points="25.5,10 36,3.5 46.5,10" fill="#0284C7" stroke="#0C4A6E" strokeWidth="0.9" />
        {/* Blue windows & arched door */}
        <rect x="15" y="17" width="3.5" height="4" rx="0.5" fill="#0EA5E9" />
        <rect x="21" y="17" width="3.5" height="4" rx="0.5" fill="#0EA5E9" />
        <rect x="30" y="13.5" width="4" height="4.5" rx="0.5" fill="#0EA5E9" />
        <rect x="38" y="13.5" width="4" height="4.5" rx="0.5" fill="#0EA5E9" />
        <path d="M33.5 27 V21.5 A2.5 2.5 0 0 1 38.5 21.5 V27 Z" fill="#1D4ED8" />
      </g>
    );
  }
  if (kind === 'camii') {
    return (
      <g transform="translate(-32, -44)">
        <ellipse cx="32" cy="38" rx="26" ry="5.5" fill="#1E293B" opacity="0.22" />
        <MiniFoliageCluster x={8} y={34} s={0.75} />
        <MiniFoliageCluster x={56} y={34} s={0.75} />
        {/* Left & Right Tall Minarets */}
        <rect x="11" y="7" width="4" height="29" rx="1" fill="#F8FAFC" stroke="#475569" strokeWidth="0.9" />
        <rect x="10" y="14" width="6" height="2" rx="0.5" fill="#CBD5E1" stroke="#475569" strokeWidth="0.6" />
        <polygon points="10.5,7 13,-1 15.5,7" fill="#0284C7" stroke="#0C4A6E" strokeWidth="0.8" />
        <rect x="49" y="7" width="4" height="29" rx="1" fill="#F8FAFC" stroke="#475569" strokeWidth="0.9" />
        <rect x="48" y="14" width="6" height="2" rx="0.5" fill="#CBD5E1" stroke="#475569" strokeWidth="0.6" />
        <polygon points="48.5,7 51,-1 53.5,7" fill="#0284C7" stroke="#0C4A6E" strokeWidth="0.8" />
        {/* Grand Limestone Prayer Hall */}
        <rect x="16" y="21" width="32" height="15" rx="1.5" fill="#FFFBEB" stroke="#6B3F14" strokeWidth="1.1" />
        {/* Side half-domes */}
        <path d="M17 21 A6 6 0 0 1 28 21 Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="0.9" />
        <path d="M36 21 A6 6 0 0 1 47 21 Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="0.9" />
        {/* Central sky-blue dome */}
        <path d="M22 21 A10 11 0 0 1 42 21 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1" />
        <line x1="32" y1="10" x2="32" y2="6" stroke="#F59E0B" strokeWidth="1.2" />
        <circle cx="32" cy="5.5" r="1.4" fill="#FACC15" />
        {/* Arched entrance */}
        <path d="M29 36 V28 A3 3 0 0 1 35 28 V36 Z" fill="#334155" />
      </g>
    );
  }
  if (kind === 'kale') {
    return (
      <g transform="translate(-29, -40)">
        <ellipse cx="29" cy="34" rx="22" ry="5" fill="#1E293B" opacity="0.24" />
        <MiniFoliageCluster x={10} y={30} s={0.8} />
        <MiniFoliageCluster x={48} y={30} s={0.8} />
        {/* Castle walls */}
        <rect x="12" y="18" width="34" height="15" rx="1.5" fill="#E5C89E" stroke="#6B3F14" strokeWidth="1.1" />
        {/* Side bastion turrets */}
        <rect x="10" y="13" width="9" height="20" rx="1" fill="#D4AF7A" stroke="#6B3F14" strokeWidth="1" />
        <rect x="39" y="13" width="9" height="20" rx="1" fill="#D4AF7A" stroke="#6B3F14" strokeWidth="1" />
        {/* Central watchtower */}
        <rect x="23" y="6" width="12" height="14" rx="1" fill="#F3DCB8" stroke="#6B3F14" strokeWidth="1" />
        <polygon points="21.5,6 29,-1 36.5,6" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="0.9" />
        {/* Turkish Flag */}
        <line x1="29" y1="-1" x2="29" y2="-9" stroke="#78350F" strokeWidth="1.3" />
        <rect x="29" y="-9" width="10" height="6" rx="0.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.6" />
        <circle cx="32.5" cy="-6" r="1.3" fill="#FFFFFF" />
        {/* Arched gate */}
        <path d="M25.5 33 V24 A3.5 3.5 0 0 1 32.5 24 V33 Z" fill="#5C340D" />
      </g>
    );
  }
  if (kind === 'surlar') {
    return (
      <g transform="translate(-28, -38)">
        <ellipse cx="28" cy="33" rx="24" ry="5" fill="#78350F" opacity="0.25" />
        {/* Historic stone fortress wall */}
        <rect x="8" y="15" width="40" height="16" rx="1.5" fill="#CFA670" stroke="#6B3F14" strokeWidth="1.1" />
        {/* Battlements */}
        {[10, 18, 26, 34, 42].map((bx) => (
          <rect key={bx} x={bx} y="12" width="4.5" height="3.5" fill="#E3BE8B" stroke="#6B3F14" strokeWidth="0.8" />
        ))}
        {/* Flanking towers */}
        <rect x="6" y="10" width="9" height="21" rx="1" fill="#DFBA86" stroke="#6B3F14" strokeWidth="1.1" />
        <rect x="41" y="10" width="9" height="21" rx="1" fill="#DFBA86" stroke="#6B3F14" strokeWidth="1.1" />
        {/* Arched Gate */}
        <path d="M23.5 31 V22.5 A4.5 4.5 0 0 1 32.5 22.5 V31 Z" fill="#4A2508" />
        {/* Waving Turkish Flag */}
        <line x1="45.5" y1="10" x2="45.5" y2="1" stroke="#78350F" strokeWidth="1.3" />
        <rect x="45.5" y="1" width="10" height="6" rx="0.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.6" />
        <circle cx="49" cy="4" r="1.2" fill="#FFFFFF" />
      </g>
    );
  }
  return (
    <g transform="translate(-30, -38)">
      {/* Turquoise Lake Van water splash */}
      <ellipse cx="30" cy="31" rx="25" ry="7" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1" opacity="0.9" />
      <path d="M12 31 Q22 28 32 31 T48 30" fill="none" stroke="#BAE6FD" strokeWidth="1.2" strokeLinecap="round" />
      {/* Snow-capped Süphan Mountain */}
      <polygon points="10,27 28,2 46,27" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.1" />
      <polygon points="21,12 28,2 35,12 31,15 28,12.5 25,15" fill="#FFFFFF" />
      {/* Warm sandstone Van Castle foreground */}
      <rect x="13" y="19" width="32" height="10" rx="1.5" fill="#D9AE76" stroke="#6B3F14" strokeWidth="1" />
      <rect x="11" y="16" width="7" height="13" rx="1" fill="#E7C291" stroke="#6B3F14" strokeWidth="0.9" />
      <rect x="39" y="16" width="7" height="13" rx="1" fill="#E7C291" stroke="#6B3F14" strokeWidth="0.9" />
      <path d="M26.5 29 V23 A2.5 2.5 0 0 1 31.5 23 V29 Z" fill="#5C340D" />
    </g>
  );
}

const TurkeyMapStaticTerrainAndCoast = memo(function TurkeyMapStaticTerrainAndCoast() {
  return (
    <>
      <defs>
        <linearGradient id="trCityOwned" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#8BE62B" />
          <stop offset="50%" stopColor="#65C814" />
          <stop offset="100%" stopColor="#47A109" />
        </linearGradient>
        <linearGradient id="trCityAffordable" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#FFE24D" />
          <stop offset="52%" stopColor="#FBC01C" />
          <stop offset="100%" stopColor="#E5940C" />
        </linearGradient>
        <linearGradient id="trCityLocked" x1="0.1" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#B5AAA2" />
          <stop offset="52%" stopColor="#A1968E" />
          <stop offset="100%" stopColor="#8C8179" />
        </linearGradient>
        <linearGradient id="trCitySelected" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="trPillDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#303C4E" />
          <stop offset="100%" stopColor="#1C2534" />
        </linearGradient>
        <radialGradient id="trOrbGold" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFF8B0" />
          <stop offset="48%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#C27803" />
        </radialGradient>
        <radialGradient id="trOrbSlate" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </radialGradient>
      </defs>

      {/* Shallow Turquoise Coastal Halo + Sea Foam Ripples */}
      <g className="pointer-events-none">
        <g opacity="0.34">
          {TURKEY_CITIES.map((city) => (
            <path
              key={`coast-glow-${city.id}`}
              d={city.path}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="22"
              strokeLinejoin="round"
            />
          ))}
        </g>
        <g opacity="0.42">
          {TURKEY_CITIES.map((city) => (
            <path
              key={`coast-foam-${city.id}`}
              d={city.path}
              fill="none"
              stroke="#BAE6FD"
              strokeWidth="10"
              strokeLinejoin="round"
            />
          ))}
        </g>
        <g opacity="0.52">
          {SEA_WAVE_RIPPLES.map((wave, idx) => (
            <path
              key={`wave-${idx}`}
              d={`M ${wave.x} ${wave.y} Q ${wave.x + wave.w * 0.25} ${wave.y - 3.5} ${wave.x + wave.w * 0.5} ${wave.y} T ${wave.x + wave.w} ${wave.y}`}
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          ))}
        </g>
      </g>

      {/* Sculpted 3D Sandstone Coastline Relief Shelf (Static Lower Layers) */}
      <g className="pointer-events-none">
        <g transform="translate(0, 12)" opacity="0.4">
          {TURKEY_CITIES.map((city) => (
            <path
              key={`sea-shadow-${city.id}`}
              d={city.path}
              fill="#063B70"
              stroke="#063B70"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          ))}
        </g>
        <g transform="translate(0, 8.5)">
          {TURKEY_CITIES.map((city) => (
            <path
              key={`cliff-deep-${city.id}`}
              d={city.path}
              fill="#8B673D"
              stroke="#6E4F2C"
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
          ))}
        </g>
        <g transform="translate(0, 5)">
          {TURKEY_CITIES.map((city) => (
            <path
              key={`cliff-low-${city.id}`}
              d={city.path}
              fill="#BE945E"
              stroke="#9E7746"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          ))}
        </g>
      </g>
    </>
  );
});

const TurkeyMapStaticTrees = memo(function TurkeyMapStaticTrees() {
  return (
    <g className="pointer-events-none">
      {TREE_PLACEMENTS.map((tp) => {
        const meta = TURKEY_CITY_BY_ID[tp.cityId];
        if (!meta) return null;
        return (
          <MiniFoliageCluster
            key={`tree-${tp.cityId}`}
            x={meta.centroid.x + tp.dx}
            y={meta.centroid.y + tp.dy}
            s={tp.scale}
          />
        );
      })}
    </g>
  );
});

export interface TurkeyMapScreenProps {
  state: GameState;
  energy: number;
  nextEnergyRefillMs: number;
  unlimited?: boolean;
  unlimitedEnergy?: boolean;
  avatarSrc?: string;
  onBackToTable: () => void;
  onOpenAuctionArena: () => void;
  onOpenBank: () => void;
  onOpenDebts: () => void;
  onOpenExpenses: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onBuyCity: (cityId: string) => void;
  onBuildInvestment: (cityId: string, type: TurkeyInvestmentType) => void;
  onBuildRoad: (fromCityId: string, toCityId: string, mode?: TurkeyTransportMode) => void;
  onBuildBatchRoutes: (
    fromCityId: string,
    mode: TurkeyTransportMode,
    scope: TurkeyRouteBatchScope
  ) => void;
  onCollectIncome: (cityId?: string) => void;
  onAcknowledgeBotUnlock: () => void;
  onHireBot: () => void;
  onToggleBot: () => void;
  onUpdateBotConfig: (patch: { budgetRatio?: TurkeyBotBudgetRatio; strategy?: TurkeyBotStrategy }) => void;
  onRunBotNow: () => void;
}

export function TurkeyMapScreen({
  state,
  energy,
  nextEnergyRefillMs,
  unlimited = false,
  unlimitedEnergy,
  avatarSrc,
  onBackToTable,
  onOpenAuctionArena,
  onOpenBank,
  onOpenDebts,
  onOpenExpenses,
  onOpenSettings,
  onOpenProfile,
  onBuyCity,
  onBuildInvestment,
  onBuildBatchRoutes,
  onCollectIncome,
  onAcknowledgeBotUnlock,
  onHireBot,
  onToggleBot,
}: TurkeyMapScreenProps) {
  const energyUnlimited = unlimitedEnergy ?? unlimited;
  const turkey = state.turkey;
  const ownedCities = turkey?.cities ?? {};

  const [selectedCityId, setSelectedCityId] = useState<string>('ankara');
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);
  const [transportTab, setTransportTab] = useState<'urban' | TurkeyTransportMode>('urban');
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);
  const [showBuildOverviewModal, setShowBuildOverviewModal] = useState(false);
  const [overviewFilter, setOverviewFilter] = useState<'all' | 'owned' | 'affordable'>('all');
  const [overviewSearch, setOverviewSearch] = useState('');
  const [mapZoom, setMapZoom] = useState<1 | 1.45 | 1.9>(1);
  const [imgError, setImgError] = useState(false);
  const [kayaImgError, setKayaImgError] = useState(false);
  const [showShockModal, setShowShockModal] = useState(false);
  const [showBotModal, setShowBotModal] = useState(false);

  const liquidBalance = roundCurrency(state.cash + state.bankBalance);
  const portfolio = useMemo(() => getTurkeyPortfolioStats(turkey), [turkey]);
  const bot = turkey?.assistantBot ?? null;
  const botUnlocked = Boolean(bot?.unlocked || portfolio.ownedCount >= TURKEY_BOT_UNLOCK_CITY_COUNT);
  const botBudgetSnapshot = useMemo(
    () => getTurkeyBotBudgetSnapshot(liquidBalance, turkey, state.day),
    [liquidBalance, turkey, state.day]
  );
  const activeShock =
    turkey?.activeShock && state.day <= turkey.activeShock.endDay ? turkey.activeShock : null;
  const shockRemainingDays = activeShock ? Math.max(1, activeShock.endDay - state.day + 1) : 0;

  const playerLevel = state.level ?? 1;
  const tierInfo = getLevelTierInfo(playerLevel);
  const playerXp = state.xp ?? 0;
  const xpNeeded = getXpNeededForNextLevel(playerLevel);
  const xpPercent = Math.min(100, Math.round((playerXp / xpNeeded) * 100));
  const totalDebt = getTotalDebt(state.debts);
  const realtimeBankPerSec = getRealtimeBankInterestPerSecond(state.bankBalance);

  const selectedCityMeta: TurkeyCityMeta =
    TURKEY_CITY_BY_ID[selectedCityId] ?? TURKEY_CITY_BY_ID.ankara ?? TURKEY_CITIES[0];
  const selectedOwned = ownedCities[selectedCityMeta.id] ?? null;
  const shockModsByCityId = useMemo(() => {
    const map: Record<string, ReturnType<typeof getCityShockModifiers>> = {};
    for (const city of TURKEY_CITIES) {
      map[city.id] = getCityShockModifiers(activeShock, city);
    }
    return map;
  }, [activeShock]);

  const selectedShockMod = shockModsByCityId[selectedCityMeta.id] ?? getCityShockModifiers(activeShock, selectedCityMeta);
  const selectedHourlyIncome =
    turkey && selectedOwned
      ? getCityHourlyIncome(turkey, selectedCityMeta, selectedOwned)
      : 0;
  const selectedEff =
    turkey && selectedOwned
      ? getCityEfficiencyMultiplier(turkey, selectedOwned)
      : { multiplier: 1, bonusPct: 0, connectedRoads: 0 };

  const hoveredCityMeta = hoveredCityId ? TURKEY_CITY_BY_ID[hoveredCityId] ?? null : null;
  const hoveredShockMod = hoveredCityMeta ? shockModsByCityId[hoveredCityMeta.id] ?? null : null;

  // Keep Turkey's stone-taupe + bright lime-green + warm amber-gold balance intact even with high bankrolls
  const highlightedAffordableIds = useMemo(() => {
    const highlighted = new Set<string>();
    const ownedIds = Object.keys(ownedCities);
    if (ownedIds.length === 0) {
      // Initial spotlight cities matching the map art (prioritize Ankara & Diyarbakir if affordable, plus up to 3 featured)
      const priorityOrder = ['ankara', 'diyarbakir', 'izmir', 'mugla', 'adana', 'trabzon', 'van', 'istanbul'];
      for (const cid of priorityOrder) {
        const meta = TURKEY_CITY_BY_ID[cid];
        if (meta && liquidBalance >= meta.purchasePrice) {
          highlighted.add(cid);
          if (highlighted.size >= 3) break;
        }
      }
    } else {
      // Highlight affordable neighboring expansion targets + up to 2 featured affordable cities
      const neighborSet = new Set<string>();
      for (const oid of ownedIds) {
        const meta = TURKEY_CITY_BY_ID[oid];
        if (!meta) continue;
        for (const nid of meta.neighbors) {
          if (!ownedCities[nid]) neighborSet.add(nid);
        }
      }
      const affordableNeighbors = Array.from(neighborSet)
        .map((id) => TURKEY_CITY_BY_ID[id])
        .filter((c): c is TurkeyCityMeta => Boolean(c) && liquidBalance >= c.purchasePrice)
        .sort((a, b) => a.purchasePrice - b.purchasePrice)
        .slice(0, 4);
      for (const n of affordableNeighbors) highlighted.add(n.id);

      for (const cid of ['ankara', 'diyarbakir', 'izmir', 'istanbul']) {
        const meta = TURKEY_CITY_BY_ID[cid];
        if (meta && !ownedCities[cid] && liquidBalance >= meta.purchasePrice && highlighted.size < 5) {
          highlighted.add(cid);
        }
      }
    }
    return highlighted;
  }, [liquidBalance, ownedCities]);

  const mapViewBox = useMemo(() => {
    if (mapZoom === 1) return '-12 118 1075 495';
    const baseW = 1075 / mapZoom;
    const baseH = 495 / mapZoom;
    const cx = Math.max(120, Math.min(920, selectedCityMeta.centroid.x));
    const cy = Math.max(200, Math.min(520, selectedCityMeta.centroid.y));
    const vx = Math.max(-12, Math.min(1063 - baseW, cx - baseW / 2));
    const vy = Math.max(118, Math.min(613 - baseH, cy - baseH / 2));
    return `${vx.toFixed(1)} ${vy.toFixed(1)} ${baseW.toFixed(1)} ${baseH.toFixed(1)}`;
  }, [mapZoom, selectedCityMeta.centroid.x, selectedCityMeta.centroid.y]);

  const batchRouteSummaries = useMemo(
    () => ({
      highway: {
        neighbors: getTurkeyBatchRouteSummary(turkey, selectedCityMeta.id, 'highway', 'neighbors'),
        all: getTurkeyBatchRouteSummary(turkey, selectedCityMeta.id, 'highway', 'all'),
      },
      air: {
        neighbors: getTurkeyBatchRouteSummary(turkey, selectedCityMeta.id, 'air', 'neighbors'),
        all: getTurkeyBatchRouteSummary(turkey, selectedCityMeta.id, 'air', 'all'),
      },
      sea: {
        neighbors: getTurkeyBatchRouteSummary(turkey, selectedCityMeta.id, 'sea', 'neighbors'),
        all: getTurkeyBatchRouteSummary(turkey, selectedCityMeta.id, 'sea', 'all'),
      },
    }),
    [turkey, selectedCityMeta.id]
  );

  const filteredOverviewCities = useMemo(() => {
    const q = overviewSearch.trim().toLocaleLowerCase('tr-TR');
    return TURKEY_CITIES.filter((c) => {
      const isOwned = Boolean(ownedCities[c.id]);
      const isAffordable = !isOwned && liquidBalance >= c.purchasePrice;
      if (overviewFilter === 'owned' && !isOwned) return false;
      if (overviewFilter === 'affordable' && !isAffordable) return false;
      if (q && !c.name.toLocaleLowerCase('tr-TR').includes(q) && String(c.plateNumber) !== q) {
        return false;
      }
      return true;
    });
  }, [liquidBalance, overviewFilter, overviewSearch, ownedCities]);

  const MAX_CITY_INVESTMENTS_TOTAL = useMemo(
    () => TURKEY_INVESTMENT_CATALOG.reduce((sum, item) => sum + item.maxPerCity, 0),
    []
  );

  const orderedOwnedCities = useMemo(
    () =>
      TURKEY_CITIES.filter((c) => Boolean(ownedCities[c.id])).sort(
        (a, b) => a.plateNumber - b.plateNumber
      ),
    [ownedCities]
  );

  const orderedAllCities = useMemo(() => {
    const ownedSet = new Set(orderedOwnedCities.map((c) => c.id));
    const affordableUnowned = TURKEY_CITIES.filter(
      (c) => !ownedSet.has(c.id) && liquidBalance >= c.purchasePrice
    ).sort((a, b) => a.purchasePrice - b.purchasePrice || a.plateNumber - b.plateNumber);
    const lockedUnowned = TURKEY_CITIES.filter(
      (c) => !ownedSet.has(c.id) && liquidBalance < c.purchasePrice
    ).sort((a, b) => a.purchasePrice - b.purchasePrice || a.plateNumber - b.plateNumber);
    return [...orderedOwnedCities, ...affordableUnowned, ...lockedUnowned];
  }, [liquidBalance, orderedOwnedCities]);

  const activeStepList = selectedOwned ? orderedOwnedCities : orderedAllCities;
  const currentStepIndex = activeStepList.findIndex((c) => c.id === selectedCityMeta.id);

  const handleSelectCity = (cityId: string) => {
    soundFX.playClick();
    setSelectedCityId(cityId);
    setImgError(false);
    setTransportTab('urban');
    setIsCityModalOpen(true);
  };

  const handleOpenOrderedBuildCity = () => {
    const nextIncompleteOwned = orderedOwnedCities.find((city) => {
      const owned = ownedCities[city.id];
      return owned ? getCityInvestmentCount(owned) < MAX_CITY_INVESTMENTS_TOTAL : false;
    });
    const targetCity =
      nextIncompleteOwned ?? orderedOwnedCities[0] ?? orderedAllCities[0] ?? TURKEY_CITIES[0];
    if (!targetCity) return;
    handleSelectCity(targetCity.id);
  };

  const handleStepOrderedCity = (delta: -1 | 1) => {
    if (activeStepList.length <= 1) return;
    const baseIdx = currentStepIndex >= 0 ? currentStepIndex : 0;
    const nextIdx = (baseIdx + delta + activeStepList.length) % activeStepList.length;
    const targetCity = activeStepList[nextIdx];
    if (!targetCity) return;
    handleSelectCity(targetCity.id);
  };

  const prevLevelThreshold =
    selectedOwned && selectedOwned.level >= 1
      ? CITY_LEVEL_THRESHOLDS[selectedOwned.level - 1] ?? 0
      : 0;
  const nextLevelThreshold =
    selectedOwned && selectedOwned.level < 5
      ? CITY_LEVEL_THRESHOLDS[selectedOwned.level] ?? null
      : null;
  const levelProgressPct =
    selectedOwned && nextLevelThreshold
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((selectedOwned.devPoints - prevLevelThreshold) /
                Math.max(1, nextLevelThreshold - prevLevelThreshold)) *
                100
            )
          )
        )
      : 100;

  const canAffordSelectedCity = !selectedOwned && liquidBalance >= selectedCityMeta.purchasePrice;
  const bannerImgSrc = BANNER_IMAGE_BY_KIND[selectedCityMeta.bannerKind] ?? bannerAnatoliaImg;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-1 relative">
      {/* 1. TOP HUD BAR (Clean non-overlapping spacing across 940px–1220px stage) */}
      <header className="flex items-center justify-between gap-1.5 shrink-0 h-[54px] relative z-30">
        {/* Top-Left Player Profile + XP */}
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onOpenProfile();
          }}
          className="group relative flex items-center gap-1.5 pr-2.5 pl-1 py-0.5 rounded-full bg-gradient-to-r from-[#1E3A5F]/95 to-[#0F2442]/85 border-2 border-amber-300 shadow-lg hover:brightness-105 transition-all cursor-pointer shrink-0"
        >
          <div className="relative shrink-0">
            <img
              src={avatarSrc || playerAvatarFallback}
              alt={state.playerName || 'Oyuncu'}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full border-2 border-amber-300 object-cover shadow"
            />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 border border-amber-100 flex items-center justify-center shadow">
              <Crown className="w-2.5 h-2.5 text-[#78350F]" />
            </span>
          </div>

          <div className="text-left w-[94px]">
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-bold text-white leading-tight truncate">
                {state.playerName || 'Oyuncu'}
              </span>
              <Cloud className="w-2.5 h-2.5 text-emerald-300 shrink-0" />
            </div>
            <div className="flex items-center gap-1 text-[9px] font-bold text-amber-300 leading-tight">
              <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300 shrink-0" />
              <span className="truncate">
                Sv. {playerLevel} · {tierInfo.title}
              </span>
            </div>
            <div className="relative mt-0.5 w-full h-2.5 rounded-full bg-[#091526] border border-amber-300/60 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-300"
                style={{ width: `${xpPercent}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[8px] font-mono-num font-bold text-white drop-shadow">
                {playerXp} / {xpNeeded}
              </span>
            </div>
          </div>
        </button>

        {/* Center 5 Capsules */}
        <div className="flex items-center gap-1 flex-1 justify-center min-w-0">
          {/* Nakit */}
          <div className="hud-capsule rounded-full px-2 py-1 flex items-center gap-1 shrink-0">
            <CashStackIcon className="w-5 h-5 shrink-0" />
            <div className="leading-tight">
              <div className="text-[11px] font-bold font-mono-num text-[#1E1B18] whitespace-nowrap">
                {formatGold(state.cash)}
              </div>
              <div className="text-[8.5px] font-bold text-[#6E624C]">Nakit</div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onOpenBank();
              }}
              title="Bankaya Yatır / Çek"
              className="w-4 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-600 border border-emerald-200 text-white flex items-center justify-center shadow hover:brightness-110 cursor-pointer shrink-0"
            >
              <Plus className="w-2.5 h-2.5" strokeWidth={3} />
            </button>
          </div>

          {/* Banka */}
          <div className="hud-capsule rounded-full px-2 py-1 flex items-center gap-1 shrink-0">
            <BlueBankIcon className="w-5 h-5 shrink-0" />
            <div className="leading-tight">
              <div className="text-[11px] font-bold font-mono-num text-[#1E1B18] whitespace-nowrap">
                {formatGold(state.bankBalance, true)}
              </div>
              <div className="text-[8.5px] font-bold font-mono-num text-emerald-700 whitespace-nowrap">
                {realtimeBankPerSec >= 0.01
                  ? `Banka · +${realtimeBankPerSec.toFixed(2).replace('.', ',')}/sn`
                  : realtimeBankPerSec > 0
                  ? 'Banka · Canlı'
                  : 'Banka'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onOpenBank();
              }}
              title="Banka İşlemleri"
              className="w-4 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-600 border border-emerald-200 text-white flex items-center justify-center shadow hover:brightness-110 cursor-pointer shrink-0"
            >
              <Plus className="w-2.5 h-2.5" strokeWidth={3} />
            </button>
          </div>

          {/* Borç */}
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenDebts();
            }}
            className="hud-capsule rounded-full px-2 py-1 flex items-center gap-1 hover:brightness-105 cursor-pointer shrink-0"
          >
            <RedWarningIcon className="w-5 h-5 shrink-0" />
            <div className="leading-tight text-left">
              <div
                className={`text-[11px] font-bold font-mono-num whitespace-nowrap ${
                  totalDebt > 0 ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {formatGold(totalDebt)}
              </div>
              <div className="text-[8.5px] font-bold text-[#6E624C]">Borç</div>
            </div>
          </button>

          {/* Gün */}
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenExpenses();
            }}
            className="hud-capsule rounded-full px-2 py-1 flex items-center gap-1 hover:brightness-105 cursor-pointer shrink-0"
          >
            <CalendarBadgeIcon className="w-5 h-5 shrink-0" />
            <div className="leading-tight text-left">
              <div className="text-[11px] font-bold text-[#1E1B18] whitespace-nowrap">
                Gün: <span className="font-mono-num">{state.day}/{MAX_GAME_DAY}</span>
              </div>
              <div className="text-[8.5px] font-bold font-mono-num text-[#5C513D] whitespace-nowrap">
                {state.envelopesOpenedToday}/{ENVELOPES_PER_DAY} Kart
              </div>
            </div>
          </button>

          {/* Enerji */}
          <div
            className={`hud-capsule rounded-full px-2 py-1 flex items-center gap-1 shrink-0 ${
              !energyUnlimited && energy <= 0 ? 'ring-2 ring-rose-400' : ''
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                !energyUnlimited && energy <= 0
                  ? 'bg-rose-500 text-white'
                  : 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B1E08]'
              }`}
            >
              <Zap className="w-3 h-3 fill-current" />
            </div>
            <div className="leading-tight text-left">
              <div
                className={`text-[11px] font-bold font-mono-num whitespace-nowrap ${
                  energyUnlimited
                    ? 'text-emerald-700'
                    : energy <= 0
                    ? 'text-rose-600'
                    : 'text-[#1E1B18]'
                }`}
              >
                {energyUnlimited ? 'Sınırsız' : `${energy}/${MAX_ENERGY}`}
              </div>
              <div className="text-[8.5px] font-bold font-mono-num text-[#5C513D] whitespace-nowrap">
                {energyUnlimited
                  ? 'Limit Yok'
                  : energy >= MAX_ENERGY
                  ? 'Enerji Dolu'
                  : `+1: ${formatCountdownMs(nextEnergyRefillMs)}`}
              </div>
            </div>
          </div>
        </div>

        {/* Top-Right Music Toggle & Settings Gear */}
        <TurkeyHeaderActions onOpenSettings={onOpenSettings} />
      </header>

      {/* 2. MAIN FULL-WIDTH 3D MAP WORKSPACE */}
      <main className="relative flex-1 min-h-0 flex flex-col justify-between pt-0.5">
        {/* Top Overlay Row: Legend (Left) + Golden Banner (Center) + Quick Switch Buttons (Right) */}
        <div className="relative z-20 flex items-start justify-between gap-2 pointer-events-none">
          {/* Top-Left Legend Card */}
          <div className="pointer-events-auto hud-cream-panel rounded-2xl px-2.5 py-2 w-[156px] space-y-1 text-[10.5px] shrink-0">
            <div className="flex items-center gap-1.5 font-bold text-[#1E1B18]">
              <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-b from-[#8BE62B] to-[#47A109] border border-[#2B6E05] shrink-0" />
              <span>Sana Ait Şehirler</span>
            </div>
            <div className="flex items-center gap-1.5 font-bold text-[#1E1B18]">
              <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-b from-[#FFE24D] to-[#E5940C] border border-[#A16207] shrink-0" />
              <span>Satın Alınabilir</span>
            </div>
            <div className="flex items-center gap-1.5 font-bold text-[#4A4132]">
              <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-b from-[#B5AAA2] to-[#8C8179] border border-[#615852] shrink-0" />
              <span>Satın Alınmamış</span>
            </div>

            <div className="pt-1 border-t border-[#E5DAC1] flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowBuildOverviewModal(true);
                }}
                className="px-2 py-0.5 rounded-lg bg-[#0F2442] text-amber-200 text-[9.5px] font-bold hover:brightness-110 cursor-pointer"
              >
                81 İl Listesi
              </button>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Uzaklaştır"
                  onClick={() =>
                    setMapZoom((z) => (z === 1.9 ? 1.45 : 1))
                  }
                  disabled={mapZoom === 1}
                  className="w-5 h-5 rounded bg-[#EFE5CE] text-[#3B1E08] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ZoomOut className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  aria-label="Yakınlaştır"
                  onClick={() =>
                    setMapZoom((z) => (z === 1 ? 1.45 : 1.9))
                  }
                  disabled={mapZoom === 1.9}
                  className="w-5 h-5 rounded bg-[#EFE5CE] text-[#3B1E08] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ZoomIn className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Golden Ribbon Banner + Active City Shock Chip */}
          <div className="pointer-events-auto relative flex-1 max-w-[420px] mx-auto mt-0.5 flex flex-col items-center gap-1">
            <div className="relative z-10 w-full bg-gradient-to-b from-[#FFF3B0] via-[#FDE047] to-[#F59E0B] border-2 border-[#FEF9C3] rounded-2xl px-5 py-1 text-center shadow-[0_5px_0_#B45309,0_10px_22px_rgba(15,23,42,0.3)]">
              <Star
                aria-hidden="true"
                className="w-5 h-5 text-amber-400 fill-amber-300 stroke-amber-700 absolute -left-2.5 top-1/2 -translate-y-1/2 drop-shadow"
              />
              <Star
                aria-hidden="true"
                className="w-5 h-5 text-amber-400 fill-amber-300 stroke-amber-700 absolute -right-2.5 top-1/2 -translate-y-1/2 drop-shadow"
              />
              <h2 className="text-[16px] font-bold font-display text-[#3B1E08] leading-tight">
                Türkiye Haritası
              </h2>
              <p className="text-[10px] font-semibold text-[#5C340D] truncate">
                Şehir seçip yatırım yap, ulaşım kur ve gelir topla!
              </p>
            </div>

            {activeShock && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowShockModal(true);
                }}
                className={`relative z-20 max-w-full px-3 py-1 rounded-full border shadow-md flex items-center gap-1.5 text-[10px] font-bold cursor-pointer hover:brightness-105 transition-all ${
                  activeShock.isPositive
                    ? 'bg-emerald-950/92 border-emerald-300 text-emerald-100'
                    : 'bg-rose-950/92 border-rose-300 text-rose-100'
                }`}
              >
                {activeShock.isPositive ? (
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                )}
                <span className="truncate">{activeShock.title}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-white/15 font-mono-num text-[9px] shrink-0">
                  {activeShock.targetLabel} · {shockRemainingDays} Gün
                </span>
                <Info className="w-3 h-3 opacity-80 shrink-0" />
              </button>
            )}
          </div>

          {/* Top-Right Screen Switch Pills */}
          <div className="pointer-events-auto flex items-center justify-end gap-1.5 shrink-0 mt-0.5">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onBackToTable();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-[#0F2442]/92 hover:bg-[#173561] border border-amber-300/80 text-[10.5px] font-bold text-white whitespace-nowrap shadow-md inline-flex items-center gap-1 cursor-pointer transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Kart Masası</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onOpenAuctionArena();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-[#0F2442]/92 hover:bg-[#173561] border border-amber-300/80 text-[10.5px] font-bold text-amber-200 whitespace-nowrap shadow-md inline-flex items-center gap-1 cursor-pointer transition-all"
            >
              <Gavel className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Depo Savaşları</span>
            </button>
          </div>
        </div>

        {/* Full-Width 3D Perspective Interactive 81-Province Map SVG */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center -mt-8 -mb-4 px-2">
          {/* Hover Floating Tooltip */}
          {hoveredCityMeta && (
            <div className="pointer-events-none absolute top-11 right-4 z-30 rounded-xl bg-[#0A1A30]/94 border border-amber-300 px-3 py-1.5 text-white shadow-xl text-[11px] max-w-[235px]">
              <div className="font-bold flex items-center gap-1.5">
                <span className="px-1.5 py-0.2 rounded bg-amber-400 text-[#3B1E08] font-mono-num text-[9.5px]">
                  {String(hoveredCityMeta.plateNumber).padStart(2, '0')}
                </span>
                <span className="truncate">{hoveredCityMeta.name}</span>
              </div>
              <div className="font-mono-num text-[10px] mt-0.5 text-amber-200">
                {ownedCities[hoveredCityMeta.id]
                  ? `Sana Ait · Sv.${ownedCities[hoveredCityMeta.id].level} · +${formatGold(
                      turkey
                        ? getCityHourlyIncome(
                            turkey,
                            hoveredCityMeta,
                            ownedCities[hoveredCityMeta.id]
                          )
                        : 0
                    )}/sa`
                  : `${formatGold(hoveredCityMeta.purchasePrice)} · ${
                      liquidBalance >= hoveredCityMeta.purchasePrice
                        ? 'Satın Alınabilir (Tıkla)'
                        : 'Bakiye Yetersiz'
                    }`}
              </div>
              {hoveredShockMod?.affected && (
                <div className="mt-1 flex flex-wrap items-center gap-1 text-[9px] font-mono-num font-bold">
                  {hoveredShockMod.incomeDeltaPct !== 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded ${
                        hoveredShockMod.incomeDeltaPct > 0
                          ? 'bg-emerald-500/30 text-emerald-200'
                          : 'bg-rose-500/30 text-rose-200'
                      }`}
                    >
                      Vergi {hoveredShockMod.incomeDeltaPct > 0 ? '+' : ''}
                      %{hoveredShockMod.incomeDeltaPct}
                    </span>
                  )}
                  {hoveredShockMod.costDeltaPct !== 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded ${
                        hoveredShockMod.costDeltaPct < 0
                          ? 'bg-emerald-500/30 text-emerald-200'
                          : 'bg-rose-500/30 text-rose-200'
                      }`}
                    >
                      Maliyet {hoveredShockMod.costDeltaPct > 0 ? '+' : ''}
                      %{hoveredShockMod.costDeltaPct}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              transform: 'perspective(1200px) rotateX(9deg) scale(1.05)',
              transformOrigin: '50% 54%',
            }}
          >
            <svg
              viewBox={mapViewBox}
              className="w-full h-full max-h-[415px] select-none"
              role="img"
              aria-label="81 İlli 3 Boyutlu Türkiye Şehir Yönetimi Haritası"
            >
              <TurkeyMapStaticTerrainAndCoast />

              {/* Upper Cream-Sand / Meadow Bevel Rim */}
              <g className="pointer-events-none" transform="translate(0, 2.2)">
                {TURKEY_CITIES.map((city) => {
                  const isOwned = Boolean(ownedCities[city.id]);
                  return (
                    <path
                      key={`cliff-top-${city.id}`}
                      d={city.path}
                      fill={isOwned ? '#4CA610' : '#E6D0A7'}
                      stroke={isOwned ? '#357D08' : '#C9AE80'}
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  );
                })}
              </g>

              {/* Interactive 81 Silky Painterly Province Shapes */}
              <g>
                {TURKEY_CITIES.map((city) => {
                  const isOwned = Boolean(ownedCities[city.id]);
                  const isSelected = isCityModalOpen && selectedCityMeta.id === city.id;
                  const isHovered = hoveredCityId === city.id;
                  const isHighlightedAffordable =
                    !isOwned && highlightedAffordableIds.has(city.id);
                  const cityShockMod = shockModsByCityId[city.id] ?? { affected: false, incomeDeltaPct: 0, costDeltaPct: 0 };
                  const isSpotlightShock =
                    cityShockMod.affected &&
                    (activeShock?.scope === 'cities' ||
                      activeShock?.scope === 'region' ||
                      Math.abs(cityShockMod.incomeDeltaPct) >= 25 ||
                      Math.abs(cityShockMod.costDeltaPct) >= 25);

                  let fillUrl = 'url(#trCityLocked)';
                  if (isOwned) {
                    fillUrl = 'url(#trCityOwned)';
                  } else if (isSelected) {
                    fillUrl = 'url(#trCitySelected)';
                  } else if (isHighlightedAffordable) {
                    fillUrl = 'url(#trCityAffordable)';
                  }

                  const shockStroke =
                    cityShockMod.incomeDeltaPct > 0 || cityShockMod.costDeltaPct < 0
                      ? '#34D399'
                      : '#FB7185';

                  return (
                    <path
                      key={city.id}
                      d={city.path}
                      fill={fillUrl}
                      stroke={
                        isSelected
                          ? '#FFFFFF'
                          : isHovered
                          ? '#FEF08A'
                          : isSpotlightShock
                          ? shockStroke
                          : '#E5DCCB'
                      }
                      strokeOpacity={isSelected || isHovered || isSpotlightShock ? 1 : 0.92}
                      strokeWidth={
                        isSelected ? 3.1 : isHovered ? 2.4 : isSpotlightShock ? 2.0 : 1.5
                      }
                      strokeLinejoin="round"
                      className="cursor-pointer transition-opacity duration-150"
                      style={{
                        filter: isSelected
                          ? 'brightness(1.1)'
                          : isHovered
                          ? 'brightness(1.08)'
                          : undefined,
                      }}
                      onMouseEnter={() => setHoveredCityId(city.id)}
                      onMouseLeave={() =>
                        setHoveredCityId((prev) => (prev === city.id ? null : prev))
                      }
                      onClick={() => handleSelectCity(city.id)}
                    />
                  );
                })}
              </g>

              {/* Volumetric 3D Painterly Green Trees across Anatolia */}
              <TurkeyMapStaticTrees />

              {/* Compact Level Badges for Non-Featured Owned Cities */}
              <g className="pointer-events-none">
                {Object.values(ownedCities).map((owned) => {
                  const meta = TURKEY_CITY_BY_ID[owned.id];
                  if (!meta || meta.featuredOnMap) return null;
                  return (
                    <g
                      key={`badge-${owned.id}`}
                      transform={`translate(${meta.centroid.x}, ${meta.centroid.y})`}
                    >
                      <circle
                        cx="0"
                        cy="-5"
                        r="6.2"
                        fill="#15803D"
                        stroke="#FEF08A"
                        strokeWidth="1.4"
                      />
                      <text
                        x="0"
                        y="-2.2"
                        textAnchor="middle"
                        fontSize="7.5"
                        fontWeight="bold"
                        fill="#FFFFFF"
                      >
                        {owned.level}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Featured Landmark Pins & Glossy Slate-Navy Pill Labels */}
              <g className="pointer-events-none">
                {TURKEY_CITIES.filter((c) => c.featuredOnMap).map((city) => {
                  const isOwned = Boolean(ownedCities[city.id]);
                  const isSelected = selectedCityMeta.id === city.id;
                  const isAffordable = !isOwned && liquidBalance >= city.purchasePrice;
                  const useGoldOrb = isOwned || isAffordable || isSelected;
                  const pillW = Math.max(72, city.name.length * 7.8 + 30);

                  return (
                    <g
                      key={`pin-${city.id}`}
                      transform={`translate(${city.centroid.x}, ${city.centroid.y})`}
                    >
                      {city.landmarkKind && (
                        <g transform="scale(1.03)">
                          <CityLandmarkIllustration kind={city.landmarkKind} />
                        </g>
                      )}
                      <g>
                        <rect
                          x={-pillW / 2}
                          y="3.2"
                          width={pillW}
                          height="21.5"
                          rx="10.75"
                          fill="#041224"
                          opacity="0.46"
                        />
                        <rect
                          x={-pillW / 2}
                          y="1"
                          width={pillW}
                          height="21.5"
                          rx="10.75"
                          fill="url(#trPillDark)"
                          stroke={isSelected ? '#FDE047' : 'rgba(255,255,255,0.28)'}
                          strokeWidth={isSelected ? 1.8 : 1}
                        />
                        <circle
                          cx={-pillW / 2 + 12}
                          cy="11.75"
                          r="4.7"
                          fill={useGoldOrb ? 'url(#trOrbGold)' : 'url(#trOrbSlate)'}
                        />
                        <circle
                          cx={-pillW / 2 + 10.6}
                          cy="10.2"
                          r="1.3"
                          fill="#FFFFFF"
                          opacity="0.88"
                        />
                        <text
                          x={5.5}
                          y="15.6"
                          textAnchor="middle"
                          fontSize="11.4"
                          fontWeight="700"
                          fill="#FFFFFF"
                          fontFamily="var(--font-display)"
                        >
                          {city.name}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>

              {/* Selected City Highlight Pin if Not Featured */}
              {!selectedCityMeta.featuredOnMap && (
                <g
                  className="pointer-events-none"
                  transform={`translate(${selectedCityMeta.centroid.x}, ${selectedCityMeta.centroid.y})`}
                >
                  <rect
                    x={-Math.max(64, selectedCityMeta.name.length * 7.5 + 24) / 2}
                    y="-28"
                    width={Math.max(64, selectedCityMeta.name.length * 7.5 + 24)}
                    height="20"
                    rx="10"
                    fill="#0F2442"
                    stroke="#FACC15"
                    strokeWidth="1.8"
                  />
                  <text
                    x="0"
                    y="-14.5"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#FEF08A"
                    fontFamily="var(--font-display)"
                  >
                    {selectedCityMeta.name}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </main>

      {/* 3. BOTTOM BAR: 5-Card Dock (Left) + Başmühendis Kaya (Center when unlocked) + Şehir Gelirleri Summary (Right) */}
      <footer className="shrink-0 flex items-end justify-between gap-2 h-[76px] relative z-20">
        <nav aria-label="Türkiye Alt Menü" className="flex items-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenBank();
            }}
            className="hud-dock-card w-[82px] h-[66px] rounded-2xl py-1 px-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <BlueBankIcon className="w-7 h-7 shrink-0" />
            <span className="text-[10px] font-bold font-display text-[#1E1B18] leading-none whitespace-nowrap">
              Banka
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenDebts();
            }}
            className="hud-dock-card relative w-[82px] h-[66px] rounded-2xl py-1 px-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            {state.debts.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-rose-600 border border-white text-white text-[9px] font-mono-num font-bold leading-none shadow">
                {state.debts.length}
              </span>
            )}
            <RedWalletIcon className="w-7 h-7 shrink-0" />
            <span className="text-[10px] font-bold font-display text-[#1E1B18] leading-none whitespace-nowrap">
              Borçlar
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenExpenses();
            }}
            className="hud-dock-card w-[82px] h-[66px] rounded-2xl py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <ScrollReceiptIcon className="w-7 h-7 shrink-0" />
            <span className="text-[9.5px] font-bold font-display text-[#1E1B18] leading-[1.08] text-center">
              Günlük Giderler
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenOrderedBuildCity}
            title="Sıradaki Şehre Yatırım Yap"
            className="hud-dock-card w-[82px] h-[66px] rounded-2xl py-1 px-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <Hammer className="w-7 h-7 text-[#B45309] shrink-0" />
            <span className="text-[10px] font-bold font-display text-[#1E1B18] leading-none whitespace-nowrap">
              İnşa
            </span>
          </button>

          {/* Active Glowing Türkiye Card (Clicking toggles back to Envelope Table) */}
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onBackToTable();
            }}
            title="Kart Masasına Dön"
            className="relative w-[86px] h-[66px] rounded-2xl py-1 px-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer border-2 border-pink-300 bg-gradient-to-b from-white via-[#FFF1F2] to-[#FCE7F3] shadow-[0_0_20px_rgba(244,114,182,0.75),0_4px_0_#BE185D] hover:brightness-105 transition-all"
          >
            <TurkishFlagBadge className="w-9 h-6 drop-shadow-xs" />
            <span className="text-[10px] font-bold font-display text-[#1E1B18] leading-none whitespace-nowrap">
              Türkiye
            </span>
          </button>
        </nav>

        {/* Center Assistant Bot Dock Card (Appears once 3+ cities are owned) */}
        {botUnlocked && (
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setShowBotModal(true);
            }}
            title="Başmühendis Kaya — Şehir Yükseltme Asistanı"
            className={`h-[66px] flex-1 max-w-[208px] min-w-[164px] rounded-2xl px-2.5 py-1.5 flex items-center gap-2 text-left border-2 transition-all cursor-pointer shadow-lg hover:brightness-105 ${
              bot?.hired && bot.enabled
                ? 'bg-gradient-to-r from-[#0F2442] via-[#1B3A6B] to-[#0F2442] border-amber-300 text-white'
                : bot?.hired
                ? 'bg-gradient-to-r from-[#1E293B] to-[#334155] border-slate-300 text-white'
                : 'bg-gradient-to-r from-[#FEF3C7] to-[#FDE68A] border-amber-500 text-[#3B1E08]'
            }`}
          >
            <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-amber-300 shrink-0 bg-[#0F2442]">
              {!kayaImgError ? (
                <img
                  src={kayaPortraitImg}
                  alt="Başmühendis Kaya"
                  referrerPolicy="no-referrer"
                  onError={() => setKayaImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-amber-300">
                  <HardHat className="w-5 h-5" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-[11px] font-bold font-display truncate">
                {bot?.name ?? 'Başmühendis Kaya'}
              </div>
              <div
                className={`text-[9.5px] font-semibold truncate mt-0.5 ${
                  bot?.hired && bot.enabled
                    ? 'text-emerald-300'
                    : bot?.hired
                    ? 'text-slate-300'
                    : 'text-[#92400E]'
                }`}
              >
                {bot?.hired
                  ? bot.enabled
                    ? 'Aktif · %50 Toplanan Gelir'
                    : 'Duraklatıldı'
                  : `İşe Al · ${formatGold(TURKEY_BOT_HIRE_COST)}`}
              </div>
              <div
                className={`text-[8.5px] font-mono-num truncate mt-0.5 ${
                  bot?.hired ? 'text-amber-200/90' : 'text-[#5C340D]'
                }`}
              >
                {bot?.hired
                  ? `Kaya Havuzu: ${formatGold(botBudgetSnapshot.kayaBudgetReserve)}`
                  : 'Kalıcı Otomatik Gelişim'}
              </div>
            </div>
          </button>
        )}

        {/* Bottom-Right Şehir Gelirleri Summary Panel */}
        <div className="hud-cream-panel rounded-2xl overflow-hidden w-[246px] shrink-0">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setShowBuildOverviewModal(true);
            }}
            className="w-full px-3 py-1 border-b border-[#E5DAC1] bg-gradient-to-r from-[#FFF8E6] to-[#FDE68A] flex items-center justify-between gap-2 hover:brightness-98 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold font-display text-[#1E1B18]">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Şehir Gelirleri</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#6E624C]" />
          </button>

          <div className="px-3 py-1 space-y-0.5 text-[10px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#4A4132] font-semibold">Sahip Olduğun Şehir</span>
              <span className="font-mono-num font-bold text-emerald-700">
                {portfolio.ownedCount} / 81
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#4A4132] font-semibold">Saatlik / Günlük Gelir</span>
              <span className="font-mono-num font-bold text-emerald-700">
                +{formatGold(portfolio.totalHourlyIncome)}/sa
              </span>
            </div>

            {portfolio.totalUncollectedIncome >= 1 && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playCashGain();
                  onCollectIncome();
                }}
                className="mt-0.5 w-full py-0.5 px-2 rounded-lg bg-gradient-to-r from-emerald-600 to-green-600 text-white text-[9.5px] font-bold flex items-center justify-between cursor-pointer hover:brightness-105 shadow-xs"
              >
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-200" />
                  <span>Tüm Geliri Topla</span>
                </span>
                <span className="font-mono-num">+{formatGold(portfolio.totalUncollectedIncome)}</span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Centered Selected City Modal (Purchase OR Full Investments + Road Network Management) */}
      {isCityModalOpen && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsCityModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 bg-[#051526]/82"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18] flex flex-col shadow-2xl max-h-[95dvh] ${
              selectedOwned ? 'max-w-[780px]' : 'max-w-[440px]'
            }`}
          >
            {/* Modal Header */}
            <div className="px-3 sm:px-4 py-2 [@media(max-height:480px)]:py-1.5 bg-gradient-to-r from-[#0F2442] via-[#1B3A6B] to-[#0F2442] text-white border-b-2 border-amber-300 flex flex-wrap items-center justify-between gap-1.5 sm:gap-3 shrink-0">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400 fill-rose-500 shrink-0" />
                <h3 className="text-base sm:text-lg font-bold font-display truncate">
                  {selectedCityMeta.name}
                </h3>
                <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-amber-400 text-[#3B1E08] font-mono-num text-[10px] sm:text-[10.5px] font-extrabold shrink-0">
                  {String(selectedCityMeta.plateNumber).padStart(2, '0')}
                </span>
                <span className="hidden min-[460px]:inline text-[11px] sm:text-xs text-amber-200/90 font-semibold truncate">
                  · {REGION_NAMES[selectedCityMeta.region] ?? 'Türkiye'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
                {activeStepList.length > 1 && (
                  <div className="flex items-center gap-0.5 rounded-full bg-white/12 border border-white/20 px-1 py-0.5">
                    <button
                      type="button"
                      aria-label="Önceki Şehir"
                      title="Önceki Şehir"
                      onClick={() => handleStepOrderedCity(-1)}
                      className="w-6 h-6 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1 font-mono-num text-[10px] font-bold text-amber-200 whitespace-nowrap">
                      {(currentStepIndex >= 0 ? currentStepIndex : 0) + 1}/{activeStepList.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Sonraki Şehir"
                      title="Sonraki Şehir"
                      onClick={() => handleStepOrderedCity(1)}
                      className="w-6 h-6 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {selectedOwned && (
                  <>
                    <span className="hidden min-[420px]:inline-block px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/70 text-amber-200 text-[10.5px] sm:text-[11px] font-bold">
                      +{selectedEff.bonusPct}% Verim
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10.5px] sm:text-[11px] font-bold shadow-xs">
                      Sv.{selectedOwned.level}
                    </span>
                  </>
                )}
                <button
                  type="button"
                  aria-label="Kapat"
                  onClick={() => {
                    soundFX.playClick();
                    setIsCityModalOpen(false);
                  }}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            {!selectedOwned ? (
              <div className="p-3 sm:p-4 [@media(max-height:480px)]:p-2.5 space-y-2.5 sm:space-y-3 [@media(max-height:480px)]:space-y-2 flex-1 min-h-0 overflow-y-auto overscroll-contain">
                <div className="relative w-full h-24 sm:h-[112px] [@media(max-height:480px)]:h-[72px] rounded-2xl overflow-hidden border-2 border-amber-300/90 bg-gradient-to-br from-sky-200 to-emerald-200 shadow-sm shrink-0">
                  {!imgError ? (
                    <img
                      src={bannerImgSrc}
                      alt={selectedCityMeta.name}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sky-900 font-bold text-sm">
                      {selectedCityMeta.name}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
                  <div
                    className={`absolute bottom-2 right-2 px-3 py-0.5 rounded-full text-xs font-bold border shadow ${
                      canAffordSelectedCity
                        ? 'bg-gradient-to-b from-[#FDE047] to-[#F59E0B] border-amber-600 text-[#3B1E08]'
                        : 'bg-slate-200/95 border-slate-400 text-slate-700'
                    }`}
                  >
                    {canAffordSelectedCity ? 'Satın Alınabilir' : 'Bakiye Yetersiz'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-[#FAF4E4] border border-[#E5DAC1] px-2.5 py-1.5 sm:px-3 sm:py-2 text-center">
                    <div className="text-[10.5px] font-bold text-rose-700">Satın Alma Bedeli</div>
                    <div className="mt-0.5 flex items-center justify-center gap-1.5">
                      <CashStackIcon className="w-4 h-4 shrink-0" />
                      <span className="font-mono-num text-sm sm:text-base font-extrabold text-rose-600">
                        {formatGold(selectedCityMeta.purchasePrice)}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#FAF4E4] border border-[#E5DAC1] px-2.5 py-1.5 sm:px-3 sm:py-2 text-center">
                    <div className="text-[10.5px] font-bold text-[#4A4132]">Kullanılabilir Bakiye</div>
                    <div className="mt-0.5 font-mono-num text-sm sm:text-base font-extrabold text-emerald-700">
                      {formatGold(liquidBalance)}
                    </div>
                  </div>
                </div>

                <p className="text-[11.5px] sm:text-xs leading-relaxed text-[#4A4132] text-center px-1 sm:px-2">
                  {selectedCityMeta.description}
                </p>

                {selectedShockMod.affected && (
                  <div
                    className={`rounded-xl border px-3 py-1.5 text-[10.5px] font-bold flex items-center justify-between gap-2 ${
                      selectedShockMod.incomeDeltaPct >= 0 && selectedShockMod.costDeltaPct <= 0
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-rose-50 border-rose-300 text-rose-900'
                    }`}
                  >
                    <span className="truncate">{activeShock?.title}</span>
                    <span className="font-mono-num shrink-0">
                      {selectedShockMod.incomeDeltaPct !== 0 &&
                        `Gelir ${selectedShockMod.incomeDeltaPct > 0 ? '+' : ''}%${selectedShockMod.incomeDeltaPct}`}
                      {selectedShockMod.incomeDeltaPct !== 0 &&
                        selectedShockMod.costDeltaPct !== 0 &&
                        ' · '}
                      {selectedShockMod.costDeltaPct !== 0 &&
                        `Maliyet ${selectedShockMod.costDeltaPct > 0 ? '+' : ''}%${selectedShockMod.costDeltaPct}`}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={!canAffordSelectedCity}
                  onClick={() => {
                    soundFX.playCashGain();
                    onBuyCity(selectedCityMeta.id);
                  }}
                  className="w-full min-h-[42px] sm:min-h-[44px] rounded-2xl bg-gradient-to-b from-[#5AD026] to-[#2E8B10] border-2 border-[#C7F9AA] shadow-[0_4px_0_#1D5E07] text-white font-bold font-display text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-5 h-5 shrink-0" />
                  <span>Şehri Satın Al ({formatGold(selectedCityMeta.purchasePrice)})</span>
                </button>
              </div>
            ) : (
              <div className="p-2.5 sm:p-3.5 [@media(max-height:480px)]:p-2 flex-1 min-h-0 flex flex-col sm:flex-row gap-2.5 sm:gap-3.5 overflow-y-auto sm:overflow-hidden overscroll-contain">
                {/* Left Column: All 6 City Investments Always Visible */}
                <div className="flex-1 min-w-0 flex flex-col shrink-0 sm:shrink sm:min-h-0">
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5 sm:mb-2 shrink-0">
                    <h4 className="text-xs sm:text-sm font-bold font-display text-[#1E1B18]">
                      Şehir Yatırımları ({getCityInvestmentCount(selectedOwned)})
                    </h4>
                    <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#5C513D]">
                      {selectedShockMod.costDeltaPct !== 0
                        ? `Şok Etkisi: Maliyet ${selectedShockMod.costDeltaPct > 0 ? '+' : ''}%${selectedShockMod.costDeltaPct}`
                        : 'Kurmak istediğin yatırıma tıkla'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2 overflow-visible sm:flex-1 sm:min-h-0 sm:overflow-y-auto sm:pr-0.5 overscroll-contain">
                    {TURKEY_INVESTMENT_CATALOG.map((item) => {
                      const count = selectedOwned.investments[item.type] ?? 0;
                      const isMaxed = count >= item.maxPerCity;
                      const levelLocked = selectedOwned.level < item.minCityLevel;
                      const cost = getInvestmentBuildCost(
                        selectedCityMeta,
                        selectedOwned,
                        item.type,
                        turkey
                      );
                      const canBuild = !isMaxed && !levelLocked && liquidBalance >= cost;

                      return (
                        <button
                          key={item.type}
                          type="button"
                          disabled={!canBuild}
                          onClick={() => {
                            soundFX.playTreasureChime();
                            onBuildInvestment(selectedCityMeta.id, item.type);
                          }}
                          className={`rounded-xl sm:rounded-2xl border-2 p-2 [@media(max-height:480px)]:p-1.5 sm:p-2.5 text-left flex flex-col justify-between gap-1 sm:gap-1.5 transition-all ${
                            canBuild
                              ? 'bg-white border-emerald-400 hover:border-emerald-600 hover:bg-emerald-50/75 active:scale-[0.98] cursor-pointer shadow-xs'
                              : isMaxed
                              ? 'bg-emerald-50 border-emerald-300 opacity-90 cursor-default'
                              : 'bg-[#F8F3E6] border-[#E5DAC1] opacity-80 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 w-full">
                            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#1E1B18] min-w-0">
                              <span className="text-sm sm:text-base shrink-0">{item.emoji}</span>
                              <span className="truncate">{item.name}</span>
                            </span>
                            <span className="px-1.5 py-0.5 rounded-md bg-[#EFE5CE] font-mono-num text-[9.5px] sm:text-[10px] font-bold text-[#5C340D] shrink-0">
                              {count}/{item.maxPerCity}
                            </span>
                          </div>

                          <div className="text-[10px] sm:text-[10.5px] text-[#5C513D] leading-snug">
                            {levelLocked
                              ? `Şehir Seviye ${item.minCityLevel} gerektirir`
                              : item.effectLabel}
                          </div>

                          <div
                            className={`w-full py-1 px-1.5 sm:px-2 rounded-lg sm:rounded-xl text-center text-[10.5px] sm:text-[11px] font-mono-num font-bold ${
                              isMaxed
                                ? 'bg-emerald-200 text-emerald-900'
                                : canBuild
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {isMaxed
                              ? 'Maksimum Kuruldu'
                              : levelLocked
                              ? `Sv.${item.minCityLevel} Kilitli`
                              : `Kur · ${formatGold(cost)}`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: City Income + Development Progress + Road Network Connections */}
                <div className="w-full sm:w-[252px] md:w-[268px] shrink-0 flex flex-col gap-2 sm:gap-2.5 sm:min-h-0 sm:overflow-y-auto overscroll-contain">
                  {/* City Overview & Income Box */}
                  <div className="rounded-2xl bg-[#FAF4E4] border-2 border-[#E5DAC1] p-2 sm:p-2.5 [@media(max-height:480px)]:p-2 space-y-1.5 sm:space-y-2 shrink-0">
                    <div className="flex items-center gap-2.5">
                      <div className="w-14 h-11 rounded-xl overflow-hidden border border-amber-300 shrink-0 bg-sky-100">
                        {!imgError ? (
                          <img
                            src={bannerImgSrc}
                            alt={selectedCityMeta.name}
                            referrerPolicy="no-referrer"
                            onError={() => setImgError(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-bold text-sky-900">
                            {selectedCityMeta.plateNumber}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 text-[11px]">
                        <div className="flex items-center justify-between font-bold text-[#4A4132]">
                          <span>Saatlik:</span>
                          <span className="font-mono-num text-emerald-700">
                            +{formatGold(selectedHourlyIncome)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between font-semibold text-[#5C513D]">
                          <span>Günlük:</span>
                          <span className="font-mono-num text-emerald-700">
                            +{formatGold(selectedHourlyIncome * 24)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Development Progress Bar */}
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-[#4A4132] mb-1">
                        <span>Şehir Gelişimi (Sv.{selectedOwned.level})</span>
                        <span className="font-mono-num">
                          {nextLevelThreshold
                            ? `${selectedOwned.devPoints} / ${nextLevelThreshold} GP`
                            : 'Maksimum'}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#E5DAC1] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
                          style={{ width: `${levelProgressPct}%` }}
                        />
                      </div>
                    </div>

                    {selectedShockMod.affected && (
                      <div className="flex flex-wrap items-center gap-1 pt-0.5 text-[9.5px] font-mono-num font-bold">
                        {selectedShockMod.incomeDeltaPct !== 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded-md border ${
                              selectedShockMod.incomeDeltaPct > 0
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-rose-50 border-rose-300 text-rose-800'
                            }`}
                          >
                            Vergi {selectedShockMod.incomeDeltaPct > 0 ? '+' : ''}
                            %{selectedShockMod.incomeDeltaPct}
                          </span>
                        )}
                        {selectedShockMod.costDeltaPct !== 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded-md border ${
                              selectedShockMod.costDeltaPct < 0
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-rose-50 border-rose-300 text-rose-800'
                            }`}
                          >
                            Maliyet {selectedShockMod.costDeltaPct > 0 ? '+' : ''}
                            %{selectedShockMod.costDeltaPct}
                          </span>
                        )}
                      </div>
                    )}

                    {selectedOwned.uncollectedIncome >= 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playCashGain();
                          onCollectIncome(selectedCityMeta.id);
                        }}
                        className="w-full py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:brightness-105 text-white text-xs font-bold flex items-center justify-between cursor-pointer shadow-sm"
                      >
                        <span className="inline-flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-amber-200" />
                          <span>Geliri Topla</span>
                        </span>
                        <span className="font-mono-num">
                          +{formatGold(selectedOwned.uncollectedIncome)}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Ulaşım Panel (Şehir İçi, Şehir Dışı Otoyol, Uçak & Deniz Yolu) */}
                  <div className="flex-1 min-h-[195px] sm:min-h-0 rounded-2xl bg-[#FAF4E4] border-2 border-[#E5DAC1] p-2 sm:p-2.5 flex flex-col">
                    <div className="flex items-center justify-between mb-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold font-display text-[#1E1B18]">
                        <Route className="w-3.5 h-3.5 text-amber-600" />
                        <span>Ulaşım ({selectedEff.connectedRoads})</span>
                      </span>
                      <span className="text-[9.5px] font-bold text-[#5C513D]">
                        {selectedCityMeta.hasSeaCoast ? '⚓ Kıyı Şehri' : '⛰️ İç Bölge'}
                      </span>
                    </div>

                    {/* 4-Mode Transport Sub-Tabs */}
                    <div className="grid grid-cols-4 gap-1 bg-[#EFE5CE] p-0.5 rounded-xl mb-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          setTransportTab('urban');
                        }}
                        className={`py-1 px-1 rounded-lg text-[9.5px] font-bold flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
                          transportTab === 'urban'
                            ? 'bg-[#0F2442] text-amber-200 shadow-xs'
                            : 'text-[#5C340D] hover:bg-white/50'
                        }`}
                      >
                        <Bus className="w-3 h-3" />
                        <span>Şehir İçi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          setTransportTab('highway');
                        }}
                        className={`py-1 px-1 rounded-lg text-[9.5px] font-bold flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
                          transportTab === 'highway'
                            ? 'bg-[#0F2442] text-amber-200 shadow-xs'
                            : 'text-[#5C340D] hover:bg-white/50'
                        }`}
                      >
                        <Route className="w-3 h-3" />
                        <span>Otoyol</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          setTransportTab('air');
                        }}
                        className={`py-1 px-1 rounded-lg text-[9.5px] font-bold flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
                          transportTab === 'air'
                            ? 'bg-[#0F2442] text-sky-200 shadow-xs'
                            : 'text-[#5C340D] hover:bg-white/50'
                        }`}
                      >
                        <Plane className="w-3 h-3" />
                        <span>Uçak</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          setTransportTab('sea');
                        }}
                        className={`py-1 px-1 rounded-lg text-[9.5px] font-bold flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
                          transportTab === 'sea'
                            ? selectedCityMeta.hasSeaCoast
                              ? 'bg-[#0F2442] text-cyan-200 shadow-xs'
                              : 'bg-slate-600 text-slate-200 shadow-xs'
                            : !selectedCityMeta.hasSeaCoast
                            ? 'text-slate-400 hover:bg-white/30'
                            : 'text-[#5C340D] hover:bg-white/50'
                        }`}
                      >
                        <Ship className="w-3 h-3" />
                        <span>Deniz</span>
                      </button>
                    </div>

                    {/* Transport Mode Body */}
                    {transportTab === 'urban' ? (
                      (() => {
                        const roadItem = TURKEY_INVESTMENT_CATALOG.find((x) => x.type === 'road')!;
                        const urbanCount = selectedOwned.investments.road ?? 0;
                        const isMaxUrban = urbanCount >= roadItem.maxPerCity;
                        const urbanCost = getInvestmentBuildCost(
                          selectedCityMeta,
                          selectedOwned,
                          'road',
                          turkey
                        );
                        const canBuildUrban = !isMaxUrban && liquidBalance >= urbanCost;
                        const tierTitles = [
                          '1. Hat: Bulvar & Kavşak Ağı',
                          '2. Hat: Metrobüs & Ekspres',
                          '3. Hat: Raylı Sistem & Metro',
                          '4. Hat: Akıllı Şehir Ulaşımı',
                        ];

                        return (
                          <div className="flex-1 flex flex-col justify-between gap-2">
                            <div className="rounded-xl bg-white border border-[#E5DAC1] p-2 space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-bold text-[#1E1B18]">
                                <span>🚌 Şehir İçi Toplu Taşıma</span>
                                <span className="px-1.5 py-0.5 rounded bg-[#EFE5CE] font-mono-num text-[9.5px] text-[#5C340D]">
                                  {urbanCount}/{roadItem.maxPerCity}
                                </span>
                              </div>
                              <p className="text-[10px] text-[#5C513D] leading-snug">
                                Her hat şehir verimliliğini <strong>+%12</strong> artırır ve{' '}
                                <strong>+20 GP</strong> gelişim sağlar.
                              </p>
                              <div className="grid grid-cols-2 gap-1 pt-0.5">
                                {tierTitles.map((title, idx) => {
                                  const active = urbanCount > idx;
                                  return (
                                    <div
                                      key={title}
                                      className={`px-1.5 py-1 rounded-lg text-[9px] font-semibold truncate border ${
                                        active
                                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                          : 'bg-[#FAF4E4] border-[#E5DAC1] text-[#6E624C]'
                                      }`}
                                    >
                                      {active ? '✓ ' : ''}
                                      {title.split(': ')[1]}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={!canBuildUrban}
                              onClick={() => {
                                soundFX.playTreasureChime();
                                onBuildInvestment(selectedCityMeta.id, 'road');
                              }}
                              className={`w-full py-1.5 px-2.5 rounded-xl text-xs font-bold font-mono-num transition-all ${
                                isMaxUrban
                                  ? 'bg-emerald-200 text-emerald-900 cursor-default'
                                  : canBuildUrban
                                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-xs'
                                  : 'bg-slate-200 text-slate-600 cursor-not-allowed'
                              }`}
                            >
                              {isMaxUrban
                                ? 'Şehir İçi Ulaşım Tamamlandı'
                                : `Hat Kur · ${formatGold(urbanCost)}`}
                            </button>
                          </div>
                        );
                      })()
                    ) : transportTab === 'sea' && !selectedCityMeta.hasSeaCoast ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center px-3 text-[10.5px] text-[#5C513D] gap-1.5 bg-white/70 rounded-xl border border-[#E5DAC1]">
                        <Ship className="w-6 h-6 text-slate-400" />
                        <p className="font-bold text-[#3B1E08]">Denize Kıyısı Yok</p>
                        <p className="leading-snug">
                          {selectedCityMeta.name} iç bölgede yer aldığı için deniz yolu limanı
                          kurulamaz. Kıyı şehirlerini seçerek deniz yolu açabilirsin.
                        </p>
                      </div>
                    ) : (
                      (() => {
                        const activeMode: TurkeyTransportMode = transportTab;
                        const { neighbors, all } = batchRouteSummaries[activeMode];
                        const bonusPct =
                          activeMode === 'air'
                            ? AIR_ROUTE_BONUS_PCT
                            : activeMode === 'sea'
                            ? SEA_ROUTE_BONUS_PCT
                            : ROAD_NEIGHBOR_BONUS_PCT;

                        const batchOptions: Array<{
                          scope: TurkeyRouteBatchScope;
                          title: string;
                          summary: typeof neighbors;
                          emptyText: string;
                          doneText: string;
                        }> = [
                          {
                            scope: 'neighbors',
                            title: 'Komşu Şehirlerle Bağla',
                            summary: neighbors,
                            emptyText:
                              activeMode === 'sea'
                                ? 'Sahip olunan kıyı komşu yok'
                                : 'Sahip olunan komşu şehir yok',
                            doneText: 'Tüm komşular bağlı',
                          },
                          {
                            scope: 'all',
                            title: 'Tüm Şehirlerle Bağla',
                            summary: all,
                            emptyText:
                              activeMode === 'sea'
                                ? 'Başka kıyı şehri satın al'
                                : 'Başka şehir satın al',
                            doneText:
                              activeMode === 'sea'
                                ? 'Tüm kıyı şehirleri bağlı'
                                : 'Tüm şehirler bağlı',
                          },
                        ];

                        return (
                          <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
                            <div className="text-[9.5px] font-bold text-emerald-700 shrink-0 flex items-center justify-between">
                              <span>
                                {activeMode === 'air'
                                  ? '✈️ Hava Yolu Bağlantısı'
                                  : activeMode === 'sea'
                                  ? '🚢 Deniz Yolu Bağlantısı'
                                  : '🛣️ Otoyol Bağlantısı'}
                              </span>
                              <span>Her hat +{bonusPct}% Verim</span>
                            </div>

                            <div className="flex-1 flex flex-col justify-center gap-2">
                              {batchOptions.map((opt) => {
                                const { eligibleTotal, connectedCount, pendingTargets, totalCost } =
                                  opt.summary;
                                const isDone = eligibleTotal > 0 && pendingTargets.length === 0;
                                const isEmpty = eligibleTotal === 0;
                                const canAfford =
                                  !isDone && !isEmpty && liquidBalance >= totalCost;

                                return (
                                  <button
                                    key={`${activeMode}-${opt.scope}`}
                                    type="button"
                                    disabled={!canAfford}
                                    onClick={() => {
                                      if (canAfford) {
                                        soundFX.playTreasureChime();
                                        onBuildBatchRoutes(
                                          selectedCityMeta.id,
                                          activeMode,
                                          opt.scope
                                        );
                                      }
                                    }}
                                    className={`w-full rounded-xl border-2 px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-all ${
                                      isDone
                                        ? 'bg-emerald-50 border-emerald-300 cursor-default'
                                        : canAfford
                                        ? 'bg-white border-amber-300 hover:border-amber-500 hover:bg-amber-50/70 active:scale-[0.99] cursor-pointer shadow-xs'
                                        : 'bg-[#F3ECE0] border-[#E5DAC1] opacity-75 cursor-not-allowed'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <div className="text-[11.5px] font-bold text-[#1E1B18] truncate">
                                        {opt.title}
                                      </div>
                                      <div className="text-[9.5px] text-[#5C513D] leading-snug">
                                        {isEmpty
                                          ? opt.emptyText
                                          : isDone
                                          ? `${opt.doneText} (${connectedCount}/${eligibleTotal})`
                                          : `${connectedCount}/${eligibleTotal} bağlı · ${pendingTargets.length} yeni hat`}
                                      </div>
                                    </div>

                                    {isDone ? (
                                      <span className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[9.5px] font-bold shrink-0">
                                        Bağlı
                                      </span>
                                    ) : isEmpty ? (
                                      <span className="px-2 py-0.5 rounded-lg bg-slate-200 text-slate-600 text-[9.5px] font-bold shrink-0">
                                        Yok
                                      </span>
                                    ) : (
                                      <span
                                        className={`shrink-0 px-2 py-0.5 rounded-lg text-[9.5px] font-mono-num font-bold ${
                                          canAfford
                                            ? 'bg-amber-500 text-[#3B1E08]'
                                            : 'bg-slate-200 text-slate-600'
                                        }`}
                                      >
                                        {formatGold(totalCost)}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            {activeMode === 'sea' && (
                              <p className="text-[9px] text-[#5C513D] text-center leading-tight">
                                ⚓ Deniz yolu yalnızca denize kıyısı olan şehirler arasında kurulur.
                              </p>
                            )}
                          </div>
                        );
                      })()
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* 81-City & Investments Overview Modal (İnşa / Şehir Gelirleri >) */}
      {showBuildOverviewModal && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowBuildOverviewModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 bg-[#071B2E]/82"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[95dvh] flex flex-col hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18] shadow-2xl"
          >
            <div className="bg-gradient-to-r from-[#0F2442] via-[#1E3A8A] to-[#0F2442] text-white px-3 sm:px-4 py-2 sm:py-3 [@media(max-height:480px)]:py-1.5 border-b-2 border-amber-300 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold font-display truncate">
                  81 İl Portföyü &amp; Yatırım Yönetimi
                </h3>
                <p className="text-[10px] sm:text-[11px] text-amber-200 truncate">
                  Sahip olunan: {portfolio.ownedCount}/81 · Yol Ağı: {portfolio.roadsCount} · Toplam
                  Saatlik: +{formatGold(portfolio.totalHourlyIncome)}
                  {!botUnlocked &&
                    ` · ${TURKEY_BOT_UNLOCK_CITY_COUNT} Şehirde Asistan Kaya Açılır`}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-auto shrink-0">
                {portfolio.totalUncollectedIncome >= 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playCashGain();
                      onCollectIncome();
                    }}
                    className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-[11px] sm:text-xs font-bold cursor-pointer"
                  >
                    Hepsini Topla (+{formatGold(portfolio.totalUncollectedIncome)})
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Kapat"
                  onClick={() => setShowBuildOverviewModal(false)}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-2 sm:p-3 [@media(max-height:480px)]:p-2 border-b border-[#E5DAC1] bg-[#FAF4E4] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: `Tümü (${TURKEY_CITIES.length})` },
                  { id: 'owned', label: `Sana Ait (${portfolio.ownedCount})` },
                  { id: 'affordable', label: 'Alınabilir' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOverviewFilter(tab.id as 'all' | 'owned' | 'affordable')}
                    className={`px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-bold cursor-pointer ${
                      overviewFilter === tab.id
                        ? 'bg-[#0F2442] text-amber-200'
                        : 'bg-white border border-[#E5DAC1] text-[#4A4132]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-52">
                <Search className="w-3.5 h-3.5 text-[#6E624C] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={overviewSearch}
                  onChange={(e) => setOverviewSearch(e.target.value)}
                  placeholder="Şehir veya plaka ara..."
                  className="w-full pl-8 pr-2.5 py-1 rounded-xl bg-white border border-[#E5DAC1] text-xs outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2.5 sm:p-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {filteredOverviewCities.map((city) => {
                const owned = ownedCities[city.id];
                const hourly =
                  turkey && owned ? getCityHourlyIncome(turkey, city, owned) : 0;
                const affordable = !owned && liquidBalance >= city.purchasePrice;
                const invCount = owned ? getCityInvestmentCount(owned) : 0;
                const cityShock = getCityShockModifiers(activeShock, city);

                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      handleSelectCity(city.id);
                      setShowBuildOverviewModal(false);
                    }}
                    className={`text-left rounded-2xl border-2 p-2.5 transition-all cursor-pointer hover:brightness-98 ${
                      owned
                        ? 'bg-emerald-50 border-emerald-400'
                        : affordable
                        ? 'bg-amber-50 border-amber-400'
                        : 'bg-white border-[#E5DAC1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-[#1E1B18] truncate">
                        {String(city.plateNumber).padStart(2, '0')} · {city.name}
                      </span>
                      {owned ? (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9.5px] font-bold">
                          Sv.{owned.level}
                        </span>
                      ) : (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono-num font-bold ${
                            affordable
                              ? 'bg-amber-400 text-[#3B1E08]'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {formatGold(city.purchasePrice)}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[10px] text-[#5C513D] flex items-center justify-between gap-1">
                      <span className="truncate">
                        {REGION_NAMES[city.region] ?? 'Türkiye'}
                        {cityShock.affected && cityShock.incomeDeltaPct !== 0
                          ? ` · Vergi ${cityShock.incomeDeltaPct > 0 ? '+' : ''}%${cityShock.incomeDeltaPct}`
                          : ''}
                      </span>
                      {owned ? (
                        <span className="font-mono-num font-bold text-emerald-700 shrink-0">
                          {invCount} Yatırım · +{formatGold(hourly)}/sa
                        </span>
                      ) : (
                        <span className="shrink-0">{affordable ? 'Satın Alınabilir' : 'Kilitli'}</span>
                      )}
                    </div>
                  </button>
                );
              })}
              {filteredOverviewCities.length === 0 && (
                <div className="col-span-full py-8 text-center text-xs text-[#6E624C]">
                  Filtreye uygun şehir bulunamadı.
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Active City-Targeted Economic Shock Detail Modal */}
      {showShockModal && activeShock && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowShockModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 bg-[#051526]/82"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[95dvh] flex flex-col hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18] shadow-2xl"
          >
            <div
              className={`px-3.5 sm:px-4 py-2.5 sm:py-3 text-white border-b-2 border-amber-300 flex items-center justify-between gap-2 shrink-0 ${
                activeShock.isPositive
                  ? 'bg-gradient-to-r from-emerald-900 via-emerald-700 to-emerald-900'
                  : 'bg-gradient-to-r from-rose-950 via-rose-800 to-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {activeShock.isPositive ? (
                  <TrendingUp className="w-5 h-5 text-emerald-300 shrink-0" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-rose-200 shrink-0" />
                )}
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold font-display truncate">{activeShock.title}</h3>
                  <p className="text-[10.5px] text-amber-200 font-semibold">
                    {activeShock.startDay}–{activeShock.endDay}. Gün · Kalan {shockRemainingDays} Gün
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setShowShockModal(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 sm:p-4 space-y-2.5 sm:space-y-3 text-xs flex-1 min-h-0 overflow-y-auto overscroll-contain">
              <p className="leading-relaxed text-[#3B2E1E] font-medium">{activeShock.headline}</p>

              <div className="rounded-2xl bg-[#FAF4E4] border border-[#E5DAC1] p-3 space-y-1.5">
                <div className="font-bold text-[#1E1B18] flex items-center justify-between">
                  <span>Öncelikli Etki Alanı</span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#0F2442] text-amber-200 text-[10.5px]">
                    {activeShock.targetLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#5C513D]">Vergi &amp; Şehir Geliri</span>
                  <span
                    className={`font-mono-num font-bold ${
                      activeShock.primaryIncomeDeltaPct >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {activeShock.primaryIncomeDeltaPct > 0 ? '+' : ''}
                    %{activeShock.primaryIncomeDeltaPct}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#5C513D]">Yatırım İnşa Maliyeti</span>
                  <span
                    className={`font-mono-num font-bold ${
                      activeShock.primaryCostDeltaPct <= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {activeShock.primaryCostDeltaPct > 0 ? '+' : ''}
                    %{activeShock.primaryCostDeltaPct}
                  </span>
                </div>
              </div>

              {(activeShock.secondaryIncomeDeltaPct !== 0 ||
                activeShock.secondaryCostDeltaPct !== 0) && (
                <div className="rounded-2xl bg-white border border-[#E5DAC1] p-3 space-y-1">
                  <div className="font-bold text-[#4A4132] text-[11px]">Diğer Şehirler</div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#5C513D]">Vergi &amp; Şehir Geliri</span>
                    <span
                      className={`font-mono-num font-bold ${
                        activeShock.secondaryIncomeDeltaPct >= 0
                          ? 'text-emerald-700'
                          : 'text-rose-600'
                      }`}
                    >
                      {activeShock.secondaryIncomeDeltaPct > 0 ? '+' : ''}
                      %{activeShock.secondaryIncomeDeltaPct}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#5C513D]">Yatırım İnşa Maliyeti</span>
                    <span
                      className={`font-mono-num font-bold ${
                        activeShock.secondaryCostDeltaPct <= 0
                          ? 'text-emerald-700'
                          : 'text-rose-600'
                      }`}
                    >
                      {activeShock.secondaryCostDeltaPct > 0 ? '+' : ''}
                      %{activeShock.secondaryCostDeltaPct}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowShockModal(false)}
                className="w-full py-2 rounded-xl bg-[#0F2442] text-amber-200 font-bold text-xs cursor-pointer hover:brightness-110"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
      {/* Başmühendis Kaya Unlock Intro Modal (Fires when reaching 3 cities) */}
      {botUnlocked && bot?.unlockAckPending && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[55] flex items-center justify-center p-2 sm:p-3 bg-[#051526]/84"
        >
          <div className="w-full max-w-md max-h-[95dvh] flex flex-col hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18] shadow-2xl">
            <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-[#0F2442] via-[#1B3A6B] to-[#0F2442] text-white border-b-2 border-amber-300 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <HardHat className="w-5 h-5 text-amber-300 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold font-display truncate">
                    Yeni Yardımcı: Başmühendis Kaya
                  </h3>
                  <p className="text-[10.5px] text-amber-200 font-semibold">
                    {TURKEY_BOT_UNLOCK_CITY_COUNT} Şehir Barajı Aşıldı · Şehir Kalkınma Asistanı
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={onAcknowledgeBotUnlock}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 sm:p-4 space-y-2.5 sm:space-y-3 text-xs flex-1 min-h-0 overflow-y-auto overscroll-contain">
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-amber-400 shrink-0 bg-[#0F2442] shadow">
                  {!kayaImgError ? (
                    <img
                      src={kayaPortraitImg}
                      alt="Başmühendis Kaya"
                      referrerPolicy="no-referrer"
                      onError={() => setKayaImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-amber-300">
                      <HardHat className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="flex-1 rounded-2xl bg-[#FAF4E4] border border-[#E5DAC1] p-2.5 text-[11.5px] leading-relaxed text-[#3B2E1E]">
                  “Selam Patron! İlk şehrini kurdun. Beni bir kere işe alırsan artık{' '}
                  <strong>her zaman otomatik çalışırım</strong> — Türkiye&apos;den gelirleri
                  topladığında yarısı (<strong>%50</strong>) otomatik bütçeme aktarılır ve tüm
                  şehirlerindeki <strong>en düşük ücretli geliştirmeden başlayarak</strong> sırayla
                  hepsini büyütürüm.”
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#E5DAC1] p-3 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5C513D]">Kurulum &amp; Sözleşme Bedeli</span>
                  <span className="font-mono-num font-bold text-rose-600 text-right">
                    {formatGold(TURKEY_BOT_HIRE_COST)} (Tek Seferlik)
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5C513D]">Günlük Maaş &amp; Komisyon</span>
                  <span className="font-mono-num font-bold text-emerald-700 text-right">
                    Yok (%0 · Kalıcı Otomasyon)
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5C513D]">Bütçe Aktarımı</span>
                  <span className="font-bold text-[#1E1B18] text-right">
                    Gelir Toplayınca %50 Sana · %50 Kaya&apos;ya
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#EAE0CA]">
                  <span className="text-emerald-800 font-bold">Yükseltme Önceliği</span>
                  <span className="font-bold text-emerald-700 text-right">
                    En Düşük Ücretli Geliştirmeden Başlar
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setIsCityModalOpen(false);
                    setShowBuildOverviewModal(false);
                    onAcknowledgeBotUnlock();
                    setShowBotModal(true);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#EFE5CE] hover:bg-[#E5D7B8] text-[#3B1E08] font-bold text-xs cursor-pointer"
                >
                  Ofisi İncele
                </button>
                <button
                  type="button"
                  disabled={liquidBalance < TURKEY_BOT_HIRE_COST}
                  onClick={() => {
                    soundFX.playCashGain();
                    setIsCityModalOpen(false);
                    setShowBuildOverviewModal(false);
                    onHireBot();
                    setShowBotModal(true);
                  }}
                  className="flex-[1.35] py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#5AD026] to-[#2E8B10] border border-[#C7F9AA] text-white font-bold text-xs shadow cursor-pointer hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {liquidBalance >= TURKEY_BOT_HIRE_COST
                    ? `İşe Al (${formatGold(TURKEY_BOT_HIRE_COST)})`
                    : `Bakiye Yetersiz (${formatGold(TURKEY_BOT_HIRE_COST)})`}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Başmühendis Kaya Assistant Management Modal */}
      {showBotModal && botUnlocked && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowBotModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 bg-[#051526]/82"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[700px] max-h-[95dvh] flex flex-col hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18] shadow-2xl"
          >
            {/* Header */}
            <div className="px-3 sm:px-4 py-2 sm:py-2.5 [@media(max-height:480px)]:py-1.5 bg-gradient-to-r from-[#0F2442] via-[#1B3A6B] to-[#0F2442] text-white border-b-2 border-amber-300 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-amber-300 shrink-0 bg-[#091526]">
                  {!kayaImgError ? (
                    <img
                      src={kayaPortraitImg}
                      alt="Başmühendis Kaya"
                      referrerPolicy="no-referrer"
                      onError={() => setKayaImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-amber-300">
                      <HardHat className="w-5 h-5" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold font-display truncate">
                    {bot?.name ?? 'Başmühendis Kaya'}
                  </h3>
                  <p className="text-[10.5px] text-amber-200 truncate">
                    Otomatik Şehir İyileştirme &amp; Bütçe Koruma Asistanı
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {bot?.hired && (
                  <button
                    type="button"
                    onClick={onToggleBot}
                    className={`px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-all ${
                      bot.enabled
                        ? 'bg-emerald-500 border-emerald-200 text-white hover:bg-emerald-400'
                        : 'bg-slate-600 border-slate-400 text-slate-100 hover:bg-slate-500'
                    }`}
                  >
                    {bot.enabled ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Aktif · Duraklat</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Duraklatıldı · Başlat</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Kapat"
                  onClick={() => setShowBotModal(false)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-2.5 sm:p-3.5 [@media(max-height:480px)]:p-2 flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 overflow-y-auto overscroll-contain">
              {/* Left: Kaya Dialogue + Collected Turkey 50% Split Budget + Priority Rule */}
              <div className="flex flex-col gap-2.5 min-w-0">
                <div className="rounded-2xl bg-[#FAF4E4] border border-[#E5DAC1] p-2.5 text-[11px] leading-snug text-[#3B2E1E]">
                  <span className="font-bold text-[#0F2442]">Kaya: </span>
                  {bot?.lastRunSummary ??
                    (bot?.hired
                      ? 'Emrindeyim Patron! Türkiye’den gelirleri topladığında yarısı (%50) otomatik bütçeme aktarılır ve en ucuz yükseltmeden başlayarak geliştiririm.'
                      : 'Beni tek seferlik işe alırsan Türkiye’den gelir topladığında yarısı (%50) otomatik bana aktarılır; ben de şehirlerini en ucuz yükseltmeden başlayarak büyütürüm.')}
                </div>

                {/* Kaya Budget Pool Readout */}
                <div className="rounded-2xl bg-white border border-[#E5DAC1] p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1B18]">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Kaya Bütçe Havuzu (%50 Pay)</span>
                    </span>
                    <span className="font-mono-num text-[10.5px] font-bold text-emerald-700">
                      Havuz: {formatGold(botBudgetSnapshot.kayaBudgetReserve)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                    <div className="rounded-xl bg-[#FAF4E4] border border-[#EAE0CA] px-2.5 py-1.5">
                      <div className="text-[9.5px] text-[#6E624C] font-semibold">Bugün Kaya&apos;ya Giden</div>
                      <div className="font-mono-num font-bold text-[#1E1B18]">
                        {formatGold(botBudgetSnapshot.dailyBudgetCap)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1.5">
                      <div className="text-[9.5px] text-emerald-800 font-semibold">Biriken TR (%50 Payın)</div>
                      <div className="font-mono-num font-bold text-emerald-700">
                        {formatGold(botBudgetSnapshot.protectedReserve)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10.5px] pt-0.5 text-[#5C513D]">
                    <span>Bugün: {botBudgetSnapshot.upgradesUsedToday} Otomatik Yatırım</span>
                    <span className="font-mono-num font-bold text-[#1E1B18]">
                      Harcanan: {formatGold(botBudgetSnapshot.budgetSpentToday)}
                    </span>
                  </div>
                </div>

                {/* Automatic Upgrade Priority Info */}
                <div className="rounded-2xl bg-white border border-[#E5DAC1] p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1E1B18]">Otomatik Geliştirme Kuralı</span>
                    <span className="text-[10px] font-bold text-[#0F2442] bg-[#FAF4E4] border border-[#E5DAC1] px-2 py-0.5 rounded-lg">
                      En Düşük Ücret Öncelikli
                    </span>
                  </div>
                  <p className="text-[10.5px] leading-snug text-[#5C513D]">
                    Türkiye gelirlerini topladığında yarısı kasana, yarısı Kaya bütçesine aktarılır;
                    Kaya tüm şehirlerindeki açık şehir içi yatırımları ve şehirlerarası ulaşım
                    hatlarını (otoyol, deniz, hava) en düşük ücretten başlayarak otomatik kurar.
                  </p>
                </div>
              </div>

              {/* Right: Costs + Hire Button (only before hire) + Recent Upgrades */}
              <div className="flex flex-col gap-2.5 min-w-0">
                {/* Cost & Stats */}
                <div className="rounded-2xl bg-[#FAF4E4] border border-[#E5DAC1] p-2.5 space-y-1 text-[11px]">
                  <div className="font-bold text-[#1E1B18] mb-0.5">Sözleşme &amp; Bilanço</div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#5C513D]">Çalışma Modeli</span>
                    <span className="font-bold text-emerald-700">
                      {bot?.hired
                        ? bot.enabled
                          ? 'Otomatik (Gelir Toplayınca)'
                          : 'Duraklatıldı'
                        : 'Tek Seferlik İşe Alım'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#5C513D]">Günlük Maaş / Komisyon</span>
                    <span className="font-mono-num font-bold text-emerald-700">
                      0 Gold · %0
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#5C513D]">Mevcut Kaya Bütçesi</span>
                    <span className="font-mono-num font-bold text-[#0F2442]">
                      {formatGold(botBudgetSnapshot.kayaBudgetReserve)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-[#E5DAC1]">
                    <span className="text-[#5C513D]">Toplam Yükseltme / Harcanan</span>
                    <span className="font-mono-num font-bold text-[#1E1B18]">
                      {bot?.totalUpgradesBuilt ?? 0} · {formatGold(bot?.totalInvestmentSpent ?? 0)}
                    </span>
                  </div>
                </div>

                {/* Primary Hire Action (Removed manual run button since Kaya runs automatically on income collection) */}
                {!bot?.hired && (
                  <button
                    type="button"
                    disabled={liquidBalance < TURKEY_BOT_HIRE_COST}
                    onClick={onHireBot}
                    className="w-full min-h-[42px] rounded-2xl bg-gradient-to-b from-[#5AD026] to-[#2E8B10] border-2 border-[#C7F9AA] shadow-[0_3px_0_#1D5E07] text-white font-bold font-display text-sm flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <HardHat className="w-4 h-4 shrink-0" />
                    <span>Kaya&apos;yı İşe Al ({formatGold(TURKEY_BOT_HIRE_COST)})</span>
                  </button>
                )}

                {/* Recent Actions Log */}
                <div className="flex-1 min-h-[116px] rounded-2xl bg-white border border-[#E5DAC1] p-2.5 flex flex-col">
                  <div className="text-[11px] font-bold text-[#1E1B18] mb-1.5 shrink-0">
                    Kaya&apos;nın Son Yükseltmeleri
                  </div>
                  {(bot?.recentActions ?? []).length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-center text-[10.5px] text-[#6E624C] px-2">
                      Henüz otomatik yükseltme yapılmadı. Türkiye&apos;den gelir topladığında
                      gelirin yarısı (%50) otomatik Kaya bütçesine aktarılır ve en ucuz
                      yükseltmeler hemen kurulur.
                    </div>
                  ) : (
                    <div className="flex-1 overflow-y-auto overscroll-contain space-y-1 pr-0.5 max-h-[160px] [@media(max-height:480px)]:max-h-[115px]">
                      {(bot?.recentActions ?? []).map((act) => (
                        <div
                          key={act.id}
                          className="rounded-xl bg-[#FAF4E4] border border-[#EAE0CA] px-2 py-1 flex items-center justify-between gap-2 text-[10px]"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[#1E1B18] truncate">
                              {act.cityName} · {act.investmentName}
                              {act.leveledUpTo ? ` (Sv.${act.leveledUpTo}!)` : ''}
                            </div>
                            <div className="text-[9px] text-[#6E624C] font-mono-num">
                              {act.day}. Gün · En Düşük Ücret Önceliği
                            </div>
                          </div>
                          <span className="font-mono-num font-bold text-rose-600 shrink-0">
                            -{formatGold(act.totalCost)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

// Keep unused-export lint quiet for createEmptyInvestments helper if needed
export { createEmptyInvestments };

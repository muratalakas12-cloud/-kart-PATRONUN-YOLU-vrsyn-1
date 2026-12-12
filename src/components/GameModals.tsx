import { ReactNode, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Coins,
  Crown,
  Flame,
  Gift,
  Home,
  Landmark,
  Layers,
  Loader2,
  LogIn,
  LogOut,
  Megaphone,
  Music,
  RotateCcw,
  Scale,
  Settings,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  getClaimableTasksSummary,
  getNetWorth,
  getNextPropertyMilestone,
  getPendingGiftsSummary,
  getTotalDebt,
  getXpNeededForNextLevel,
} from '../engine/gameEngine';
import { getLevelEconomyMultiplier, getLevelTierInfo } from '../engine/levelTiers';
import {
  DailyTask,
  DailyTaskKind,
  ENVELOPES_PER_DAY,
  GameState,
  MAX_ENERGY,
  PROPERTY_MILESTONES,
} from '../types/game';
import { formatGold } from '../utils/format';
import playerAvatarFallback from '../assets/images/player_avatar_1796889936416.jpg';

interface StageOverlayModalProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  maxWidthClass?: string;
  onClose: () => void;
  children: ReactNode;
}

export function StageOverlayModal({
  title,
  subtitle,
  icon,
  maxWidthClass = 'max-w-3xl',
  onClose,
  children,
}: StageOverlayModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 [@media(max-height:480px)]:p-1.5 bg-[#04111F]/82"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} max-h-[96dvh] sm:max-h-[94dvh] flex flex-col hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18]`}
      >
        {/* Top 3D Sculpted Modal Ribbon Header */}
        <div className="relative overflow-hidden modal-header-3d text-white px-3 py-2 sm:px-5 sm:py-3 [@media(max-height:480px)]:px-3 [@media(max-height:480px)]:py-1.5 flex items-center justify-between gap-2.5 shrink-0">
          {/* Top Glass Rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-[2px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/70 to-transparent"
          />

          <div className="relative z-10 flex items-center gap-2 sm:gap-3 min-w-0">
            {icon && (
              <div className="relative modal-icon-plaque-3d w-8 h-8 sm:w-9 sm:h-9 [@media(max-height:480px)]:w-7 [@media(max-height:480px)]:h-7 rounded-xl flex items-center justify-center shrink-0">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1 top-0.5 h-1.5 rounded-full bg-white/35"
                />
                {icon}
              </div>
            )}
            <div className="min-w-0 flex flex-col">
              <h3 className="text-sm sm:text-lg [@media(max-height:480px)]:text-sm font-bold font-display leading-tight truncate drop-shadow-[0_2px_2px_rgba(7,17,36,0.68)]">
                {title}
              </h3>
              {subtitle && (
                <p className="text-[10px] sm:text-xs [@media(max-height:480px)]:text-[10px] font-medium text-sky-100/95 truncate drop-shadow-[0_1px_1px_rgba(7,17,36,0.45)]">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="relative z-10 modal-close-3d w-8 h-8 [@media(max-height:480px)]:w-7 [@media(max-height:480px)]:h-7 rounded-xl flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]" />
          </button>
        </div>

        {/* Scrollable 3D Content Well */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2.5 sm:p-4 [@media(max-height:480px)]:p-2 modal-body-3d">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

function getTaskCategoryVisual(kind: DailyTaskKind, isFootball = false) {
  switch (kind) {
    case 'OPEN_ENVELOPES':
      return {
        Icon: Layers,
        badgeBg: 'from-sky-100 to-sky-200 border-sky-300 text-sky-700',
      };
    case 'BANK_DEPOSIT':
      return {
        Icon: Landmark,
        badgeBg: 'from-indigo-100 to-sky-200 border-indigo-300 text-indigo-700',
      };
    case 'PAY_DEBT':
      return {
        Icon: Scale,
        badgeBg: 'from-rose-100 to-amber-100 border-rose-300 text-rose-700',
      };
    case 'COLLECT_CASH':
      return {
        Icon: Coins,
        badgeBg: 'from-emerald-100 to-emerald-200 border-emerald-300 text-emerald-700',
      };
    case 'VENTURE_WIN':
      return {
        Icon: isFootball ? Trophy : Building2,
        badgeBg: 'from-emerald-100 to-amber-100 border-emerald-300 text-emerald-700',
      };
    case 'VENTURE_STREAK':
      return {
        Icon: Flame,
        badgeBg: 'from-orange-100 to-amber-200 border-orange-300 text-orange-700',
      };
    case 'VENTURE_UPGRADE':
      return {
        Icon: Building2,
        badgeBg: 'from-amber-100 to-amber-200 border-amber-300 text-amber-800',
      };
    case 'VENTURE_REPUTATION':
    default:
      return {
        Icon: Star,
        badgeBg: 'from-amber-100 to-yellow-200 border-amber-300 text-amber-700',
      };
  }
}

function TaskAnimatedStatusBadge({
  task,
  isReady,
  isClaimed,
  isFootball,
  reducedMotion,
}: {
  task: DailyTask;
  isReady: boolean;
  isClaimed: boolean;
  isFootball: boolean;
  reducedMotion: boolean;
}) {
  const { Icon, badgeBg } = getTaskCategoryVisual(task.kind, isFootball);

  if (isClaimed) {
    return (
      <div className="relative w-10 h-10 sm:w-11 sm:h-11 shrink-0 flex items-center justify-center">
        {!reducedMotion && (
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.7, opacity: 0.7 }}
            animate={{ scale: [1, 1.24, 1], opacity: [0.45, 0, 0.45] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-xl bg-emerald-400/50"
          />
        )}
        <motion.div
          initial={reducedMotion ? undefined : { scale: 0.6, rotate: -25 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
          className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-2 border-emerald-200 text-white flex items-center justify-center shadow-[0_3px_0_#047857,0_6px_12px_rgba(6,95,70,0.28)]"
        >
          <motion.div
            animate={reducedMotion ? undefined : { scale: [1, 1.14, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <CheckCircle2 className="w-5 h-5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]" />
          </motion.div>
          <motion.span
            aria-hidden="true"
            animate={reducedMotion ? undefined : { rotate: [0, 18, -18, 0], scale: [0.9, 1.15, 0.9] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-300 border border-white text-[#3B1E08] flex items-center justify-center shadow"
          >
            <Sparkles className="w-2.5 h-2.5" />
          </motion.span>
        </motion.div>
      </div>
    );
  }

  if (isReady) {
    return (
      <div className="relative w-10 h-10 sm:w-11 sm:h-11 shrink-0 flex items-center justify-center">
        {!reducedMotion && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [0.95, 1.32, 0.95], opacity: [0.7, 0.1, 0.7] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-xl bg-amber-400/60"
          />
        )}
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  y: [0, -2.5, 0],
                  rotate: [0, -6, 6, 0],
                  scale: [1, 1.06, 1],
                }
          }
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#D97706] border-2 border-[#FFFBEB] text-[#3B1E08] flex items-center justify-center shadow-[0_3px_0_#92400E,0_6px_14px_rgba(180,83,9,0.34)]"
        >
          <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5 drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]" />
          <motion.span
            aria-hidden="true"
            animate={reducedMotion ? undefined : { scale: [0.85, 1.25, 0.85], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-500 border border-white text-white flex items-center justify-center shadow"
          >
            <CheckCircle2 className="w-2.5 h-2.5" />
          </motion.span>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-b border flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_0_rgba(120,53,15,0.12)] ${badgeBg}`}
    >
      <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
    </div>
  );
}

interface DailyTasksModalProps {
  state: GameState;
  onClaimTask: (taskId: string) => void;
  onClaimAllTasks: () => void;
  onClose: () => void;
}

export function DailyTasksModal({
  state,
  onClaimTask,
  onClaimAllTasks,
  onClose,
}: DailyTasksModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const tasks = state.dailyTasks ?? [];
  const hasVentureTasks = tasks.some((t) => t.kind.startsWith('VENTURE_'));
  const claimedToday = tasks.filter((t) => t.claimed);
  const completedTodayCount = tasks.filter((t) => t.claimed || t.progress >= t.target).length;
  const claimedCount = claimedToday.length;
  const isFootball = state.venture?.kind === 'football';

  const claimable = getClaimableTasksSummary(state);
  const ongoingToday = tasks.filter((t) => !t.claimed && t.progress < t.target);
  const activeTasks = [...claimable.readyToday, ...claimable.readyArchive, ...ongoingToday];
  const visibleTasks = [...activeTasks, ...claimedToday];

  // Detaylı ödül çubukları hesaplamaları (bugünkü görev havuzu + arşiv)
  const archiveCash = claimable.readyArchive.reduce((s, t) => s + t.rewardCash, 0);
  const archiveXp = claimable.readyArchive.reduce((s, t) => s + t.rewardXp, 0);
  const claimedCashToday = claimedToday.reduce((s, t) => s + t.rewardCash, 0);
  const claimedXpToday = claimedToday.reduce((s, t) => s + t.rewardXp, 0);
  const readyCashAll = claimable.totalCash;
  const readyXpAll = claimable.totalXp;
  const totalPoolCash = Math.max(
    1,
    tasks.reduce((s, t) => s + t.rewardCash, 0) + archiveCash
  );
  const totalPoolXp = Math.max(
    1,
    tasks.reduce((s, t) => s + t.rewardXp, 0) + archiveXp
  );
  const maxTaskCash = Math.max(1, ...visibleTasks.map((t) => t.rewardCash));
  const maxTaskXp = Math.max(1, ...visibleTasks.map((t) => t.rewardXp));

  const claimedCashPct = Math.min(100, Math.round((claimedCashToday / totalPoolCash) * 100));
  const readyCashPct = Math.min(
    100 - claimedCashPct,
    Math.round((readyCashAll / totalPoolCash) * 100)
  );
  const claimedXpPct = Math.min(100, Math.round((claimedXpToday / totalPoolXp) * 100));
  const readyXpPct = Math.min(100 - claimedXpPct, Math.round((readyXpAll / totalPoolXp) * 100));

  const completionPct =
    tasks.length > 0 ? Math.min(100, Math.round((completedTodayCount / tasks.length) * 100)) : 100;
  const xpNeeded = getXpNeededForNextLevel(state.level ?? 1);
  const levelXpPct = Math.min(100, Math.round(((state.xp ?? 0) / Math.max(1, xpNeeded)) * 100));
  const allTodayClaimed = tasks.length > 0 && ongoingToday.length === 0 && claimable.totalCount === 0;

  return (
    <StageOverlayModal
      title={`Günlük Görevler · ${state.day}. Gün (${claimedCount}/${tasks.length})`}
      subtitle={
        claimable.readyArchive.length > 0
          ? `${claimable.readyArchive.length} geçmiş görev ödülü birikmiş durumda`
          : hasVentureTasks
          ? `${state.venture?.name ?? 'Kurum'} başarı görevleri dahil ${tasks.length} günlük görev`
          : 'Alınmayan tamamlanmış görev ödülleri birikir ve toplu alınabilir'
      }
      icon={<ClipboardCheck className="w-4 h-4 text-amber-300" />}
      maxWidthClass="max-w-xl"
      onClose={onClose}
    >
      <div className="space-y-2 sm:space-y-2.5 [@media(max-height:480px)]:space-y-1.5">
        {/* Detaylı Günlük Ödül & İlerleme Çubukları Paneli */}
        <div className="modal-card-3d rounded-2xl p-2.5 sm:p-3 space-y-2 border-2 border-[#E2D2AC]">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold font-display text-[#3B1E08]">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Günlük Ödül İlerleme Çubukları</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold font-mono-num">
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-800">
                {completedTodayCount}/{tasks.length} Tamam
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900">
                Sv.{state.level ?? 1} (%{levelXpPct})
              </span>
            </div>
          </div>

          {/* Görev Tamamlama Segmentli Çubuğu */}
          <div className="space-y-0.5">
            <div className="flex items-center justify-between text-[10px] font-bold text-[#5C513D]">
              <span>Görev Tamamlama Oranı</span>
              <span className="font-mono-num text-[#1E1B18]">
                {claimedCount} Alındı · {claimable.totalCount} Hazır · %{completionPct}
              </span>
            </div>
            <div className="relative h-2.5 rounded-full bg-[#EFE5CE] border border-[#D8C79F] overflow-hidden shadow-inner">
              <motion.div
                initial={prefersReducedMotion ? false : { width: 0 }}
                animate={{ width: `${completionPct}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400"
              >
                {!prefersReducedMotion && completionPct > 0 && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ['-100%', '220%'] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                  />
                )}
              </motion.div>
              {tasks.length > 1 &&
                Array.from({ length: tasks.length - 1 }).map((_, idx) => (
                  <span
                    key={idx}
                    aria-hidden="true"
                    style={{ left: `${((idx + 1) / tasks.length) * 100}%` }}
                    className="absolute inset-y-0 w-[1.5px] bg-white/75"
                  />
                ))}
            </div>
          </div>

          {/* Detaylı Gold & XP Ödül Havuzu Çubukları */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
            <div className="rounded-xl bg-[#FAF4E4] border border-[#E5DAC1] px-2.5 py-1.5 space-y-1">
              <div className="flex items-center justify-between gap-1 text-[10.5px] font-bold">
                <span className="inline-flex items-center gap-1 text-emerald-800">
                  <Coins className="w-3 h-3 text-emerald-600" />
                  <span>Nakit Ödül Havuzu</span>
                </span>
                <span className="font-mono-num text-emerald-700">
                  {formatGold(claimedCashToday + readyCashAll)} / {formatGold(totalPoolCash)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#E8DEC4] border border-[#D7C79E] overflow-hidden flex">
                <motion.div
                  initial={prefersReducedMotion ? false : { width: 0 }}
                  animate={{ width: `${claimedCashPct}%` }}
                  transition={{ duration: 0.4 }}
                  className="h-full bg-emerald-500"
                  title="Alınan Nakit"
                />
                <motion.div
                  initial={prefersReducedMotion ? false : { width: 0 }}
                  animate={{ width: `${readyCashPct}%` }}
                  transition={{ duration: 0.45 }}
                  className="h-full bg-amber-400"
                  title="Alınmaya Hazır Nakit"
                />
              </div>
              <div className="flex items-center justify-between text-[9.5px] font-semibold text-[#6E624C] font-mono-num">
                <span>Alınan: {formatGold(claimedCashToday)}</span>
                <span className="text-amber-800 font-bold">
                  Hazır: +{formatGold(readyCashAll)}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF4E4] border border-[#E5DAC1] px-2.5 py-1.5 space-y-1">
              <div className="flex items-center justify-between gap-1 text-[10.5px] font-bold">
                <span className="inline-flex items-center gap-1 text-amber-800">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-600" />
                  <span>XP Ödül Havuzu</span>
                </span>
                <span className="font-mono-num text-amber-800">
                  {claimedXpToday + readyXpAll} / {totalPoolXp} XP
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#E8DEC4] border border-[#D7C79E] overflow-hidden flex">
                <motion.div
                  initial={prefersReducedMotion ? false : { width: 0 }}
                  animate={{ width: `${claimedXpPct}%` }}
                  transition={{ duration: 0.4 }}
                  className="h-full bg-sky-500"
                  title="Alınan XP"
                />
                <motion.div
                  initial={prefersReducedMotion ? false : { width: 0 }}
                  animate={{ width: `${readyXpPct}%` }}
                  transition={{ duration: 0.45 }}
                  className="h-full bg-amber-400"
                  title="Alınmaya Hazır XP"
                />
              </div>
              <div className="flex items-center justify-between text-[9.5px] font-semibold text-[#6E624C] font-mono-num">
                <span>Alınan: {claimedXpToday} XP</span>
                <span className="text-amber-800 font-bold">Hazır: +{readyXpAll} XP</span>
              </div>
            </div>
          </div>
        </div>

        {claimable.totalCount >= 2 && (
          <div className="rounded-xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-amber-100/90 to-emerald-50 px-2.5 sm:px-3 py-1.5 sm:py-2 [@media(max-height:480px)]:py-1.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-[#1E1B18]">
                {claimable.totalCount} Görev Ödülü Hazır!
              </div>
              <div className="text-[10.5px] sm:text-[11px] font-mono-num font-bold flex items-center gap-2">
                <span className="text-emerald-700">+{formatGold(claimable.totalCash)}</span>
                <span className="text-amber-700">+{claimable.totalXp} XP</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClaimAllTasks}
              className="hud-gold-cta px-3 sm:px-3.5 py-1.5 rounded-xl text-[#3B1E08] font-bold font-display text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tümünü Toplu Al ({claimable.totalCount})</span>
            </button>
          </div>
        )}

        {allTodayClaimed && (
          <div className="modal-card-3d rounded-2xl p-3 sm:p-4 text-center space-y-1.5 border-2 border-emerald-300 bg-gradient-to-b from-emerald-50/90 to-white">
            <div className="relative w-12 h-12 mx-auto flex items-center justify-center">
              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [0.95, 1.38, 0.95], opacity: [0.6, 0, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-2xl bg-emerald-400/50"
                />
              )}
              <motion.div
                initial={prefersReducedMotion ? undefined : { scale: 0.5, rotate: -15 }}
                animate={
                  prefersReducedMotion
                    ? { scale: 1, rotate: 0 }
                    : { scale: 1, y: [0, -3, 0], rotate: [0, -4, 4, 0] }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0.2 }
                    : {
                        scale: { type: 'spring', stiffness: 360, damping: 18 },
                        y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
                        rotate: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
                      }
                }
                className="relative w-11 h-11 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-2 border-emerald-200 flex items-center justify-center text-white shadow-[0_4px_0_#047857,0_8px_16px_rgba(6,95,70,0.28)]"
              >
                <Trophy className="w-5.5 h-5.5 text-amber-200 drop-shadow" />
                <motion.span
                  aria-hidden="true"
                  animate={prefersReducedMotion ? undefined : { scale: [0.8, 1.25, 0.8] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-300 border-2 border-white text-[#3B1E08] flex items-center justify-center shadow"
                >
                  <CheckCircle2 className="w-3 h-3" />
                </motion.span>
              </motion.div>
            </div>
            <div className="text-sm sm:text-base font-bold font-display text-[#1E1B18]">
              Bugünkü Tüm Görevler Tamamlandı!
            </div>
            <p className="text-xs text-[#5C513D]">
              Tüm ödülleri topladın. Yeni görevler{' '}
              <span className="font-bold text-[#1E1B18]">{state.day + 1}. günde</span> tekrar görev
              çubuğunda yerini alacak.
            </p>
          </div>
        )}

        {visibleTasks.length > 0 && (
          <AnimatePresence initial={false} mode="popLayout">
            {visibleTasks.map((task) => {
              const pct = Math.min(100, Math.round((task.progress / Math.max(1, task.target)) * 100));
              const isClaimed = Boolean(task.claimed);
              const isReady = !isClaimed && task.progress >= task.target;
              const isMoneyTask =
                task.kind === 'BANK_DEPOSIT' ||
                task.kind === 'PAY_DEBT' ||
                task.kind === 'COLLECT_CASH';
              const isPercentTask = task.kind === 'VENTURE_REPUTATION';
              const isVentureTask = task.kind.startsWith('VENTURE_');
              const isArchivedDay = typeof task.day === 'number' && task.day < state.day;

              const cashSharePct = Math.max(12, Math.round((task.rewardCash / maxTaskCash) * 100));
              const xpSharePct = Math.max(12, Math.round((task.rewardXp / maxTaskXp) * 100));

              return (
                <motion.div
                  key={task.id}
                  layout="position"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 24, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className={`rounded-xl border-2 px-2.5 sm:px-3 py-2 [@media(max-height:480px)]:py-1.5 flex items-center justify-between gap-2.5 sm:gap-3 shadow-xs ${
                    isClaimed
                      ? 'bg-gradient-to-b from-emerald-50/90 to-emerald-100/50 border-emerald-300'
                      : isReady
                      ? 'bg-gradient-to-b from-amber-50 to-amber-100/90 border-amber-400'
                      : isVentureTask
                      ? 'bg-gradient-to-b from-[#FFFDF8] to-[#FEF3C7]/60 border-amber-300'
                      : 'bg-white border-[#E5DAC1]'
                  }`}
                >
                  <TaskAnimatedStatusBadge
                    task={task}
                    isReady={isReady}
                    isClaimed={isClaimed}
                    isFootball={isFootball}
                    reducedMotion={prefersReducedMotion}
                  />

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex items-center gap-1.5">
                        {isArchivedDay && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-200/80 border border-amber-400 text-[9.5px] font-bold text-[#3B1E08] shrink-0">
                            {task.day}. Gün
                          </span>
                        )}
                        {isVentureTask && (
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-bold shrink-0 border ${
                              isFootball
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-sky-100 text-sky-800 border-sky-300'
                            }`}
                          >
                            {isFootball ? (
                              <Trophy className="w-2.5 h-2.5" />
                            ) : (
                              <Building2 className="w-2.5 h-2.5" />
                            )}
                            {isFootball ? 'Kulüp' : 'Holding'}
                          </span>
                        )}
                        <span
                          className={`text-xs sm:text-sm font-bold truncate ${
                            isClaimed ? 'text-emerald-950' : 'text-[#1E1B18]'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>

                      <div className="shrink-0">
                        {isClaimed ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[10px] font-bold shadow-xs whitespace-nowrap">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Alındı</span>
                          </span>
                        ) : isReady ? (
                          <motion.button
                            type="button"
                            whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                            onClick={() => onClaimTask(task.id)}
                            className="hud-gold-cta px-2.5 sm:px-3 py-1 rounded-lg text-[#3B1E08] font-bold text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Ödülü Al</span>
                          </motion.button>
                        ) : (
                          <span className="px-2 py-0.5 rounded-lg bg-[#F3E9D2] text-[#6E624C] text-[10.5px] font-bold font-mono-num">
                            %{pct}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Görev Hedef İlerleme Çubuğu */}
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-[#EFE5CE] overflow-hidden border border-[#DFD2B4]">
                        <motion.div
                          initial={prefersReducedMotion ? false : { width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.35 }}
                          className={`h-full rounded-full ${
                            isClaimed
                              ? 'bg-emerald-500'
                              : isReady
                              ? 'bg-amber-500'
                              : isVentureTask
                              ? 'bg-emerald-500'
                              : 'bg-sky-500'
                          }`}
                        />
                      </div>
                      <span className="text-[10px] font-mono-num font-bold text-[#5C513D] whitespace-nowrap shrink-0">
                        {isMoneyTask
                          ? `${formatGold(task.progress)} / ${formatGold(task.target)}`
                          : isPercentTask
                          ? `%${task.progress} / %${task.target}`
                          : `${task.progress} / ${task.target}`}
                      </span>
                    </div>

                    {/* Görev Bazlı Detaylı Gold & XP Ödül Çubukları */}
                    <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                      <div className="rounded-lg bg-[#FAF4E4]/90 border border-[#E5DAC1] px-1.5 py-1 space-y-0.5">
                        <div className="flex items-center justify-between text-[9.5px] font-bold font-mono-num">
                          <span className="text-emerald-800">Nakit Ödül</span>
                          <span className="text-emerald-700">+{formatGold(task.rewardCash)}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#E6DBC0] overflow-hidden">
                          <motion.div
                            initial={prefersReducedMotion ? false : { width: 0 }}
                            animate={{
                              width: `${isClaimed || isReady ? cashSharePct : Math.max(8, Math.round((cashSharePct * pct) / 100))}%`,
                            }}
                            transition={{ duration: 0.35 }}
                            className={`h-full rounded-full ${
                              isClaimed
                                ? 'bg-emerald-500'
                                : isReady
                                ? 'bg-gradient-to-r from-emerald-500 to-amber-400'
                                : 'bg-emerald-400/75'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="rounded-lg bg-[#FAF4E4]/90 border border-[#E5DAC1] px-1.5 py-1 space-y-0.5">
                        <div className="flex items-center justify-between text-[9.5px] font-bold font-mono-num">
                          <span className="text-amber-800">Seviye XP</span>
                          <span className="text-amber-700">+{task.rewardXp} XP</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#E6DBC0] overflow-hidden">
                          <motion.div
                            initial={prefersReducedMotion ? false : { width: 0 }}
                            animate={{
                              width: `${isClaimed || isReady ? xpSharePct : Math.max(8, Math.round((xpSharePct * pct) / 100))}%`,
                            }}
                            transition={{ duration: 0.35 }}
                            className={`h-full rounded-full ${
                              isClaimed
                                ? 'bg-sky-500'
                                : isReady
                                ? 'bg-amber-500'
                                : 'bg-amber-400/80'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </StageOverlayModal>
  );
}

interface DailyGiftModalProps {
  state: GameState;
  lastGiftResult: {
    rewardCash: number;
    rewardXp: number;
    energyGained?: number;
    label: string;
    dailyClaimed?: number;
    levelsClaimed?: number;
    totalClaimed?: number;
  } | null;
  onClaimGift: () => void;
  onClose: () => void;
}

export function DailyGiftModal({
  state,
  lastGiftResult,
  onClaimGift,
  onClose,
}: DailyGiftModalProps) {
  const pending = getPendingGiftsSummary(state);
  const hasPending = pending.totalCount > 0;
  const remainingEnvelopes = Math.max(0, ENVELOPES_PER_DAY - state.envelopesOpenedToday);

  return (
    <StageOverlayModal
      title="Hediye & Seviye Ödülleri"
      subtitle="Alınmayan günlük hediyeler ve seviye ödülleri burada birikir"
      icon={<Gift className="w-4 h-4 text-amber-300" />}
      maxWidthClass="max-w-md"
      onClose={onClose}
    >
      <div className="text-center space-y-2.5 sm:space-y-3 py-1 sm:py-2 [@media(max-height:480px)]:space-y-2 [@media(max-height:480px)]:py-0.5">
        <div className="relative mx-auto w-16 h-16 sm:w-22 sm:h-22 [@media(max-height:480px)]:w-14 [@media(max-height:480px)]:h-14 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute bottom-0.5 w-14 sm:w-16 h-2.5 sm:h-3 rounded-full bg-amber-950/20"
          />
          <motion.div
            animate={
              !hasPending
                ? { scale: 1, rotate: 0 }
                : { y: [0, -6, 0], rotate: [0, -2.5, 2.5, 0] }
            }
            transition={{ type: 'tween', repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            className={`relative w-16 h-16 sm:w-20 sm:h-20 [@media(max-height:480px)]:w-14 [@media(max-height:480px)]:h-14 rounded-2xl sm:rounded-3xl flex items-center justify-center border-2 ${
              !hasPending
                ? 'bg-gradient-to-b from-emerald-100 to-emerald-200 border-emerald-400 text-emerald-700 shadow-[inset_0_2px_2px_rgba(255,255,255,0.85),0_5px_0_#047857,0_10px_18px_rgba(6,78,59,0.25)]'
                : 'bg-gradient-to-br from-rose-400 via-rose-500 to-amber-500 border-amber-200 text-white shadow-[inset_0_2px_3px_rgba(255,255,255,0.65),0_6px_0_#9f1239,0_14px_24px_rgba(159,18,57,0.38)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-2 top-1 h-2 rounded-full bg-white/35"
            />
            <Gift className="w-8 h-8 sm:w-10 sm:h-10 [@media(max-height:480px)]:w-7 [@media(max-height:480px)]:h-7 drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]" />
            {pending.totalCount > 1 && (
              <span className="absolute -top-2 -right-2 min-w-[24px] h-6 px-1.5 rounded-full bg-amber-300 border-2 border-white text-[#3B1E08] font-mono-num font-bold text-xs flex items-center justify-center shadow">
                {pending.totalCount}x
              </span>
            )}
          </motion.div>
        </div>

        {lastGiftResult ? (
          <div className="space-y-2.5">
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3 sm:p-3.5 space-y-1">
              <div className="text-xs font-bold text-emerald-800">{lastGiftResult.label} Açıldı!</div>
              <div className="text-xl font-bold font-mono-num text-emerald-700">
                +{formatGold(lastGiftResult.rewardCash)}
              </div>
              <div className="text-xs font-bold text-amber-700">
                +{lastGiftResult.rewardXp} Seviye XP
                {(lastGiftResult.energyGained ?? 0) > 0
                  ? ` · +${lastGiftResult.energyGained} ⚡ Enerji`
                  : ''}
              </div>
              {(lastGiftResult.totalClaimed ?? 1) > 1 && (
                <div className="text-[11px] font-semibold text-emerald-800/90 pt-0.5">
                  {(lastGiftResult.dailyClaimed ?? 0) > 0
                    ? `${lastGiftResult.dailyClaimed} Günlük Hediye`
                    : ''}
                  {(lastGiftResult.dailyClaimed ?? 0) > 0 &&
                  (lastGiftResult.levelsClaimed ?? 0) > 0
                    ? ' + '
                    : ''}
                  {(lastGiftResult.levelsClaimed ?? 0) > 0
                    ? `${lastGiftResult.levelsClaimed} Seviye Ödülü`
                    : ''}{' '}
                  toplu olarak hesabına eklendi.
                </div>
              )}
            </div>

            {hasPending && (
              <button
                type="button"
                onClick={onClaimGift}
                className="hud-gold-cta w-full min-h-[42px] [@media(max-height:480px)]:min-h-[38px] px-4 py-2 rounded-2xl text-[#3B1E08] font-bold font-display text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {pending.totalCount === 1
                    ? `Yeni Seviye Ödülünü Al (Sv. ${pending.toLevel})`
                    : `${pending.totalCount} Yeni Ödülü Toplu Al`}
                </span>
              </button>
            )}
          </div>
        ) : !hasPending ? (
          <div className="bg-[#FAF4E4] border border-[#E5DAC1] rounded-2xl p-3 sm:p-3.5 space-y-1">
            <div className="text-sm font-bold text-[#1E1B18]">
              Tüm Hediyeler Toplandı ({state.day}. Gün · Sv. {state.level ?? 1})
            </div>
            <p className="text-xs text-[#5C513D]">
              Yeni günlük hediye için kalan{' '}
              <strong className="font-mono-num">{remainingEnvelopes}</strong> kartı tamamlayıp{' '}
              <strong>{state.day + 1}. Güne</strong> geçebilir ya da seviye atlayabilirsin. Almayı
              unuttuğun tüm ödüller burada birikir.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 sm:space-y-3">
            {pending.totalCount > 1 ? (
              <div className="modal-card-3d rounded-2xl p-2.5 sm:p-3 space-y-2 text-left">
                <div className="text-xs font-bold text-[#1E1B18] text-center">
                  <strong className="text-amber-800">{pending.totalCount} birikmiş ödül</strong> tek
                  tıkla alınmaya hazır!
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-bold">
                  {pending.dailyCount > 0 && (
                    <span className="px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800">
                      {pending.dailyCount === 1
                        ? `${pending.toDay}. Gün Hediyesi`
                        : `${pending.dailyCount}x Günlük Hediye (${pending.fromDay}.–${pending.toDay}. Gün)`}
                    </span>
                  )}
                  {pending.levelCount > 0 && (
                    <span className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-900">
                      {pending.levelCount === 1
                        ? `Sv. ${pending.toLevel} Ödülü`
                        : `${pending.levelCount}x Seviye Ödülü (Sv. ${pending.fromLevel}–${pending.toLevel})`}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-[#5C513D]">
                {pending.dailyCount === 1 ? (
                  <>
                    <strong>{pending.toDay}. Güne</strong> özel sürpriz nakit, XP ve +2 Enerji paketin
                    hazır!
                  </>
                ) : (
                  <>
                    <strong>Seviye {pending.toLevel}</strong> ödül kutun hazır! Sürpriz nakit, XP ve
                    +1 Enerji kazan.
                  </>
                )}
              </p>
            )}

            <button
              type="button"
              onClick={onClaimGift}
              className="hud-gold-cta w-full min-h-[44px] [@media(max-height:480px)]:min-h-[38px] px-5 py-2.5 rounded-2xl text-[#3B1E08] font-bold font-display text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {pending.totalCount > 1
                  ? `${pending.totalCount} Hediyeyi Toplu Al`
                  : 'Hediyeyi Aç'}
              </span>
            </button>
          </div>
        )}
      </div>
    </StageOverlayModal>
  );
}

interface RecentEventsModalProps {
  state: GameState;
  onClose: () => void;
}

export function RecentEventsModal({ state, onClose }: RecentEventsModalProps) {
  return (
    <StageOverlayModal
      title="Son Olaylar Geçmişi"
      subtitle={`Son ${state.recentLogs.length} işlem kaydı`}
      icon={<Megaphone className="w-4 h-4 text-amber-300" />}
      maxWidthClass="max-w-xl"
      onClose={onClose}
    >
      {state.recentLogs.length === 0 ? (
        <div className="modal-card-3d rounded-2xl py-8 px-4 text-center text-xs font-semibold text-[#6E624C]">
          Henüz işlem kaydı yok. Masadaki 3 karttan birini seçerek başla!
        </div>
      ) : (
        <div className="space-y-2">
          {state.recentLogs.map((log) => (
            <div
              key={log.id}
              className={`rounded-2xl border-2 px-3 py-2 flex items-center justify-between gap-3 shadow-xs ${
                log.isPositive
                  ? 'bg-gradient-to-b from-white via-[#F6FEF9] to-emerald-50/70 border-emerald-200'
                  : 'bg-gradient-to-b from-white via-[#FFF7F7] to-rose-50/70 border-rose-200'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-lg bg-gradient-to-b from-[#FFFDF7] to-[#EFE1C0] border border-[#D9C79E] text-[#4A3718] shadow-[0_1.5px_0_#C9B486] shrink-0">
                    G{log.day}·#{log.envelopeNumber}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#1E1B18] truncate">
                    {log.title}
                  </span>
                </div>
                <p className="text-[11px] text-[#5C513D] truncate mt-0.5">{log.summary}</p>
              </div>
              <span
                className={`font-mono-num font-bold text-xs sm:text-sm px-2.5 py-1 rounded-xl border whitespace-nowrap shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_0_rgba(0,0,0,0.08)] ${
                  log.isPositive
                    ? 'bg-emerald-100/90 border-emerald-300 text-emerald-700'
                    : 'bg-rose-100/90 border-rose-300 text-rose-700'
                }`}
              >
                {log.amountText}
              </span>
            </div>
          ))}
        </div>
      )}
    </StageOverlayModal>
  );
}

interface SettingsProfileModalProps {
  mode: 'settings' | 'profile';
  state: GameState;
  muted: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  sfxEnabled: boolean;
  sfxVolume: number;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onChangeMusicVolume: (volume: number) => void;
  onToggleSfx: () => void;
  onChangeSfxVolume: (volume: number) => void;
  onRequestReset: () => void;
  onClose: () => void;
}

export function SettingsProfileModal({
  mode,
  state,
  muted,
  musicEnabled,
  musicVolume,
  sfxEnabled,
  sfxVolume,
  onToggleMute,
  onToggleMusic,
  onChangeMusicVolume,
  onToggleSfx,
  onChangeSfxVolume,
  onRequestReset,
  onClose,
}: SettingsProfileModalProps) {
  const { user, authReady, signingIn, authError, signInWithGoogle, signOutUser } = useAuth();
  const [showRules, setShowRules] = useState(mode === 'settings');

  const playerLevel = state.level ?? 1;
  const xpNeeded = getXpNeededForNextLevel(playerLevel);
  const xpPct = Math.min(100, Math.round(((state.xp ?? 0) / xpNeeded) * 100));
  const tierInfo = getLevelTierInfo(playerLevel);
  const econMult = getLevelEconomyMultiplier(playerLevel);
  const netWorth = getNetWorth(state);
  const totalDebt = getTotalDebt(state.debts);
  const playerName =
    state.playerName && state.playerName !== 'Oyuncu'
      ? state.playerName
      : user?.displayName || user?.email?.split('@')[0] || state.playerName || 'Oyuncu';
  const avatarSrc = user?.photoURL || playerAvatarFallback;

  return (
    <StageOverlayModal
      title={mode === 'profile' ? 'Oyuncu Profili' : 'Oyun Ayarları'}
      subtitle={mode === 'profile' ? 'Seviye, varlık ve bulut hesabı' : 'Ses, bulut kayıt ve kurallar'}
      icon={
        mode === 'profile' ? (
          <Crown className="w-4 h-4 text-amber-300" />
        ) : (
          <Settings className="w-4 h-4 text-amber-300" />
        )
      }
      maxWidthClass="max-w-lg"
      onClose={onClose}
    >
      <div className="space-y-3">
        {/* Profile Header Card */}
        <div className="bg-white border-2 border-[#E5DAC1] rounded-2xl p-3 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={avatarSrc}
              alt={playerName}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full border-2 border-amber-400 object-cover shrink-0 shadow-[0_3px_0_#b45309,0_6px_12px_rgba(15,23,42,0.2)]"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-[#1E1B18] truncate">{playerName}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold ${
                    state.playerGender === 'female'
                      ? 'bg-pink-100 text-pink-800'
                      : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {state.playerGender === 'female' ? 'Kadın' : 'Erkek'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-600" />
                <span>Seviye {playerLevel}</span>
                <span className="text-[#857860] font-mono-num">
                  ({state.xp ?? 0} / {xpNeeded} XP)
                </span>
              </div>
              <div className="text-[10.5px] font-semibold text-[#5C513D] mt-0.5">
                {tierInfo.rangeLabel} · {tierInfo.title} · Ekonomi x{econMult}
              </div>
              <div className="w-40 h-2 rounded-full bg-[#EFE5CE] overflow-hidden mt-1">
                <div
                  className="h-full bg-amber-400 rounded-full"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[10px] text-[#6E624C] font-bold">Net Servet</div>
            <div
              className={`text-sm font-bold font-mono-num ${
                netWorth >= 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {formatGold(netWorth)}
            </div>
            <div className="text-[10px] font-bold text-sky-700 font-mono-num mt-0.5">
              Kredi: {state.creditScore ?? 70}/100 · ⚡ {state.energy ?? MAX_ENERGY}/{MAX_ENERGY}
            </div>
            {(state.propertyTier ?? 0) > 0 && (
              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 mt-0.5">
                <Home className="w-3 h-3" />{' '}
                {PROPERTY_MILESTONES.find((m) => m.tier === state.propertyTier)?.title ??
                  '1+1 Ev Sahibi'}
              </div>
            )}
          </div>
        </div>

        {/* Cloud Auth Status */}
        {authReady && (
          <div className="bg-[#FAF4E4] border-2 border-[#E5DAC1] rounded-2xl p-3 space-y-1.5 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              {user ? (
                <>
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <Cloud className="w-3.5 h-3.5" />
                      <span>Google Bulut Kayıt Aktif</span>
                    </div>
                    <div className="text-[11px] text-[#5C513D] truncate">{user.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="modal-btn-3d px-3 py-1.5 rounded-xl bg-white border border-[#DFD2B4] hover:bg-[#F3E9D2] text-[#4A4132] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Çıkış</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1E1B18]">Bulut Kayıt Kapalı</div>
                    <div className="text-[11px] text-[#5C513D]">
                      İlerlemeyi kaydetmek ve gerçek sıraya girmek için giriş yap.
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => void signInWithGoogle()}
                    className="btn-game-emerald px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    {signingIn ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <LogIn className="w-3.5 h-3.5" />
                    )}
                    <span>Google Giriş</span>
                  </button>
                </>
              )}
            </div>
            {authError && (
              <p className="text-[11px] text-rose-700 font-semibold leading-snug">{authError}</p>
            )}
          </div>
        )}

        {/* Background Lounge Music & Sound Effects Controls */}
        <div className="space-y-2.5">
          <div className="bg-[#FAF4E4] border-2 border-[#E5DAC1] rounded-2xl p-3 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1B18]">
                  <Music className="w-3.5 h-3.5 text-amber-700" />
                  <span>Arka Plan Müziği (Lüks Lounge)</span>
                </div>
                <div className="text-[11px] text-[#5C513D]">
                  {muted
                    ? 'Genel ses kapalı olduğu için müzik şu an sessizde.'
                    : musicEnabled
                    ? 'Rahatlatıcı piyano ve yaylı ambiyans aktif.'
                    : 'Arka plan müziği duraklatıldı.'}
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleMusic}
                className={`modal-btn-3d px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  musicEnabled && !muted
                    ? 'bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-500'
                    : 'bg-white border-[#DFD2B4] text-[#4A4132] hover:bg-[#F3E9D2]'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span>{musicEnabled && !muted ? 'Müzik Açık' : 'Müzik Kapalı'}</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-bold text-[#5C513D] shrink-0">Ses Seviyesi</span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(musicVolume * 100)}
                onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                aria-label="Arka Plan Müziği Ses Seviyesi"
                className="flex-1 accent-amber-600 cursor-pointer h-1.5"
              />
              <span className="text-[11px] font-bold font-mono-num text-[#1E1B18] w-9 text-right shrink-0">
                %{Math.round(musicVolume * 100)}
              </span>
            </div>
          </div>

          <div className="bg-[#FAF4E4] border-2 border-[#E5DAC1] rounded-2xl p-3 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1B18]">
                  {sfxEnabled && !muted ? (
                    <Volume2 className="w-3.5 h-3.5 text-amber-700" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-rose-600" />
                  )}
                  <span>Ses Efektleri (SFX)</span>
                </div>
                <div className="text-[11px] text-[#5C513D]">
                  {muted
                    ? 'Genel ses kapalı olduğu için efektler şu an sessizde.'
                    : sfxEnabled
                    ? 'Kart, nakit, ihale ve bildirim sesleri aktif.'
                    : 'Oyun ses efektleri kapatıldı.'}
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleSfx}
                className={`modal-btn-3d px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  sfxEnabled && !muted
                    ? 'bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-500'
                    : 'bg-white border-[#DFD2B4] text-[#4A4132] hover:bg-[#F3E9D2]'
                }`}
              >
                {sfxEnabled && !muted ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                <span>{sfxEnabled && !muted ? 'Efekt Açık' : 'Efekt Kapalı'}</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-bold text-[#5C513D] shrink-0">Ses Seviyesi</span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(sfxVolume * 100)}
                onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                aria-label="Ses Efektleri Ses Seviyesi"
                className="flex-1 accent-amber-600 cursor-pointer h-1.5"
              />
              <span className="text-[11px] font-bold font-mono-num text-[#1E1B18] w-9 text-right shrink-0">
                %{Math.round(sfxVolume * 100)}
              </span>
            </div>
          </div>
        </div>

        {/* Controls Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            className="modal-btn-3d min-h-[44px] px-3 py-2 rounded-2xl bg-white border-2 border-[#E5DAC1] hover:border-amber-400 text-[#1E1B18] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            <span>{muted ? 'Ses Kapalı (Aç)' : 'Ses Açık (Kapat)'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestReset();
            }}
            className="modal-btn-3d min-h-[44px] px-3 py-2 rounded-2xl bg-rose-50 border-2 border-rose-300 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Yeni Oyun Başlat</span>
          </button>
        </div>

        {/* Short Rules Toggle */}
        <div className="bg-white border-2 border-[#E5DAC1] rounded-2xl p-3 shadow-xs">
          <button
            type="button"
            onClick={() => setShowRules((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-bold text-[#1E1B18] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-700" />
              Oyun Kuralları &amp; Sıradaki Hedef (
              {formatGold(
                getNextPropertyMilestone(state.propertyTier ?? 0)?.targetNetWorth ??
                  PROPERTY_MILESTONES[PROPERTY_MILESTONES.length - 1].targetNetWorth
              )}
              )
            </span>
            <span className="text-[11px] text-amber-700">{showRules ? 'Gizle' : 'Göster'}</span>
          </button>

          {showRules && (
            <ul className="mt-2 space-y-1 text-[11px] text-[#5C513D] leading-snug">
              <li>
                · Kart açmak <strong>1 ⚡ Enerji</strong> harcar (maks. {MAX_ENERGY}); enerji
                bittiğinde her <strong>30 dakikada +1</strong> otomatik dolar.
              </li>
              <li>
                · Her 10 kartta 1 gün geçer; günlük piyasa (Canlı/Durgun/Denetim) ödülleri etkiler
                ve 50.000 Gold üzeri net varlığa %1.5 varlık bakım vergisi uygulanır.
              </li>
              <li>
                · 4 gayrimenkul hedefi (1+1 Ev → 2+1 → Villa → Holding) için net servet, sıfır
                borç, minimum gün ve Kredi Notu gerekir. (Aktif borç: {formatGold(totalDebt)})
              </li>
            </ul>
          )}
        </div>
      </div>
    </StageOverlayModal>
  );
}

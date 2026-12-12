import { ReactNode, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Crown,
  Gift,
  Home,
  Loader2,
  LogIn,
  LogOut,
  Megaphone,
  Music,
  RotateCcw,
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
import { ENVELOPES_PER_DAY, GameState, MAX_ENERGY, PROPERTY_MILESTONES } from '../types/game';
import { formatTL } from '../utils/format';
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
  const tasks = state.dailyTasks ?? [];
  const hasVentureTasks = tasks.some((t) => t.kind.startsWith('VENTURE_'));
  const claimedCount = tasks.filter((t) => t.claimed).length;
  const isFootball = state.venture?.kind === 'football';

  const claimable = getClaimableTasksSummary(state);
  const ongoingToday = tasks.filter((t) => !t.claimed && t.progress < t.target);
  const visibleTasks = [...claimable.readyToday, ...claimable.readyArchive, ...ongoingToday];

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
      <div className="space-y-1.5 sm:space-y-2 [@media(max-height:480px)]:space-y-1.5">
        {claimable.totalCount >= 2 && (
          <div className="rounded-xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-amber-100/90 to-emerald-50 px-2.5 sm:px-3 py-1.5 sm:py-2 [@media(max-height:480px)]:py-1.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-[#1E1B18]">
                {claimable.totalCount} Görev Ödülü Hazır!
              </div>
              <div className="text-[10.5px] sm:text-[11px] font-mono-num font-bold flex items-center gap-2">
                <span className="text-emerald-700">+{formatTL(claimable.totalCash)}</span>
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

        {visibleTasks.length === 0 ? (
          <div className="modal-card-3d rounded-2xl p-4 sm:p-5 text-center space-y-1.5">
            <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-b from-emerald-100 to-emerald-200 border-2 border-emerald-400 flex items-center justify-center text-emerald-700 shadow-[0_2px_0_#10b981]">
              <CheckCircle2 className="w-5 h-5" />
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
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {visibleTasks.map((task) => {
              const pct = Math.min(100, Math.round((task.progress / Math.max(1, task.target)) * 100));
              const isReady = task.progress >= task.target;
              const isMoneyTask =
                task.kind === 'BANK_DEPOSIT' ||
                task.kind === 'PAY_DEBT' ||
                task.kind === 'COLLECT_CASH';
              const isPercentTask = task.kind === 'VENTURE_REPUTATION';
              const isVentureTask = task.kind.startsWith('VENTURE_');
              const isArchivedDay = typeof task.day === 'number' && task.day < state.day;

              return (
                <motion.div
                  key={task.id}
                  layout="position"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 24, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className={`rounded-xl border-2 px-2.5 sm:px-3 py-1.5 sm:py-2 [@media(max-height:480px)]:py-1.5 flex items-center justify-between gap-2 sm:gap-3 shadow-xs ${
                    isReady
                      ? 'bg-gradient-to-b from-amber-50 to-amber-100/90 border-amber-400'
                      : isVentureTask
                      ? 'bg-gradient-to-b from-[#FFFDF8] to-[#FEF3C7]/60 border-amber-300'
                      : 'bg-white border-[#E5DAC1]'
                  }`}
                >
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
                        <span className="text-xs sm:text-sm font-bold text-[#1E1B18] truncate">
                          {task.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 text-[10.5px] sm:text-[11px] font-mono-num font-bold">
                        <span className="text-emerald-700">+{formatTL(task.rewardCash)}</span>
                        <span className="text-amber-700">+{task.rewardXp} XP</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-[#EFE5CE] overflow-hidden border border-[#DFD2B4]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isReady
                              ? 'bg-amber-500'
                              : isVentureTask
                              ? 'bg-emerald-500'
                              : 'bg-sky-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono-num font-bold text-[#5C513D] whitespace-nowrap shrink-0">
                        {isMoneyTask
                          ? `${formatTL(task.progress)} / ${formatTL(task.target)}`
                          : isPercentTask
                          ? `%${task.progress} / %${task.target}`
                          : `${task.progress} / ${task.target}`}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isReady ? (
                      <button
                        type="button"
                        onClick={() => onClaimTask(task.id)}
                        className="hud-gold-cta px-2.5 sm:px-3 py-1.5 rounded-lg text-[#3B1E08] font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        Ödülü Al
                      </button>
                    ) : (
                      <span className="px-2 sm:px-2.5 py-1 rounded-lg bg-[#F3E9D2] text-[#6E624C] text-[10.5px] sm:text-[11px] font-bold font-mono-num">
                        %{pct}
                      </span>
                    )}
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
                +{formatTL(lastGiftResult.rewardCash)}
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
              {formatTL(netWorth)}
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
              {formatTL(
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
                ve 50.000 TL üzeri net varlığa %1.5 varlık bakım vergisi uygulanır.
              </li>
              <li>
                · 4 gayrimenkul hedefi (1+1 Ev → 2+1 → Villa → Holding) için net servet, sıfır
                borç, minimum gün ve Kredi Notu gerekir. (Aktif borç: {formatTL(totalDebt)})
              </li>
            </ul>
          )}
        </div>
      </div>
    </StageOverlayModal>
  );
}

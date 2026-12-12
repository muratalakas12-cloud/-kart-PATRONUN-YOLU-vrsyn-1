import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, TrendingUp } from 'lucide-react';
import { GameState } from '../types/game';
import { getRealtimeBankInterestPerSecond } from '../engine/gameEngine';
import { formatPercent, formatGold, roundCurrency } from '../utils/format';
import { BlueBankIcon } from './GameIcons';

interface BankPanelProps {
  state: GameState;
  onDeposit: (amount: number) => void;
  onWithdraw: (amount: number) => void;
}

export function BankPanel({ state, onDeposit, onWithdraw }: BankPanelProps) {
  const [depositInput, setDepositInput] = useState('');
  const [withdrawInput, setWithdrawInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const perSecondInterest = getRealtimeBankInterestPerSecond(state.bankBalance);
  const thirtyMinInterest = roundCurrency(perSecondInterest * 1800);
  const dailyGain = roundCurrency(state.bankBalance * state.bankInterestRate);
  const fiveDayProjection = roundCurrency(
    state.bankBalance * Math.pow(1 + state.bankInterestRate, 5)
  );
  const perSecondLabel =
    perSecondInterest >= 0.01
      ? `+${formatGold(perSecondInterest, true)}`
      : perSecondInterest > 0
      ? `+${perSecondInterest.toFixed(3).replace('.', ',')} Gold`
      : '0,00 Gold';

  const parsedDeposit = Number(depositInput.replace(',', '.'));
  const canDeposit =
    state.cash > 0 && Number.isFinite(parsedDeposit) && parsedDeposit > 0 && parsedDeposit <= state.cash;

  const parsedWithdraw = Number(withdrawInput.replace(',', '.'));
  const canWithdraw =
    state.bankBalance > 0 &&
    Number.isFinite(parsedWithdraw) &&
    parsedWithdraw > 0 &&
    parsedWithdraw <= state.bankBalance;

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canDeposit) return;
    onDeposit(parsedDeposit);
    setFeedback(`${formatGold(parsedDeposit, true)} kasaya yatırıldı.`);
    setDepositInput('');
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWithdraw) return;
    onWithdraw(parsedWithdraw);
    setFeedback(`${formatGold(parsedWithdraw, true)} nakit olarak çekildi.`);
    setWithdrawInput('');
  };

  return (
    <div className="space-y-2 [@media(max-height:480px)]:space-y-1.5">
      {/* Compact 3D Balance & Rate Summary Strip */}
      <div className="modal-card-3d rounded-2xl px-2.5 sm:px-3 py-1.5 sm:py-2 [@media(max-height:480px)]:py-1.5 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 [@media(max-height:480px)]:w-6 [@media(max-height:480px)]:h-6 rounded-xl bg-gradient-to-b from-sky-50 to-sky-100 border-2 border-amber-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_0_#d97706] flex items-center justify-center shrink-0">
            <BlueBankIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="text-[11px] sm:text-xs font-bold text-[#1E1B18] leading-tight">
            Altın Kasa{' '}
            <span className="text-[10px] sm:text-[11px] font-semibold text-[#5C513D]">
              (Günlük {formatPercent(state.bankInterestRate)} + Saniyelik {perSecondLabel}/sn)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
          <div className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl bg-gradient-to-b from-emerald-50 to-emerald-100/80 border border-emerald-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1.5px_0_#6ee7b7] flex items-center gap-1">
            <span className="text-emerald-800 font-semibold">Nakit:</span>
            <span className="font-bold font-mono-num text-emerald-700">
              {formatGold(state.cash, true)}
            </span>
          </div>
          <div className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl bg-gradient-to-b from-sky-50 to-sky-100/80 border border-sky-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1.5px_0_#7dd3fc] flex items-center gap-1">
            <span className="text-sky-800 font-semibold">Banka:</span>
            <span className="font-bold font-mono-num text-sky-700">
              {formatGold(state.bankBalance, true)}
            </span>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="px-3 py-1 sm:py-1.5 rounded-xl bg-gradient-to-b from-emerald-50 to-emerald-100/90 border-2 border-emerald-300 text-[11px] sm:text-xs font-bold text-emerald-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_0_#6ee7b7]">
          {feedback}
        </div>
      )}

      {/* Side-by-Side 3D Deposit & Withdraw Cards */}
      <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-2 sm:gap-2.5">
        <form
          onSubmit={handleDepositSubmit}
          className="modal-card-3d rounded-2xl p-2.5 [@media(max-height:480px)]:p-2 sm:p-3 space-y-1.5 sm:space-y-2"
        >
          <div className="flex items-center justify-between gap-1">
            <h3 className="text-xs sm:text-sm font-bold text-[#1E1B18] flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-emerald-100 border border-emerald-300 flex items-center justify-center shadow-[0_1.5px_0_#6ee7b7]">
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-700" />
              </span>
              <span>Para Yatır</span>
            </h3>
            <span className="text-[10px] font-mono-num font-bold text-[#6E624C] truncate">
              Maks: {formatGold(state.cash)}
            </span>
          </div>

          <div className="flex gap-1.5">
            <input
              type="number"
              min="0.01"
              step="any"
              max={state.cash}
              value={depositInput}
              onChange={(e) => setDepositInput(e.target.value)}
              placeholder="Tutar (Gold)"
              className="flex-1 min-w-0 h-8 sm:h-9 [@media(max-height:480px)]:h-7 bg-[#FAF4E4] border-2 border-[#DFD2B4] rounded-xl px-2.5 text-xs font-mono-num font-semibold text-[#1E1B18] placeholder:text-[#968970] shadow-[inset_0_2px_4px_rgba(120,53,15,0.1)] focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={!canDeposit}
              className="btn-game-emerald h-8 sm:h-9 [@media(max-height:480px)]:h-7 px-3 sm:px-3.5 rounded-xl bg-gradient-to-b from-emerald-500 to-emerald-600 hover:brightness-105 border border-emerald-300/60 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              Yatır
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
            {[0.25, 0.5, 1].map((ratio) => {
              const amt = ratio === 1 ? state.cash : Math.floor(state.cash * ratio);
              return (
                <button
                  key={ratio}
                  type="button"
                  disabled={amt <= 0}
                  onClick={() => setDepositInput(String(amt))}
                  className="modal-btn-3d h-7 sm:h-8 [@media(max-height:480px)]:h-6.5 px-1 sm:px-1.5 rounded-xl bg-gradient-to-b from-[#FFFDF7] to-[#EFE1C0] border border-[#D9C79E] hover:brightness-103 disabled:opacity-40 disabled:cursor-not-allowed text-[9.5px] sm:text-[10px] font-mono-num font-bold text-[#1E1B18] cursor-pointer whitespace-nowrap truncate"
                >
                  {ratio === 1 ? 'Tümü' : `%${ratio * 100}`} ({formatGold(amt)})
                </button>
              );
            })}
          </div>
        </form>

        <form
          onSubmit={handleWithdrawSubmit}
          className="modal-card-3d rounded-2xl p-2.5 [@media(max-height:480px)]:p-2 sm:p-3 space-y-1.5 sm:space-y-2"
        >
          <div className="flex items-center justify-between gap-1">
            <h3 className="text-xs sm:text-sm font-bold text-[#1E1B18] flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-amber-100 border border-amber-300 flex items-center justify-center shadow-[0_1.5px_0_#fcd34d]">
                <ArrowDownLeft className="w-3.5 h-3.5 text-orange-700" />
              </span>
              <span>Para Çek</span>
            </h3>
            <span className="text-[10px] font-mono-num font-bold text-[#6E624C] truncate">
              Maks: {formatGold(state.bankBalance)}
            </span>
          </div>

          <div className="flex gap-1.5">
            <input
              type="number"
              min="0.01"
              step="any"
              max={state.bankBalance}
              value={withdrawInput}
              onChange={(e) => setWithdrawInput(e.target.value)}
              placeholder="Tutar (Gold)"
              className="flex-1 min-w-0 h-8 sm:h-9 [@media(max-height:480px)]:h-7 bg-[#FAF4E4] border-2 border-[#DFD2B4] rounded-xl px-2.5 text-xs font-mono-num font-semibold text-[#1E1B18] placeholder:text-[#968970] shadow-[inset_0_2px_4px_rgba(120,53,15,0.1)] focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={!canWithdraw}
              className="hud-gold-cta h-8 sm:h-9 [@media(max-height:480px)]:h-7 px-3 sm:px-3.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-[#3B1E08] font-bold text-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              Çek
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
            {[0.25, 0.5, 1].map((ratio) => {
              const amt = ratio === 1 ? state.bankBalance : Math.floor(state.bankBalance * ratio);
              return (
                <button
                  key={ratio}
                  type="button"
                  disabled={amt <= 0}
                  onClick={() => setWithdrawInput(String(amt))}
                  className="modal-btn-3d h-7 sm:h-8 [@media(max-height:480px)]:h-6.5 px-1 sm:px-1.5 rounded-xl bg-gradient-to-b from-[#FFFDF7] to-[#FCE9C0] border border-amber-300 hover:brightness-103 disabled:opacity-40 disabled:cursor-not-allowed text-[9.5px] sm:text-[10px] font-mono-num font-bold text-[#1E1B18] cursor-pointer whitespace-nowrap truncate"
                >
                  {ratio === 1 ? 'Tümü' : `%${ratio * 100}`} ({formatGold(amt)})
                </button>
              );
            })}
          </div>
        </form>
      </div>

      {/* 3D Royal Sapphire Vault & Live Interest Projection Strip */}
      <div className="relative overflow-hidden vault-panel-3d text-white rounded-2xl px-2.5 sm:px-3 py-2 [@media(max-height:480px)]:py-1.5 sm:py-2.5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-[1.5px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/60 to-transparent"
        />
        <div className="relative z-10 grid grid-cols-2 min-[520px]:grid-cols-4 gap-1.5 sm:gap-2 items-center">
          <div className="bg-gradient-to-b from-[#163462]/90 to-[#0B1C3A]/95 border border-amber-300/60 rounded-xl px-2 py-1.5 [@media(max-height:480px)]:py-1 sm:px-2.5 sm:py-2 flex items-center justify-between gap-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_0_#061024]">
            <span className="text-[9.5px] sm:text-[10px] text-sky-100/90 flex items-center gap-1 truncate">
              <TrendingUp className="w-3 h-3 text-emerald-300 shrink-0" />
              Saniyelik
            </span>
            <span className="text-[10.5px] sm:text-[11px] font-bold font-mono-num text-emerald-300 whitespace-nowrap">
              {perSecondLabel}/sn
            </span>
          </div>
          <div className="bg-gradient-to-b from-[#163462]/90 to-[#0B1C3A]/95 border border-amber-300/60 rounded-xl px-2 py-1.5 [@media(max-height:480px)]:py-1 sm:px-2.5 sm:py-2 flex items-center justify-between gap-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_0_#061024]">
            <span className="text-[9.5px] sm:text-[10px] text-sky-100/90 truncate">30 Dk Bekleme</span>
            <span className="text-[10.5px] sm:text-[11px] font-bold font-mono-num text-emerald-200 whitespace-nowrap">
              +{formatGold(thirtyMinInterest, true)}
            </span>
          </div>
          <div className="bg-gradient-to-b from-[#163462]/90 to-[#0B1C3A]/95 border border-amber-300/60 rounded-xl px-2 py-1.5 [@media(max-height:480px)]:py-1 sm:px-2.5 sm:py-2 flex items-center justify-between gap-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_0_#061024]">
            <span className="text-[9.5px] sm:text-[10px] text-sky-100/90 truncate">Gün Sonu</span>
            <span className="text-[10.5px] sm:text-[11px] font-bold font-mono-num text-white whitespace-nowrap">
              +{formatGold(dailyGain)}
            </span>
          </div>
          <div className="bg-gradient-to-b from-[#163462]/90 to-[#0B1C3A]/95 border border-amber-300/60 rounded-xl px-2 py-1.5 [@media(max-height:480px)]:py-1 sm:px-2.5 sm:py-2 flex items-center justify-between gap-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_0_#061024]">
            <span className="text-[9.5px] sm:text-[10px] text-sky-100/90 truncate">5 Gün</span>
            <span className="text-[10.5px] sm:text-[11px] font-bold font-mono-num text-amber-300 whitespace-nowrap">
              {formatGold(fiveDayProjection)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Cloud,
  Loader2,
  LogOut,
  RotateCcw,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getNetWorth, getTotalDebt } from '../engine/gameEngine';
import { GameState, PlayerGender, WIN_NET_WORTH_TARGET } from '../types/game';
import { formatGold } from '../utils/format';
import { inferGenderFromTurkishName } from '../utils/playerGender';

import luxuryGardenStage from '../assets/images/luxury_garden_stage_1796889936626.jpg';

interface TitleScreenProps {
  savedState: GameState | null;
  cloudLoading?: boolean;
  isCloudSave?: boolean;
  onStartNew: (playerName: string, playerGender: PlayerGender) => void;
  onContinue: () => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.3 7.5l3.2 2.3C7.4 7.7 9.5 6.2 12 6.2c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 8.2 2.2 4.9 4.4 3.3 7.5z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.8c2.6 0 4.9-.9 6.5-2.4l-3-2.5c-.8.6-1.9 1-3.5 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.6 3.2 4.9 5.5 8.8 5.5z"
      />
      <path
        fill="#4285F4"
        d="M21.4 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.3-1.1 2.4-2 3.1l3 2.5c1.8-1.6 2.9-4.1 2.9-7.9z"
      />
    </svg>
  );
}

export function TitleScreen({
  savedState,
  cloudLoading = false,
  isCloudSave = false,
  onStartNew,
  onContinue,
}: TitleScreenProps) {
  const [showRules, setShowRules] = useState(false);
  const { user, authReady, signingIn, authError, signInWithGoogle, signOutUser } = useAuth();
  const hasSavedRun = savedState !== null && savedState.stats.totalEnvelopesOpened > 0;

  const [nameTouched, setNameTouched] = useState(false);
  const [genderOverride, setGenderOverride] = useState(false);
  const [playerName, setPlayerName] = useState<string>(() => {
    const saved = savedState?.playerName?.trim();
    return saved && saved !== 'Oyuncu' ? saved : '';
  });
  const [playerGender, setPlayerGender] = useState<PlayerGender>(
    () => savedState?.playerGender ?? 'male'
  );

  useEffect(() => {
    if (nameTouched) return;
    const candidate =
      (savedState?.playerName && savedState.playerName !== 'Oyuncu'
        ? savedState.playerName
        : '') ||
      user?.displayName ||
      '';
    if (candidate) {
      setPlayerName(candidate);
      if (!genderOverride) {
        setPlayerGender(savedState?.playerGender ?? inferGenderFromTurkishName(candidate));
      }
    }
  }, [user, savedState, nameTouched, genderOverride]);

  const handleNameChange = (value: string) => {
    setNameTouched(true);
    const trimmed = value.slice(0, 40);
    setPlayerName(trimmed);
    if (!genderOverride && trimmed.trim().length >= 2) {
      setPlayerGender(inferGenderFromTurkishName(trimmed));
    }
  };

  const handleGenderSelect = (gender: PlayerGender) => {
    setGenderOverride(true);
    setPlayerGender(gender);
  };

  const handleStartClick = () => {
    const finalName = playerName.trim() || user?.displayName?.split(' ')[0] || 'Oyuncu';
    onStartNew(finalName, playerGender);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-2 sm:p-4 overflow-hidden bg-[#091F38]">
      <img
        src={luxuryGardenStage}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-sky-950/48 via-slate-900/48 to-slate-950/72"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="relative z-10 w-full max-w-md sm:max-w-2xl max-h-[95dvh] overflow-y-auto overscroll-contain hud-cream-panel rounded-2xl sm:rounded-3xl"
      >
        {/* Compact Royal Blue & Gold Hero */}
        <div className="bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#1E40AF] text-white px-3.5 py-2 [@media(max-height:460px)]:py-1.5 sm:px-5 sm:py-2.5 border-b-2 border-amber-300">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 tracking-wide">
                <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                <span>Şans ve Strateji Oyunu</span>
              </div>
              <h1 className="text-lg sm:text-2xl [@media(max-height:460px)]:text-lg font-bold tracking-tight text-white leading-tight mt-0.5 drop-shadow-sm">
                Üç Kart: Patronun Yolu
              </h1>
              <p className="text-[11px] sm:text-xs text-sky-100/95 mt-0.5 leading-snug">
                Kartlardan birini seç, borçsuz{' '}
                <span className="text-amber-300 font-bold font-mono-num">
                  {formatGold(WIN_NET_WORTH_TARGET)}
                </span>{' '}
                servete ulaşıp <strong className="text-white">1+1 Ev</strong> kazan!
              </p>
            </div>

            {/* Animated Floating Mini Luck Cards (Red, Blue, Purple) */}
            <div className="flex items-center -space-x-2 shrink-0" aria-hidden="true">
              {[
                { body: '#EF4444', border: '#991B1B', seal: '#FACC15', rotate: -10, delay: 0 },
                { body: '#3B82F6', border: '#1E3A8A', seal: '#FACC15', rotate: 0, delay: 0.25 },
                { body: '#A855F7', border: '#581C87', seal: '#4ADE80', rotate: 10, delay: 0.5 },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    type: 'tween',
                    repeat: Infinity,
                    duration: 2.2,
                    delay: item.delay,
                    ease: 'easeInOut',
                  }}
                  style={{
                    rotate: `${item.rotate}deg`,
                    backgroundColor: item.body,
                    borderColor: item.border,
                  }}
                  className={`w-7 h-9 sm:w-8 sm:h-11 rounded-lg border-2 shadow-lg flex items-center justify-center ${
                    idx === 1 ? 'z-10' : ''
                  }`}
                >
                  <svg viewBox="0 0 32 44" className="w-full h-full">
                    <rect
                      x="3"
                      y="3"
                      width="26"
                      height="38"
                      rx="4"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.45"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M16 14 L19.5 22 L16 30 L12.5 22 Z"
                      fill={item.seal}
                      stroke="#78350F"
                      strokeWidth="1.1"
                    />
                  </svg>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Compact Responsive 2-Column Body (Fits mobile landscape & portrait without scrolling) */}
        <div className="p-2.5 sm:p-3.5 [@media(max-height:460px)]:p-2">
          {showRules ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#EAE0CA]">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1E1B18]">
                  <BookOpen className="w-4 h-4 text-amber-700" />
                  Nasıl Oynanır?
                </span>
                <button
                  type="button"
                  onClick={() => setShowRules(false)}
                  className="h-7 px-2.5 rounded-lg bg-[#FAF4E4] border border-[#E5DAC1] hover:bg-[#F2E7CC] text-xs font-bold text-[#1E1B18] inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Geri Dön</span>
                </button>
              </div>
              <ul className="space-y-1 text-xs text-[#3D3528] bg-[#FAF4E4] border border-[#E5DAC1] rounded-xl p-2.5">
                <li>
                  · Kart açmak <strong>1 ⚡ Enerji</strong> kullanır (maks. 20); enerji bittiğinde her{' '}
                  <strong>30 dakikada +1</strong> otomatik dolum yapılır.
                </li>
                <li>
                  · Her 10 kartta 1 gün geçer; günlük gider 5.000 Gold&apos;dan başlar ve piyasa
                  döngüleri (Canlı, Durgun, Denetim) kazançları etkiler.
                </li>
                <li>
                  · Borçsuz 150.000 Gold (10. gün+, Kredi 60+) ile başlayıp 1+1, 2+1 ve Boğaz
                  Manzaralı Villa kazanabilir; dilediğine taşınırken diğerlerini kirada tutabilir ya
                  da tümünü kiraya verip Holding hedefine ilerleyebilirsin.
                </li>
                <li>
                  · Bankaya yatan para her gün %2 faiz kazandırır; 11. güne kalan borç icraya
                  düşer ve Kredi Notunu düşürür.
                </li>
              </ul>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-[1.08fr_1fr] gap-2.5 items-center">
              {/* Left Column: Player Name + Gender + Account + Starting Balances */}
              <div className="space-y-1.5">
                {/* Player Name & Gender Card */}
                <div className="bg-[#FAF4E4] border border-[#E5DAC1] rounded-xl px-2.5 py-2 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="title-player-name"
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-[#4A4132] shrink-0"
                    >
                      <User className="w-3.5 h-3.5 text-amber-700" />
                      <span>Adın</span>
                    </label>
                    <input
                      id="title-player-name"
                      type="text"
                      value={playerName}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Örn. Ahmet veya Ayşe"
                      maxLength={40}
                      className="flex-1 min-w-0 h-7 px-2 rounded-lg bg-white border border-[#DFD2B4] focus:border-amber-500 focus:outline-none text-xs font-bold text-[#1E1B18]"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-1.5">
                    <div className="grid grid-cols-2 gap-1 bg-[#EFE5CE] p-0.5 rounded-lg shrink-0">
                      <button
                        type="button"
                        onClick={() => handleGenderSelect('male')}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                          playerGender === 'male'
                            ? 'bg-sky-600 text-white shadow-xs'
                            : 'text-[#5C513D] hover:text-[#1E1B18]'
                        }`}
                      >
                        Erkek
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGenderSelect('female')}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                          playerGender === 'female'
                            ? 'bg-pink-600 text-white shadow-xs'
                            : 'text-[#5C513D] hover:text-[#1E1B18]'
                        }`}
                      >
                        Kadın
                      </button>
                    </div>
                    <span className="text-[10px] font-semibold text-[#5C513D] truncate">
                      {playerGender === 'male'
                        ? 'Karttan: Kokoş Eş (Kadın)'
                        : 'Karttan: Vurdumduymaz Eş (Erkek)'}
                    </span>
                  </div>
                </div>

                {authReady && (
                  <div className="bg-[#FAF4E4] border border-[#E5DAC1] rounded-xl px-2.5 py-1.5 space-y-1">
                    {user ? (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {user.photoURL ? (
                            <img
                              src={user.photoURL}
                              alt={user.displayName ?? 'Oyuncu'}
                              referrerPolicy="no-referrer"
                              className="w-6 h-6 rounded-full border border-emerald-300 object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                              {(user.displayName || user.email || 'O').slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-[#1E1B18] truncate">
                              {user.displayName || user.email}
                            </div>
                            <div className="inline-flex items-center gap-1 text-[9.5px] text-emerald-700 font-semibold leading-none">
                              <Cloud className="w-2.5 h-2.5 shrink-0" />
                              <span>Bulut kayıt aktif</span>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void signOutUser()}
                          className="h-6 inline-flex items-center gap-1 px-2 rounded-lg bg-white border border-[#DFD2B4] hover:bg-[#F3E9D2] text-[#4A4132] font-semibold text-[10px] transition-colors cursor-pointer shrink-0"
                        >
                          <LogOut className="w-3 h-3" />
                          <span>Çıkış</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-bold text-[#1E1B18] leading-tight">
                            Bulut Kayıt
                          </div>
                          <div className="text-[9.5px] text-[#5C513D] truncate">
                            Sıralama ve kayıt için giriş yap
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={signingIn}
                          onClick={() => void signInWithGoogle()}
                          className="h-7 inline-flex items-center justify-center gap-1.5 px-2 rounded-lg bg-white border border-[#DFD2B4] hover:border-emerald-500 text-[#1E1B18] font-bold text-[10.5px] transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                        >
                          {signingIn ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <GoogleIcon />
                          )}
                          <span>{signingIn ? 'Giriş...' : 'Google Giriş'}</span>
                        </button>
                      </div>
                    )}

                    {authError && (
                      <p className="text-[10px] text-rose-700 font-semibold">{authError}</p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl py-1 px-1">
                    <div className="text-[9px] text-emerald-800 font-bold">Nakit</div>
                    <div className="text-[11px] font-bold font-mono-num text-emerald-700">
                      5.000 Gold
                    </div>
                  </div>
                  <div className="bg-sky-50 border border-sky-200 rounded-xl py-1 px-1">
                    <div className="text-[9px] text-sky-800 font-bold">Banka (%2)</div>
                    <div className="text-[11px] font-bold font-mono-num text-sky-700">
                      2.000 Gold
                    </div>
                  </div>
                  <div className="bg-rose-50 border border-rose-200 rounded-xl py-1 px-1">
                    <div className="text-[9px] text-rose-800 font-bold">Borç</div>
                    <div className="text-[11px] font-bold font-mono-num text-rose-700">
                      8.000 Gold
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Saved Snapshot + Play CTAs + Rules Trigger */}
              <div className="space-y-2">
                {cloudLoading ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-[11px] text-[#1E1B18] flex items-center justify-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-700" />
                    <span className="font-semibold">Bulut kaydın kontrol ediliyor...</span>
                  </div>
                ) : (
                  hasSavedRun &&
                  savedState && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5 text-[11px] text-[#1E1B18] flex items-center justify-between gap-2">
                      <span className="font-bold inline-flex items-center gap-1 truncate">
                        {isCloudSave && (
                          <Cloud className="w-3 h-3 text-emerald-700 shrink-0" />
                        )}
                        <span>{savedState.day}. Gün Kaydı</span>
                      </span>
                      <span className="font-mono-num font-bold text-emerald-700 whitespace-nowrap">
                        Net {formatGold(getNetWorth(savedState))} · Borç{' '}
                        {formatGold(getTotalDebt(savedState.debts))}
                      </span>
                    </div>
                  )
                )}

                <div className="flex flex-col gap-1.5">
                  {hasSavedRun && savedState ? (
                    <>
                      <button
                        type="button"
                        disabled={cloudLoading}
                        onClick={onContinue}
                        className="hud-gold-cta w-full h-[42px] inline-flex items-center justify-center gap-2 px-4 rounded-xl text-[#3B1E08] font-bold font-display text-sm sm:text-base transition-all cursor-pointer disabled:opacity-60"
                      >
                        <span>Devam Et ({savedState.day}. Gün)</span>
                        <ArrowRight className="w-4 h-4 text-[#92400E]" />
                      </button>
                      <button
                        type="button"
                        disabled={cloudLoading}
                        onClick={handleStartClick}
                        className="hud-blue-rail-btn w-full h-[38px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl text-white font-bold text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-60"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Yeni Oyun Başlat</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={cloudLoading}
                      onClick={handleStartClick}
                      className="hud-gold-cta w-full h-[46px] inline-flex items-center justify-center gap-2 px-5 rounded-xl text-[#3B1E08] font-bold font-display text-base transition-all cursor-pointer disabled:opacity-60"
                    >
                      <span>Oyuna Başla</span>
                      <ArrowRight className="w-5 h-5 text-[#92400E]" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowRules(true)}
                  className="w-full h-7 rounded-lg bg-[#FAF4E4] border border-[#E5DAC1] hover:bg-[#F2E7CC] flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#5C513D] hover:text-[#1E1B18] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                  <span>Nasıl Oynanır? (Kısa Kurallar)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

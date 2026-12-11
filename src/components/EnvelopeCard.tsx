import { memo, MouseEvent, useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { SealedEnvelope } from '../types/game';
import {
  OutcomeArtwork,
  formatOutcomeAmountBadge,
  getOutcomeVisualTheme,
} from './OutcomeArtwork';

interface EnvelopeCardProps {
  envelope: SealedEnvelope;
  index: number;
  disabled: boolean;
  paused?: boolean;
  isSelected: boolean;
  anyActive: boolean;
  outcomeDetailNote?: string | null;
  onSelect: (slotIndex: number) => void;
}

const CARD_PALETTES = [
  {
    name: 'Yakut Şans Kartı',
    surfaceTop: '#FF476F',
    surfaceMid: '#E11D48',
    surfaceBot: '#881337',
    sealRim: '#B45309',
    glowClass: 'bg-rose-400/45',
    shadowColor: 'rgba(190, 18, 60, 0.58)',
    emblem: 'crown' as const,
  },
  {
    name: 'Safir Şans Kartı',
    surfaceTop: '#38BDF8',
    surfaceMid: '#2563EB',
    surfaceBot: '#1E3A8A',
    sealRim: '#1D4ED8',
    glowClass: 'bg-sky-400/45',
    shadowColor: 'rgba(29, 78, 216, 0.58)',
    emblem: 'star' as const,
  },
  {
    name: 'Ametist Şans Kartı',
    surfaceTop: '#E879F9',
    surfaceMid: '#9333EA',
    surfaceBot: '#581C87',
    sealRim: '#7E22CE',
    glowClass: 'bg-fuchsia-400/45',
    shadowColor: 'rgba(126, 34, 206, 0.58)',
    emblem: 'clover' as const,
  },
];

const SPARK_OFFSETS = [
  { x: -58, y: -62 },
  { x: 58, y: -58 },
  { x: -74, y: 6 },
  { x: 74, y: 8 },
  { x: -34, y: -82 },
  { x: 36, y: -80 },
  { x: -48, y: 62 },
  { x: 50, y: 60 },
];

const FOIL_DELAY_CLASSES = [
  '[animation-delay:0s]',
  '[animation-delay:1.4s]',
  '[animation-delay:2.8s]',
];

export const EnvelopeCard = memo(function EnvelopeCard({
  envelope,
  index,
  disabled,
  paused = false,
  isSelected,
  anyActive,
  outcomeDetailNote,
  onSelect,
}: EnvelopeCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const pauseAmbient = Boolean(paused || prefersReducedMotion);
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const palette = CARD_PALETTES[index % CARD_PALETTES.length];
  const dimmed = anyActive && !isSelected;
  const restTilt = index === 0 ? -4.5 : index === 2 ? 4.5 : 0;
  const restYaw = index === 0 ? 10 : index === 2 ? -10 : 0;
  const restPitch = index === 1 ? 14 : 12;
  const centerOffsetX = index === 0 ? '111%' : index === 2 ? '-111%' : '0%';

  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const springTiltX = useSpring(rawTiltX, { stiffness: 320, damping: 24 });
  const springTiltY = useSpring(rawTiltY, { stiffness: 320, damping: 24 });

  useEffect(() => {
    if (disabled || anyActive || pauseAmbient || isCoarsePointer) {
      rawTiltX.set(0);
      rawTiltY.set(0);
    }
  }, [disabled, anyActive, pauseAmbient, isCoarsePointer, rawTiltX, rawTiltY]);

  const handlePointerMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled || anyActive || pauseAmbient || isCoarsePointer) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawTiltY.set(px * 26);
    rawTiltX.set(-py * 24);
  };

  const handlePointerLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  const handleCardClick = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
    onSelect(envelope.slotIndex);
  };

  const outcomeTheme = getOutcomeVisualTheme(envelope.outcome);
  const isNegative = outcomeTheme.isNegative;
  const isSpouseOutcome =
    envelope.outcome.surpriseKind === 'luxury_spouse' ||
    envelope.outcome.surpriseKind === 'gambler_spouse';

  const patternId = `card-foil-grid-${envelope.id}-${index}`;
  const surfaceGradId = `card-surface-${envelope.id}-${index}`;
  const goldRimGradId = `card-gold-rim-${envelope.id}-${index}`;
  const medalGradId = `card-medal-${envelope.id}-${index}`;

  return (
    <motion.button
      type="button"
      disabled={disabled}
      aria-label={`${index + 1}. ${palette.name}`}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      onClick={handleCardClick}
      initial={
        prefersReducedMotion
          ? { opacity: 1, y: 0, scale: 1, rotate: restTilt, x: '0%' }
          : { opacity: 0, y: 24, scale: 0.86, rotate: restTilt * 1.4, x: '0%' }
      }
      animate={
        isSelected
          ? {
              opacity: 1,
              x: centerOffsetX,
              y: -10,
              scale: 1.2,
              rotate: isNegative && !prefersReducedMotion ? [0, -2.5, 2.5, -1.2, 0] : 0,
            }
          : dimmed
          ? {
              opacity: 0.24,
              x: '0%',
              y: 12,
              scale: 0.85,
              rotate: restTilt,
            }
          : {
              opacity: 1,
              x: '0%',
              y: pauseAmbient ? 0 : [0, -5, 0],
              scale: 1,
              rotate: restTilt,
            }
      }
      whileHover={
        !disabled && !anyActive && !pauseAmbient
          ? { y: -14, scale: 1.09, rotate: 0, transition: { duration: 0.14 } }
          : undefined
      }
      whileTap={!disabled && !anyActive && !prefersReducedMotion ? { scale: 0.94 } : undefined}
      transition={
        prefersReducedMotion
          ? { duration: 0.01 }
          : isSelected
          ? {
              x: { type: 'spring', stiffness: 420, damping: 28 },
              y: { type: 'spring', stiffness: 420, damping: 28 },
              scale: { type: 'spring', stiffness: 420, damping: 28 },
              rotate: { type: 'tween', duration: 0.3, ease: 'easeInOut' },
            }
          : !anyActive
          ? {
              opacity: { duration: 0.2, delay: index * 0.05 },
              scale: { type: 'spring', stiffness: 380, damping: 23, delay: index * 0.05 },
              y: pauseAmbient
                ? { duration: 0.15 }
                : {
                    type: 'tween',
                    repeat: Infinity,
                    repeatType: 'mirror',
                    duration: 2.2 + index * 0.24,
                    ease: 'easeInOut',
                    delay: index * 0.22,
                  },
              rotate: { type: 'spring', stiffness: 320, damping: 22 },
            }
          : {
              type: 'spring',
              stiffness: 380,
              damping: 26,
            }
      }
      className={`card-stage-perspective group relative w-full max-w-[144px] mx-auto aspect-[3/4] focus-visible:outline-2 focus-visible:outline-amber-300 focus-visible:outline-offset-2 ${
        isSelected ? 'z-30' : 'z-10'
      } ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
    >
      {/* Pedestal Ground Contact Shadow */}
      {!isSelected && !dimmed && (
        <motion.div
          aria-hidden="true"
          animate={
            pauseAmbient
              ? { scaleX: 0.9, opacity: 0.48 }
              : { scaleX: [0.94, 0.82, 0.94], opacity: [0.55, 0.36, 0.55] }
          }
          transition={
            pauseAmbient
              ? { duration: 0.15 }
              : {
                  repeat: Infinity,
                  duration: 2.2 + index * 0.24,
                  ease: 'easeInOut',
                  delay: index * 0.22,
                }
          }
          className="pointer-events-none absolute -bottom-3.5 inset-x-3 h-4 rounded-full -z-20"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(2,6,23,0.58) 0%, rgba(2,6,23,0) 74%)',
          }}
        />
      )}

      {/* Ambient Vibrant Aura Halo Behind Card */}
      {!dimmed && !isSelected && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-2 rounded-3xl ${palette.glowClass} opacity-35 group-hover:opacity-75 transition-opacity duration-200 -z-10`}
          style={{ filter: 'blur(8px)' }}
        />
      )}

      {/* Twinkling Star Glints Around Unflipped Cards */}
      {!anyActive && !disabled && !pauseAmbient && (
        <>
          <motion.svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.65, 1.15, 0.65], rotate: [0, 20, 0] }}
            transition={{ repeat: Infinity, duration: 2.4, delay: index * 0.55, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-2.5 -right-2 w-5 h-5 z-20 drop-shadow-[0_0_6px_rgba(254,240,138,0.9)]"
          >
            <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="#FEF08A" />
          </motion.svg>
          <motion.svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            animate={{ opacity: [0.15, 0.9, 0.15], scale: [0.55, 1, 0.55] }}
            transition={{ repeat: Infinity, duration: 2.8, delay: 0.9 + index * 0.45, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-1 -left-2 w-4 h-4 z-20 drop-shadow-[0_0_5px_rgba(254,240,138,0.85)]"
          >
            <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="#FFFBEB" />
          </motion.svg>
        </>
      )}

      {/* Radial Outcome Spotlight Glow on Reveal */}
      {isSelected && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: 0.9, scale: 1.18 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
          className="pointer-events-none absolute -inset-6 rounded-full -z-10"
          style={{
            background: `radial-gradient(circle, ${outcomeTheme.glowColor} 0%, transparent 72%)`,
          }}
        />
      )}

      {/* Sparkle Burst Particles on Flip */}
      {isSelected && !prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-40">
          {SPARK_OFFSETS.map((sp, sIdx) => (
            <motion.span
              key={sIdx}
              initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
              animate={{ opacity: 0, scale: 1.4, x: sp.x, y: sp.y }}
              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
              className={`absolute w-2.5 h-2.5 rounded-full ${
                isNegative ? 'bg-rose-400' : 'bg-amber-300'
              }`}
            />
          ))}
        </div>
      )}

      {/* Live Cursor 3D Tilt Wrapper */}
      <motion.div
        style={
          pauseAmbient || isCoarsePointer
            ? undefined
            : { rotateX: springTiltX, rotateY: springTiltY }
        }
        className="card-3d-inner relative w-full h-full"
      >
        {/* Subtle Post-Flip 3D Breathing Sway */}
        <motion.div
          animate={
            isSelected && !pauseAmbient
              ? {
                  rotateY: [0, -4, 4, 0],
                  rotateX: [0, 3, -2, 0],
                }
              : { rotateY: 0, rotateX: 0 }
          }
          transition={
            isSelected && !pauseAmbient
              ? {
                  repeat: Infinity,
                  duration: 3.8,
                  delay: 0.45,
                  ease: 'easeInOut',
                }
              : { duration: 0.2 }
          }
          className="card-3d-inner relative w-full h-full"
        >
          {/* 3D Flipping Solid Gold Slab */}
          <motion.div
            initial={false}
            animate={
              isSelected
                ? {
                    rotateY: 180,
                    rotateX: prefersReducedMotion ? 0 : [restPitch, -10, 0],
                  }
                : {
                    rotateY: prefersReducedMotion ? 0 : restYaw,
                    rotateX: prefersReducedMotion ? 0 : restPitch,
                  }
            }
            whileHover={
              !disabled && !anyActive && !prefersReducedMotion
                ? { rotateX: 0, rotateY: 0 }
                : undefined
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="card-3d-inner relative w-full h-full"
          >
            {/* Extruded 12px 3D Metallic Gold Slab Walls & Layered Bevel Plates */}
            <div
              aria-hidden="true"
              className="card-rim-plate-back pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-[#B45309] via-[#92400E] to-[#78350F] border-2 border-[#D97706]"
            />
            <div
              aria-hidden="true"
              className="card-rim-plate-mid pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#B45309] border-2 border-[#FEF08A]"
            />
            <div
              aria-hidden="true"
              className="card-rim-plate-front pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#D97706] border-2 border-[#FEF9C3]"
            />

            <div
              aria-hidden="true"
              className="card-3d-wall-left pointer-events-none bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#92400E]"
            />
            <div
              aria-hidden="true"
              className="card-3d-wall-right pointer-events-none bg-gradient-to-b from-[#FEF9C3] via-[#FACC15] to-[#B45309]"
            />
            <div
              aria-hidden="true"
              className="card-3d-wall-top pointer-events-none bg-gradient-to-r from-[#FDE047] via-[#FEF9C3] to-[#F59E0B]"
            />
            <div
              aria-hidden="true"
              className="card-3d-wall-bottom pointer-events-none bg-gradient-to-r from-[#92400E] via-[#F59E0B] to-[#78350F]"
            />

            {/* BACK FACE — Luminous Gold-Foil Sealed Luxury Card */}
            <div
              className="card-face card-face-back absolute inset-0 rounded-2xl overflow-hidden border-[3px] border-[#FEF08A] bg-[#1E1B4B]"
              style={{
                boxShadow: !anyActive ? `0 14px 24px ${palette.shadowColor}` : undefined,
              }}
            >
              <svg
                viewBox="0 0 180 240"
                className="w-full h-full block"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={surfaceGradId} x1="0.1" y1="0" x2="0.85" y2="1">
                    <stop offset="0%" stopColor={palette.surfaceTop} />
                    <stop offset="52%" stopColor={palette.surfaceMid} />
                    <stop offset="100%" stopColor={palette.surfaceBot} />
                  </linearGradient>
                  <linearGradient id={goldRimGradId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFBEB" />
                    <stop offset="45%" stopColor="#FDE047" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                  <pattern
                    id={patternId}
                    width="18"
                    height="18"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M9 1 L17 9 L9 17 L1 9 Z"
                      fill="none"
                      stroke="#FEF9C3"
                      strokeOpacity="0.22"
                      strokeWidth="1.1"
                    />
                    <circle cx="9" cy="9" r="1.4" fill="#FEF08A" fillOpacity="0.3" />
                  </pattern>
                </defs>

                <rect x="0" y="0" width="180" height="240" fill={`url(#${surfaceGradId})`} />
                <rect x="10" y="10" width="160" height="220" rx="10" fill={`url(#${patternId})`} />

                {/* Inner Radial Spotlight */}
                <circle cx="90" cy="120" r="64" fill="#FEF08A" fillOpacity="0.14" />

                {/* Double Gold-Leaf Filigree Frame */}
                <rect
                  x="8.5"
                  y="8.5"
                  width="163"
                  height="223"
                  rx="11"
                  fill="none"
                  stroke={`url(#${goldRimGradId})`}
                  strokeWidth="2.8"
                />
                <rect
                  x="15"
                  y="15"
                  width="150"
                  height="210"
                  rx="8"
                  fill="none"
                  stroke="#FEF9C3"
                  strokeOpacity="0.72"
                  strokeWidth="1.2"
                  strokeDasharray="4 2.5"
                />

                {/* Ornate Gold Corner Flourishes */}
                <path d="M12 34 V16 Q12 12 16 12 H34" fill="none" stroke="#FFFBEB" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M168 34 V16 Q168 12 164 12 H146" fill="none" stroke="#FFFBEB" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M12 206 V224 Q12 228 16 228 H34" fill="none" stroke="#FFFBEB" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M168 206 V224 Q168 228 164 228 H146" fill="none" stroke="#FFFBEB" strokeWidth="2.8" strokeLinecap="round" />

                {/* Top & Bottom Decorative Gold Arcs */}
                <path d="M50 24 Q90 48 130 24" fill="none" stroke="#FEF08A" strokeOpacity="0.75" strokeWidth="1.8" />
                <path d="M50 216 Q90 192 130 216" fill="none" stroke="#FEF08A" strokeOpacity="0.75" strokeWidth="1.8" />

                {/* Recessed Medallion Bed */}
                <ellipse
                  cx="90"
                  cy="120"
                  rx="46"
                  ry="62"
                  fill={palette.surfaceBot}
                  fillOpacity="0.48"
                  stroke={`url(#${goldRimGradId})`}
                  strokeWidth="3"
                />
                <ellipse
                  cx="90"
                  cy="120"
                  rx="39"
                  ry="54"
                  fill="none"
                  stroke="#FEF9C3"
                  strokeOpacity="0.6"
                  strokeWidth="1.2"
                />

                {/* Corner Number Pips */}
                <g>
                  <circle cx="26" cy="27" r="11" fill="#78350F" stroke="#FEF08A" strokeWidth="2" />
                  <text x="26" y="31.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FFFBEB">
                    {index + 1}
                  </text>
                </g>
                <g>
                  <circle cx="154" cy="213" r="11" fill="#78350F" stroke="#FEF08A" strokeWidth="2" />
                  <text x="154" y="217.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FFFBEB">
                    {index + 1}
                  </text>
                </g>

                {/* Top Gloss Curved Sheen */}
                <path d="M0 0 H180 V94 Q90 118 0 80 Z" fill="#FFFFFF" fillOpacity="0.18" />
              </svg>

              {/* Sweeping Gold Foil Shimmer */}
              {!pauseAmbient && !anyActive && (
                <div
                  aria-hidden="true"
                  className={`card-foil-sweep ${FOIL_DELAY_CLASSES[index % FOIL_DELAY_CLASSES.length]} pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-amber-100/55 to-transparent`}
                />
              )}

              {/* Hover Specular Sheen */}
              {!disabled && !anyActive && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-gradient-to-tr from-transparent via-amber-100/25 to-white/30"
                />
              )}
            </div>

            {/* RAISED 3D FLOATING GOLD MEDALLION (True Z-Depth Above Card Back!) */}
            <div
              aria-hidden="true"
              className="card-face card-emblem-raised pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <svg viewBox="0 0 84 84" className="w-[46%] h-auto drop-shadow-[0_6px_8px_rgba(0,0,0,0.52)]">
                <defs>
                  <linearGradient id={medalGradId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFBEB" />
                    <stop offset="45%" stopColor="#FACC15" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                </defs>
                <circle cx="42" cy="44" r="33" fill="#78350F" />
                <circle cx="42" cy="41" r="33" fill={palette.sealRim} stroke="#FEF08A" strokeWidth="3" />
                <circle cx="42" cy="41" r="26.5" fill={`url(#${medalGradId})`} stroke="#FEF9C3" strokeWidth="1.5" />

                {palette.emblem === 'crown' && (
                  <path
                    d="M24 51 L21 31 L33 38 L42 25 L51 38 L63 31 L60 51 Z"
                    fill="#FFFBEB"
                    stroke="#78350F"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                )}
                {palette.emblem === 'star' && (
                  <path
                    d="M42 18 L48.5 31.5 L63 33.5 L52.5 44 L55 58.5 L42 51.5 L29 58.5 L31.5 44 L21 33.5 L35.5 31.5 Z"
                    fill="#FFFBEB"
                    stroke="#78350F"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                )}
                {palette.emblem === 'clover' && (
                  <g>
                    <circle cx="34.5" cy="33.5" r="8" fill="#4ADE80" stroke="#14532D" strokeWidth="1.8" />
                    <circle cx="49.5" cy="33.5" r="8" fill="#4ADE80" stroke="#14532D" strokeWidth="1.8" />
                    <circle cx="34.5" cy="46.5" r="8" fill="#22C55E" stroke="#14532D" strokeWidth="1.8" />
                    <circle cx="49.5" cy="46.5" r="8" fill="#22C55E" stroke="#14532D" strokeWidth="1.8" />
                    <path
                      d="M42 45 Q42 56 36.5 61"
                      fill="none"
                      stroke="#14532D"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </g>
                )}
              </svg>
            </div>

            {/* FRONT FACE — Revealed Outcome Card Base */}
            <div
              className={`card-face card-face-front absolute inset-0 rounded-2xl overflow-hidden bg-gradient-to-b ${outcomeTheme.cardBgClass} border-[3px] ${outcomeTheme.borderClass} ring-1 ring-amber-200/80 px-2.5 py-2 flex flex-col items-center justify-between text-center shadow-[0_14px_30px_rgba(15,23,42,0.58)]`}
            >
              {/* Top Gloss Shine */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/35 via-white/10 to-transparent"
              />

              {/* Reveal Specular Flash Sweep */}
              {isSelected && !prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-160%', opacity: 0.9 }}
                  animate={{ x: '200%', opacity: 0 }}
                  transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-y-0 w-20 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent z-30"
                />
              )}

              {/* 3D Beveled Category Header Plaque */}
              <div className="relative z-10 w-full flex items-center justify-center pt-0.5">
                <span className="card-front-plaque-3d inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg bg-black/28 border border-white/35 text-[10px] font-bold font-display text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)] leading-tight truncate max-w-full">
                  {outcomeTheme.categoryLabel}
                </span>
              </div>

              {/* Recessed 3D Spotlight Medallion Stage Behind Floating Artwork */}
              <div className="relative z-10 flex-1 w-full flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="w-[74px] h-[74px] rounded-full bg-gradient-to-b from-black/25 via-white/15 to-white/30 border border-white/40 shadow-[inset_0_5px_12px_rgba(0,0,0,0.36),0_2px_6px_rgba(255,255,255,0.2)]"
                />
              </div>

              {/* Outcome Title + 3D Beveled Amount Plaque + Optional Note */}
              <div className="relative z-10 w-full flex flex-col items-center gap-1">
                <div className="text-[11px] font-bold text-white leading-tight line-clamp-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
                  {envelope.outcome.title}
                </div>

                <div
                  className={`card-front-plaque-3d w-full rounded-xl border px-1.5 py-0.5 font-mono-num font-bold text-[12.5px] leading-tight ${outcomeTheme.pillBgClass} ${outcomeTheme.amountTextClass}`}
                >
                  {formatOutcomeAmountBadge(envelope.outcome, isNegative)}
                </div>

                {outcomeDetailNote && (
                  <div className="w-full text-[8.5px] font-semibold text-white/95 leading-tight truncate drop-shadow">
                    {outcomeDetailNote}
                  </div>
                )}
              </div>
            </div>

            {/* FLOATING 3D OUTCOME ARTWORK (Pops 12px Forward in Z-Depth Above Card Face!) */}
            <div
              aria-hidden="true"
              className="card-face card-front-artwork-3d pointer-events-none absolute inset-0 flex items-center justify-center pt-3 pb-12"
            >
              <motion.div
                animate={
                  isSelected && !prefersReducedMotion
                    ? {
                        scale: [0.68, 1.14, 1],
                        y: [6, -4, 0],
                      }
                    : undefined
                }
                transition={{ duration: 0.42, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.div
                  animate={
                    isSelected && !pauseAmbient
                      ? { y: [0, -3.5, 0] }
                      : undefined
                  }
                  transition={
                    isSelected && !pauseAmbient
                      ? {
                          repeat: Infinity,
                          duration: 2.3,
                          delay: 0.55,
                          ease: 'easeInOut',
                        }
                      : { duration: 0.15 }
                  }
                >
                  <OutcomeArtwork
                    outcome={envelope.outcome}
                    className={
                      isSpouseOutcome
                        ? 'w-[68px] h-[68px] drop-shadow-[0_10px_12px_rgba(0,0,0,0.5)]'
                        : 'w-[84px] h-[70px] drop-shadow-[0_10px_12px_rgba(0,0,0,0.5)]'
                    }
                  />
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.button>
  );
});

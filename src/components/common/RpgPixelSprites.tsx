import React from 'react';
import { motion } from 'motion/react';
import { AtletaSkillId, BossId, CharacterClass, RpgTargetId } from '../../types/apice';
import { getAtletaGloveById } from '../../data/shopAndRewards';

export type BattlefieldBiomeId =
  | 'meadow'
  | 'forest'
  | 'sunset_canyon'
  | 'autumn_grove'
  | 'crystal_cavern'
  | 'snow_peaks'
  | 'night_ruins'
  | 'volcano_ridge'
  | 'boss_citadel';

export function getBiomeForRound(
  _roundIndex: number,
  isFinalBoss: boolean
): BattlefieldBiomeId {
  return isFinalBoss ? 'boss_citadel' : 'meadow';
}

const CROWD_FLASH_DOTS = [
  { x: 26, y: 30, r: 1.4, color: '#FEF08A' },
  { x: 64, y: 24, r: 1.8, color: '#FFFFFF' },
  { x: 98, y: 34, r: 1.2, color: '#E2E8F0' },
  { x: 132, y: 22, r: 1.5, color: '#FEF08A' },
  { x: 194, y: 26, r: 1.6, color: '#FFFFFF' },
  { x: 228, y: 35, r: 1.3, color: '#FEF08A' },
  { x: 262, y: 23, r: 1.8, color: '#FFFFFF' },
  { x: 294, y: 32, r: 1.4, color: '#E2E8F0' },
] as const;

const CLASS_ARENA_PALETTES: Record<
  CharacterClass,
  {
    bgTop: string;
    bgBottom: string;
    floorMain: string;
    floorEdge: string;
    accentLine: string;
    border: string;
  }
> = {
  Atleta: {
    bgTop: '#0B0E14',
    bgBottom: '#151923',
    floorMain: '#2A303C',
    floorEdge: '#1B2029',
    accentLine: '#EF4444',
    border: 'border-[#2D3545]',
  },
  Empreendedor: {
    bgTop: '#0B1220',
    bgBottom: '#142033',
    floorMain: '#1E293B',
    floorEdge: '#111827',
    accentLine: '#F59E0B',
    border: 'border-amber-700/60',
  },
  Estudioso: {
    bgTop: '#0E0B1E',
    bgBottom: '#191436',
    floorMain: '#251E47',
    floorEdge: '#15112B',
    accentLine: '#A855F7',
    border: 'border-purple-700/60',
  },
  Disciplinado: {
    bgTop: '#081326',
    bgBottom: '#10213D',
    floorMain: '#1A3054',
    floorEdge: '#0E1C33',
    accentLine: '#3B82F6',
    border: 'border-blue-700/60',
  },
};

const AtletaOctagonRingScene: React.FC = () => (
  <svg
    viewBox="0 0 320 160"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 h-full w-full"
  >
    <rect width="320" height="160" fill="#0B0E14" />

    {/* Plateia escura */}
    <path
      d="M0,48 L0,28 Q22,22 44,28 Q70,20 96,29 Q124,21 150,28 Q178,21 206,29 Q236,20 264,28 Q292,22 320,28 L320,48 Z"
      fill="#131720"
    />
    <rect x="0" y="42" width="320" height="22" fill="#10141C" />

    {/* Pontinhos de flash na plateia */}
    {CROWD_FLASH_DOTS.map((dot, idx) => (
      <circle
        key={idx}
        cx={dot.x}
        cy={dot.y}
        r={dot.r}
        fill={dot.color}
        opacity={0.85}
      />
    ))}

    {/* Luz suave de cima */}
    <polygon points="88,0 232,0 282,118 38,118" fill="#FFFFFF" opacity="0.06" />
    <rect x="114" y="0" width="92" height="5" rx="2" fill="#E2E8F0" opacity="0.35" />

    {/* Grade preta simples do octógono */}
    <g stroke="#05070B" strokeWidth="2.5">
      <line x1="22" y1="30" x2="22" y2="96" stroke="#1E2430" strokeWidth="4" />
      <line x1="94" y1="24" x2="94" y2="86" stroke="#1E2430" strokeWidth="3.5" />
      <line x1="226" y1="24" x2="226" y2="86" stroke="#1E2430" strokeWidth="3.5" />
      <line x1="298" y1="30" x2="298" y2="96" stroke="#1E2430" strokeWidth="4" />

      <polyline
        points="0,34 22,30 94,24 226,24 298,30 320,34"
        fill="none"
        stroke="#07090E"
        strokeWidth="3"
      />
      <polyline
        points="0,96 22,92 94,86 226,86 298,92 320,96"
        fill="none"
        stroke="#07090E"
        strokeWidth="3"
      />

      <line x1="0" y1="48" x2="320" y2="48" stroke="#080B10" strokeWidth="1.2" opacity="0.85" />
      <line x1="0" y1="62" x2="320" y2="62" stroke="#080B10" strokeWidth="1.2" opacity="0.85" />
      <line x1="0" y1="76" x2="320" y2="76" stroke="#080B10" strokeWidth="1.2" opacity="0.85" />
      <line x1="40" y1="29" x2="58" y2="90" stroke="#080B10" strokeWidth="1.1" opacity="0.7" />
      <line x1="58" y1="29" x2="40" y2="90" stroke="#080B10" strokeWidth="1.1" opacity="0.7" />
      <line x1="120" y1="24" x2="140" y2="86" stroke="#080B10" strokeWidth="1.1" opacity="0.7" />
      <line x1="140" y1="24" x2="120" y2="86" stroke="#080B10" strokeWidth="1.1" opacity="0.7" />
      <line x1="180" y1="24" x2="200" y2="86" stroke="#080B10" strokeWidth="1.1" opacity="0.7" />
      <line x1="200" y1="24" x2="180" y2="86" stroke="#080B10" strokeWidth="1.1" opacity="0.7" />
      <line x1="260" y1="29" x2="278" y2="90" stroke="#080B10" strokeWidth="1.1" opacity="0.7" />
      <line x1="278" y1="29" x2="260" y2="90" stroke="#080B10" strokeWidth="1.1" opacity="0.7" />
    </g>

    {/* Chão cinza escuro do ringue / octógono */}
    <polygon points="0,95 22,90 94,86 226,86 298,90 320,95 320,160 0,160" fill="#2A303C" />
    <rect x="0" y="148" width="320" height="12" fill="#181C24" />
    <line x1="0" y1="148" x2="320" y2="148" stroke="#11151C" strokeWidth="2" />

    <polygon
      points="36,102 98,94 222,94 284,102 298,138 222,144 98,144 22,138"
      fill="#323946"
      stroke="#1F242E"
      strokeWidth="2"
    />

    {/* Logo de luva vermelha no centro */}
    <g transform="translate(160, 120)">
      <ellipse cx="0" cy="0" rx="22" ry="12" fill="#232833" stroke="#EF4444" strokeWidth="1.5" />
      <g transform="translate(-10, -8)">
        <rect x="3" y="2" width="14" height="9" rx="4" fill="#DC2626" stroke="#111827" strokeWidth="1.2" />
        <rect x="1" y="5" width="5" height="5" rx="2" fill="#EF4444" stroke="#111827" strokeWidth="1.1" />
        <rect x="5" y="11" width="10" height="3.5" rx="1" fill="#991B1B" stroke="#111827" strokeWidth="1" />
      </g>
    </g>
  </svg>
);

export const BattlefieldPixelScene: React.FC<{
  biome?: BattlefieldBiomeId;
  characterClass?: CharacterClass;
  children: React.ReactNode;
  className?: string;
}> = ({ characterClass = 'Atleta', children, className = '' }) => {
  const palette = CLASS_ARENA_PALETTES[characterClass] ?? CLASS_ARENA_PALETTES.Atleta;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border ${palette.border} bg-[#0B0E14] ${className}`}
    >
      {characterClass === 'Atleta' ? (
        <AtletaOctagonRingScene />
      ) : (
        <svg
          viewBox="0 0 320 160"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <rect width="320" height="92" fill={palette.bgTop} />
          <rect x="0" y="64" width="320" height="28" fill={palette.bgBottom} />
          <rect x="0" y="92" width="320" height="68" fill={palette.floorMain} />
          <rect x="0" y="148" width="320" height="12" fill={palette.floorEdge} />
          <line x1="0" y1="92" x2="320" y2="92" stroke={palette.accentLine} strokeWidth="2" />
        </svg>
      )}

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export const PixelHeroSprite: React.FC<{
  avatarUrl?: string;
  userName: string;
  characterClass: CharacterClass;
  equippedGloveId?: string | null;
  isAttacking: boolean;
  isHit?: boolean;
  activeSkillId?: AtletaSkillId | null;
  isRunning?: boolean;
  facing?: 'left' | 'right';
}> = ({
  userName,
  characterClass,
  equippedGloveId = null,
  isAttacking,
  isHit = false,
  activeSkillId = null,
  facing = 'right',
}) => {
  const activeGlove =
    characterClass === 'Atleta' ? getAtletaGloveById(equippedGloveId) : null;
  const isHammerPose = isAttacking && activeSkillId === 'martelo_duplo';
  const isKneePose = isAttacking && activeSkillId === 'joelhada_voadora';
  const isPunchPose = isAttacking && activeSkillId === 'soco_relampago';
  const isSprintPose = isAttacking && activeSkillId === 'sprint';

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 64 64"
        role="img"
        aria-label={`Lutador Atleta ${userName}`}
        className={`w-[72px] h-[72px] sm:w-[86px] sm:h-[86px] overflow-visible ${
          facing === 'left' ? '-scale-x-100' : ''
        }`}
        style={
          isHit
            ? { filter: 'brightness(1.3) sepia(0.75) hue-rotate(-40deg) saturate(4)' }
            : undefined
        }
      >
        {/* Sombra no chão do ringue */}
        <ellipse cx="30" cy="59.5" rx="18" ry="3.2" fill="#090C12" opacity="0.58" />

        {/* Corpo em base boxe (saltitando devagar no idle: sobe/desce suave) */}
        <motion.g
          style={{ transformOrigin: '30px 58px' }}
          animate={
            !isAttacking && !isHit
              ? {
                  y: [0, -3.4, 0, -2.6, 0],
                  x: [0, 1.3, 0, -1.1, 0],
                  scaleY: [0.95, 1.045, 0.95, 1.035, 0.95],
                  scaleX: [1.04, 0.965, 1.04, 0.975, 1.04],
                }
              : { y: 0, x: 0, scaleY: 1, scaleX: 1 }
          }
          transition={
            !isAttacking && !isHit
              ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.08 }
          }
        >
          {/* PERNA DE TRÁS FIRME (esquerda) */}
          <g>
            {/* Coxa/panturrilha traseira com contorno atlético */}
            <path
              d="M17,42 L23,42 L20.5,53 L15,53 Z"
              fill="#E5B087"
              stroke="#0F172A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M17,44 L19.5,48" stroke="#C88D63" strokeWidth="1.2" strokeLinecap="round" />
            {/* Tênis branco traseiro com detalhe cinza e cadarço */}
            <path
              d="M13,52 L21.5,52 L24.5,56.5 L24,58.5 L12.5,58.5 Z"
              fill="#F8FAFC"
              stroke="#0F172A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Solado cinza */}
            <rect x="12.5" y="56.5" width="11.5" height="2" rx="0.6" fill="#94A3B8" />
            {/* Detalhe lateral cinza + cadarço */}
            <path d="M15,55.5 L20,54" stroke="#64748B" strokeWidth="1.3" strokeLinecap="round" />
            <line x1="18.2" y1="52.6" x2="20" y2="53.5" stroke="#475569" strokeWidth="1" />
            <line x1="19.5" y1="53.6" x2="21.3" y2="54.5" stroke="#475569" strokeWidth="1" />
          </g>

          {/* PERNA DA FRENTE FLEXIONADA (eleva na Joelhada Voadora) */}
          <motion.g
            animate={
              isKneePose
                ? { y: [0, -10, -11, 0], x: [0, 4, 5, 0], rotate: [0, -18, -20, 0] }
                : isSprintPose
                ? { x: [0, 4, -2, 0] }
                : { x: 0, y: 0, rotate: 0 }
            }
            transition={{ duration: 0.72 }}
            style={{ originX: '34px', originY: '42px' }}
          >
            <path
              d="M32.5,41.5 L39,41.5 L42.5,47.5 L41,53 L35.5,53 L36.5,47.5 Z"
              fill="#F1C29B"
              stroke="#0F172A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Tênis branco dianteiro com detalhe cinza e cadarço */}
            <path
              d="M35,52.5 L43,52.5 L46.5,56.8 L46,59 L34.5,59 Z"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Solado cinza */}
            <rect x="34.5" y="57" width="11.5" height="2" rx="0.6" fill="#94A3B8" />
            {/* Faixa lateral cinza */}
            <path d="M36.5,56 L42.5,54.5" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
            {/* Cadarço */}
            <line x1="40.2" y1="53" x2="42.2" y2="53.9" stroke="#475569" strokeWidth="1" />
            <line x1="41.4" y1="54.1" x2="43.4" y2="55" stroke="#475569" strokeWidth="1" />
          </motion.g>

          {/* SHORT PRETO COM CINTO / CÓS DEFINIDO */}
          <g>
            <path
              d="M19,35.5 L38,35.5 L41.5,44.5 L32,44.5 L29,40.5 L25.5,44.5 L15.5,44.5 Z"
              fill="#0E1117"
              stroke="#0F172A"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Sombra da dobra do short */}
            <path d="M20,38.5 L24,43.5" stroke="#1E2430" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M34,38.5 L37.5,43.5" stroke="#1E2430" strokeWidth="1.3" strokeLinecap="round" />
            {/* Cinto / cós do short com fivela discreta */}
            <rect x="19" y="34.5" width="19" height="3.2" rx="0.8" fill="#1E2430" stroke="#090C12" strokeWidth="1.2" />
            <rect x="28" y="34.5" width="4.2" height="3.2" rx="0.6" fill="#475569" stroke="#090C12" strokeWidth="1" />
          </g>

          {/* TRONCO ATLÉTICO + CAMISETA PRETA COM SOMBRA E DOBRA */}
          <g>
            {/* Ombros largos em leve rotação lateral de boxe */}
            <path
              d="M17.5,21 C20,18.5 34.5,18.5 38.5,21.5 L41.5,26.5 L37.5,28 L37.5,35 L19.5,35 L19.5,28 L15.5,26.5 Z"
              fill="#171A21"
              stroke="#090C12"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Sombra lateral do torso atlético */}
            <path
              d="M19.5,22 L23.5,22 L22.5,34.5 L19.5,34.5 Z"
              fill="#0E1117"
            />
            {/* Dobras naturais da camiseta preta */}
            <path
              d="M25,25 Q29,26.5 33.5,24.8"
              fill="none"
              stroke="#282E3B"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M24,30 Q28.5,31.5 34.5,29.5"
              fill="none"
              stroke="#282E3B"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            {/* Gola da camiseta */}
            <path d="M24.5,19.2 Q28.5,22 32.5,19.4" fill="none" stroke="#2D3442" strokeWidth="1.3" />
          </g>

          {/* BRAÇO DA FRENTE (ESQUERDO NA TELA / OMBRO + MÚSCULO LEVE) E LUVA DIANTEIRA ALTA */}
          <motion.g
            animate={
              isHammerPose
                ? { y: [0, -13, -13, 5, 0], x: [0, 6, 6, 9, 0] }
                : isPunchPose
                ? { x: [0, 12, 13, 0], y: [0, -2, -2, 0] }
                : { x: 0, y: 0 }
            }
            transition={{ duration: 0.72 }}
          >
            {/* Bíceps / antebraço com contorno muscular leve */}
            <path
              d="M35.5,22.5 Q39.5,24.5 38.5,29.5 L42.5,24.5 L45,26 L40,33 Q36,33.5 34.5,29.5 Z"
              fill="#F1C29B"
              stroke="#0F172A"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Traço sutil do músculo do braço */}
            <path d="M36.8,26.5 Q38.2,27.5 39.2,26.8" fill="none" stroke="#C88D63" strokeWidth="1" strokeLinecap="round" />

            {/* Mão livre OU Luva de boxe equipada (mão da frente em guarda alta) */}
            {activeGlove ? (
              <g transform="translate(38, 14.5)">
                <rect
                  x="0.5"
                  y="7.5"
                  width="7.5"
                  height="4"
                  rx="1.2"
                  fill={activeGlove.cuffHex}
                  stroke="#0F172A"
                  strokeWidth="1.3"
                />
                {activeGlove.isGold && (
                  <rect x="1.8" y="8.8" width="5" height="1.4" rx="0.6" fill="#FEF08A" />
                )}
                <path
                  d="M0,3.5 C0,0.5 3,0 6.5,0 C10,0 12.2,2 12.2,5.2 C12.2,8 9.8,9.2 6.5,9.2 L1.2,9.2 C0.4,9.2 0,8.2 0,7 Z"
                  fill={activeGlove.colorHex}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <rect
                  x="-1.5"
                  y="4.2"
                  width="4"
                  height="4.2"
                  rx="1.8"
                  fill={activeGlove.shadeHex}
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
                <path
                  d="M2,7.5 L10,7.5"
                  stroke={activeGlove.shadeHex}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M3.5,5.2 L9.2,5.2"
                  stroke={activeGlove.isMatte ? activeGlove.accentHex : activeGlove.cuffHex}
                  strokeWidth="0.9"
                  strokeDasharray="1.5 1.2"
                />
                <ellipse
                  cx="6.2"
                  cy="2.3"
                  rx="3.2"
                  ry="1.1"
                  fill={activeGlove.isGold ? '#FEF9C3' : '#FFFFFF'}
                  opacity={activeGlove.isMatte ? 0.16 : activeGlove.isGold ? 0.92 : 0.68}
                />
              </g>
            ) : (
              <g transform="translate(38.5, 16)">
                {/* Punho fechado livre (sem luva) */}
                <rect
                  x="1"
                  y="6"
                  width="5.2"
                  height="3.6"
                  rx="1.2"
                  fill="#E5B087"
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
                <path
                  d="M0.5,2.4 C0.5,0.6 2.2,0 5,0 C7.5,0 9,1.3 9,3.6 C9,5.8 7.5,6.8 5,6.8 L1.4,6.8 C0.7,6.8 0.5,6 0.5,5 Z"
                  fill="#F1C29B"
                  stroke="#0F172A"
                  strokeWidth="1.4"
                />
                {/* Dedos cerrados + polegar */}
                <line x1="3.6" y1="1.6" x2="3.6" y2="5.2" stroke="#C88D63" strokeWidth="1" strokeLinecap="round" />
                <line x1="5.8" y1="1.6" x2="5.8" y2="5.2" stroke="#C88D63" strokeWidth="1" strokeLinecap="round" />
                <rect
                  x="0"
                  y="3.8"
                  width="4.2"
                  height="2.5"
                  rx="1.1"
                  fill="#E5B087"
                  stroke="#0F172A"
                  strokeWidth="1.1"
                />
              </g>
            )}
          </motion.g>

          {/* CABEÇA - ROSTO COM CARA DE LUTADOR, QUEIXO ABAIXADO E OLHAR FOCADO */}
          <g>
            {/* Pescoço atlético */}
            <rect x="25.5" y="16" width="6.5" height="4" fill="#E5B087" stroke="#0F172A" strokeWidth="1.2" />
            {/* Cabeça (levemente inclinada / queixo abaixado de boxeador) */}
            <path
              d="M22.5,8.5 C22.5,5.5 25.5,4.2 29.5,4.2 C33.8,4.2 36.2,6.5 36.2,10.5 C36.2,14.2 34.2,17.2 30.5,17.6 C27,17.9 23.5,16 22.5,13.5 Z"
              fill="#F1C29B"
              stroke="#0F172A"
              strokeWidth="1.5"
            />
            {/* Orelha */}
            <ellipse cx="22.8" cy="12" rx="1.5" ry="2.2" fill="#E5B087" stroke="#0F172A" strokeWidth="1.2" />
            {/* Sombra abaixo do maxilar */}
            <path d="M25.5,16 Q29.5,17.2 33.5,15.5" fill="none" stroke="#C88D63" strokeWidth="1.2" strokeLinecap="round" />

            {/* Cabelo curto escuro estilizado */}
            <path
              d="M21.8,11 C21.4,6 24.5,3.2 29.5,3.2 C34,3.2 36.8,5.2 37.2,8.5 C34.5,7 31,6.5 26.8,7.6 C25,8.2 23.8,9.5 22.5,11 Z"
              fill="#111827"
              stroke="#090C12"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Mecha frontal sutil */}
            <path d="M31.5,5.2 L35,6.8" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" />

            {/* Sobrancelha marcada e franzida (cara séria de lutador) */}
            <path d="M28.2,9.8 L32,10.6" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M33.2,10.5 L35.8,9.7" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />

            {/* Olhar focado e sério */}
            <rect x="28.8" y="10.9" width="2.8" height="1.8" rx="0.7" fill="#FFFFFF" />
            <circle cx="30.5" cy="11.8" r="0.95" fill="#0F172A" />
            <rect x="33.4" y="10.9" width="2.5" height="1.8" rx="0.7" fill="#FFFFFF" />
            <circle cx="34.9" cy="11.8" r="0.9" fill="#0F172A" />

            {/* Nariz definido */}
            <path d="M32.8,11.6 L33.6,13.4 L32.2,13.6" fill="none" stroke="#B77B54" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />

            {/* Boca fechada com determinação */}
            <path d="M29.8,15.2 L33.2,14.9" stroke="#7C4430" strokeWidth="1.3" strokeLinecap="round" />
          </g>

          {/* BRAÇO TRASEIRO (DIREITO NA GUARDA ALTA NA FRENTE DO QUEIXO) */}
          <motion.g
            animate={
              isHammerPose
                ? { y: [0, -13, -13, 5, 0], x: [0, 2, 2, 5, 0] }
                : isPunchPose
                ? { x: [0, -2, 0] }
                : { x: 0, y: 0 }
            }
            transition={{ duration: 0.72 }}
          >
            {/* Antebraço musculoso levantado */}
            <path
              d="M17.5,24 L21.5,24.5 L24,29.5 L29.5,24 L32.5,25.5 L25,33.5 Q20,33.5 18,28.5 Z"
              fill="#E5B087"
              stroke="#0F172A"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Mão livre OU Luva de boxe na altura do rosto/queixo */}
            {activeGlove ? (
              <g transform="translate(26.5, 14)">
                <rect
                  x="0.5"
                  y="7.8"
                  width="7.5"
                  height="4"
                  rx="1.2"
                  fill={activeGlove.cuffHex}
                  stroke="#0F172A"
                  strokeWidth="1.3"
                />
                <path
                  d="M0,3.8 C0,0.8 3,0 6.5,0 C9.8,0 12,2.1 12,5.2 C12,8.1 9.6,9.2 6.5,9.2 L1.2,9.2 C0.4,9.2 0,8.2 0,7 Z"
                  fill={activeGlove.shadeHex}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <path
                  d="M3,5.2 L8.8,5.2"
                  stroke={activeGlove.isMatte ? activeGlove.accentHex : activeGlove.cuffHex}
                  strokeWidth="0.9"
                  strokeDasharray="1.5 1.2"
                />
                <ellipse
                  cx="6"
                  cy="2.3"
                  rx="3"
                  ry="1.1"
                  fill={activeGlove.isGold ? '#FEF9C3' : '#FFFFFF'}
                  opacity={activeGlove.isMatte ? 0.14 : activeGlove.isGold ? 0.88 : 0.6}
                />
              </g>
            ) : (
              <g transform="translate(27, 15.5)">
                {/* Punho fechado livre traseiro (sem luva) */}
                <rect
                  x="1"
                  y="6.2"
                  width="5"
                  height="3.6"
                  rx="1.2"
                  fill="#C88D63"
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
                <path
                  d="M0.5,2.5 C0.5,0.6 2.2,0 5,0 C7.5,0 8.8,1.3 8.8,3.6 C8.8,5.8 7.3,6.8 5,6.8 L1.4,6.8 C0.7,6.8 0.5,6 0.5,5 Z"
                  fill="#E5B087"
                  stroke="#0F172A"
                  strokeWidth="1.4"
                />
                <line x1="3.5" y1="1.6" x2="3.5" y2="5.2" stroke="#B77B54" strokeWidth="1" strokeLinecap="round" />
                <line x1="5.6" y1="1.6" x2="5.6" y2="5.2" stroke="#B77B54" strokeWidth="1" strokeLinecap="round" />
              </g>
            )}
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
};

export const PixelBossSprite: React.FC<{
  bossId: BossId;
  bossName: string;
  isHit: boolean;
  defeated: boolean;
  facing?: 'left' | 'right';
  sizeClass?: string;
}> = ({
  bossId,
  bossName,
  isHit,
  defeated,
  facing = 'left',
  sizeClass = 'w-16 h-16 sm:w-20 sm:h-20',
}) => {
  const palette = (() => {
    switch (bossId) {
      case 'distracao':
        return { body: '#6D28D9', shade: '#4C1D95', accent: '#A78BFA', eye: '#FACC15' };
      case 'procrastinacao':
        return { body: '#475569', shade: '#1E293B', accent: '#94A3B8', eye: '#FDE047' };
      case 'caos_financeiro':
        return { body: '#BE123C', shade: '#881337', accent: '#FB7185', eye: '#FBBF24' };
      case 'caos_final':
        return { body: '#4C1D95', shade: '#2E1065', accent: '#C084FC', eye: '#F43F5E' };
      case 'preguica':
      default:
        return { body: '#5B21B6', shade: '#3B0764', accent: '#C4B5FD', eye: '#FDE047' };
    }
  })();

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 56 56"
        role="img"
        aria-label={bossName}
        className={`${sizeClass} ${facing === 'left' ? '-scale-x-100' : ''} ${
          defeated ? 'grayscale brightness-75' : ''
        }`}
      >
        {/* Sombra no chão */}
        <ellipse cx="28" cy="51.5" rx="18" ry="3.2" fill="#090C12" opacity="0.58" />

        {/* Capa / ombros largos de vilão */}
        <path
          d="M11,26 L45,26 L49,47 L38,44 L28,48 L18,44 L7,47 Z"
          fill={palette.shade}
          stroke="#0F172A"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Corpo musculoso do Boss */}
        <path
          d="M15,18 C15,11 21,8 28,8 C35,8 41,11 41,18 L43,39 C43,43 37,46 28,46 C19,46 13,43 13,39 Z"
          fill={isHit ? '#EF4444' : palette.body}
          stroke="#0F172A"
          strokeWidth="2"
        />
        {/* Sombra lateral no corpo */}
        <path
          d="M15,19 C15,13 20,10 25,10 L22,44 C17,43 14,41 14,38 Z"
          fill={palette.shade}
          opacity="0.55"
        />
        {/* Peitoral / abdômen */}
        <path
          d="M21,28 L35,28 L33,40 L23,40 Z"
          fill={palette.accent}
          opacity="0.35"
        />

        {/* Chifres grandes */}
        <path d="M17,13 Q11,7 13,3 Q18,6 21,10 Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />
        <path d="M39,13 Q45,7 43,3 Q38,6 35,10 Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />

        {/* Cara de vilão: sobrancelhas fechadas, olhos ferozes e presas */}
        <path d="M19,17 L26,19.5" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M37,17 L30,19.5" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="20,19.5 25.5,20.8 24.5,23 19.5,22" fill="#FFFFFF" />
        <polygon points="36,19.5 30.5,20.8 31.5,23 36.5,22" fill="#FFFFFF" />
        <circle cx="23.2" cy="21.3" r="1.2" fill={palette.eye} />
        <circle cx="32.8" cy="21.3" r="1.2" fill={palette.eye} />

        {/* Sorriso maligno com presas */}
        <path
          d="M21,26 Q28,29.5 35,26 L34,29 Q28,31.5 22,29 Z"
          fill="#0F172A"
        />
        <polygon points="22.5,26.6 24.2,26.9 23.3,29.2" fill="#FFFFFF" />
        <polygon points="33.5,26.6 31.8,26.9 32.7,29.2" fill="#FFFFFF" />
      </svg>
    </div>
  );
};

const MINION_PALETTES = [
  { body: '#64748B', shade: '#334155', accent: '#94A3B8', eye: '#FDE047', horn: '#CBD5E1' },
  { body: '#0284C7', shade: '#075985', accent: '#38BDF8', eye: '#FDE047', horn: '#BAE6FD' },
  { body: '#16A34A', shade: '#166534', accent: '#4ADE80', eye: '#FACC15', horn: '#BBF7D0' },
  { body: '#CA8A04', shade: '#854D0E', accent: '#FACC15', eye: '#EF4444', horn: '#FEF08A' },
];

export const PixelMinionSprite: React.FC<{
  variant?: 1 | 2;
  typeIndex?: number;
  label?: string;
  isHit: boolean;
  defeated: boolean;
}> = ({ typeIndex = 0, label, isHit, defeated }) => {
  const palette = MINION_PALETTES[typeIndex % MINION_PALETTES.length];

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 44 44"
        role="img"
        aria-label={label ?? 'Inimigo'}
        className={`w-11 h-11 sm:w-12 sm:h-12 -scale-x-100 ${
          defeated ? 'grayscale brightness-75' : ''
        }`}
      >
        {/* Sombra no chão */}
        <ellipse cx="22" cy="40.5" rx="13" ry="2.5" fill="#090C12" opacity="0.52" />

        {/* Perninhas firmes de vilão */}
        <rect x="13" y="32" width="5" height="6.5" rx="2" fill={palette.shade} stroke="#0F172A" strokeWidth="1.5" />
        <rect x="26" y="32" width="5" height="6.5" rx="2" fill={palette.shade} stroke="#0F172A" strokeWidth="1.5" />

        {/* Braço traseiro com garra */}
        <path
          d="M11,22 L6.5,25.5 L9,29 L13,26 Z"
          fill={palette.shade}
          stroke="#0F172A"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Orelhas / chifres pontudos de vilão */}
        <polygon points="12,15 7,8 16,11" fill={palette.horn} stroke="#0F172A" strokeWidth="1.4" strokeLinejoin="round" />
        <polygon points="32,15 37,8 28,11" fill={palette.horn} stroke="#0F172A" strokeWidth="1.4" strokeLinejoin="round" />

        {/* Tronco / cabeça orgânica (NÃO quadrado) */}
        <path
          d="M11,17 C11,11 16,8.5 22,8.5 C28,8.5 33,11 33,17 L34,29 C34,33.5 29,36 22,36 C15,36 10,33.5 10,29 Z"
          fill={isHit ? '#EF4444' : palette.body}
          stroke="#0F172A"
          strokeWidth="1.7"
        />

        {/* Sombra lateral do corpo do vilão */}
        <path
          d="M11,18 C11,13 14.5,10 19,9.5 L17,34.5 C13,33.5 10.5,31.5 10.5,28.5 Z"
          fill={palette.shade}
          opacity="0.55"
        />

        {/* Barriga / detalhe frontal */}
        <ellipse cx="22.5" cy="28" rx="6.5" ry="4.8" fill={palette.accent} opacity="0.42" />

        {/* Rosto de vilão: sobrancelhas fechadas + olhos malvados + boca com presas */}
        <path d="M14.5,15 L20.5,17.2" stroke="#0F172A" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M29.5,15 L23.5,17.2" stroke="#0F172A" strokeWidth="1.9" strokeLinecap="round" />

        <polygon points="15,17.2 20.2,18.2 19.5,20.5 15,19.8" fill="#FFFFFF" />
        <polygon points="29,17.2 23.8,18.2 24.5,20.5 29,19.8" fill="#FFFFFF" />
        <circle cx="18.1" cy="18.9" r="1.05" fill="#0F172A" />
        <circle cx="25.9" cy="18.9" r="1.05" fill="#0F172A" />
        <circle cx="18.3" cy="18.7" r="0.45" fill={palette.eye} />
        <circle cx="26.1" cy="18.7" r="0.45" fill={palette.eye} />

        {/* Expressão de vilão: sorriso maléfico com presas */}
        <path d="M16.5,22.8 Q22,25.5 27.5,22.8 L26.5,25 Q22,26.8 17.5,25 Z" fill="#0F172A" />
        <polygon points="17.8,23.2 19.2,23.5 18.4,25.2" fill="#FFFFFF" />
        <polygon points="26.2,23.2 24.8,23.5 25.6,25.2" fill="#FFFFFF" />

        {/* Braço dianteiro em guarda ofensiva */}
        <path
          d="M32,22 L37.5,24.5 L35.5,28 L31,26 Z"
          fill={palette.body}
          stroke="#0F172A"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

function getTargetAnchor(targetId: RpgTargetId): { leftPct: number; topPct: number } {
  switch (targetId) {
    case 'minion2':
      return { leftPct: 82, topPct: 33 };
    case 'minion3':
      return { leftPct: 82, topPct: 73 };
    case 'boss':
      return { leftPct: 78, topPct: 54 };
    case 'minion1':
    default:
      return { leftPct: 67, topPct: 54 };
  }
}

export const ClassAttackEffectOverlay: React.FC<{
  attackId: string;
  characterClass: CharacterClass;
  targetId: RpgTargetId;
  skillName?: string;
  skillId?: AtletaSkillId | null;
}> = ({ attackId, characterClass, targetId, skillId }) => {
  const { leftPct, topPct } = getTargetAnchor(targetId);

  if (characterClass !== 'Atleta') {
    const color =
      characterClass === 'Empreendedor'
        ? '#FACC15'
        : characterClass === 'Estudioso'
        ? '#A855F7'
        : '#3B82F6';
    return (
      <div
        key={`fx-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.5, 1.2, 1], opacity: [0, 1, 0] }}
          transition={{ duration: 0.55 }}
          style={{ left: `${leftPct}%`, top: `${topPct}%`, borderColor: color }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border-4"
        />
      </div>
    );
  }

  if (skillId === 'sprint') {
    return (
      <div
        key={`fx-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {[34, 52, 68].map((topVal, idx) => (
          <motion.div
            key={idx}
            initial={{ x: '-30%', opacity: 0 }}
            animate={{ x: ['-30%', '115%'], opacity: [0, 0.9, 0] }}
            transition={{ duration: 0.48, delay: idx * 0.06, ease: 'easeOut' }}
            style={{ top: `${topVal}%` }}
            className="absolute left-0 w-1/2 h-[3px] rounded-full bg-sky-300"
          />
        ))}
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.5, 1.2, 1], opacity: [0, 1, 0] }}
          transition={{ duration: 0.45, delay: 0.25 }}
          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border-[3px] border-sky-300"
        />
      </div>
    );
  }

  if (skillId === 'joelhada_voadora') {
    return (
      <div
        key={`fx-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 1.3, 1], opacity: [0, 1, 0] }}
          transition={{ duration: 0.42, delay: 0.36 }}
          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-4 border-orange-400"
        />
      </div>
    );
  }

  if (skillId === 'martelo_duplo') {
    return (
      <div
        key={`fx-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: [0.3, 1.6, 1.8], opacity: [0, 1, 0] }}
          transition={{ duration: 0.45, delay: 0.4 }}
          style={{ left: `${leftPct}%`, top: `${Math.min(84, topPct + 8)}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-8 rounded-full border-[3px] border-red-400 bg-orange-400/25"
        />
      </div>
    );
  }

  // Soco Relâmpago — raio 2D flat limpo da luva até o alvo
  return (
    <div
      key={`fx-${attackId}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      <motion.svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0] }}
        transition={{ duration: 0.55, delay: 0.12 }}
        className="absolute inset-0 w-full h-full"
      >
        <polyline
          points={`29,56 44,48 50,58 ${Math.round((29 + leftPct) / 2)},47 ${leftPct},${topPct}`}
          fill="none"
          stroke="#FACC15"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: [0.5, 1.2, 1], opacity: [0, 1, 0] }}
        transition={{ duration: 0.45, delay: 0.18 }}
        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
        className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-[3px] border-yellow-300"
      />
    </div>
  );
};

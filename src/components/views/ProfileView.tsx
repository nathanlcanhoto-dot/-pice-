import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Award,
  Camera,
  CheckCircle2,
  Crown,
  History,
} from 'lucide-react';
import { carregarMissoes } from '../../data/presets';
import { ApiceUserData, UserProfile } from '../../types/apice';
import {
  ALL_CLASS_LIST,
  calculateBMI,
  CHARACTER_CLASSES,
  evaluateAchievements,
  evaluateAllClassProgress,
  formatDateBR,
  getClassLevelInfo,
  getLevelInfo,
  getTodayISO,
} from '../../utils/rpg';
import { getWeekWindow } from '../../utils/bossEngine';
import {
  getEquippedSkins,
  getEquippedTitleInfo,
  getTitleBadgeClasses,
} from '../../data/titlesAndSkins';
import { UserAvatarSkin } from '../common/UserAvatarSkin';

interface ProfileViewProps {
  user: ApiceUserData;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onOpenShop?: () => void;
  onOpenSkinShop?: () => void;
  onOpenTitles?: () => void;
  onEquipCosmetic?: (kind: 'frame' | 'title' | 'badge' | 'theme' | 'crown', value?: string) => void;
  isLevelingUp?: boolean;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onUpdateProfile,
  onOpenShop,
  onOpenSkinShop,
  onOpenTitles,
  isLevelingUp = false,
}) => {
  const [nameInput, setNameInput] = useState(user.profile.name);
  const [focusInput, setFocusInput] = useState(user.profile.dailyGoalFocus);
  const [heightInput, setHeightInput] = useState(
    user.profile.heightCm ? String(user.profile.heightCm) : ''
  );
  const [weightInput, setWeightInput] = useState(
    user.profile.weightKg ? String(user.profile.weightKg) : ''
  );
  const [ageInput, setAgeInput] = useState(
    user.profile.age ? String(user.profile.age) : ''
  );
  const [achFilter, setAchFilter] = useState<'all' | 'progress' | 'unlocked'>('all');

  useEffect(() => {
    setNameInput(user.profile.name);
    setFocusInput(user.profile.dailyGoalFocus);
    setHeightInput(user.profile.heightCm ? String(user.profile.heightCm) : '');
    setWeightInput(user.profile.weightKg ? String(user.profile.weightKg) : '');
    setAgeInput(user.profile.age ? String(user.profile.age) : '');
  }, [
    user.profile.id,
    user.profile.name,
    user.profile.dailyGoalFocus,
    user.profile.heightCm,
    user.profile.weightKg,
    user.profile.age,
  ]);

  const parsedHeight = Number(heightInput.replace(',', '.'));
  const parsedWeight = Number(weightInput.replace(',', '.'));
  const bmiResult = useMemo(
    () =>
      calculateBMI(
        Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : undefined,
        Number.isFinite(parsedHeight) && parsedHeight > 0 ? parsedHeight : undefined
      ),
    [parsedWeight, parsedHeight]
  );

  const levelInfo = getLevelInfo(user.totalXp);
  const achievements = useMemo(() => evaluateAchievements(user), [user]);
  const allClassProgress = useMemo(() => evaluateAllClassProgress(user), [user]);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const unlockedTiersCount = achievements.reduce(
    (sum, a) => sum + (a.currentTier ?? (a.unlocked ? 1 : 0)),
    0
  );
  const totalTiersCount = achievements.length * 3;
  const filteredAchievements = useMemo(() => {
    if (achFilter === 'unlocked') return achievements.filter((a) => a.unlocked);
    if (achFilter === 'progress') {
      return achievements.filter((a) => (a.currentTier ?? 0) < (a.maxTier ?? 3));
    }
    return achievements;
  }, [achievements, achFilter]);

  const handleSaveBasic = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: nameInput.trim() || user.profile.name,
      dailyGoalFocus: focusInput.trim(),
    });
  };

  const handleSaveBodyData = (e: React.FormEvent) => {
    e.preventDefault();
    const h = Number(heightInput.replace(',', '.'));
    const w = Number(weightInput.replace(',', '.'));
    const a = Number(ageInput);

    onUpdateProfile({
      heightCm: Number.isFinite(h) && h > 0 ? Math.round(h) : undefined,
      weightKg: Number.isFinite(w) && w > 0 ? Math.round(w * 10) / 10 : undefined,
      age: Number.isFinite(a) && a > 0 ? Math.round(a) : undefined,
    });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 256, 256);
          onUpdateProfile({ avatarUrl: canvas.toDataURL('image/jpeg', 0.85) });
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#EAF1FF]">
            Perfil & Evolução
          </h1>
          <p className="text-sm text-[#8CA8D4] mt-0.5">
            Personalize sua classe RPG, gerencie contas locais e faça backup dos seus dados.
          </p>
        </div>
      </div>

      {/* Top Identity + Class Card */}
      {(() => {
        const equippedTitle = getEquippedTitleInfo(user);
        const titleClasses = getTitleBadgeClasses(equippedTitle.color);
        const equippedSkins = getEquippedSkins(user);

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveBasic}
              className={`lg:col-span-6 rounded-2xl border p-6 space-y-5 transition-all ${
                user.equippedCosmetics?.isGoldenProfile
                  ? 'border-amber-400/70 bg-gradient-to-br from-[#211A05] via-[#0D1E38] to-[#081426] shadow-[0_0_25px_rgba(251,191,36,0.2)]'
                  : equippedSkins.aura.cardAuraClass || 'border-[#1D3E73] bg-[#0D1E38]'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="relative shrink-0 group">
                  <UserAvatarSkin
                    user={user}
                    size="xl"
                    isLevelingUp={isLevelingUp}
                  />
                  <label
                    className="absolute inset-0 z-20 rounded-2xl bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
                    title="Alterar foto"
                  >
                    <Camera className="w-5 h-5 text-[#EAF1FF]" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs text-[#82B6FF] font-semibold flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono-num font-bold">
                      NV.{levelInfo.level} {user.profile.name}
                    </span>
                    <span className="text-[#6E8AB5]">·</span>
                    <span className="font-mono-num text-[#EAF1FF]">
                      {user.totalXp.toLocaleString('pt-BR')} XP
                    </span>
                  </div>

                  {/* Título em destaque clicável */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={onOpenTitles}
                      title="Clique para abrir a Coleção de Títulos"
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-extrabold hover:brightness-110 transition-all ${titleClasses.pill}`}
                    >
                      <span>{equippedTitle.icon}</span>
                      <span>&ldquo;{equippedTitle.name}&rdquo;</span>
                    </button>
                    {user.equippedCosmetics?.badge && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#12315B] text-[#82B6FF] border border-[#1D3E73] font-normal">
                        {user.equippedCosmetics.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                    <span className="text-amber-300 font-mono-num font-bold">
                      🪙 {(user.coins ?? 0).toLocaleString('pt-BR')} moedas
                    </span>
                    {onOpenSkinShop && (
                      <button
                        type="button"
                        onClick={onOpenSkinShop}
                        className="px-2.5 py-0.5 rounded-full bg-[#12315B] border border-[#438DFF]/50 text-[11px] font-bold text-[#EAF1FF] hover:bg-[#19427A]"
                      >
                        👕 Loja de Skin
                      </button>
                    )}
                    {onOpenShop && (
                      <button
                        type="button"
                        onClick={onOpenShop}
                        className="text-xs font-bold text-[#438DFF] hover:text-[#82B6FF]"
                      >
                        Loja →
                      </button>
                    )}
                  </div>
                </div>
              </div>

          <div>
            <label className="block text-xs text-[#9BB5DC] mb-1.5">
              Seu Nome
            </label>
            <input
              type="text"
              required
              maxLength={48}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm text-[#EAF1FF]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#9BB5DC] mb-1.5">
              Diretriz / Foco Pessoal
            </label>
            <input
              type="text"
              maxLength={120}
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm text-[#EAF1FF]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#438DFF] text-sm font-semibold text-[#EAF1FF] hover:bg-[#5A9CFF]"
          >
            Salvar Perfil
          </button>
        </form>

        {/* Class Selector */}
        <div className="lg:col-span-6 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Classe Inicial & Arquétipo
              </h2>
              <p className="text-xs text-[#8CA8D4]">
                Troca livre a qualquer momento sem perder atributos ou progresso. Carrega as 40 missões diárias da classe selecionada.
              </p>
            </div>
            <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
              Troca livre · Sem bloqueio
            </span>
          </div>
          <div className="space-y-2.5">
            {ALL_CLASS_LIST.map((clsKey) => {
              const meta = CHARACTER_CLASSES[clsKey];
              const active = user.profile.characterClass === clsKey;
              const missionsCount = carregarMissoes(clsKey).length;
              const clsReport = allClassProgress.perClass.find(
                (c) => c.characterClass === clsKey
              );
              const clsLevelInfo = getClassLevelInfo(user.classXp?.[clsKey] ?? 0);
              return (
                <button
                  key={clsKey}
                  type="button"
                  onClick={() => onUpdateProfile({ characterClass: clsKey })}
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors flex flex-col gap-2.5 ${
                    active
                      ? 'border-[#438DFF] bg-[#12315B]'
                      : 'border-[#1D3E73] bg-[#081426]/60 hover:border-[#438DFF]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 w-full">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#EAF1FF]">
                          {meta.title.toUpperCase()} - NV. {clsLevelInfo.level}
                        </span>
                        <span className="text-[11px] font-mono-num text-[#82B6FF]">
                          {missionsCount} missões/dia · {clsReport?.unlockedCount ?? 0}/{clsReport?.totalCount ?? 40} conquistas
                        </span>
                      </div>
                      <div className="text-xs text-[#9BB5DC] mt-0.5">
                        {meta.tagline}
                      </div>
                    </div>
                    {active && (
                      <CheckCircle2 className="w-5 h-5 text-[#438DFF] shrink-0" />
                    )}
                  </div>

                  {/* Class XP Progress Bar (1..99, 50 + level*10) */}
                  <div className="w-full space-y-1">
                    <div className="h-2 w-full rounded-full bg-[#081426] border border-[#1D3E73]/70 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA] transition-all duration-300"
                        style={{ width: `${clsLevelInfo.progressPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono-num text-[#9BB5DC]">
                      <span>
                        {clsLevelInfo.isMaxLevel
                          ? 'Nível Máximo (NV. 99)'
                          : `Faltam ${clsLevelInfo.xpRemainingToNext.toLocaleString('pt-BR')} XP para NV. ${clsLevelInfo.level + 1}`}
                      </span>
                      {!clsLevelInfo.isMaxLevel && (
                        <span className="text-[#82B6FF]">
                          {clsLevelInfo.currentXpInLevel}/{clsLevelInfo.xpRequiredForNext} XP
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
        );
      })()}

      {/* Liga & Ranking ÁPICE (mostra Skin e Título equipados) */}
      {(() => {
        const equippedTitle = getEquippedTitleInfo(user);
        const titleClasses = getTitleBadgeClasses(equippedTitle.color);
        return (
          <section className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <UserAvatarSkin user={user} size="lg" isLevelingUp={isLevelingUp} />
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#82B6FF]">
                  🏆 Liga & Ranking ÁPICE
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="font-display text-base font-extrabold text-[#EAF1FF]">
                    {user.profile.name}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenTitles}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${titleClasses.pill}`}
                  >
                    <span>{equippedTitle.icon}</span>
                    <span>&ldquo;{equippedTitle.name}&rdquo;</span>
                  </button>
                </div>
                <div className="text-xs text-[#9BB5DC] font-mono-num mt-0.5">
                  Liga {levelInfo.sublevelTitle} · NV.{levelInfo.level} ·{' '}
                  {user.totalXp.toLocaleString('pt-BR')} XP
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenTitles}
                className="min-h-[38px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-xs font-bold text-[#82B6FF] hover:border-[#438DFF]"
              >
                Coleção de Títulos →
              </button>
              {onOpenSkinShop && (
                <button
                  type="button"
                  onClick={onOpenSkinShop}
                  className="min-h-[38px] rounded-xl bg-[#12315B] border border-[#438DFF]/50 px-3.5 text-xs font-bold text-[#EAF1FF] hover:bg-[#19427A]"
                >
                  👕 Skins
                </button>
              )}
            </div>
          </section>
        );
      })()}

      {/* Meus Dados (Altura, Peso, Idade e IMC) */}
      <form
        onSubmit={handleSaveBodyData}
        className="rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#438DFF]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Meus Dados
              </h2>
              <p className="text-xs text-[#8CA8D4]">
                Usado para calcular seu IMC e as calorias gastas nos seus treinos.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="profile-height"
              className="block text-xs text-[#9BB5DC] mb-1.5"
            >
              Altura (cm)
            </label>
            <input
              id="profile-height"
              type="number"
              min={50}
              max={260}
              step={1}
              value={heightInput}
              onChange={(e) => setHeightInput(e.target.value)}
              placeholder="Ex: 175"
              className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-weight"
              className="block text-xs text-[#9BB5DC] mb-1.5"
            >
              Peso (kg)
            </label>
            <input
              id="profile-weight"
              type="number"
              min={20}
              max={400}
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="Ex: 75"
              className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-age"
              className="block text-xs text-[#9BB5DC] mb-1.5"
            >
              Idade (anos)
            </label>
            <input
              id="profile-age"
              type="number"
              min={5}
              max={120}
              step={1}
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
              placeholder="Ex: 18 (opcional)"
              className="w-full min-h-[44px] rounded-xl border border-[#1D3E73] bg-[#081426] px-3.5 text-sm font-mono-num text-[#EAF1FF]"
            />
          </div>
        </div>

        {/* Exibição automática do IMC */}
        <div className="rounded-xl border border-[#1D3E73] bg-[#081426] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          {bmiResult ? (
            <div className="text-sm font-bold text-[#EAF1FF]">
              IMC:{' '}
              <span className="font-mono-num text-[#82B6FF]">
                {bmiResult.formatted}
              </span>{' '}
              - {bmiResult.classification}
            </div>
          ) : (
            <div className="text-xs text-[#8CA8D4]">
              Cadastre altura e peso para ver seu IMC
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto min-h-[44px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white transition-colors"
        >
          SALVAR DADOS
        </button>
      </form>

      {/* Achievements + XP History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5 space-y-4">
          {/* Global Mastery Progress across all 4 classes */}
          <div className="rounded-xl border border-[#438DFF]/40 bg-[#081426]/75 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#438DFF]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#82B6FF]">
                  Complete todas as classes
                </span>
              </div>
              <span className="font-mono-num text-sm font-extrabold text-[#EAF1FF]">
                {allClassProgress.totalUnlocked}/{allClassProgress.totalPossible} Conquistas
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-[#12315B] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#438DFF] transition-all duration-300"
                style={{ width: `${allClassProgress.progressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {allClassProgress.perClass.map((item) => {
                const isActive = user.profile.characterClass === item.characterClass;
                const isComplete = item.unlockedCount >= item.totalCount;
                return (
                  <button
                    key={item.characterClass}
                    type="button"
                    onClick={() => onUpdateProfile({ characterClass: item.characterClass })}
                    className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      isActive
                        ? 'border-[#438DFF] bg-[#12315B]'
                        : 'border-[#1D3E73] bg-[#0D1E38] hover:border-[#438DFF]/50'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-[#EAF1FF] truncate">
                      {item.characterClass}
                    </div>
                    <div
                      className={`font-mono-num text-xs font-bold mt-0.5 ${
                        isComplete ? 'text-[#82B6FF]' : 'text-[#9BB5DC]'
                      }`}
                    >
                      {item.unlockedCount}/{item.totalCount}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Special Master Achievement */}
            <div
              className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                allClassProgress.masterAchievement.unlocked
                  ? 'border-[#438DFF] bg-[#12315B]'
                  : 'border-[#1D3E73]/80 bg-[#0D1E38]/80'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#081426] border border-[#438DFF]/40 flex items-center justify-center shrink-0">
                  <Crown className="w-4 h-4 text-[#438DFF]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#EAF1FF]">
                    {allClassProgress.masterAchievement.title}
                  </div>
                  <div className="text-[11px] text-[#8CA8D4] truncate">
                    {allClassProgress.masterAchievement.description}
                  </div>
                </div>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#82B6FF] shrink-0">
                {allClassProgress.masterAchievement.unlocked
                  ? 'Desbloqueada (+500 XP)'
                  : `${allClassProgress.totalUnlocked}/${allClassProgress.totalPossible}`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#438DFF]" />
              <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
                Conquistas · {user.profile.characterClass}
              </h2>
            </div>
            <span className="font-mono-num text-xs font-semibold text-[#82B6FF]">
              {unlockedCount}/{achievements.length} conquistas · {unlockedTiersCount}/{totalTiersCount} níveis
            </span>
          </div>

          {/* Filter Strip */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `Todas (${achievements.length})` },
                { id: 'progress', label: 'Em progresso' },
                { id: 'unlocked', label: `Desbloqueadas (${unlockedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAchFilter(tab.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  achFilter === tab.id
                    ? 'border-[#438DFF] bg-[#12315B] text-[#EAF1FF]'
                    : 'border-[#1D3E73] bg-[#081426]/60 text-[#9BB5DC] hover:border-[#438DFF]/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredAchievements.map((ach, idx) => {
              const tier = ach.currentTier ?? (ach.unlocked ? 1 : 0);
              const maxTier = ach.maxTier ?? 3;
              const isMaxed = tier >= maxTier;

              return (
                <motion.div
                  key={`${ach.id}-${tier}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={
                    ach.unlocked
                      ? {
                          opacity: 1,
                          y: 0,
                          rotate: [0, -1.5, 1.5, -1.5, 1.5, 0],
                        }
                      : { opacity: 1, y: 0 }
                  }
                  transition={{
                    duration: ach.unlocked ? 0.42 : 0.24,
                    delay: Math.min(idx, 10) * 0.05,
                  }}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                    isMaxed
                      ? 'border-amber-400/90 bg-gradient-to-br from-amber-500/20 via-[#12315B] to-[#0D1E38] shadow-[0_0_24px_rgba(251,191,36,0.28)]'
                      : ach.unlocked
                      ? 'border-amber-400/65 bg-gradient-to-br from-amber-500/12 via-[#12315B]/80 to-[#0D1E38] shadow-[0_0_16px_rgba(251,191,36,0.16)]'
                      : 'border-[#1D3E73] bg-[#081426]/65'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center text-lg shrink-0 ${
                            ach.unlocked
                              ? 'border-amber-400/70 bg-amber-500/15 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                              : 'border-[#1D3E73] bg-[#081426]'
                          }`}
                        >
                          <span role="img" aria-hidden="true">
                            {ach.icon || '🏆'}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div
                            className={`font-display text-sm font-bold truncate ${
                              ach.unlocked ? 'text-amber-200' : 'text-[#EAF1FF]'
                            }`}
                          >
                            {ach.achievementNumber ? `#${ach.achievementNumber} ` : ''}
                            {ach.title}
                          </div>
                          <div className="text-[11px] text-[#82B6FF] font-medium">
                            {ach.category} · Nível {tier}/{maxTier}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`font-mono-num text-xs font-bold shrink-0 px-2 py-0.5 rounded-md border ${
                          ach.unlocked
                            ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                            : 'border-[#1D3E73] bg-[#081426] text-[#82B6FF]'
                        }`}
                      >
                        {isMaxed ? `Total +${ach.xpBonus} XP` : `+${ach.xpBonus} XP`}
                      </span>
                    </div>

                    {/* 3 Tier Milestones */}
                    {ach.tiers && (
                      <div className="space-y-1 pt-1">
                        {ach.tiers.map((t) => {
                          const isNext = !t.unlocked && t.nivel === tier + 1;
                          return (
                            <div
                              key={t.nivel}
                              className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px] border ${
                                t.unlocked
                                  ? 'border-[#438DFF]/45 bg-[#12315B]/70 text-[#EAF1FF]'
                                  : isNext
                                  ? 'border-[#438DFF]/30 bg-[#081426]/90 text-[#D3E2FA]'
                                  : 'border-[#1D3E73]/50 bg-[#081426]/40 text-[#6E8AB5]'
                              }`}
                            >
                              <span className="truncate flex items-center gap-1.5">
                                <span className="font-mono-num font-bold">
                                  {t.unlocked ? '✓' : `N${t.nivel}`}
                                </span>
                                <span className="truncate">{t.meta}</span>
                              </span>
                              <span className="font-mono-num font-semibold shrink-0">
                                +{t.xp} XP
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-num mb-1">
                        <span className="text-[#9BB5DC]">{ach.progressLabel}</span>
                        <span className="text-[#82B6FF] font-semibold">
                          {ach.progressPct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#081426] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#438DFF] transition-all duration-300"
                          style={{ width: `${ach.progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* XP History */}
        <div className="lg:col-span-5 rounded-2xl border border-[#1D3E73] bg-[#0D1E38] p-5">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-[#438DFF]" />
            <h2 className="font-display text-lg font-bold text-[#EAF1FF]">
              Histórico de XP
            </h2>
          </div>
          {user.xpHistory.length === 0 ? (
            <p className="text-xs text-[#8CA8D4]">
              Conclua missões, treinos ou aportes para registrar sua evolução aqui.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {user.xpHistory.slice(0, 25).map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl bg-[#081426]/65 border border-[#1D3E73]/60 px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#EAF1FF] truncate">
                      {ev.label}
                    </div>
                    <div className="text-[11px] text-[#8CA8D4]">
                      {ev.category} · {formatDateBR(ev.date)}
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#82B6FF] shrink-0">
                    +{ev.xp} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

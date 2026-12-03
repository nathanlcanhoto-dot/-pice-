import React from 'react';
import { DEFAULT_AVATAR_IMAGE } from '../../data/presets';
import { getEquippedSkins } from '../../data/titlesAndSkins';
import { ApiceUserData } from '../../types/apice';

interface UserAvatarSkinProps {
  user: ApiceUserData;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isLevelingUp?: boolean;
  showBadge?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarSkinProps['size']>, string> = {
  xs: 'w-7 h-7 rounded-lg',
  sm: 'w-9 h-9 rounded-lg',
  md: 'w-11 h-11 rounded-xl',
  lg: 'w-14 h-14 rounded-2xl',
  xl: 'w-20 h-20 rounded-2xl',
};

const ICON_BADGE_SIZES: Record<NonNullable<UserAvatarSkinProps['size']>, string> = {
  xs: 'text-[9px] w-3.5 h-3.5 -bottom-0.5 -right-0.5',
  sm: 'text-[10px] w-4 h-4 -bottom-1 -right-1',
  md: 'text-[11px] w-4.5 h-4.5 -bottom-1 -right-1',
  lg: 'text-xs w-5 h-5 -bottom-1 -right-1',
  xl: 'text-sm w-6 h-6 -bottom-1 -right-1',
};

export const UserAvatarSkin: React.FC<UserAvatarSkinProps> = ({
  user,
  size = 'md',
  isLevelingUp = false,
  showBadge = true,
  className = '',
}) => {
  const { frame, aura, avatarTheme } = getEquippedSkins(user);
  const frameClass =
    user.equippedCosmetics?.skinFrameId
      ? frame.previewClass
      : user.equippedCosmetics?.frame || frame.previewClass;

  const hasAuraGlow = aura.id !== 'skin-aura-none';

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {hasAuraGlow && (
        <div
          aria-hidden="true"
          className={`absolute -inset-1 rounded-2xl opacity-75 blur-[3px] pointer-events-none ${aura.previewClass}`}
        />
      )}
      {isLevelingUp && (
        <div
          aria-hidden="true"
          className="absolute -inset-1.5 rounded-2xl bg-[conic-gradient(from_0deg,#438DFF,#FBBF24,#82B6FF,#438DFF)] animate-avatar-ring opacity-90 blur-[0.5px]"
        />
      )}
      <div
        className={`relative overflow-hidden bg-[#081426] ${SIZE_CLASSES[size]} ${frameClass}`}
      >
        <img
          src={user.profile.avatarUrl || DEFAULT_AVATAR_IMAGE}
          alt={user.profile.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        {avatarTheme.avatarTintClass && (
          <div
            aria-hidden="true"
            className={`absolute inset-0 pointer-events-none ${avatarTheme.avatarTintClass}`}
          />
        )}
        {user.equippedCosmetics?.hasCrown && size !== 'xs' && (
          <div
            title="Coroa LENDA"
            className="absolute -top-0.5 left-1/2 -translate-x-1/2 text-xs z-10 drop-shadow pointer-events-none"
          >
            👑
          </div>
        )}
      </div>
      {showBadge && avatarTheme.avatarBadge && (
        <span
          title={avatarTheme.name}
          className={`absolute z-10 rounded-full bg-[#081426] border border-[#1D3E73] flex items-center justify-center shadow ${ICON_BADGE_SIZES[size]}`}
        >
          {avatarTheme.avatarBadge}
        </span>
      )}
    </div>
  );
};

import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

// 1. Fogo do Streak (Cartoon moderno, traço rabiscado arredondado, laranja vibrante, o mais bonito de todos)
export const HandDrawnFlameIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`drop-shadow-[0_2px_6px_rgba(249,115,22,0.35)] ${className}`}
  >
    {/* Outer cute flame glow / spark */}
    <path
      d="M16 2C16 2 24 10 24 18C24 23.5 19.5 28 14 28C8.5 28 5 23.5 5 18C5 12 11 7 16 2Z"
      fill="url(#flameGradOuter)"
      stroke="#EA580C"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Inner bright flame core */}
    <path
      d="M16 9C16 9 20.5 15 20.5 19.5C20.5 22.5 18 24.5 15 24.5C12 24.5 9.5 22.5 9.5 19.5C9.5 15 13 11 16 9Z"
      fill="url(#flameGradInner)"
      stroke="#F97316"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Cute playful cartoon eye / wink or spark inside */}
    <path
      d="M14 17C14 17 15 18.5 16 18.5C17 18.5 18 17 18 17"
      stroke="#C2410C"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <defs>
      <linearGradient id="flameGradOuter" x1="16" y1="2" x2="16" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="50%" stopColor="#F97316" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
      <linearGradient id="flameGradInner" x1="15" y1="9" x2="15" y2="24.5" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="60%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#FB923C" />
      </linearGradient>
    </defs>
  </svg>
);

// 2. Espada de Ataque (Hand-drawn style)
export const HandDrawnSwordIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M14.5 9.5L20 4M4 20L9.5 14.5M6 18L3 21M15 5L19 9M9.5 14.5L5 19C4.4 19.6 4.4 20.4 5 21C5.6 21.6 6.4 21.6 7 21L11.5 16.5M9.5 14.5L12 12M12 12L14.5 9.5"
      stroke="#38BDF8"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 3. Escudo (Hand-drawn style)
export const HandDrawnShieldIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M12 22C12 22 20 18 20 11V5L12 2L4 5V11C4 18 12 22 12 22Z"
      fill="#0284C7"
      fillOpacity="0.25"
      stroke="#38BDF8"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 7V17M8 11H16"
      stroke="#38BDF8"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

// 4. XP / Estrela (Hand-drawn style)
export const HandDrawnStarIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M12 2L14.85 8.79L22 9.55L16.75 14.45L18.35 21.5L12 17.77L5.65 21.5L7.25 14.45L2 9.55L9.15 8.79L12 2Z"
      fill="#FACC15"
      fillOpacity="0.3"
      stroke="#FACC15"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 5. Coração de Vida (Hand-drawn style)
export const HandDrawnHeartIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z"
      fill="#F43F5E"
      fillOpacity="0.25"
      stroke="#F43F5E"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 6. Calendário (Hand-drawn style)
export const HandDrawnCalendarIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect
      x="3"
      y="4"
      width="18"
      height="18"
      rx="4"
      fill="#38BDF8"
      fillOpacity="0.15"
      stroke="#38BDF8"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M3 10H21M8 2V6M16 2V6"
      stroke="#38BDF8"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 7. Treino / Halter (Hand-drawn style)
export const HandDrawnDumbbellIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M6.5 6.5H17.5M6.5 17.5H17.5M2 9H5V15H2V9ZM19 9H22V15H19V9ZM5 7H7V17H5V7ZM17 7H19V17H17V7M9 12H15"
      stroke="#38BDF8"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 8. Leitura / Livro (Hand-drawn style)
export const HandDrawnBookIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M2 6C2 6 5 4 12 4C19 4 22 6 22 6V20C22 20 19 18 12 18C5 18 2 20 2 20V6ZM12 4V18"
      stroke="#C084FC"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 9. Meditação / Mente (Hand-drawn style)
export const HandDrawnMindIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M12 3C8 3 5 6 5 10C5 13 7 15 9 17V20H15V17C17 15 19 13 19 10C19 6 16 3 12 3ZM9 22H15"
      stroke="#38BDF8"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 10. Água (Hand-drawn style)
export const HandDrawnWaterIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M12 2.69L5 10.5C3.74 11.87 3 13.68 3 15.5C3 19.64 6.36 23 10.5 23C14.64 23 18 19.64 18 15.5C18 13.68 17.26 11.87 16 10.5L12 2.69Z"
      fill="#38BDF8"
      fillOpacity="0.25"
      stroke="#38BDF8"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 11. Check de Completo (Hand-drawn style)
export const HandDrawnCheckIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M20 6L9 17L4 12"
      stroke="#4ADE80"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 12. X de Falhou (Hand-drawn style)
export const HandDrawnXIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M18 6L6 18M6 6L18 18"
      stroke="#F43F5E"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

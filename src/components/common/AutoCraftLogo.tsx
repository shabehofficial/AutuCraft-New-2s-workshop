import React from 'react';

interface AutoCraftLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  className?: string;
  lightMode?: boolean;
}

export const AutoCraftLogo: React.FC<AutoCraftLogoProps> = ({
  size = 'md',
  showSubtitle = true,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const titleSizes = {
    sm: 'text-base font-extrabold tracking-tight',
    md: 'text-xl font-extrabold tracking-tight',
    lg: 'text-2xl font-black tracking-tight',
    xl: 'text-3xl font-black tracking-tight',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Precision Automotive Vector Icon */}
      <div className={`relative flex items-center justify-center ${iconSizes[size]} shrink-0`}>
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
          {/* Gear teeth left */}
          <path
            d="M 28 16 L 36 22 C 34 26 32 30 31 35 L 21 35 L 21 45 L 31 45 C 32 50 34 54 36 58 L 28 64 L 35 71 L 43 65 C 47 67 51 69 56 70 L 56 80 L 66 80 L 66 70 C 71 69 75 67 79 65 L 87 71 L 94 64 L 86 58 C 88 54 90 50 91 45 L 101 45"
            stroke="#DC2626"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-90"
          />
          {/* Chrome/Silver Lower Arc */}
          <path
            d="M 18 48 C 18 68 34 84 54 84 C 68 84 80 76 86 64"
            stroke="#64748B"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Aerodynamic Red Car Silhouette Roofline */}
          <path
            d="M 22 42 Q 45 20 75 32 Q 95 38 98 44 Q 68 36 42 42 Z"
            fill="#DC2626"
          />
          {/* Windshield cutout */}
          <path
            d="M 44 38 Q 62 30 76 34 Q 64 42 44 38 Z"
            fill="#0F172A"
          />
          {/* Speed line bottom */}
          <path
            d="M 32 58 L 92 58"
            stroke="#94A3B8"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div>
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`${titleSizes[size]} text-red-600 font-extrabold tracking-wider`}>AUTO</span>
          <span className={`${titleSizes[size]} text-gray-900 font-extrabold tracking-wider`}>CRAFT</span>
        </div>
        {showSubtitle && (
          <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mt-0.5">
            Workshop DMS • Gujranwala
          </p>
        )}
      </div>
    </div>
  );
};

import React, { useId } from 'react';

interface LenteraLogoProps {
  className?: string;
}

export const LenteraLogo: React.FC<LenteraLogoProps> = ({ className = 'h-9 w-9' }) => {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `lentera-bg-${uid}`;
  const lanternGradId = `lentera-gold-${uid}`;
  const haloGradId = `lentera-halo-${uid}`;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={bgGradId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="60%" stopColor="#0E3B34" />
          <stop offset="100%" stopColor="#16324F" />
        </linearGradient>
        <linearGradient id={lanternGradId} x1="20" y1="8" x2="20" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <radialGradient id={haloGradId} cx="0.5" cy="0.34" r="0.44">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Clean Cool-Toned Rounded Emblem */}
      <rect x="1" y="1" width="38" height="38" rx="10" fill={`url(#${bgGradId})`} />

      {/* Soft Lantern Aura */}
      <circle cx="20" cy="14" r="13.5" fill={`url(#${haloGradId})`} />

      {/* Minimalist Golden Lantern */}
      <path
        d="M18.2 8.4C18.2 6.8 21.8 6.8 21.8 8.4"
        stroke="#FCD34D"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M16.2 9.4H23.8"
        stroke="#F59E0B"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M16.8 10.4L17.6 17.3C17.7 17.9 18.8 18.4 20 18.4C21.2 18.4 22.3 17.9 22.4 17.3L23.2 10.4H16.8Z"
        fill={`url(#${lanternGradId})`}
      />
      {/* Luminous Inner Flame */}
      <path
        d="M20 11.7C20 11.7 21.4 13.4 21.4 14.5C21.4 15.3 20.8 15.9 20 15.9C19.2 15.9 18.6 15.3 18.6 14.5C18.6 13.4 20 11.7 20 11.7Z"
        fill="#FFFBEB"
      />

      {/* Sweeping Open Book Backing (Cool Mint Accent) */}
      <path
        d="M7.6 22.9C12.4 22.3 16.9 23.7 20 26.9C23.1 23.7 27.6 22.3 32.4 22.9V31.1C27.6 30.2 23.1 31.2 20 33.4C16.9 31.2 12.4 30.2 7.6 31.1V22.9Z"
        fill="#5EEAD4"
        fillOpacity="0.32"
      />

      {/* Crisp Ivory Open Book Pages */}
      <path
        d="M8.8 21.2C13.2 20.8 17.2 22.2 20 25.3V31.6C17.1 29.3 13.2 28.5 8.8 29V21.2Z"
        fill="#FAF7F2"
      />
      <path
        d="M31.2 21.2C26.8 20.8 22.8 22.2 20 25.3V31.6C22.9 29.3 26.8 28.5 31.2 29V21.2Z"
        fill="#EDE6D8"
      />

      {/* Golden Center Spine Highlight */}
      <path
        d="M20 25.3V31.9"
        stroke="#F59E0B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
};

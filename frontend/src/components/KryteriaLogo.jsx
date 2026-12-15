export default function KryteriaLogo({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="kryteria-prism" x1="3" y1="3" x2="33" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
        <linearGradient id="kryteria-facet" x1="12" y1="8" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#E0E7FF" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#kryteria-prism)" />
      <rect
        x="0.75"
        y="0.75"
        width="34.5"
        height="34.5"
        rx="9.25"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      {/* Precision geometric K-prism */}
      <path
        d="M11.25 9.5C11.25 8.94772 11.6977 8.5 12.25 8.5H13.75C14.3023 8.5 14.75 8.94772 14.75 9.5V26.5C14.75 27.0523 14.3023 27.5 13.75 27.5H12.25C11.6977 27.5 11.25 27.0523 11.25 26.5V9.5Z"
        fill="url(#kryteria-facet)"
      />
      <path
        d="M16.2 17.35L23.15 9.2C23.58 8.7 24.34 8.69 24.79 9.18L25.62 10.08C26.02 10.51 26.02 11.18 25.63 11.62L19.95 18L25.7 24.35C26.11 24.8 26.1 25.49 25.68 25.92L24.81 26.82C24.36 27.29 23.61 27.27 23.19 26.78L16.2 18.65C15.88 18.28 15.88 17.72 16.2 17.35Z"
        fill="url(#kryteria-facet)"
      />
      <circle cx="25.5" cy="18" r="2.1" fill="#34D399" />
    </svg>
  );
}

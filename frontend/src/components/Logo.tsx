interface LogoProps {
  collapsed?: boolean;
  inverted?: boolean;
}

/**
 * Clean geometric TruthTrace emblem: a lens/check contour representing verified review inspection.
 */
export function Logo({ collapsed = false, inverted = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none min-w-0">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          inverted
            ? 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/30'
            : 'bg-slate-900 text-white dark:bg-blue-600'
        }`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3L4.5 6.5V12C4.5 16.4 7.7 20.3 12 21.5C16.3 20.3 19.5 16.4 19.5 12V6.5L12 3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 12.2L10.9 14.6L15.6 9.8"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!collapsed && (
        <span
          className={`font-semibold tracking-tight text-lg whitespace-nowrap truncate ${
            inverted ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          TruthTrace
        </span>
      )}
    </div>
  );
}

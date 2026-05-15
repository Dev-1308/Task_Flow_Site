/**
 * TaskFlow logo — inline SVG.
 * Concept: rows of tasks + a teal checkmark circle = "flow" of work getting done.
 */
export default function Logo({ size = 32, showWordmark = false, className = '', wordmarkClassName = '' }) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="TaskFlow">
        <rect width="48" height="48" rx="11" className="fill-primary-600 dark:fill-primary-500" />
        {/* Stacked rows (tasks) */}
        <rect x="11" y="14"  width="20" height="3" rx="1.5" fill="#fff" opacity="0.95" />
        <rect x="11" y="21"  width="26" height="3" rx="1.5" fill="#fff" opacity="0.85" />
        <rect x="11" y="28"  width="16" height="3" rx="1.5" fill="#fff" opacity="0.75" />
        {/* Teal check circle */}
        <circle cx="36" cy="34" r="6" className="fill-accent-400 dark:fill-accent-400" />
        <path d="M33 34l2 2 4-4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {showWordmark && (
        <span className={`font-bold text-lg tracking-tight ${wordmarkClassName || 'text-surface-900 dark:text-white'}`}>
          Task<span className="text-primary-600 dark:text-primary-400">Flow</span>
        </span>
      )}
    </div>
  );
}

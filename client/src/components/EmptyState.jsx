export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-950/40 flex items-center justify-center mb-4">
          <Icon className="w-7 h-7 text-primary-500 dark:text-primary-400" strokeWidth={1.5} />
        </div>
      )}
      <h3 className="text-base font-semibold text-surface-900 dark:text-white">{title}</h3>
      {description && <p className="text-sm text-surface-500 dark:text-surface-400 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
